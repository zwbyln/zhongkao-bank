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

VERSION = '2.36'
BUILD = 50  # 与 APK versionCode 一致
NOTE = ('2.36 学期公式汇总 + 七科学科栏 + 题庄全学科下题：'
        '①公式板块新增「按学期的常用公式汇总」——数学 54 条覆盖七上到九下六学期、物理 31 条（八上起）、'
        '化学 15 条（九上起），每条给公式/定理、表达式和「什么时候用·易错点」，可跨学期搜索，'
        '并可一键切回原有解题通法卡；公式页学科栏补齐数理化，七科齐列。'
        '②修复顶部学科栏：加了数理化后七科在窄屏放不下、又不能滑导致最后一科选不到——'
        '手机改两行（学科独占一行全宽）、平板可横滑，七科全部可见可点。'
        '③题庄「临时改范围」补齐全部七科（语数英物化政史），不再把数理化/政治下成历史题；'
        '政治自动按题庄的「道德与法治」取题，下的题按真实学科归类并标注对应公式。'
        '\n——以下为 2.35 说明——\n'
        '2.35 通用刷题入口接入数理化题源：此前切到数学/物理/化学再点「练习」是空页——'
        '三科只有「母题」页能练。现在把 97 个母题的 566 道变式（数学 277 / 物理 159 / 化学 130）'
        '转成标准四选一，并入通用题库：练习页真正抽得到题，还一并接上间隔复习、错题池、错因本、'
        '薄弱点专攻、中考题型配额、题型筛选和「举一反三」。答案正确性由母题的反向构造保证'
        '（先定答案再造题），干扰项取同母题其它变式的结论，判分不依赖解析文字；'
        '答后逐项展开通法步骤、记数理化专属错因（公式用错/符号出错/单位遗漏等）；'
        '数学物理化学的公式页也从空白变成 46/24/19 张通法卡。'
        '\n——以下为 2.34 说明——\n'
        '2.34 母题按行业标杆扩充 + 诊断式对答案：①母题从 45 扩到 97 个（数学 46 / 物理 27 / 化学 24），'
        '变式池 476 道，对标行业标杆（数学 108 母题/27 专题、化学 97 母题/44 题型、物理 39 题型）覆盖核心考点；'
        '②对答案改为「诊断式」：先独立作答，再按通法步骤逐步自查，卡住的步骤只给思路提示 + 对应知识点，'
        '不直接堆答案；累计尝试多次才解锁参考答案，解锁后仍回看你卡在哪几步、哪个知识没掌握，'
        '卡点自动进薄弱点雷达；③母题跟学生身份走：按档案年级学期过滤，默认「同步模式」隐藏超纲母题、'
        '低年级标「基础回顾」排后、当前年级优先，需要系统复习可切「中考模式」看全部；'
        '④新增内容质量自动校验（答案反向验算 + 教材出处 + 代表性），教育内容更可信。'
        '\n——以下为 2.31 说明——\n'
        '词卡新增「联想记忆」：能拆的词给两截熟词（air + port，各带中文），'
        '具体名词配一个 emoji 当图像锚点，其余的词给三个问题让孩子自己编；'
        '写下的那一句存在档案里，复习时先看到自己的句子，说明页可一键复制整本联想。'
        '素材只做「原材料」不做现成故事：翻了 GitHub 上 6.4k star 的 CC BY-SA 单词书，'
        '1662 条「记忆辅助」抽样大半是「把 climb 和 climber 联系起来就记住了」这种循环解释，'
        '搬进来只会占地方，还带传染性协议；CC0 图库实测只有 25 张。'
        '所以只借方法、不搬文本，拆分规则也硬：拆出来的两截必须都是这孩子词表里的真词。'
        '审核时又抓出两处会教错的：breakfast 被拆成「休息 + 快速的」，'
        'accountant 被讲成「账户 + 蚂蚁」，backward 成了「back + 病房」——'
        '词典义放到合成词里就偏了，这类给人工释义覆盖；词尾另标「表示人 / 表示朝…方向」。'
        '讲不通的 7 条（forbid、withdraw、fireworks 等）直接删掉。'
        '另外修了两处「看不见的错」：some- 类词（somebody = some + body）'
        '曾被注成「词尾，表示…的」，因为词尾表按字符串查，some 恰好也在里面——'
        '改成只认末段；「我的画面」保存时读的是全局当前词，孩子写好句子后'
        '若发生一次重绘，句子会拐到另一张词卡上，改成以输入框绑定的词为准。'
        '词表页同时多了「有联想」筛选（551 词）。'
        '2.31 再加「同一类」语义场：按你说的「看一个通一类」，学 January 就列二到十二月，'
        '学 red 就列 white / black / blue。10 个封闭场（颜色、月份、星期、数字、家庭、'
        '身体、天气、交通、食物、动物），125 词，成员逐条校验都在孩子词表里。'
        '不是裸列清单：每个场给看得见的抓手（月份对序数、天气名词加 y 变形容词），'
        '默认只露 6 个其余折叠——同类词一次全铺开有短期干扰，研究上说给语境和控制量能转负为正。'
        '跨场词按场给标签：orange 在颜色场是「橙色」、食物场是「柑橘」，'
        'plane 是「飞机」不是词典首义的「平面」。词表页有按场筛选，可跟学习状态叠加。')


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
