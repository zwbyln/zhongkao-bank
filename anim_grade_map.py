#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""为全部互动动画模型生成「科目 × 学段 × 年级」归类表，供 ANIMLIB 与测试共用。

归类依据：模型 id 前缀（jm/jc/chem-j/chem-h/chem-s/phy-j/phy-s/phy-m/m99/math99）+ 教材知识点首次出现学段。
规则保持显式、可审计；不修改任何动画模型本身的注册代码。
"""
import json
import re

GRADES = [
    ('g7', '七年级', 'junior'),
    ('g8', '八年级', 'junior'),
    ('g9', '九年级', 'junior'),
    ('h1', '高一', 'senior'),
    ('h2', '高二', 'senior'),
    ('h3', '高三', 'senior'),
]
GRADE_NAME = {k: v for k, v, _ in GRADES}
GRADE_STAGE = {k: s for k, _, s in GRADES}

# 基础物理 28 个（无编号的 phy-*）：按教材归属
PHY_BASE = {
    'phy-buoyancy': 'g8', 'phy-density': 'g8', 'phy-press': 'g8', 'phy-lever': 'g8',
    'phy-lens': 'g8', 'phy-speed': 'g8', 'phy-reflect': 'g8', 'phy-pulley': 'g8',
    'phy-measure-density': 'g8', 'phy-mirror': 'g8', 'phy-refract': 'g8', 'phy-balance': 'g8',
    'phy-ohm': 'g9', 'phy-heat': 'g9', 'phy-circuit': 'g9', 'phy-power': 'g9',
    'phy-osted': 'g9', 'phy-magnet': 'g9', 'phy-motor': 'g9',
    'phy-uvat': 'h1', 'phy-projectile': 'h1', 'phy-kinetic': 'h1', 'phy-mech-conserve': 'h1',
    'phy-momentum': 'h2', 'phy-shm': 'h2', 'phy-closed-circuit': 'h2',
    'phy-faraday': 'h2', 'phy-ampere': 'h2', 'phy-ac': 'h2',
}

# 基础数学 18 个（math-*）
MATH_BASE = {
    'math-pythagoras': 'g8', 'math-linear': 'g8', 'math-algebra': 'g8',
    'math-quad': 'g9', 'math-inverse': 'g9', 'math-chord': 'g9', 'math-similar': 'g9',
    'math-sector': 'g9', 'math-quadratic': 'g9', 'math-trig': 'g9',
    'math-solid': 'h1', 'math-vector': 'h1',
    'math-derivative': 'h2', 'math-sequence': 'h2', 'math-combinatorics': 'h2',
    'math-probability': 'h2', 'math-conic': 'h2', 'math-extrema': 'h2',
}

# 初中数学 22 个（jm-*）
JM_GRADE = {
    'jm-numberline': 'g7', 'jm-linear-eq': 'g7', 'jm-linear-system': 'g7',
    'jm-inequality': 'g7', 'jm-coordinates': 'g7', 'jm-parallel-lines': 'g7',
    'jm-triangle': 'g7', 'jm-probability': 'g7',
    'jm-congruent': 'g8', 'jm-isosceles': 'g8', 'jm-factorize': 'g8',
    'jm-fraction': 'g8', 'jm-radical': 'g8', 'jm-parallelogram': 'g8',
    'jm-special-quad': 'g8', 'jm-midline': 'g8', 'jm-triangle-lines': 'g8',
    'jm-inscribed-angle': 'g9', 'jm-circle-position': 'g9', 'jm-trig-def': 'g9',
    'jm-height-measure': 'g9', 'jm-vieta': 'g9',
}

# 基础化学 13 个（che-*）
CHE_GRADE = {
    'che-sol': 'g9', 'che-electrolysis': 'g9', 'che-burn': 'g9', 'che-solubility': 'g9',
    'che-ph': 'g9', 'che-conserve': 'g9', 'che-metal': 'g9',
    'che-gas-laws': 'h2', 'che-gas-eq': 'h2', 'che-equilibrium': 'h2',
    'che-ionization': 'h2', 'che-cell': 'h2', 'che-hess': 'h2',
}

# 高中数学模型（m99-* / math99-*）：按主题模块对应必修/选择性必修
def m99_grade(mid):
    if mid.startswith('m99-solid-views') or mid in (
        'm99-solid-net', 'm99-solid-section', 'm99-solid-rotation'
    ):
        return 'g7'   # 三视图、展开图、截面、旋转体（初中几何，高中衔接）
    if mid.startswith('m99-solid-') or mid.startswith('m99-analytic-'):
        return 'h1'   # 立体几何初步、直线与圆（必修二）
    if mid == 'm99-set-venn':
        return 'h1'
    if mid.startswith('m99-func-') or mid.startswith('m99-trig-') or mid.startswith('m99-seq-'):
        return 'h1'   # 函数、三角函数、数列（必修一/二）
    if mid.startswith('m99-deriv-') or mid.startswith('m99-prob-') or mid.startswith('m99-misc-'):
        return 'h2'   # 导数、概率统计、计数与不等式（选必一/二/三）
    if mid.startswith('math99-g0') or mid.startswith('math99-g1'):
        return 'h2'   # 函数、三角、向量压轴
    if mid.startswith('math99-g2') or mid.startswith('math99-g3'):
        return 'h2'   # 数列、解析几何
    if mid.startswith('math99-g4') or mid.startswith('math99-g5'):
        return 'h1'   # 解析几何基础、立体几何
    if mid.startswith('math99-g6'):
        return 'h2'   # 不等式、平面几何综合
    if mid.startswith('math99-g7') or mid.startswith('math99-g8') or mid.startswith('math99-g9'):
        return 'h3'   # 综合压轴：函数导数、解析几何、动点轨迹、数形结合
    if mid.startswith('math99-'):
        return 'h2'
    return None


def phy_junior_grade(num):
    """phy-jNN：人教版初中物理章节归属。"""
    if 1 <= num <= 20 or 22 <= num <= 41 or 42 <= num <= 78:
        # 力学、声、光、物态、质量密度、压强浮力、功与简单机械 → 八年级
        return 'g8'
    if 82 <= num <= 106:
        # 内能、电路、电功率、电与磁 → 九年级
        return 'g9'
    return None


def phy_senior_grade(num):
    """phy-sNNN：人教版高中物理必修 / 选择性必修归属。"""
    if 3 <= num <= 78:
        # 运动学、相互作用、牛顿定律、抛体、圆周、天体、机械能 → 高一（必修一/二）
        return 'h1'
    if 79 <= num <= 95 or 101 <= num <= 133 or 143 <= num <= 167 or \
            201 <= num <= 226 or 308 <= num <= 312:
        # 动量、电场、电路、磁场、电磁感应、交流电、振动与波、光学 → 高二
        return 'h2'
    if 301 <= num <= 322:
        # 热学、原子物理、波粒二象性（选必三）→ 高三一轮
        return 'h3'
    return None


def grade_of(m):
    """返回 (grade_id, subject_id)；无法归类返回 (None, None)。"""
    mid = m['id']
    subs = m.get('subjects') or []
    sub = subs[0] if subs else None
    if mid in PHY_BASE:
        return PHY_BASE[mid], 'physics'
    if mid in MATH_BASE:
        return MATH_BASE[mid], 'math'
    if mid in JM_GRADE:
        return JM_GRADE[mid], 'math'
    if mid in CHE_GRADE:
        return CHE_GRADE[mid], 'chemistry'
    if mid.startswith('jc-') or mid.startswith('chem-j-'):
        return 'g9', 'chemistry'   # 初中九年级化学
    if mid.startswith('chem-h1-') or mid.startswith('chem-h2-'):
        return 'h1', 'chemistry'   # 高中必修一、必修二
    if mid.startswith('chem-s1-') or mid.startswith('chem-s2-') or mid.startswith('chem-s3-'):
        return 'h2', 'chemistry'   # 高中选择性必修 1 / 2 / 3
    if mid.startswith('phy-j'):
        mt = re.match(r'^phy-j(\d+)', mid)
        return (phy_junior_grade(int(mt.group(1))) if mt else None), 'physics'
    if mid.startswith('phy-s'):
        mt = re.match(r'^phy-s(\d+)', mid)
        return (phy_senior_grade(int(mt.group(1))) if mt else None), 'physics'
    if mid.startswith('phy-m'):
        return 'h3', 'physics'   # 何连伟风格综合动态模型，高三压轴对标
    if mid.startswith('geo-j'):
        mt = re.match(r'^geo-j(\d+)', mid)
        return ('g7' if int(mt.group(1)) <= 35 else 'g8'), 'geography'
    if mid.startswith('geo-s'):
        mt = re.match(r'^geo-s(\d+)', mid)
        n = int(mt.group(1))
        return ('h1' if (n <= 36 or 45 <= n <= 66) else 'h2'), 'geography'
    if mid.startswith('bio-j'):
        mt = re.match(r'^bio-j(\d+)', mid)
        return ('g7' if int(mt.group(1)) <= 42 else 'g8'), 'biology'
    if mid.startswith('bio-s'):
        mt = re.match(r'^bio-s(\d+)', mid)
        return ('h1' if int(mt.group(1)) <= 63 else 'h2'), 'biology'
    if mid.startswith('m99-') or mid.startswith('math99-'):
        return m99_grade(mid), 'math'
    return None, sub


def build(path='/tmp/anim_all.json'):
    arr = json.load(open(path, encoding='utf-8'))
    out = {}
    missing = []
    for m in arr:
        g, s = grade_of(m)
        if not g:
            missing.append(m['id'])
        else:
            out[m['id']] = {'g': g, 's': s}
    return out, missing


if __name__ == '__main__':
    mp, missing = build()
    print('已归类', len(mp), '未归类', len(missing), missing[:20])
    subs = ('math', 'physics', 'chemistry', 'geography', 'biology')
    sname = {'math': '数学', 'physics': '物理', 'chemistry': '化学', 'geography': '地理', 'biology': '生物'}
    matrix = {g: {s: 0 for s in subs} for g, _, _ in GRADES}
    for v in mp.values():
        matrix[v['g']][v['s']] += 1
    for gid, name, stage in GRADES:
        r = matrix[gid]
        print('%-4s %-4s %s  合计 %3d' % (
            name, stage, '  '.join('%s %3d' % (sname[s], r[s]) for s in subs), sum(r.values())))
    tot = {s: sum(matrix[g][s] for g, _, _ in GRADES) for s in subs}
    print('总计:', tot, '全部', sum(tot.values()))
