#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""汇总四科自建题生成器 → 全量校验 → 去重 → 注入 window.BANK / window.HS_BANK。"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from orig_common import validate, dump
import orig_junior_sci
import orig_senior_sci
import orig_junior_lib
import orig_senior_lib
import orig_boost

HTML = '/workspace/专项训练.html'


def extract_array(s, name):
    import re
    m = re.search(r'window\.' + name + r'\s*=\s*(\[)', s)
    assert m, '未找到 window.' + name
    i = m.end() - 1
    depth = 0
    j = i
    q = False
    while j < len(s):
        c = s[j]
        if q:
            if c == '\\':
                j += 1
            elif c == '"':
                q = False
        elif c == '"':
            q = True
        elif c in '[{':
            depth += 1
        elif c in ']}':
            depth -= 1
            if depth == 0:
                break
        j += 1
    return i, j + 1, json.loads(s[i:j + 1])


def main():
    items = (orig_junior_sci.B.items + orig_senior_sci.BANK.items +
             orig_junior_lib.BANK.items + orig_senior_lib.BANK.items +
             orig_boost.BANK.items)
    print('五生成器合计:', len(items))
    s = open(HTML, encoding='utf-8').read()
    out = {}
    for name in ('BANK', 'HS_BANK'):
        i, j, arr = extract_array(s, name)
        out[name] = (i, j, arr)
        print('现有 window.%s:' % name, len(arr))

    # 全局去重：id 与指纹（题干哈希）双重，包含生成器之间的重复
    ids = {q['id'] for _, _, arr in out.values() for q in arr}
    sigs = {q.get('question_fingerprint') for _, _, arr in out.values() for q in arr}
    add_j, add_s = [], []
    for q in items:
        if q['id'] in ids or q.get('question_fingerprint') in sigs:
            continue
        ids.add(q['id'])
        sigs.add(q['question_fingerprint'])
        (add_j if q['stage'] == '初中' else add_s).append(q)
    validate(add_j + add_s)
    print('新增初中题:', len(add_j), '| 新增高中题:', len(add_s))

    # 必须按位置从后往前替换，否则前面的插入会使后面数组的下标失效
    for name, added in sorted([('BANK', add_j), ('HS_BANK', add_s)],
                              key=lambda x: out[x[0]][0], reverse=True):
        i, j, arr = out[name]
        if not added:
            continue
        merged = arr + added
        s = s[:i] + json.dumps(merged, ensure_ascii=False, separators=(',', ':')) + s[j:]
    open(HTML, 'w', encoding='utf-8').write(s)
    # 备份主文件中全部自建题（历史 + 本次新增），避免只留增量
    all_self = [q for _, _, arr in out.values() for q in arr
                if q.get('source') == '自建 · 教研编写（知识点逐点覆盖）']
    dump(all_self + add_j + add_s)
    print('注入完成：BANK %d → %d，HS_BANK %d → %d，内置合计 %d' %
          (len(out['BANK'][2]), len(out['BANK'][2]) + len(add_j),
           len(out['HS_BANK'][2]), len(out['HS_BANK'][2]) + len(add_s),
           len(out['BANK'][2]) + len(out['HS_BANK'][2]) + len(add_j) + len(add_s)))


if __name__ == '__main__':
    main()
