#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把私有题库 bank/all.json 切成多个小于 Contents API 上限的 gzip 分片，并生成 manifest.json。

背景：GitHub Contents API 的 content(base64) 字段单次响应上限 1 MB，
题库涨到约 3000 道后单文件 all.json.gz 就会撑爆，客户端再也拉不到新题。
拆成 part-XX.json.gz 后，客户端按 manifest.json 逐片拉取再合并，
容量上限从「1 MB 单文件」变成「分片数 × 1 MB」（仓库本身可到 1 GB）。

用法：python3 split_bank.py --bank bank
"""
import argparse
import base64
import gzip
import hashlib
import io
import json
import os
import re


def gz_bytes(obj):
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    buf = io.BytesIO()
    with gzip.GzipFile(fileobj=buf, mode='wb', compresslevel=9, mtime=0) as g:
        g.write(raw)
    return buf.getvalue()


def b64_len(gz):
    return len(base64.b64encode(gz))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--bank', default='bank')
    ap.add_argument('--limit-b64', type=int, default=650000,
                    help='单片 base64 上限（默认 650 KB，远离 1 MB API 上限）')
    ap.add_argument('--chunk-plain', type=int, default=1800000,
                    help='初切每片明文字节数（默认 1.8 MB）')
    args = ap.parse_args()

    src = os.path.join(args.bank, 'all.json')
    doc = json.load(open(src, encoding='utf-8'))
    # raw 是原始 HTML 备份字段，客户端不读；下发时剔除可省约 25% 流量与体积
    items = [{k: v for k, v in q.items() if k != 'raw'} for q in (doc.get('items') or [])]
    sha = hashlib.sha256(open(src, 'rb').read()).hexdigest()[:16]

    # 先按明文体积粗切，再逐片校验压缩后 base64 长度，超限则二分
    chunks, cur, cur_len = [], [], 0
    for q in items:
        qlen = len(json.dumps(q, ensure_ascii=False, separators=(',', ':')).encode('utf-8'))
        if cur and cur_len + qlen > args.chunk_plain:
            chunks.append(cur)
            cur, cur_len = [], 0
        cur.append(q)
        cur_len += qlen
    if cur:
        chunks.append(cur)

    parts = []

    def emit(chunk):
        gz = gz_bytes({'items': chunk})
        if b64_len(gz) <= args.limit_b64 or len(chunk) == 1:
            parts.append(gz)
            return
        half = len(chunk) // 2
        emit(chunk[:half])
        emit(chunk[half:])

    for c in chunks:
        emit(c)

    # 清理旧分片，避免题库缩小后残留孤立文件
    for name in os.listdir(args.bank):
        if re.fullmatch(r'part-\d{2}\.json\.gz', name):
            os.remove(os.path.join(args.bank, name))

    paths, sizes = [], []
    for i, gz in enumerate(parts):
        name = 'part-%02d.json.gz' % i
        open(os.path.join(args.bank, name), 'wb').write(gz)
        paths.append('bank/' + name)
        sizes.append(b64_len(gz))
        print('  %s: gz %d B | base64 %d B' % (name, len(gz), sizes[-1]))

    man = {
        'format': 'bank-parts-v1',
        'updatedAt': doc.get('updatedAt', ''),
        'sha': sha,
        'count': len(items),
        'parts': paths,
        'partB64': sizes,
    }
    mp = os.path.join(args.bank, 'manifest.json')
    open(mp, 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, separators=(',', ':')))
    print('manifest.json: %d 道 / %d 片 / 最大 base64 %d B / sha %s' %
          (len(items), len(paths), max(sizes) if sizes else 0, sha))
    assert all(s <= args.limit_b64 for s in sizes), '分片超过 base64 上限'


if __name__ == '__main__':
    main()
