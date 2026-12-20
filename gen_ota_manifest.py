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

VERSION = '2.50'
BUILD = 64  # 与 APK versionCode 一致（v2.48→62、v2.49→63、v2.50→64）
NOTE = ('2.50 全量物理解题模型入库 + 集成审核：'
        '① 整合多来源物理模型清单（唐基清70模型、刘叔物理35、夜雨聆风66专题、学科网分类、'
        '21cnjy初中二级结论等），去重归并后批量实现 226 个互动物理模型：'
        '初中力学/压强/光学，高中力学（运动学、牛顿、圆周、万有引力、能量动量）、'
        '电磁学、机械波、热学近代物理；物理模型总数 29 → 255，全工具模型总数 159 → 385；'
        '② 修复共享绘图库 spring() 形参 bug，避免弹簧模型运行时抛错；'
        '③ 集成审核：修复 22 个模型的显示硬伤——4 处超长说明文字拆行、1 处 HTML 粗体标签逃出 SVG、'
        '17 处圆/矩形/多边形/箭头在极值下越出画布（卫星轨道、双星系统、动态圆包络、多普勒波面、'
        '弹性碰撞箭头、热力学柱形图等）；'
        '④ 复核关卡：极值扫描 385 模型 0 问题、箭头结构 31/31、公式核对 653/653、'
        '5 套回归测试全绿（32/35/237/34/44）、页面加载 0 JS 错误。'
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
