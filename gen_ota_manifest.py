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

VERSION = '2.75'
BUILD = 89  # 与 APK versionCode 一致（…、v2.73→87、v2.74→88）
NOTE = ('2.75 全量动态模型系统性修订（逐模型审计驱动、举一反三，非点名式精修）：'
       '① 全库 941 个模型逐个做「结构签名 diff + 三点探测 + 非整周期采样」量化审计，'
       '精确区分真死滑块（几何+样式+文字全不变）、只改文字、只改样式与周期性动画四类。'
       '② 静态假动画清零：232 个画面完全静止的地生/图表模型全部注入真实动态——'
       '136 个含方向箭头的模型（板块运动、气旋、季风环流、锋面、水循环、中心法则、激素分级调节、'
       '血糖/体温调节、发酵工程、冲积扇、泥石流等）由引擎解析箭头几何（线段+三角尖点配对），'
       '沿箭头方向注入恒速 34px/s 的流动圆点，方向绝不相反、自动跳过坐标轴与图例短箭头；'
       '其余 96 个结构图模型注入「自动导览 k/N」标签轮询高亮（跳过标题区、支持居中/右对齐锚点），'
       '叠加层与 v2.74 的统一画布变换共用同一坐标系。'
       '③ 死滑块处置 13 键：层数滑块真实裁剪组合体并联动三视图与块数统计、动滑轮重 G动 进公式实算、'
       '轻杆圆周半径 R 接临界速度读数；9 个仅在特定模式下才有意义的滑块（椭圆 b、几何概型位置、'
       '物距 u、质量 m、摩擦因数 μ、电流表内阻 Ra、偏振角 θ、光照时间、导轨质量）改为条件显隐，'
       '传送带质量 m 按物理事实（加速度与质量无关）直接移除。'
       '④ 严谨表述二轮扫描全库命中仅 1 处且为教材原文，无需修正。'
       '全部改动经 941 模型 0 报错、XML 全合法、4 套回归 140 项断言与浏览器交互实测。')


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
