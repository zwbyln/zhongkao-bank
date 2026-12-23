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

VERSION = '2.57'
BUILD = 71  # 与 APK versionCode 一致（v2.49→63、v2.50→64、v2.51→65、v2.52→66、v2.53→67、v2.54→68、v2.55→69、v2.56→70、v2.57→71）
NOTE = ('2.57 修复生物 / 地理公式页点击报错并补全通法卡：'
        '① 根因：v2.56 注入的生物、地理 30+30 条卡片只有 name/group/body，缺 steps/tip，'
        '点开「生物公式 / 地理公式」时 formulaCardHtml 读 f.steps.map 抛 TypeError，'
        '因事件委托吞掉异步异常，页面静默停在上一科；现给渲染层加字段兜底，'
        '任何学科卡缺 steps/tip 都不会再整页渲染失败；'
        '② 生物、地理没有数理化那种成体系的纯计算式，但有公认的定量公式与判据/答题程序：'
        '重做为 生物 39 张 + 地理 39 张标准分步卡（去重、逐条核对教材），'
        '生物含净光合=总光合−呼吸、标志重捕 N≈M×n/m、能量传递效率 10%~20%、'
        '分离比 3:1 与 9:3:3:1、碱基互补、DNA 复制计数、J/S 型增长等；'
        '地理含地方时/区时、正午太阳高度 H=90°−|φ−δ|、昼长、日界线、比例尺、'
        '陡崖相对高度 (n−1)d≤ΔH<(n+1)d、气温垂直递减 0.6℃/100m、人口自然增长率等；'
        '其余为实验原则、遗传推断、气候判读、区位分析等采分点卡；'
        '③ 公式页与详情弹窗补上生物/地理说明，回归 25 项新测试 + 34 项旧测试全通过、0 JS 异常。'
        '说明：动画仍为本地 SVG 现画，不联网、不耗流量。')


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
