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

VERSION = '2.76'
BUILD = 90  # 与 APK versionCode 一致（…、v2.74→88、v2.75→89）
NOTE = ('2.76 新增「反推挑战」学习层（L2 反推：给读数倒推参数，从看懂到会用）：'
       '① 63 个数理化高频母题模型（物 36 / 数 23 / 化 4）× 每模型 6 实例 = 378 道挑战题，'
       '覆盖密度、欧姆定律、浮力、杠杆、滑轮组、机械效率、电功率、焦耳定律、闭合电路、'
       '平抛、竖直上抛、动量、法拉第、交流电有效值、盖斯定律、气体状态方程、电离度、'
       '中和过量计算、勾股、弧长、判别式、等差等比求和、排列组合、期望、条件概率、'
       '全概率、离心率、两点距离、定积分面积等高频考点。'
       '② 答案全部取自模型 calc 输出，与动画读数严格一致；构建期逐题 calc 复算 378/378 通过。'
       '③ 两步挑战流程：先归类（这题套哪个母题模型，4 选 1）再反推（填数字验算），'
       '三级提示逐级解锁，答对/答错均展示完整解题路径与公式；'
       '提交后可一键「对照模型」用该题参数快照打开动画验证。'
       '④ 连对计数、累计正确率、5/10 连对徽章存本地；入口在动画查看器侧栏与动画库页。'
       '全部改动经 941 模型 0 报错、4 套回归 140 项断言与浏览器全流程实测。')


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
