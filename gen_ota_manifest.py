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

VERSION = '2.78'
BUILD = 92  # 与 APK versionCode 一致（…、v2.74→88、v2.75→89）
NOTE = ('2.78 新增「压轴挑战」模块（挑战模式 · 分阶段拆解卡 · 母题模型挂靠）：'
       '① 首批 40 道压轴题（物理 15 / 数学 15 / 化学 10，按学段初中/高中分层），'
       '题源为中考/高考经典压轴结构的真题改编与自研，逐题人工验算答案。'
       '② 两种模式：今日压轴（日期种子固定 2 题，学科轮换，细水长流）与'
       '限时挑战（3 题 10 分钟倒计时，模拟考场节奏）。'
       '③ 每题答完提供：解析、部分题目附「一题多解」、'
       '分阶段拆解卡（2~3 阶段引导问题+要点——先想再看，训练压轴的"想到入口"）、'
       '对照母题动画模型（一键打开对应动画，把过程可视化走一遍）。'
       '④ 连对/正确率记录存本地，只与自己比；入口在动画库页「压轴挑战」。'
       '⑤ 计划：压轴题库将按批扩容至 100+ 并接入每日调度。'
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
