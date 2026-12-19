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

VERSION = '2.42'
BUILD = 56  # 与 APK versionCode 一致
NOTE = ('2.42 理科公式互动动画 + 实验：点公式就能拖滑块看原理。'
        '①数理化 112 条学期公式里 53 条已有配套互动动画（数 20 / 物 22 / 化 11）：'
        '浮力、密度、液体压强、欧姆定律、杠杆、滑轮组、比热容、凸透镜成像、速度、串联并联、光的反射与折射、平面镜；'
        '二次函数、勾股定理、反比例函数、垂径定理、一元二次方程判别式与求根、平方差、特殊角三角函数；'
        '溶质质量分数、电解水、燃烧三条件、溶解度、pH 滴定、金属活动性顺序、质量守恒；'
        '实验类含天平+量筒测密度、滑轮组、酸碱中和等。'
        '②入口：公式表里点公式名或「▶ 看动画」、通法卡与本题公式的「▶ 拖一拖看原理」、'
        '公式详情弹窗里的「▶ 看动画」都能拉起满屏浮层，拖滑块实时重算并重画示意图。'
        '③修复：点「查本题公式」原本会被学期公式表抢走（看不到本题公式），现在正确聚焦本题、'
        '卡片上直接给动画入口。'
        '说明：动画不是超链接，是本地 SVG 现场画的；不联网、不耗流量。')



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
