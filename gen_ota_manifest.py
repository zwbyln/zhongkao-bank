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

VERSION = '2.77'
BUILD = 91  # 与 APK versionCode 一致（…、v2.74→88、v2.75→89）
NOTE = ('2.77 新增「能力定位摸底」与「提速大招区」：'
       '① 能力摸底：每科 6~8 道选择题真自适应楼梯（答对升难度、答错降难度），'
       '按学科定层（L1/L2/L3），每题作答后即时显示对错与选项解析；'
       '结果只用于安排学习起点，不对孩子展示层位标签。'
       '② 提速大招区：首批 30 条高频解题技巧（物理 12 / 数学 12 / 化学 6），'
       '分「二级结论」与「正规通法」两类，明确不收录纯猜题技巧。'
       '三道门禁强制执行：推导前置（逐步看完推导才解锁结论卡）、'
       '条件判别（答对"条件一变结论失效"的反例题才算掌握）、'
       '场景纪律（每张卡片固定显示：选择填空可直接用、解答题须回归原始公式）。'
       '③ 按层位解锁：L1 不开放（先补基础少走弯路），L2/L3 开放，未摸底先引导摸底。'
       '④ 入口在动画库页（能力摸底 / 提速大招）。'
       '全部改动经 941 模型 0 报错、4 套回归 140 项断言与浏览器全流程实测。')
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
