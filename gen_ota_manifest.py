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

VERSION = '2.45'
BUILD = 59  # 与 APK versionCode 一致
NOTE = ('2.45 三大块：①新增 24 个高中模型（物理 10 / 化学 6 / 数学 8），动画模型总数 33 → 57；'
        '②电路实验台按考点升级：串联 / 并联 / 混联三种接法可切换，'
        '新增干路开关 S、支路开关 S₁ S₂ 和可调电源电压，'
        '断 S₁ 只灭 R₁（并联支路互不影响）、断 S₂ 混联退化成 R₁+R₃，电池符号改成标准画法、串联补画 S₂；'
        '③逐个复核 57 个模型的图示 / 计算 / 动画 / 文字，本轮又修 16 处：'
        '简谐运动回复力箭头方向画反（x<0 时本该朝右，画成了朝左——数值全对、图是错的）；'
        '闭合电路内阻与电池之间没有导线（视觉断路）；'
        '化学平衡「原平衡虚线框」被新平衡柱盖住；'
        '原电池「负极 Zn」被竖直导线穿过、「电子流向」压住说明文字；'
        '盖斯定律 ΔH₁ 标注被橙色能级线穿过；'
        '向量零向量时仍显示「θ=90°」（cosθ 是 0/0）；'
        '椭圆 a=b 退化成圆没有提示；'
        '排列组合上标写死成 ⁴（m 换值就显示错）；'
        '二项式展开 n=8 冲出画布（改折两行）；'
        '折射水→空气垂直入射标注掉出画布；'
        '电路两支路全断开时 R=Infinity（改 null）；'
        'SVG <text> 里误用 <b> 导致文字逃出 SVG（法拉第、气体定律、立体几何共 10 处）——'
        '这类错误会让整段文字丢失并以页面默认大字号显示。'
        '另修 5 处轻微文字压线：导数底部说明、数列公差/公比标注、椭圆 a= 标注、极值驻点标注、圆锥 h= 标注——白色标签底隔开网格与曲线。'
        '回归：57 模型极值扫描 4400+ 组合 0 问题（含「HTML 标签逃出 SVG」新检查），'
        'test_sci_senior 192 断言、test_sci_anim 32、test_sci_anim_accuracy 35 及其余 9 个测试全绿。'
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
