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

VERSION = '2.52'
BUILD = 66  # 与 APK versionCode 一致（v2.49→63、v2.50→64、v2.51→65、v2.52→66）
NOTE = ('2.52 补齐初中理科模型 + 修正货不对版与浮力动画：'
        '① 按初中课标补齐 29 个缺失互动模型（全工具 409 → 438）：'
        '初中数学 20 个——数轴与绝对值、一元一次方程、二元一次方程组、一元一次不等式、平面直角坐标系、'
        '相交线与平行线、三角形内角和与三边关系、全等三角形、等腰三角形三线合一、因式分解、分式、二次根式、'
        '平行四边形、矩形菱形正方形、三角形中位线、概率初步、圆周角定理、点与圆/直线与圆位置关系、'
        '锐角三角函数定义、解直角三角形测高、韦达定理；'
        '初中化学 9 个——空气成分、二氧化碳制取、分子原子离子、化学式与化合价、方程式配平、'
        '常见酸碱与 pH、金属与酸制氢、酸碱中和；'
        '② 全面审查「看似关联实际不对」的搜索错配：修复三视图、溶解度、机械效率、冲量、动量定理、'
        '瞬时性、因式分解、概率、韦达定理、锐角三角函数、酸碱等 14 处老模型抢答，让专门模型正确接住；'
        '③ 修正阿基米德原理动画：原液面固定是错的，改为液体总量不变时液面随 V排 上升'
        '（Δh=V排/S容、浸没深度 d=V排/S物，同一比例），公式/读数/说明同步更新；'
        '④ 复核关卡：极值扫描 438 模型 0 问题、箭头结构 31/31、公式核对 653/653、'
        '5 套回归测试全绿（32/35/237/44/34）、页面加载 0 JS 错误、关键新模型逐张截图抽查正确。'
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
