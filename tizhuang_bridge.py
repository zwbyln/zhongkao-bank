#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
题庄 + 大模型 → 平板「一键可用」的本地中转服务（零第三方依赖，Python 3.8+）

为什么需要它
------------
题庄 API 与多数大模型 API 都不对 file:// 页面回显 Access-Control-Allow-Origin，
浏览器直连会被拦截（题庄的预检还返回 400）。这是服务端策略，前端绕不过去。
本服务只做三件事：

  1. 带上 Key 转发「题庄取题」与「大模型 chat/completions」两类请求；
  2. 给响应加 Access-Control-Allow-Origin，让平板浏览器能读；
  3. 顺手托管 index.html 与同目录下的题库 JSON，方便平板直接打开。

云端 24 小时在线请用 tizhuang_worker.js（同一个地址、同样的两个端点），
平板端无需区分本地还是云端。

它 **不改写题目**：返回题庄原始题（title_html / options）并按 v0.3.0 官方解锁接口
回填标答与解析（answer / analysis）；清洗与质量把关仍在平板端 window.TZ 完成。，HTML 清洗、答案冲突检测、四选一校验、内容范围与 memory_type
推断全部在平板浏览器里的 window.TZ 完成。

用法
----
    python3 tizhuang_bridge.py
    # 平板浏览器打开屏幕上的 http://192.168.x.x:8787
    # 或仍用 file:// 打开 index.html，把同一个地址填进「中转服务地址」

    python3 tizhuang_bridge.py --port 9000 --dir /path/to/bank
    python3 tizhuang_bridge.py --anonymous       # 不用 Key，走匿名 50 题/24h

Key 来源优先级（都不会回显到响应或日志）：
    请求头 X-TZ-Key  >  环境变量 QUESTION_SERVICE_LICENSE  >  ~/.tizhuang_license
    都没有则自动使用题庄匿名试用（24 小时 50 题）；--anonymous 强制走匿名。

