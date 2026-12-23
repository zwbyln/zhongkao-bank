#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""高中衔接题库公共构造器：统一字段、唯一答案与结构校验。"""
import hashlib

SUBJECT_PREFIX = {
    'chinese': 'HSC', 'math': 'HSM', 'english': 'HSE', 'physics': 'HSP',
    'chemistry': 'HSH', 'biology': 'HSB', 'politics': 'HSZ',
    'history': 'HSL', 'geography': 'HSG',
}
SUBJECT_LABEL = {
    'chinese': '语文', 'math': '数学', 'english': '英语', 'physics': '物理',
    'chemistry': '化学', 'biology': '生物', 'politics': '政治',
    'history': '历史', 'geography': '地理',
}
FORMULA_DEFAULT = {
    'chinese': '审题干指向 → 回文本/教材依据定位 → 逐项核对（警惕无中生有、张冠李戴）',
    'math': '读题定已知 → 选公式或定理 → 代入求解 → 核对单位与范围',
    'english': '先判考点（时态/从句/非谓语/词义）→ 再定形式 → 代入全句验证',
    'physics': '定对象 → 画过程与受力 → 选规律 → 统一单位代入验算',
    'chemistry': '写对化学式/方程式 → 找已知量 → 按守恒或比例求解 → 验算',
    'biology': '先定结构与过程 → 再套教材概念/规律 → 逐项排除绝对化表述',
    'politics': '审设问主体 → 回教材原理或法律依据定位 → 逐项核对（警惕绝对化、主体错位）',
    'history': '定时空 → 抓材料关键词 → 回教材史实核对 → 排除时空错位与过度推断',
    'geography': '定位置与尺度 → 判要素（气候/地形/水文/人文）→ 析因果 → 逐项核对',
}


class Bank:
    def __init__(self, subject):
        assert subject in SUBJECT_PREFIX, subject
        self.subject = subject
        self.items = []
        self.seen = set()

    def add(self, stem, correct, distractors, genre, scope, explain,
            formula=None, grade='高一', difficulty=2, why='', analysis=None, trap=None):
        """correct/distractors 为四个互不相同的字符串；explain 是正确项解析。"""
        options = [(correct, True, None, explain)]
        traps = trap or ['概念混淆', '以偏概全', '因果倒置']
        for i, d in enumerate(distractors):
            assert d != correct, '干扰项与正确答案重复: ' + stem[:40]
            options.append((d, False, traps[i % len(traps)],
                            analysis[i] if analysis and i < len(analysis)
                            else '该选项偏离题设条件或教材结论，不是本题答案。'))
        assert len(options) == 4, '必须 4 个选项'
        assert len({o[0] for o in options}) == 4, '选项文本必须互不相同'
        sig = (self.subject + '#' + stem).strip()
        assert sig not in self.seen, '题目重复: ' + stem[:40]
        self.seen.add(sig)
        idx = len(self.items) + 1
        qid = '%s%03d' % (SUBJECT_PREFIX[self.subject], idx)
        opts = [{'key': 'ABCD'[i], 'text': t, 'is_correct': ok,
                 'trap_type': tp, 'option_analysis': an}
                for i, (t, ok, tp, an) in enumerate(options)]
        self.items.append({
            'id': qid,
            'source': '内置 · 教研编写（初升高衔接 / 高一核心）',
            'subject': self.subject,
            'stage': '高中',
            'grade': grade,
            'genre': genre,
            'content_scope': scope,
            'memory_type': 'concept',
            'mode': 'single',
            'stem': stem,
            'passage': '',
            'options': opts,
            'points': [],
            'formula_ref': formula or FORMULA_DEFAULT[self.subject],
            'total_score': 2,
            'reference_answer': correct,
            'time_anchor': None,
            'tags': ['内置', '高中衔接', SUBJECT_LABEL[self.subject], scope],
            'difficulty': difficulty,
            'difficultyWhy': why or '考查%s的核心概念与条件辨析。' % scope,
            'question_fingerprint': hashlib.sha256(stem.encode('utf-8')).hexdigest()[:12],
        })
    def __len__(self):
        return len(self.items)
