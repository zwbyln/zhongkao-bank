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

VERSION = '2.43'
BUILD = 57  # 与 APK versionCode 一致
NOTE = ('2.43 动画模型准确性全面复核与重做（33 个模型）：'
        '①修正错误图示：平方差/完全平方改为「剪下 b×b 翻折贴左下 → (a+b)(a−b) 长方形」的正确拼图；'
        '串联/并联电路重画成完整闭合回路（电源、两个电阻、电流表都在回路里，并联两条支路分流 1A+1A=2A）；'
        '凸透镜重写光路（u=2f 倒立等大、f<u<2f 放大、u<f 同侧虚像、u=f 不成像）；'
        '勾股定理补上斜边上的正方形（a²+b²=c² 三块面积）；天平重画（横梁水平、指针居中）；'
        '滑轮组、电解水、二力平衡、相似三角形、金属活动性顺序、燃烧三条件、pH 滴定曲线全部按教材重画。'
        '②修正错误逻辑：二力平衡改成真正的动态——F≤最大静摩擦时静止（静摩擦=F），F>fs 时物块真的被拉动、越跑越快，'
        '滑动摩擦固定在 fs 不再随拉力变；电解水气体按 2:1 同步涨、气泡动；速度模型小车匀速跑完全程并有已走距离/用时读数；'
        '金属活动性按顺序判定（Zn 换 Cu、Cu 不能换 Zn、Cu 不与盐酸反应）；二次函数 a=0 时提示「不是二次函数」不再 NaN。'
        '③修正文字：完全平方交叉项、相似三角形判定（SSA 不成立）、溶解度三条件、透镜口诀、纸面排版越界等。'
        '新增 test_sci_anim_accuracy.py（35 项：数值/动画状态/出界/NaN 复核）。'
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
