#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把公开仓库当前树里的题庄采集产物移除（OTA 静态件与其他文件不动）。

注意：Git 仓库的历史提交里仍然保留过这些文件；要彻底清除历史，
需要删除并重建同名仓库。本脚本只做「当前发布内容不含题庄题库」，
不影响任何已安装用户的 OTA 升级路径。
"""
import base64
import json
import os
import urllib.error
import urllib.request

TOKEN = os.environ.get('GH_TOKEN', '')
REPO = 'zwbyln/zhongkao-bank'
API = 'https://api.github.com'


def call(method, path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + TOKEN,
                                          'Accept': 'application/vnd.github+json',
                                          'X-GitHub-Api-Version': '2022-11-28',
                                          'User-Agent': 'clean-public-bank'}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            raw = r.read()
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as e:
        raise SystemExit('HTTP %s %s %s\n%s' % (e.code, method, path, e.read().decode('utf-8', 'replace')[:400]))


def is_tizhuang_artifact(p):
    if p in ('bank/all.json', 'bank/all.json.gz', 'bank/meta.json', 'bank/scan_cursor.json',
             'bank/tongbu-yuwen-lishi.json', 'bank/zhongkao-yuwen-lishi.json'):
        return True
    b = os.path.basename(p)
    return b.startswith('tb-') or b.startswith('zk-')


def main():
    if not TOKEN:
        raise SystemExit('缺少 GH_TOKEN')
    ref = call('GET', '/repos/%s/git/ref/heads/main' % REPO)
    base_sha = ref['object']['sha']
    base_commit = call('GET', '/repos/%s/git/commits/%s' % (REPO, base_sha))
    tree = call('GET', '/repos/%s/git/trees/%s?recursive=1' % (REPO, base_commit['tree']['sha']))
    dels = [e['path'] for e in tree['tree'] if e['type'] == 'blob' and is_tizhuang_artifact(e['path'])]
    print('将从公开仓库当前树移除 %d 个题庄产物：' % len(dels))
    for p in dels:
        print('  -', p)
    if not dels:
        print('没有需要移除的文件')
        return
    entries = [{'path': p, 'mode': '100644', 'type': 'blob', 'sha': None} for p in dels]
    new_tree = call('POST', '/repos/%s/git/trees' % REPO, {'base_tree': base_commit['tree']['sha'], 'tree': entries})
    msg = ('移除公开仓库中的题庄题库产物（对外发布版）\n\n'
           '仅从当前树移除，不影响 OTA 静态发布件（ota/manifest.json、ota/train.html、'
           'ota/bank/book-chapters.json）与时政/章节包等自有数据。'
           '题庄题库迁移至开发者私有仓库，由用户自行接入。')
    commit = call('POST', '/repos/%s/git/commits' % REPO,
                  {'message': msg, 'tree': new_tree['sha'], 'parents': [base_sha]})
    call('PATCH', '/repos/%s/git/refs/heads/main' % REPO, {'sha': commit['sha'], 'force': False})
    print('完成：%s' % commit['sha'])


if __name__ == '__main__':
    main()
