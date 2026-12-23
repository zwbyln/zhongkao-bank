#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""自建原始题公共构造器：统一字段、唯一正确答案、四选项互异、逐项解析、知识点标签。

所有题目均为教研编写，不取自任何第三方题库；输出只追加进 window.BANK（初中）
与 window.HS_BANK（高中），不改动原有引擎逻辑。
"""
import hashlib
import json
import os
from fractions import Fraction

PREFIX = {
    'chinese': 'OC', 'math': 'OM', 'english': 'OE', 'physics': 'OP',
    'chemistry': 'OH', 'biology': 'OB', 'politics': 'OZ',
    'history': 'OL', 'geography': 'OG',
}
LABEL = {
    'chinese': '语文', 'math': '数学', 'english': '英语', 'physics': '物理',
    'chemistry': '化学', 'biology': '生物', 'politics': '政治',
    'history': '历史', 'geography': '地理',
}
SOURCE = '自建 · 教研编写（知识点逐点覆盖）'

# 与前端 PRACTICE_TYPES 严格对齐，保证每道题都能被对应题型筛选命中
GENRES = {
    'chinese': {'基础运用', '记叙文', '散文', '说明文', '议论文', '文言文', '非连续性文本'},
    'history': {'历史材料', '历史选择', '历史时序排序'},
    'english': {'阅读理解', '完形填空', '语法填空', '语法单选', '词汇辨析', '情景交际', '句子理解'},
    'politics': {'政治单选', '政治材料', '情境探究'},
    'chemistry': {'化学基本概念', '化学计算', '化学实验与推断', '溶液与酸碱盐',
                  '物质的量与离子', '氧化还原与电化学', '速率与平衡', '有机化学', '物质结构'},
    'math': {'数与代数', '函数', '图形与几何', '统计与概率',
             '集合与逻辑', '函数与导数', '三角与向量', '数列', '立体几何', '解析几何', '概率统计'},
    'physics': {'力学', '电学', '热学', '光学', '声学',
                '运动与力', '功与能动量', '电场与电路', '磁场与电磁感应', '振动与波'},
    'biology': {'细胞与代谢', '遗传与进化', '稳态与调节', '生态与环境'},
    'geography': {'地球与地图', '自然地理', '人文地理', '区域发展'},
}

FORMULA_DEFAULT = {
    'chinese': '审题干指向 → 回文本/教材依据定位 → 逐项核对（警惕无中生有、张冠李戴）',
    'math': '读题定已知 → 选公式或定理 → 代入求解 → 核对范围与单位',
    'english': '先判考点（时态/从句/非谓语/词义）→ 再定形式 → 代入全句验证',
    'physics': '定对象 → 画过程与受力 → 选规律 → 统一单位代入验算',
    'chemistry': '写对化学式/方程式 → 找已知量 → 按守恒或比例求解 → 验算',
    'biology': '先定结构与过程 → 再套教材概念/规律 → 逐项排除绝对化表述',
    'politics': '审设问主体 → 回教材原理或法律依据定位 → 逐项核对（警惕绝对化、主体错位）',
    'history': '定时空 → 抓材料关键词 → 回教材史实核对 → 排除时空错位与过度推断',
    'geography': '定位置与尺度 → 判要素（气候/地形/水文/人文）→ 析因果 → 逐项核对',
}

TRAPS = ['概念混淆', '以偏概全', '因果倒置', '条件遗漏', '时空错位', '计算失误']


class OriginalBank:
    def __init__(self):
        self.items = []
        self.seen = set()
        self.ids = set()

    def add(self, stage, subject, grade, genre, point, stem, correct, distractors,
            formula=None, explain=None, analyses=None, difficulty=2,
            term=None, scope=None, memory_type=None, trap=None, passage=''):
        assert stage in ('初中', '高中'), stage
        assert subject in PREFIX, subject
        assert genre in GENRES[subject], '非法 genre: %s/%s' % (subject, genre)
        stem = str(stem).strip()
        correct = str(correct).strip()
        distractors = [str(d).strip() for d in distractors]
        assert stem and correct and isinstance(distractors, (list, tuple)), '题干或选项不完整: ' + stem[:40]
        # 数值型模板偶有干扰项撞车，自动补唯一数值，保证四选项互异
        uniq = []
        for d in distractors:
            if d and d != correct and d not in uniq:
                uniq.append(d)
        k = 1
        while len(uniq) < 3:
            cand = None
            try:
                v = Fraction(correct)
                for delta in (k, -k, 2 * k, -2 * k, 3 * k, -3 * k):
                    t = str(v + delta)
                    if t != correct and t not in uniq:
                        cand = t
                        break
            except (ValueError, ZeroDivisionError):
                pass
            if cand is None:
                cand = '%s（错项%d）' % (correct, k)
            uniq.append(cand)
            k += 1
        distractors = uniq[:3]
        opts_text = [correct] + distractors
        assert len(set(opts_text)) == 4, '四选项必须互不相同: ' + stem[:50]
        sig = (stage + '#' + subject + '#' + stem).strip()
        assert sig not in self.seen, '题目重复: ' + stem[:50]
        self.seen.add(sig)

        traps = [trap] if trap else TRAPS
        opts = [{'key': 'ABCD'[i], 'text': t, 'is_correct': (i == 0),
                 'trap_type': None if i == 0 else traps[(i - 1) % len(traps)],
                 'option_analysis': (explain if i == 0 and explain else
                                     (analyses[i - 1] if analyses and i - 1 < len(analyses) and analyses[i - 1]
                                      else ('正确项。' if i == 0 else '偏离题设条件或教材结论，不是本题答案。')))}
                for i, t in enumerate(opts_text)]
        idx = len(self.items) + 1
        qid = 'O%s%s%04d' % (PREFIX[subject], 'J' if stage == '初中' else 'S', idx)
        assert qid not in self.ids
        self.ids.add(qid)
        item = {
            'id': qid,
            'source': SOURCE,
            'subject': subject,
            'stage': stage,
            'grade': grade,
            'genre': genre,
            'content_scope': scope if scope is not None else (point if subject == 'history' else None),
            'memory_type': memory_type if memory_type is not None else ('concept' if subject == 'history' else None),
            'mode': 'single',
            'stem': stem,
            'passage': passage,
            'options': opts,
            'points': [],
            'formula_ref': formula or FORMULA_DEFAULT[subject],
            'total_score': 2,
            'reference_answer': correct,
            'time_anchor': None,
            'tags': ['自建', stage, LABEL[subject], point],
            'difficulty': difficulty,
            'difficultyWhy': '考查「%s」的核心概念、条件辨析与规范表达。' % point,
            'question_fingerprint': hashlib.sha256(stem.encode('utf-8')).hexdigest()[:12],
        }
        if term:
            item['term'] = term
        self.items.append(item)
        return item

    def __len__(self):
        return len(self.items)


def validate(items):
    """全量校验：唯一 id、唯一答案、四选项互异、解析非空、genre 合法、字段齐全。"""
    ids, sigs = set(), set()
    for q in items:
        assert q['id'] not in ids, '重复 id ' + q['id']
        ids.add(q['id'])
        assert q['source'] == SOURCE
        assert q['genre'] in GENRES[q['subject']]
        assert q['mode'] == 'single' and q['stem']
        opts = q['options']
        assert len(opts) == 4
        assert len({o['text'] for o in opts}) == 4, '选项重复 ' + q['id']
        assert sum(1 for o in opts if o['is_correct']) == 1, '答案不唯一 ' + q['id']
        assert q['reference_answer'] == next(o['text'] for o in opts if o['is_correct'])
        assert all(o['option_analysis'] and len(o['option_analysis']) >= 4 for o in opts), '解析缺失 ' + q['id']
        assert q['formula_ref'] and q['question_fingerprint']
        sig = q['question_fingerprint']
        assert sig not in sigs, '指纹重复 ' + q['id']
        sigs.add(sig)
    return len(items)


def dump(items, out='/workspace/上传到GitHub/bank/orig_bank.json'):
    validate(items)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(items, f, ensure_ascii=False, separators=(',', ':'))
    print('自建题总数:', len(items), '→', out)
    return items
