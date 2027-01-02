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

VERSION = '2.81'
BUILD = 95  # 与 APK versionCode 一致（…、v2.74→88、v2.75→89）
NOTE = ('2.81 双线扩容：① L2 反推挑战题库 378→920 题（新增 52 条规格：浮力/滑轮组效率/单摆周期/动量、导数切线与极值/定积分/组合数/二项分布/递推与错位相减/棱柱棱锥球体积/余弦定理/点线距弦长/椭圆双曲线离心率/折射定律/溶解度电解水等，115 个规格 × 8 实例，答案全部取自模型 calc 并交叉验算）。② 高考段建库首批：高中数理化各 120 题共 360 道真题改编难题（难度 3 级 216 / 4 级 108 / 5 级 36），覆盖导数与切线、定积分、直线与圆弦长、椭圆双曲线、解三角形、二项式定理、平抛与机械能、动量守恒、开普勒定律、电磁感应、变压器、物质的量、稀释与浓度、pH、氧化还原电子转移、电解、反应热、平衡转化率、有机燃烧耗氧等高考核心题型，构建期公式交叉验算。')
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
