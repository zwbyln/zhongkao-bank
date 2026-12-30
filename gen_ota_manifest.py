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

VERSION = '2.73'
BUILD = 87  # 与 APK versionCode 一致（v2.49→63、…、v2.67→81、v2.68→82、v2.69→83、v2.70→84、v2.71→85、v2.72→86、v2.73→87）
NOTE = ('2.73 彻底解决「滑块不动、只改读数」：'
       '① 修正球面正交投影的自转轴方向（此前赤道竖画、经线横画），精致地球与全部地球模型方向恢复正常；'
       '② 重做「地球仪上的经纬线」：显现比例逐条显现经线/纬线并标注度数、经线半圆与纬线圆圈侧俯视对照，'
       '旋转滑块实时改变视角；「经纬网定位」加坐标投影辅助线与 20°W/160°E 半球分界；'
       '③ 重做「开花与传粉」：完整花结构（花瓣/花萼/花药/花丝/柱头/花柱/子房/胚珠/蜜腺），'
       '自花传粉花粉路径与异花传粉蜜蜂携粉飞行全过程，附虫媒花/风媒花对比；'
       '④ 补回 v2.72 覆盖后丢失参数联动的 7 个地图气候模型（世界气候位置高亮、中国阶梯海拔剖面、'
       '气候分布点、夏季风推进、人口密度点、积温刻度、降水蒸发对比）；'
       '⑤ 为 146 个「只改读数/仅变色」滑块建立参数驱动图形响应引擎：沿原图箭头正向投放密度与速度随参数变化的粒子、'
       '标题栏实时显示参数与 calc 关联量，328 模型实测 0 死滑块、0 静态、0 SVG/NaN/溢出错误。')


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