沿途产出：~/.tizhuang_last_raw.json 会留一份最近取回的原始题副本，
方便老师核对「某题为什么没入库」，它不参与入库、不含 Key。
"""

import argparse
import json
import os
import socket
import sys
import time
import traceback
import re
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tizhuang_fetch as F  # 复用认证、元数据与题庄接口调用；不会执行它的 main()

MIME = {
    ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8", ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8",
    ".md": "text/markdown; charset=utf-8", ".png": "image/png",
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
    ".pdf": "application/pdf", ".zip": "application/zip",
}

CORS_HEADERS = [
    ("Access-Control-Allow-Origin", "*"),
    ("Access-Control-Allow-Methods", "GET, POST, OPTIONS"),
    ("Access-Control-Allow-Headers",
     "Content-Type, Authorization, X-TZ-Key, X-API-Key, X-LLM-Key, X-LLM-Key-Present, "
     "X-LLM-Base, X-Gateway-Token"),
    ("Access-Control-Max-Age", "600"),
    ("Access-Control-Expose-Headers", "Content-Type"),
    # Chromium 从 file:// / 公网页面访问局域网地址会发 Private Network 预检
    ("Access-Control-Allow-Private-Network", "true"),
]


def quota_value(d):
    """题庄额度字段在不同端点名字不完全一致，逐个兼容。"""
    if not isinstance(d, dict):
        return None
    for k in ("quota_remaining_today", "remaining", "remaining_today",
              "daily_remaining", "left", "questions_remaining"):
        if k in d:
            return d[k]
    for k in ("data", "quota"):
        if isinstance(d.get(k), dict):
            v = quota_value(d[k])
            if v is not None:
                return v
    return None


def as_list(d):
    if isinstance(d, list):
        return d
    if isinstance(d, dict):
        for k in ("items", "data"):
            if isinstance(d.get(k), list):
                return d[k]
    return []


def resolve_meta_paced(hdr):
    """两个元数据请求串行并留出间隔，避免短时间连发触发题庄 429。"""
    s = F.get("/v1/meta/subjects", hdr)
    time.sleep(0.4)
    g = F.get("/v1/meta/grades", hdr)
    smap = {x["name"]: x["id"] for x in as_list(s) if isinstance(x, dict) and "name" in x}
    gmap = {x["name"]: x["id"] for x in as_list(g) if isinstance(x, dict) and "name" in x}
    if not smap or not gmap:
        raise RuntimeError("题庄元数据返回格式异常，无法解析学科/年级 ID")
    return smap, gmap


def llm_target(raw, kind):
    """把平板传来的 Base URL 变成上游完整地址；只放行 https 公网域名。
    测试时设 TZ_BRIDGE_ALLOW_LOCAL_LLM=1 可放开本机回环 http，方便用 mock 验证。"""
    s = (raw or "").strip().rstrip("/")
    allow_local = os.environ.get("TZ_BRIDGE_ALLOW_LOCAL_LLM") == "1"
    local_ok = bool(allow_local and re.match(r"^http://(127\.0\.0\.1|localhost)(:\d+)?$", s, re.I))
    if not s or not (s.lower().startswith("https://") or local_ok):
        raise ValueError("大模型接口地址需为 https:// 开头的 Base URL（如 https://api.deepseek.com）")
    u = urllib.parse.urlparse(s)
    host = (u.hostname or "").lower()
    if not local_ok:
        if (not host or host in ("localhost", "0.0.0.0", "::1", "169.254.169.254")
                or host.endswith(".local") or ":" in host
                or re.match(r"^\d+(\.\d+){3}$", host)):
            raise ValueError("不允许把大模型请求转发到内网 / IP / 本地地址")
    if re.search(r"/chat/completions$", s, re.I):
        return s if kind == "chat" else re.sub(r"/chat/completions$", "/models", s, flags=re.I)
    return s + ("/chat/completions" if kind == "chat" else "/models")


def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("223.5.5.5", 80))   # 不实际发包，只为拿到出口网卡 IP
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        try:
            return socket.gethostbyname(socket.gethostname())
        except Exception:
            return "127.0.0.1"


class Handler(BaseHTTPRequestHandler):
    server_version = "TZBridge/1.0"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        # 只打路径，不打完整 query（query 里没有 Key，但保持习惯）
        try:
            print("  %s %s" % (self.command, urllib.parse.urlparse(self.path).path), flush=True)
        except Exception:
            pass

    def send_out(self, code, body, ctype="application/json; charset=utf-8"):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode("utf-8")
        elif isinstance(body, str):
            body = body.encode("utf-8")
        elif body is None:
            body = b""
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for k, v in CORS_HEADERS:
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_OPTIONS(self):
        self.send_out(204, b"", "text/plain; charset=utf-8")

    def do_HEAD(self):
        self.do_GET()

    def credentials(self):
        """返回 (key, 来源说明)；绝不把 key 本身放进响应。"""
        if getattr(self.server, "force_anonymous", False):
            return "", "匿名试用（--anonymous）"
        h = (self.headers.get("X-TZ-Key") or "").strip()
        if h:
            return h, "平板传入"
        env = os.environ.get("QUESTION_SERVICE_LICENSE", "").strip()
        if env:
            return env, "环境变量"
        local = F.read_local_license()
        if local:
            return local, "本机凭据文件"
        return "", "匿名试用"

    def meta(self, hdr):
        kind = "reg" if "X-API-Key" in hdr else "trial"
        cache = self.server.meta_cache
        hit = cache.get(kind)
        if hit and time.time() - hit[0] < 3600:
            return hit[1]
        m = resolve_meta_paced(hdr)
        cache[kind] = (time.time(), m)
        return m

    def serve_file(self, rel):
        root = os.path.realpath(self.server.docroot)
        target = os.path.realpath(os.path.join(root, rel))
        if target != root and not target.startswith(root + os.sep):
            return self.send_out(403, {"error": "路径不允许"})
        if os.path.isdir(target):
            target = os.path.join(target, "index.html")
        if not os.path.isfile(target):
            return self.send_out(404, {"error": "文件不存在：" + rel})
        ctype = MIME.get(os.path.splitext(target)[1].lower(), "application/octet-stream")
        with open(target, "rb") as f:
            data = f.read()
        self.send_out(200, data, ctype)

    def quota_info(self):
        key, src = self.credentials()
        hdr, base, mode = F.auth_headers(key)
        path = "/v1/quota" if key else "/v1/trial/quota"
        try:
            d = F.get(path, hdr)
            return {"ok": True, "mode": mode, "key_source": src,
                    "quota_remaining_today": quota_value(d), "quota": d}
        except Exception as e:
            return {"ok": False, "mode": mode, "key_source": src, "quota_error": str(e)}

    def llm_info(self):
        present = (self.headers.get("X-LLM-Key-Present") == "1"
                   or bool((self.headers.get("X-LLM-Key") or "").strip()))
        return {
            "key_source": "平板已填写" if present else "未配置",
            "base": self.headers.get("X-LLM-Base") or "(由平板设置页提供)",
            "gateway": "/ai/chat/completions",
        }

    def do_POST(self):
        """大模型代理：原样透传请求体与上游响应，只换目标地址与 Key。"""
        p = urllib.parse.unquote(urllib.parse.urlparse(self.path).path)
        if p not in ("/ai/chat/completions", "/ai/models"):
            return self.send_out(404, {"error": "未知路径：" + p})
        kind = "models" if p == "/ai/models" else "chat"
        try:
            key = ((self.headers.get("X-LLM-Key") or "").strip()
                   or re.sub(r"^Bearer\s+", "", self.headers.get("Authorization") or "", flags=re.I).strip())
            if not key:
                return self.send_out(400, {"error": "没拿到大模型 API Key：在平板「设置 → 平板快速配置」填"})
            try:
                url = llm_target(self.headers.get("X-LLM-Base") or "", kind)
            except ValueError as e:
                return self.send_out(400, {"error": str(e)})
            n = int(self.headers.get("Content-Length") or 0)
            body = self.rfile.read(n) if (n and kind == "chat") else None
            req = urllib.request.Request(
                url, data=body,
                headers={"Content-Type": "application/json",
                         "Authorization": "Bearer " + key,
                         "Accept": "application/json"},
                method="POST" if kind == "chat" else "GET")
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = r.read()
                    status = r.status
                    ctype = r.headers.get("Content-Type") or "application/json; charset=utf-8"
            except urllib.error.HTTPError as e:
                data, status = e.read(), e.code
                ctype = "application/json; charset=utf-8"
                if not data.strip().startswith(b"{"):
                    data = json.dumps(
                        {"error": "大模型返回 HTTP %d：%s" % (e.code, data.decode("utf-8", "ignore")[:300])},
                        ensure_ascii=False).encode("utf-8")
            return self.send_out(status, data, ctype)
        except Exception as e:
            traceback.print_exc()
            return self.send_out(502, {"error": "大模型转发失败：" + str(e)})

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        # 中文文件名在 URL 里是百分号编码，必须先解码再拼本地路径
        p, q = urllib.parse.unquote(u.path), urllib.parse.parse_qs(u.query)
        try:
            if p in ("/", "/index.html"):
                return self.serve_file("index.html")
            if p == "/tz/ping":
                return self.send_out(200, dict(self.quota_info(), service="tizhuang_bridge",
                                               docroot=self.server.docroot, llm=self.llm_info()))
            if p == "/tz/quota":
                return self.send_out(200, self.quota_info())
            if p == "/ai/ping":
                return self.send_out(200, {"ok": True, "service": "tizhuang_bridge",
                                          "mode": "本地中转 · 双代理", "llm": self.llm_info()})
            if p == "/tz/fetch":
                return self.fetch(q)
            return self.serve_file(p.lstrip("/"))
        except Exception as e:
            traceback.print_exc()
            msg = str(e)
            hint = ""
            if "认证失败" in msg or "401" in msg:
                hint = " 检查 ~/.tizhuang_license 里的 Key 是否有效；平板端不要重复填 Key。"
            elif "额度" in msg or "429" in msg:
                hint = " 今日额度已用完，明天自动恢复。"
            elif "无法连接" in msg:
                hint = " 这台电脑需要能访问 tizhuang.qcscience.cc。"
            return self.send_out(502, {"error": msg, "hint": hint.strip()})

    def get_questions(self, path, hdr, limit):
        """题庄对短时间连续请求会返回 429（并非额度耗尽），做有限退避重试。"""
        last = None
        for i in range(3):
            try:
                return F.get(path, hdr)
            except Exception as e:
                last = e
                msg = str(e)
                throttled = ("429" in msg or "限流" in msg)
                if throttled and i < 2:
                    wait = 2.5 * (i + 1)
                    print("  · 题庄 429，%.1fs 后重试（%d/3）" % (wait, i + 2), flush=True)
                    time.sleep(wait)
                    continue
                if throttled:
                    raise RuntimeError(
                        "题庄 429：今日剩余额度可能不足本次请求的 %d 道，也可能是短时间请求过快。"
                        "建议把「本次题数」调小（如 3 道）再点一次；若仍失败就是额度已用完，明天自动恢复。"
                        "点「测试中转」可查看今日剩余题数。原始信息：%s" % (limit, msg[:120]))
                raise
        raise last

    def fetch(self, q):
        subj = (q.get("subject") or ["历史"])[0]
        grade = (q.get("grade") or ["九年级"])[0]
        try:
            limit = max(1, min(50, int((q.get("limit") or ["10"])[0])))
        except (TypeError, ValueError):
            limit = 10
        scope = (q.get("scope") or ["all"])[0]   # 仅作回显；内容范围过滤在平板端 TZ.adapt 完成

        key, src = self.credentials()
        hdr, base, mode = F.auth_headers(key)
        smap, gmap = self.meta(hdr)
        if subj not in smap:
            raise RuntimeError("题庄元数据里找不到学科「%s」，可用学科：%s" % (subj, "/".join(smap.keys())))
        if grade not in gmap:
            raise RuntimeError("题庄元数据里找不到年级「%s」，可用年级：%s" % (grade, "/".join(gmap.keys())))

        params = urllib.parse.urlencode({
            "subject_id": smap[subj], "grade_id": gmap[grade],
            "question_type": "选择题", "auto_gradable": "true",
            "has_images": "false", "limit": limit, "random_order": "true",
        })
        data = self.get_questions(base + "?" + params, hdr, limit)
        items = data.get("items") or []
        print("  · %s/%s 取回 %d 道（%s，剩余 %s）" % (
            subj, grade, len(items), mode, data.get("quota_remaining_today", "?")), flush=True)
        # 题庄 v0.3.0 起题目与答案分离：/v1/questions 不再返回 answer/analysis，
        # 必须用官方 /v1/answers/unlock 按题号批量解锁并回填，否则平板端
        # window.TZ 会因为读不到标答把整批题判成「待复核」，一道也下不下来。
        points = F.unlock_answers(items, hdr, base)
        print("  · 答案解锁 %d 道，积分 -%d（剩余 %s）" % (
            points.get("got", 0), points.get("charged", 0), points.get("remaining", "?")), flush=True)
        # 留一份原始题副本，方便老师核对「为什么某题没入库」；不参与入库
        try:
            with open(os.path.expanduser("~/.tizhuang_last_raw.json"), "w", encoding="utf-8") as f:
                json.dump({"items": items, "mode": mode,
                           "quota_remaining_today": data.get("quota_remaining_today")}, f,
                          ensure_ascii=False, indent=1)
        except Exception:
            pass
        # 原样透传题庄题目，不做任何清洗或改写
        self.send_out(200, {
            "items": items,
            "count": data.get("count", len(items)),
            "quota_remaining_today": data.get("quota_remaining_today", quota_value(data)),
            "mode": mode,
            "key_source": src,
            "scope": scope,
            "points": points,
            "note": "题庄原始题 + v0.3.0 官方解锁答案，未改写题干与选项；清洗与质量把关在平板端 window.TZ 完成。",
        })


def main():
    ap = argparse.ArgumentParser(description="题庄题库 → 平板一键下载 的本地中转服务")
    ap.add_argument("--host", default="0.0.0.0", help="监听地址，默认 0.0.0.0（局域网可访问）")
    ap.add_argument("--port", type=int, default=8787, help="端口，默认 8787")
    ap.add_argument("--dir", default=HERE, help="静态文件目录，默认脚本所在目录")
    ap.add_argument("--anonymous", action="store_true",
                    help="强制使用题庄匿名试用（24 小时 50 题），不读取本机 Key")
    a = ap.parse_args()

    srv = ThreadingHTTPServer((a.host, a.port), Handler)
    srv.daemon_threads = True
    srv.docroot = os.path.abspath(a.dir)
    srv.meta_cache = {}
    srv.force_anonymous = a.anonymous

    # 启动时预热元数据：首次点「下载」时不再连发 2 个元数据请求，减少触发限流的概率
    try:
        warm_key = "" if a.anonymous else (
            os.environ.get("QUESTION_SERVICE_LICENSE", "").strip() or F.read_local_license())
        warm_hdr, _, _ = F.auth_headers(warm_key)
        warm_kind = "reg" if "X-API-Key" in warm_hdr else "trial"
        srv.meta_cache[warm_kind] = (time.time(), resolve_meta_paced(warm_hdr))
        print("  · 题庄学科/年级元数据已预热")
    except Exception as e:
        print("  · 元数据预热跳过（首次取题时会重试）：%s" % str(e)[:100])

    ip = lan_ip()
    url = "http://%s:%d" % (ip, a.port)
    print("")
    print("  题庄中转服务已启动")
    print("  ────────────────────────────────────────────────")
    print("  平板访问地址（同一 WiFi）：%s" % url)
    print("  中转服务地址（填进「设置/题库」）：%s" % url)
    print("  静态目录：%s" % srv.docroot)
    print("  Key 来源：%s" % ("匿名试用 50 题/24h（--anonymous）" if a.anonymous else
                            (F.read_local_license() and "~/.tizhuang_license（本机）"
                             or os.environ.get("QUESTION_SERVICE_LICENSE") and "环境变量"
                             or "匿名试用 50 题/24h")))
    print("  平板上不用填 API Key；按 Ctrl+C 停止。")
    print("  ────────────────────────────────────────────────")
    print("")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n  已停止。")
        srv.server_close()


if __name__ == "__main__":
    main()
