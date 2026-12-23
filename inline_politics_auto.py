#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 bank/all.json 中自动采集的道德与法治真题沉淀为内置可见题库快照。

为什么需要这一步：
  工作流每天采集到的 TZ 政治真题已经进了远端 all.json，客户端自动同步修好后
  也能正确导入；但用户不点同步、或初次打开时仍只会看到内置 90 道 PO 题。
  把当前快照内嵌进 window.PO_AUTO_BANK，默认可见政治题立刻从 90 → 431，
  之后每天远端增量仍通过自动同步继续增长（按内容指纹去重，不会重复）。
"""
import argparse
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
HTML = os.path.abspath(os.path.join(ROOT, '..', '专项训练.html'))
ALL = os.path.join(ROOT, 'bank', 'all.json')
DROP = {'raw', 'grammar_group', 'grammar_point', 'difficultyWhy'}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--all', default=ALL, help='题库 all.json 路径')
    a = ap.parse_args()
    doc = json.load(open(a.all, encoding='utf-8'))
    tz = [q for q in doc['items']
          if q.get('subject') == 'politics' and str(q.get('id') or '').startswith('TZ')]
    slim = [{k: v for k, v in q.items() if k not in DROP} for q in tz]
    payload = json.dumps(slim, ensure_ascii=False, separators=(',', ':'))

    s = open(HTML, encoding='utf-8').read()
    block = ('/* 自动采集的道德与法治真题快照（来自 bank/all.json TZ-*，发布时沉淀）。'
             '与远端同步按内容指纹去重，不会重复入库。 */\n'
             'window.PO_AUTO_BANK = ' + payload + ';\n'
             'window.BANK = (window.BANK || []).concat(window.PO_BANK, window.PO_AUTO_BANK);')
    pat = re.compile(r'(?:/\* [^\n]*\*/\s*\n)?window\.PO_AUTO_BANK = .*?;\s*\n'
                     r'window\.BANK = \(window\.BANK \|\| \[\]\)\.concat\(window\.PO_BANK, window\.PO_AUTO_BANK\);', re.S)
    if pat.search(s):
        s = pat.sub(lambda _: block, s, count=1)
    else:
        anchor = 'window.BANK = (window.BANK || []).concat(window.PO_BANK);'
        if anchor not in s:
            raise SystemExit('找不到 PO_BANK 合并锚点')
        s = s.replace(anchor, block, 1)

    open(HTML, 'w', encoding='utf-8').write(s)
    print('内嵌道德与法治真题 %d 道 · %d 字节 → %s' % (len(slim), len(payload), HTML))


if __name__ == '__main__':
    main()
