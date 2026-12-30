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

VERSION = '2.74'
BUILD = 88  # 与 APK versionCode 一致（v2.49→63、…、v2.67→81、v2.68→82、v2.69→83、v2.70→84、v2.71→85、v2.72→86、v2.73→87）
NOTE = ('2.74 全面精修动画真实性、参数控件与严谨表述（941 个模型全部可离线运行）：'
       '① 彻底取消假动画与死滑块：移除旧版在任意路径上硬塞流动圆点的伪粒子引擎，取消 6 个无效时间/冗余滑块，'
       '246 组参数改为明确的「二选一/多选一」选项按钮、24 个条件量改为开关，17 组非互斥滑块改为「是/否」开关，'
       '40 个过程类模型改为 2.4 秒自动阶段演示并配「定格某阶段 / 恢复自动播放」按钮，13 个无关滑块按当前模式自动显隐，'
       '199 个模型底部新增与滑块联动的精确量程标尺。'
       '② 点名模型重做：「板块碰撞与张裂」改为「陆陆碰撞 / 陆洋碰撞（俯冲）/ 张裂分离」三个互斥开关（三幅完全不同的剖面）；'
       '「城市聚落形成」严格划定 2 km×2 km＝4 km² 样区，滑块设几栋就精确画几栋，密度按 N÷4 精确计算并附 0.5 km 网格与比例尺。'
       '③ 约 60 个重点模型逐一具象重写：光合作用光补偿点与单位、呼吸酶 35 ℃ 最适高温变性曲线（纠正原 45 ℃ 最强错误）、'
       '蒸腾气孔开度随光照联动、自由/协助扩散有无通道蛋白、肾小管正常水重吸收 99% 且葡萄糖 100% 重吸收、激素 4 种靶器官切换、'
       '性状分离真随机抓取、样方法与标记重捕精确计数、能量流动守恒分配与传递效率、捕食模型洛特卡-沃尔泰拉方程数值解、'
       'PCR 阶段与 2^n 精确图标、显微镜视野 mm 直径与放大倍数反向关系、J 形增长不削平曲线并区分年增长量与瞬时速率、'
       '双杆安培力等大反向动量守恒、机械波行波传播与质点原地振动、电磁感应与交流电固定坐标量程等。'
       '④ 42 个模型建立严谨措辞修正表：补物理单位、补指数基准（如基准值 100）、标明模型相对值/估算值、区分精确画出的个数与经验近似；'
       '修复 5 个模型说明框粗体标签换行乱码、95 处化学说明框第二行溢出画布或字色失效、16 个模型 tspan 标签被转义成明文、'
       '膜磷脂渐变 id 拼写错误，全部模型图内文字统一转义并优化文字避让，预设按钮、互斥开关与条件显隐均已通过浏览器实测。')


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
