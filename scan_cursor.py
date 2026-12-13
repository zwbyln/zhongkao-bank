#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""读写每组题庄顺序扫描的 offset 游标。

配合 tizhuang_fetch.py --offset 用：每天从上次位置往后取，系统性扫完题庄全池，
不再靠 random_order 碰运气（题库攒大后随机抽到的全是重复题，增长停滞）。

用法（在采集步骤里）：
    # 取某组当前 offset
    python3 scan_cursor.py get tb-yingyu-7        # 打印一个整数
    # 采集成功后推进该组游标 limit 道
    python3 scan_cursor.py advance tb-yingyu-7 25

游标文件 bank/scan_cursor.json 随题库一起提交到仓库，跨 run 保持。
"""
import json
import os
import sys

DEFAULT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bank', 'scan_cursor.json')


def load(path):
    try:
        d = json.load(open(path, encoding='utf-8'))
        return d.get('cursor') or {}
    except Exception:
        return {}


def save(path, cur):
    d = {
        'format': 'zx-trainer-scan-cursor-v1',
        'note': '每组下次顺序扫描的 offset（跳过前 N 道）。每天取完往后推，系统性扫题庄全池，'
                '不再靠 random_order 碰运气。去重靠写入端的 id/内容双重校验，撞到旧题也不污染题库。',
        'cursor': cur,
    }
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write('\n')
    os.replace(tmp, path)


def main():
    if len(sys.argv) < 3:
        print('用法: scan_cursor.py get KEY | advance KEY N [--file PATH]', file=sys.stderr)
        return 2
    cmd, key = sys.argv[1], sys.argv[2]
    path = DEFAULT
    if '--file' in sys.argv:
        path = sys.argv[sys.argv.index('--file') + 1]
    cur = load(path)

    if cmd == 'get':
        v = cur.get(key, 0)
        try:
            v = int(v)
        except Exception:
            v = 0
        print(v)
        return 0

    if cmd == 'reset':
        # 把某组退回起点。什么时候用：offset 已经越过题池末尾，取回 0 道。
        # 再往后推只会天天空转，退回 0 重新扫一遍；重复题由写入端去重挡住。
        old = int(cur.get(key, 0))
        cur[key] = 0
        save(path, cur)
        print('%s: %d -> 0' % (key, old))
        return 0

    if cmd == 'advance':
        if len(sys.argv) < 4:
            print('advance 需要步数 N', file=sys.stderr)
            return 2
        try:
            step = int(sys.argv[3])
        except ValueError:
            print('步数必须是整数', file=sys.stderr)
            return 2
        try:
            old = int(cur.get(key, 0))
        except Exception:
            old = 0
        cur[key] = max(0, old + step)
        save(path, cur)
        print('%s: %d -> %d' % (key, old, cur[key]))
        return 0

    print('未知命令: %s' % cmd, file=sys.stderr)
    return 2


if __name__ == '__main__':
    sys.exit(main())
