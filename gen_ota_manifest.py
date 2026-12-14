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

VERSION = '2.41'
BUILD = 55  # 与 APK versionCode 一致
NOTE = ('2.41 更新大模型预设：MiniMax Coding Plan（M Plan）2026-12 起全档位已支持 '
        'MiniMax-M4（旗舰）、MiniMax-M3.1-Flash 和 DeepSeek V4.1 Flash（DeepSeek Flash），'
        '而 APP 预设还停在 M2.5/M2.1（官方已逐步下线，报 404/2069）。'
        '现在默认模型改为 MiniMax-M4，并把新旗舰与两个 DeepSeek Flash 候选 ID（DeepSeek-V4.1-Flash / deepseek-flash）'
        '加进「模型」下拉；设置页那条过时的 MiniMax 提示也一并更新。'
        '点「拉取在线模型列表」拉到的真实 ID 现在会与预设合并（而非替换），'
        '新模型自动进来、当前选中的也不会丢。'
        '说明：/models 需带账号自己的订阅 Key（sk-cp-），Key 只存在手机里，'
        '所以两个 DeepSeek 候选哪个能用，以你账号拉取结果为准，报 404 就换另一个或手填。'
        '\n——以下为 2.40 说明——\n'
        '2.40 修「题库页点从网址下载题库仍连不上」：昨天只修了下面的「立即检查一次」，'
        '上面那个大按钮走的是另一条老路——裸 fetch 用户填的单一地址、还带自定义请求头（触发跨域预检），'
        '填 raw.githubusercontent.com 在国内一连不上就报「请确认中转已启动、平板与电脑在同一 WiFi」，'
        '可用户根本没用中转，纯属误导。现在这个按钮也接到修好的链路上：'
        '填了地址先试它，连不上自动降级到九个镜像（jsDelivr / gcore / gh-proxy …）+ gzip + 重试 + 墙钟预算；'
        '留空则直接走默认镜像。新增回归测试：raw 地址挂掉时按钮仍能从镜像下到题、请求里出现镜像地址、'
        '错误文案不再提「中转已启动」。'
        '\n——以下为 2.39 说明——\n'
        '2.39 修「题库不涨」和「拉题库老失败」两件事。'
        '①题库三天没涨的根因找到了，是两个 bug 叠在一起：'
        '发版脚本把 bank/all.json、meta.json、all.json.gz、scan_cursor.json 当源码推，'
        '本地那份停在 11-25 的 713 道，于是每次发版都把线上打回 713 道（12-09 已经有 967 道）、'
        '顺便把扫描游标清零；游标一清零，采集每组都从 offset 0 取同一批题，全是重复题，'
        '新增恒 0，于是永远走不进「提交」那一步，游标再也回不去——死锁。'
        '现在发版白名单剔除这四个生成物并在脚本里加了硬拦截，线上题库恢复到 967 道、游标修正；'
        '工作流也改了：某一轮哪怕 0 新增，也要把游标提交回去，只跳过合并。'
        '②拿题老失败：以前探不到 meta 就退回 3.2 MB 明文，一条超时换下一条，八条全超时；'
        '而且「整体预算」被当成「单条超时」，候选十几条时最坏等十几分钟。'
        '现在一律先要 gz（435 KB，只有明文 3.2 MB 的七分之一）、候选最多 4 条、按墙钟收工、'
        '单条线路首次连不上会自动重试一次，并记住上次能通的那条镜像下次排最前。'
        '失败提示也改了：会说清试了几条线路、用了多久。'
        '\n——以下为 2.38 说明——\n'
        '2.38 理科三件事：公式再审 + 学习方法 + AI 同类题修好，外带母题审计补强。'
        '①公式再审：逐条复算并修错——特殊角 cos30°/tan30° 的值写反了、'
        '反比例函数写成「横纵坐标＝k」（应为「之积」）、垂径定理卡写成「半弦²+r²」（应为「半弦²+弦心距²」）、'
        '欧姆定律/压强/功率/速度/中位线等一批题把除法取了整（10/11=0A、61/5=12Pa），'
        '还有一道超纲题（自由落体 h=½gt² 是高中内容）已换成「分段平均速度」。'
        '补全遗漏：物理补声现象、物态变化、牛顿第一定律与惯性、热机四冲程；'
        '化学补物质构成的奥秘、空气与氧气、水的组成与电解、碳和碳的氧化物、燃烧与灭火；数学补三视图。'
        '学期公式 102→112 条。新增算式审计脚本，639 条解析逐条重算，0 处不一致。'
        '②按实证研究改学习方式：公式页加「默写模式」——先遮住表达式自己回想，再点开对照，'
        '然后自评「记住了/没记牢」，可一键只看没记牢的（检索练习：一周后自测约 61%、重读约 40%，'
        'Roediger & Karpicke 2006）；理科审题门加「三遍审题」（问什么/条件抄全没/单位与状态），'
        '理科答完加「做完四问」复盘（核心模型/有用条件/切入第一步/易错点）。'
        '③理科 AI「再来三道同类题」修好：以前提示词只写了语文/英语/历史三支，数理化掉进语文分支，'
        '出的题又被强制改成语文科入库；现在有数理化专属提示词（同模型、同单位、先算后出选项），'
        '学科原样保留，「AI 出题」也一并支持理科。'
        '④母题审计：97→103 个母题（新增物质构成、空气与氧气、金属与酸、声现象、电磁波、二次函数图象），'
        '知识点覆盖数学 15/15、物理 13、化学 10 全部打满；变式 476→536 道、通用题库 566→627 道；'
        '修掉「干扰项是别的题结论、形状不一」「选项里塞推导过程」等问题，每个干扰项现在都带具体错法解析。'
        '\n——以下为 2.37 说明——\n'
        '2.37 理科公式复核补全 + 化学元素周期表：'
        '①逐条复核数理化 100+ 条公式并补全遗漏：数学补「多边形内角和/外角和」、物理补「滑轮与滑轮组」、'
        '化学把制氧方程式写完整（2KMnO₄→K₂MnO₄+MnO₂+O₂↑、2H₂O₂→2H₂O+O₂↑）；'
        '新增公式自动校验脚本，236 项（求根/韦达/判别式/勾股/特殊角/密度/欧姆/比热/质量分数/电子层等）反向验算全过。'
        '②化学公式页新增「元素周期表」视图：118 种元素齐全，标准 18 列 7 周期布局、镧系锕系单独两行，'
        '每格给原子序数/符号/中文名/相对原子质量，点开看电子层排布与类别，支持按中文名/符号/英文名/序数搜索。'
        '\n——以下为 2.36 说明——\n'
        '2.36 学期公式汇总 + 七科学科栏 + 题庄全学科下题：'
        '①公式板块新增「按学期的常用公式汇总」，可跨学期搜索，并可一键切回解题通法卡；'
        '②修复顶部学科栏：七科在窄屏放不下又不能滑，最后一科选不到——手机改两行、平板可横滑；'
        '③题庄「临时改范围」补齐全部七科，政治自动按题庄的「道德与法治」取题。'
        '\n——以下为 2.35 说明——\n'
        '2.35 通用刷题入口接入数理化题源：把母题变式转成标准四选一并入通用题库，'
        '接上间隔复习、错题池、错因本、薄弱点专攻、中考题型配额与「举一反三」。')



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
