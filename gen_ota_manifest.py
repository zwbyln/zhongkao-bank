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

VERSION = '2.44'
BUILD = 58  # 与 APK versionCode 一致
NOTE = ('2.44 逐个复核全部 33 个动画模型（图示/计算/动画/文字），修 10 处硬伤：'
        '①化学方程式：金属置换生成物盐改由「放入的金属」决定——Mg+CuSO₄→MgSO₄+Cu（原来错写成 Cu(NO₃)₂），'
        'Fe+AgNO₃→Fe(NO₃)₂+Ag，Na 投入盐溶液恢复「先与水反应、不置换」的例外，Na+盐酸配平。'
        '②光的折射：水→空气时入射光改从下方水射向界面、折射光在上方空气（原来方向没翻、与文字矛盾），'
        '介质标签占位符 bug 修复，超过临界角(≈49°)新增全反射（无折射光）。'
        '③浮力：物体浸没深度改由滑块 V排 决定（原来用 F/G，导致「沉底物体浮在液面上」「漂浮物体全浸没」）。'
        '④凸透镜：u 接近 f 时像距极大（u=11→110cm）会把像和光线画出画布，改为画到边缘并标注「像在很远处、像距 XX cm」。'
        '⑤扇形：n=360° 弧线起终点重合导致填充消失 → 整圆特判；半径滑块 r 原来不改图，现按 r 缩放。'
        '⑥二次函数顶点/根标注、反比例拖点、勾股 a=b=8 三个正方形出画布 → 全部 clamp 到画布内。'
        '⑦杠杆 l2 超范围时标注与图不符（加「按比例缩到画布内」提示）；速度动画改为跑完回起点循环（与 hint 一致）。'
        '回归：33 模型极值扫描 177 组合 0 出界/0 NaN，test_sci_anim 32、test_sci_anim_accuracy 35 及其余测试全绿。'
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
