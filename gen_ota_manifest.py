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

VERSION = '2.71'
BUILD = 85  # 与 APK versionCode 一致（v2.49→63、…、v2.67→81、v2.68→82、v2.69→83、v2.70→84、v2.71→85）
NOTE = ('2.71 精修地理与生物 3D 动画模型，统一升级伪 3D 原语：'
       '① 新增光照球体 sphere3（径向光照+大气辉光+背面虚线经纬网+大陆正确裁剪+夜半球晨昏线+地轴），'
       '13 个地球类模型与公转/四季/经纬网/时区等接入，球体立体感与昼夜/直射点/五带读数一致；'
       '② 新增深度排序双螺旋 helix3（前后遮挡+碱基横档+骨架节点）、剖切立体细胞 cell3、'
       '椭球细胞器 ellip3、公转轨道 orbit3，DNA/核酸/细胞膜/细胞核/有丝分裂/减数分裂/病毒/细菌等接入；'
       '③ 修复说明栏「左标签右值」值列越界与框体超画布问题，NOTE 文字跳过全局避让避免重叠，'
       '实测 3639 条文本 0 溢出；'
       '④ 941 模型全量扫描 0 畸形 SVG / 0 NaN / 0 空画布 / 0 死滑块 / 0 JS 报错，'
       '年级归类与动画库回归 81 项全部通过。')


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
