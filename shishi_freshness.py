#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""时政内容新鲜度检查：给维护者一个「该补时政了」的提醒，不自动抓新闻。

为什么不自动抓：时政材料直接进政治科考试训练，表述必须与官方口径一致，
自动抓新闻会带来口径错误、断章取义、版权问题。所以内容是人工审核写入
gen_shishi.py 的，这里只做「健康检查」：
  · 时效条目里最新的日期距今超过 N 天 → 在 CI 摘要里提醒该补了；
  · 常青条目不计入（它们不随日期失效）。
维护者看到提醒后，照官方公开报道补 2—3 条、版本号 +1、重新 gen + inline。

用法：python3 shishi_freshness.py [--warn-days 45]
退出码永远是 0（提醒不是故障），只往 stdout 写给人看的话。
"""
import argparse
import json
import os
from datetime import datetime

BANK = os.path.join(os.path.dirname(__file__), 'bank', 'shishi.json')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--warn-days', type=int, default=45)
    a = ap.parse_args()

    if not os.path.exists(BANK):
        print('时政包不存在，跳过检查')
        return
    pack = json.load(open(BANK, encoding='utf-8'))
    items = pack.get('items') or []
    dated = [x for x in items if x.get('date') and not x.get('evergreen')]
    if not dated:
        print('没有时效条目，跳过检查')
        return
    latest = max(x['date'] for x in dated)
    try:
        age = (datetime.now() - datetime.strptime(latest, '%Y-%m-%d')).days
    except ValueError:
        print('最新条目日期格式异常：%s' % latest)
        return

    print('时政库 %s · 共 %d 条（时效 %d）' % (pack.get('version'), len(items), len(dated)))
    print('最新时效条目：%s（距今 %d 天）' % (latest, age))
    if age >= a.warn_days:
        print('::warning::时政内容已 %d 天未更新（阈值 %d 天）——请照官方公开报道补 2—3 条，'
              'gen_shishi.py 版本号末位 +1，再跑 gen_shishi.py + inline_shishi.py。'
              '这不是故障，是提醒维护者保持内容新鲜。' % (age, a.warn_days))
    else:
        print('内容新鲜度正常。')


if __name__ == '__main__':
    main()
