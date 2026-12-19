#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成内容层 OTA 的远端清单：把当前主页复制到 ota/，算出 sha256 和大小。

发布纪律：内容每次改动都要把 build 加 1，且 build 与 APK 的 versionCode 对齐。
App 端只有「远端 build > 本地 build」才下载，忘了加号用户就收不到更新。
"""
import hashlib
import json
import os
import shutil
from datetime import datetime

ROOT = '/workspace/上传到GitHub'
SRC = '/workspace/专项训练.html'
OTA = os.path.join(ROOT, 'ota')
HTML = os.path.join(OTA, 'train.html')
MANIFEST = os.path.join(OTA, 'manifest.json')

VERSION = '2.46'
BUILD = 60  # 与 APK versionCode 一致
NOTE = ('2.46 核对「动画与公式对不上」：①重写匹配算法为打分制（精确>长关键词>短词），'
        '泛词不再跨概念抢答——「电流的磁效应」不再错误命中普通电路图，'
        '「圆周角」不再被垂径定理抢走、「圆的切线」不再被导数切线抢走；'
        '②新增 3 个初中电与磁模型：电流的磁效应（奥斯特实验+安培定则，电流反向小磁针反偏、磁极对调）、'
        '磁场与磁感线（同名相斥异名相吸、小磁针 N 极指磁场方向）、'
        '电动机与发电机（电能↔机械能对比，F=BIL vs E=BLv），动画模型总数 57 → 60；'
        '③206 条公式名全量核对匹配，9 条错配全部纠正（含用户点名的电流磁效应）。'
        '回归：test_sci_senior 217 断言（新增 25 条匹配准确性回归）、'
        '60 模型极值扫描 0 问题、其余 11 个测试全绿。'
        '说明：仍为本地 SVG 现画，不联网、不耗流量。')

def main():
    os.makedirs(OTA, exist_ok=True)
    shutil.copyfile(SRC, HTML)
    # 章节包也进 OTA：AssetPages.bookChapters() 走 OtaClient.open，
    # 覆盖文件落在 files/ota/bank_book-chapters.json，无网时自动回退 assets。
    chapters_src = os.path.join(ROOT, 'bank', 'book-chapters.json')
    chapters_dst = os.path.join(OTA, 'bank', 'book-chapters.json')
    os.makedirs(os.path.dirname(chapters_dst), exist_ok=True)
    shutil.copyfile(chapters_src, chapters_dst)
    # 时政包同样进 OTA：时政更新频率远高于 APK，必须能热更，
    # 否则每加一条新闻都要重新发版，等于把这个模块做死。
    shishi_src = os.path.join(ROOT, 'bank', 'shishi.json')
    shishi_dst = os.path.join(OTA, 'bank', 'shishi.json')
    shutil.copyfile(shishi_src, shishi_dst)
    files = []
    for rel, path in [('train.html', HTML),
                      ('bank/book-chapters.json', chapters_dst),
                      ('bank/shishi.json', shishi_dst)]:
        raw = open(path, 'rb').read()
        files.append({
            'path': rel,
            'sha256': hashlib.sha256(raw).hexdigest(),
            'size': len(raw),
        })
        print(rel, len(raw), '字节 sha256', files[-1]['sha256'][:16])
    manifest = {
        'version': VERSION,
        'build': BUILD,
        'time': datetime.now().strftime('%Y-%m-%d %H:%M'),
        'note': NOTE,
        'files': files,
    }
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print('清单', MANIFEST)


if __name__ == '__main__':
    main()
