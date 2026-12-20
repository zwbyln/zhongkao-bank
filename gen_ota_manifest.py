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

VERSION = '2.49'
BUILD = 63  # 与 APK versionCode 一致（v2.47→61、v2.48→62、v2.49→63）
NOTE = ('2.49 新增高中数学 99 动态模型 + 全量准确性审核：'
        '① 按 SCI_ANIM 风格新增高中数学 99 个互动动态模型（math99-* 10 个 + m99-* 89 个），'
        '覆盖函数、三角、数列、立体几何、解析几何、导数、概率统计、综合八大模块，'
        '动画模型总数 60 → 159；公式页同步新增高中数学公式（数学公式 99 → 188 条）；'
        '② 对 99 个新模型逐个审核图示/计算/动画/文字，修复清单：'
        '三点共线顺序、双曲线/抛物线/切线/法线/角弧等几何图示、'
        '导数单调性曲线被截断、概率几何概型面积比公式少 4 倍、χ² 公式越界、'
        '数列求和文字重叠、逻辑条件副标题与状态不符、'
        '解析几何直线未裁剪、正态分布 ±kσ 竖线越界、双曲线 P 标签顶出、'
        '三维角弧改为真三维采样（projArc）、余弦定理/面积模型自适应缩放、y 轴标签压标题、'
        '58 个模型的文字重叠与越界（新增 fitLabels 真实字形避让）；'
        '③ 复核关卡：极值扫描 159 模型 0 问题、箭头结构 31/31、准确性断言 95/95+38/38、'
        '公式核对 653/653、真实 DOM 文字重叠 0、全量回归全绿。'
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
