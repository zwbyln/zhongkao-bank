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

VERSION = '2.86'
BUILD = 100  # 与 APK versionCode 一致（…、v2.74→88、v2.75→89）
NOTE = ('2.86 模型挂载审核修复 + 几何题图系统：① 逐条审核 v2.84/85 挂载的 79 条模型映射，修复 4 处匹配问题（爬楼机械功率误挂电功率→取消；镁燃烧算质量改挂质量守恒；CO₂ 除杂改挂制取流程；金属活动性验证改挂盐溶液置换模型），补挂多边形内角和。② 全新题图系统：压轴几何/函数题配 17 张 SVG 题图（垂径弓形、抛物线、内切圆、影长相似、折叠、将军饮马、半角模型、辅助圆、隧道拱、俯角测高等，辅助线以虚线画出）；另建 5 个参数化题图生成器，按题干数值自动为主库 37 道几何题（垂径 7/扇形 8/影长 8/折叠 8/圆周角 6）实时出图。题图出现在压轴答题页、竞赛答题页与日常刷题页。这解决了「几何题全是文字题」的问题：题库结构上完全支持图形，此前只是缺少题图渲染层。')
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
