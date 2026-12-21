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

VERSION = '2.51'
BUILD = 65  # 与 APK versionCode 一致（v2.49→63、v2.50→64、v2.51→65）
NOTE = ('2.51 补齐物理模型缺口 + 全量复核：'
        '① 对照多来源物理模型清单做语义级去重比对，补齐上一版真实缺口 24 个互动模型：'
        '初中——测量平均速度实验、回声与原声区分、噪声控制、声的利用、温度计读数、'
        '小孔成像、平面镜成像、弹力与弹簧测力计、机械效率、滑轮组机械效率、功、功率、动能与势能；'
        '高中——流体动量、碰撞临界、动量与能量综合、电表改装、伏安法测电阻、测电源电动势内阻、'
        '磁聚焦与磁发散、电磁感应中的电路、磁流体发电机、传感器、含容电路；'
        '物理模型总数 255 → 279，全工具模型总数 385 → 409；'
        '② 修复磁聚焦模型周期读数：6.28e-7 s 的微小量原被格式化成「0 s」，改用科学计数法；'
        '③ 复核关卡：极值扫描 409 模型 0 问题、箭头结构 31/31、公式核对 653/653、'
        '5 套回归测试全绿（32/35/237/34/44）、页面加载 0 JS 错误；'
        '方向敏感模型（磁流体发电机正负离子偏转、电磁感应电流、小孔成像光路、平面镜虚像）逐条抽查正确。'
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
