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

VERSION = '2.54'
BUILD = 68  # 与 APK versionCode 一致（v2.49→63、v2.50→64、v2.51→65、v2.52→66、v2.53→67、v2.54→68）
NOTE = ('2.54 政治题汇入可见题库 + 时政自动采集与 App 端自动同步：'
        '① 修复政治题「一直不涨」根因：远端 all.json 已有 341 道道德与法治真题，'
        '但客户端归一化白名单漏了 politics，全部被当成 chinese 入库；'
        '现补上政治学科白名单、独立指纹域、政治题型（单选/材料/情境探究）、'
        '教材通法公式、年级归一（「八年级」「高一下」等），并修正内置 PO 题 15 道年级写法；'
        '新增 341 道真题内置快照，默认可见政治题 90→431 道，远端同步按指纹去重零重复；'
        '② 修复时政「APP 一直获取不到」三层断点：工作流原先只提醒不采集→改为每日从中国政府网'
        '官方接口自动采集事件型时政（标题/摘要/链接原文照录，考点与设问用审核过的教材通法模板，'
        '同事件去重、正文过短过滤），现有 26→35 条；远端包原先未推送→随本次同步上线；'
        '客户端原先只手动点按钮才同步→新增开机静默同步（20 小时节流、多镜像并发取最全版）；'
        '③ 回归关卡：8 套测试全绿（32/35/44/237/34/18/17/3/22），'
        '政治题同步去重 0 重复，时政静默同步实测通过，页面加载 0 JS 错误。'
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
