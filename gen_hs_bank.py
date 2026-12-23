#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""汇总高中衔接题库并内嵌进单文件 HTML。"""
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
import hs_math, hs_physics, hs_chemistry, hs_bio_en
import hs_chinese_politics, hs_history_geo

HTML = os.path.abspath(os.path.join(ROOT, '..', '专项训练.html'))
OUT = os.path.join(ROOT, 'bank', 'hs_bank.json')
INLINE = os.path.join(ROOT, 'bank', 'hs_bank.inline.js')

# 与 HTML 中 PRACTICE_TYPES 的 genre 对齐
VALID_GENRE = {
    'chinese': {'记叙文', '散文', '议论文', '文言文', '非连续性文本'},
    'math': {'数与代数', '函数', '图形与几何', '统计与概率', '集合与逻辑', '函数与导数',
             '三角与向量', '数列', '立体几何', '解析几何', '概率统计'},
    'english': {'阅读理解', '完形填空', '语法填空', '语法单选', '词汇辨析', '情景交际', '句子理解'},
    'physics': {'力学', '电学', '热学', '光学', '声学', '运动与力', '功与能动量',
                '电场与电路', '磁场与电磁感应', '振动与波'},
    'chemistry': {'化学基本概念', '化学计算', '化学实验与推断', '溶液与酸碱盐',
                  '物质的量与离子', '氧化还原与电化学', '速率与平衡', '有机化学', '物质结构'},
    'biology': {'细胞与代谢', '遗传与进化', '稳态与调节', '生态与环境'},
    'politics': {'政治单选', '政治材料', '情境探究'},
    'history': {'历史材料', '历史选择', '历史时序排序'},
    'geography': {'地球与地图', '自然地理', '人文地理', '区域发展'},
}


def main():
    parts = [
        hs_math.gen(), hs_physics.gen(), hs_chemistry.gen(),
        hs_bio_en.gen_biology(), hs_bio_en.gen_english(),
        hs_chinese_politics.gen_chinese(), hs_chinese_politics.gen_politics(),
        hs_history_geo.gen_history(), hs_history_geo.gen_geography(),
    ]
    items = [q for part in parts for q in part.items]
    ids, sigs = set(), set()
    for q in items:
        assert q['id'] not in ids, 'ID 重复 ' + q['id']
        ids.add(q['id'])
        assert q['stage'] == '高中' and q['grade'] in ('高一', '高二', '高三'), q['id']
        assert q['genre'] in VALID_GENRE[q['subject']], (q['id'], q['genre'])
        assert q['mode'] == 'single' and len(q['options']) == 4, q['id']
        assert sum(1 for o in q['options'] if o['is_correct']) == 1, q['id']
        assert q['reference_answer'] == next(o['text'] for o in q['options'] if o['is_correct']), q['id']
        assert len({o['text'] for o in q['options']}) == 4, q['id']
        assert all(o['option_analysis'].strip() for o in q['options']), q['id']
        txt = json.dumps(q, ensure_ascii=False, allow_nan=False)
        assert 'undefined' not in txt, q['id']
        sig = (q['subject'], q['stem'])
        assert sig not in sigs, '题干重复 ' + q['id']
        sigs.add(sig)

    doc = {'version': '1.0.0', 'count': len(items), 'items': items}
    raw = json.dumps(doc, ensure_ascii=False, separators=(',', ':'))
    open(OUT, 'w', encoding='utf-8').write(raw)
    js = ('/* 高中衔接题库：内置九科，随页发布，离线可用 */\n'
          'window.HS_BANK = ' + json.dumps(items, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'window.BANK = (window.BANK || []).concat(window.HS_BANK);\n')
    open(INLINE, 'w', encoding='utf-8').write(js)

    s = open(HTML, encoding='utf-8').read()
    marker = 'window.BANK = (window.BANK || []).concat(window.PO_BANK, window.PO_AUTO_BANK);'
    assert marker in s, '找不到 PO_BANK 合并点'
    block_start = '/* 高中衔接题库：内置九科'
    if block_start in s:
        # 替换已有内嵌块（到下一个 </script> 前）
        i = s.index(block_start)
        j = s.index('</script>', i)
        s = s[:i] + js.rstrip() + '\n' + s[j:]
    else:
        s = s.replace(marker, marker + '\n' + js.rstrip(), 1)

    # 生物 / 地理是新接入学科，给公式页补对应通法卡（从题目公式字段去重生成）
    f_anchor = 'window.FORMULAS = window.FORMULAS || {};'
    assert f_anchor in s, '找不到 FORMULAS 定义点'
    f_js = []
    for sub in ('biology', 'geography'):
        cards, seen_f = [], set()
        for q in items:
            if q['subject'] != sub:
                continue
            key = (q['genre'], q['formula_ref'])
            if key in seen_f:
                continue
            seen_f.add(key)
            cards.append({'name': q['content_scope'], 'group': q['genre'],
                          'body': q['formula_ref']})
        f_js.append('window.FORMULAS.%s = %s;' % (sub, json.dumps(cards, ensure_ascii=False, separators=(',', ':'))))
    if 'window.FORMULAS.biology = ' not in s:
        s = s.replace(f_anchor, f_anchor + '\n' + '\n'.join(f_js), 1)
    open(HTML, 'w', encoding='utf-8').write(s)

    print('高中衔接题库合计', len(items), '道 ·', len(raw), '字节')
    print('学科分布', dict(Counter(q['subject'] for q in items)))
    print('年级分布', dict(Counter(q['grade'] for q in items)))
    print('题型分布', dict(Counter(q['genre'] for q in items)))


if __name__ == '__main__':
    main()
