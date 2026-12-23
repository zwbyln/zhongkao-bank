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

VERSION = '2.55'
BUILD = 69  # 与 APK versionCode 一致（v2.49→63、v2.50→64、v2.51→65、v2.52→66、v2.53→67、v2.54→68、v2.55→69）
NOTE = ('2.55 修复 OTA 整包回滚 + 老用户存量政治题自愈：'
        '① 修复「时政涨了、政治题却还是 90 道」根因：每日时政采集会覆盖 ota/bank/shishi.json，'
        '而发版时冻结的 ota/manifest.json 锁着该文件的 sha256，导致 App 端 OtaClient.install() '
        '全量校验失败、整包回滚，train.html 一直装不上；现把动态时政包移出 OTA 清单，'
        '清单只锁静态发布件（train.html、book-chapters.json），时政仍走独立同步通道；'
        '② 新增存量数据自愈：v2.53 及以前下载题库时把 341 道道德与法治真题误归一化成语文，'
        '升级后按内置政治真题指纹精确清理错归类副本，政治题恢复 431 道、语文不再虚高，'
        '再同步远端零重复；'
        '③ 内置最新时政 43 条（2026.12.6），收紧自动采集标题过滤（排除单行本、图表、通讯）；'
        '④ 回归：老用户存量迁移实测 393 道副本清理、政治 431 道、0 JS 错误，'
        'OTA 清单全部文件 sha256 与远端一致。'
        '说明：动画仍为本地 SVG 现画，不联网、不耗流量。')


def main():
    os.makedirs(OTA, exist_ok=True)
    shutil.copyfile(SRC, HTML)
    # 章节包也进 OTA：AssetPages.bookChapters() 走 OtaClient.open，
    # 覆盖文件落在 files/ota/bank_book-chapters.json，无网时自动回退 assets。
    chapters_src = os.path.join(ROOT, 'bank', 'book-chapters.json')
    chapters_dst = os.path.join(OTA, 'bank', 'book-chapters.json')
    os.makedirs(os.path.dirname(chapters_dst), exist_ok=True)
    shutil.copyfile(chapters_src, chapters_dst)
    # 时政包写到 ota/bank/shishi.json 供 App 本机路由 / 独立同步使用，
    # 但**绝不能放进 manifest.json 的 files**：
    # update-bank.yml 每天自动采集并覆盖 ota/bank/shishi.json，
    # 而清单是发版时冻结 sha256 的；一旦文件变了，OtaClient.install()
    # 全量校验就会失败并整包回滚——连 train.html 都装不上，用户端永远
    # 停在旧版（表现为「时政涨了、政治题还是 90 道」）。
    # 动态数据走各自的同步通道，清单只锁静态发布件。
    shishi_src = os.path.join(ROOT, 'bank', 'shishi.json')
    shishi_dst = os.path.join(OTA, 'bank', 'shishi.json')
    shutil.copyfile(shishi_src, shishi_dst)
    files = []
    for rel, path in [('train.html', HTML),
                      ('bank/book-chapters.json', chapters_dst)]:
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
