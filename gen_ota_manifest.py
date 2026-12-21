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

VERSION = '2.53'
BUILD = 67  # 与 APK versionCode 一致（v2.49→63、v2.50→64、v2.51→65、v2.52→66、v2.53→67）
NOTE = ('2.53 扩展立体几何 + 修复三角形线段与公式动画漏洞：'
        '① 三视图扩展：新增小正方体组合体三视图（L 形/阶梯/金字塔/双柱/凹字形/十字塔 6 种）、'
        '由三视图求最少最多块数、展开图与折叠、旋转体模型；长方体与圆柱补斜二测立体图；'
        '修正等轴测遮挡顺序、左视图前后方向、凹字形俯视图（中间列凹一层、9 格全满，非挖空）、'
        '金字塔组合体立体图「四不像」；'
        '② 新增「三角形的高·中线·角平分线」专门模型：三条线真正画出（高 AD 虚线+直角符号、'
        '中线 AE 等长刻痕、角平分线 AF 等角弧），等腰时标注三线合一，所有相关搜索词命中该模型；'
        '③ 全量公式-动画一致性审计升级为遍历所有参数模式（消除只查默认参数的假阳性），'
        '修复安培力洛伦兹力抢词（洛伦兹力/带电粒子改由专门模型接住）、直线与圆相交时补画弦与弦长、'
        '等腰三角形/双曲线渐近线/抛物线准线补文字标注；'
        '④ 修正安培力方向硬伤：磁场向下、电流向右时安培力应垂直纸面向里（⊗），原画成向外（⊙）已纠正；'
        '⑤ 复核关卡：极值扫描 444 模型 0 问题、箭头结构 31/31、公式核对 653/653、'
        '公式-动画一致性 0 问题、5 套回归测试全绿（32/35/44/237/34）、页面加载 0 JS 错误、'
        '关键模型逐张截图抽查正确。'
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
