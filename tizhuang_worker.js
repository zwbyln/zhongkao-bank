/**
 * 平板「一键可用」的 Cloudflare Worker —— 题庄 + 大模型 双代理
 * ==================================================================
 *   · /tz/*  题庄取题（题庄只对自己域名开放跨域，浏览器直连必被拦）
 *   · /ai/*  大模型调用（可选：仅当该厂商不允许浏览器直连时才需要）
 *
 * 【先看清一件事：大模型通常不需要这个 Worker】
 * ------------------------------------------------------------------
 * 2026-11 真机实测（file:// 页面，Origin: null），以下厂商允许浏览器直连，
 * 平板上填 Key 就能用，不需要任何中转：
 *     DeepSeek ✓   MiniMax 国内站 ✓   MiniMax 国际站 ✓
 *     通义百炼 ✓   硅基流动 ✓         OpenRouter ✓
 * 会被拦、需要走本 Worker 的：智谱 GLM（预检不回显 Allow-Origin）。
 * 所以：只想用 AI 出题/讲解 → 不用部署本文件；要「平板直连题庄下题」→ 才需要。
 *
 * 【部署：约 1 分钟，连 Secret 都不用配】
 * ------------------------------------------------------------------
 * 1. 打开 https://dash.cloudflare.com （邮箱注册，免费，不要信用卡）
 *    → Workers & Pages → 创建 → 新建 Worker，起名如 zhuanti
 * 2. 把本文件整段粘进编辑器，点「部署」
 * 3. 完事。地址形如 https://zhuanti.你的子域.workers.dev
 *    填进平板「设置 → 平板快速配置 → 云端中转地址」，再填题庄 Key。
 *    Key 只存在平板本机，Worker 里没有；题庄 Key 不填则题庄功能不可用。
 *
 * 【可选：Key 存云端，平板连 Key 都不用填】
 * ------------------------------------------------------------------
 * 在该 Worker「设置 → 变量和机密」添加 Secret（值不要加引号）：
 *    TZ_API_KEY   题庄专用 Key
 *    LLM_API_KEY  大模型专用 Key（想统一走中转时用）
 *    LLM_BASE     可选，固定大模型 Base URL（不填则用平板传来的）
 *    ALLOW_TOKEN  可选，访问口令，防止 Worker 地址被别人蹭用
 * 配了 ALLOW_TOKEN 后，平板「访问口令」框要填同一个值。
 * Secret 优先级高于平板传来的 Key；平板上留空即可。
 *
 * 【安全说明】
 * ------------------------------------------------------------------
 * · Worker 是纯转发、无状态：别人就算猜到地址，没有你的 Key 也用不了额度。
 * · 大模型目标地址只允许 https，禁止 IP / localhost / 云元数据地址，避免被当开放代理。
 * · 响应里永不回显 Key 原文；Key 也不写进平板导出的题库文件。
 * · 建议在题庄和大模型都配「专用、可随时轮换、限额」的 API Key。
 */

const API = 'https://tizhuang.qcscience.cc/api';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, X-TZ-Key, X-API-Key, X-LLM-Key, X-LLM-Key-Present, X-LLM-Base, X-Gateway-Token',
  'Access-Control-Max-Age': '600',
  'Access-Control-Allow-Private-Network': 'true',
  'Access-Control-Expose-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
};

// 题庄元数据接口偶尔不可达时的兜底（2026-11 实测值）
const FALLBACK = {
  subjects: { '语文': 1, '数学': 2, '英语': 3, '历史': 4 },
  grades: { '七年级': 200, '八年级': 300, '中考阶段': 399, '九年级': 400, '高一': 500 },
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
  });
}

function listOf(d) {
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.items)) return d.items;
  if (d && Array.isArray(d.data)) return d.data;
  return [];
}

function quotaNumber(d) {
  if (!d || typeof d !== 'object') return null;
  for (const k of ['quota_remaining_today', 'remaining', 'remaining_today',
                   'daily_remaining', 'left', 'questions_remaining']) {
    if (d[k] !== undefined) return d[k];
  }
  if (d.data) return quotaNumber(d.data);
  if (d.quota) return quotaNumber(d.quota);
  return null;
}

async function tzMeta(key) {
  const h = { 'X-API-Key': key, 'Accept': 'application/json' };
  try {
    const a = await fetch(API + '/v1/meta/subjects', { headers: h }).then(r => r.json());
    // 两个 meta 串行并稍作间隔，避免题庄短时限流
    await new Promise(res => setTimeout(res, 350));
    const b = await fetch(API + '/v1/meta/grades', { headers: h }).then(r => r.json());
    const subjects = {}, grades = {};
    listOf(a).forEach(x => { if (x && x.name) subjects[x.name] = x.id; });
    listOf(b).forEach(x => { if (x && x.name) grades[x.name] = x.id; });
    if (Object.keys(subjects).length && Object.keys(grades).length) return { subjects, grades };
  } catch (e) { /* 用兜底映射 */ }
  return FALLBACK;
}

/* 只允许 https 的公网域名；本地 bridge 另行放开回环地址用于测试 */
function safeBase(raw) {
  let s = String(raw || '').trim().replace(/\/+$/, '');
  if (!s || !/^https:\/\//i.test(s)) return null;
  let u;
  try { u = new URL(s); } catch (e) { return null; }
  const h = (u.hostname || '').toLowerCase();
  if (!h || h === 'localhost' || h === '0.0.0.0' || h === '::1' ||
      h === '169.254.169.254' || h.endsWith('.local') ||
      /^\d+(\.\d+){3}$/.test(h) || h.indexOf(':') >= 0) return null;
  return s;
}

function llmUrl(base, kind) {
  if (/\/chat\/completions$/i.test(base)) {
    return kind === 'chat' ? base : base.replace(/\/chat\/completions$/i, '/models');
  }
  return base + (kind === 'chat' ? '/chat/completions' : '/models');
}

function bearerFrom(request) {
  return (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
}

/* 大模型代理：原样透传请求体与上游响应，只换目标地址和 Key */
async function aiProxy(request, env, kind) {
  const supplied = (request.headers.get('X-LLM-Key') || '').trim() || bearerFrom(request);
  const key = (env.LLM_API_KEY || '').trim() || supplied;
  const rawBase = request.headers.get('X-LLM-Base') || env.LLM_BASE || '';
  const base = safeBase(rawBase);
  if (!base) {
    return json({
      error: '大模型接口地址不合法：请在平板设置页填 https:// 开头的 Base URL' +
             '（如 https://api.deepseek.com），不要用 IP 或本地地址。',
    }, 400);
  }
  if (!key) {
    return json({
      error: '没拿到大模型 API Key：在平板「设置 → 平板快速配置」填，' +
             '或在本 Worker 的 Secret 里配 LLM_API_KEY。',
    }, 400);
  }
  const url = llmUrl(base, kind);
  const init = {
    method: kind === 'chat' ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + key,
      'Accept': 'application/json',
    },
  };
  if (kind === 'chat') init.body = await request.text();
  let r;
  try {
    r = await fetch(url, init);
  } catch (e) {
    return json({ error: '连不上大模型服务：' + String(e && e.message || e) }, 502);
  }
  const text = await r.text();
  let out = text;
  if (!r.ok && text.trim().charAt(0) !== '{') {
    out = JSON.stringify({ error: '大模型返回 HTTP ' + r.status + '：' + text.slice(0, 300) });
  }
  return new Response(out, {
    status: r.status,
    headers: {
      'Content-Type': r.headers.get('Content-Type') || 'application/json; charset=utf-8',
      ...CORS,
    },
  });
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (path === '/') {
    return json({
      service: 'tizhuang-worker-dual',
      ok: true,
      hint: '把这个地址填进平板「设置 → 平板快速配置 → 云端中转地址」。',
      gateway: '题庄 + 大模型 双代理',
      endpoints: [
        '/tz/ping', '/tz/fetch?subject=历史&grade=九年级&limit=10',
        '/ai/chat/completions (POST)', '/ai/models',
      ],
      keys: {
        tz: env.TZ_API_KEY ? 'Worker Secret' : '由平板 X-TZ-Key 提供',
        llm: env.LLM_API_KEY ? 'Worker Secret' : '由平板 X-LLM-Key 提供',
        token: (env.ALLOW_TOKEN || '').trim() ? '已开启访问口令' : '未开启',
      },
    });
  }

  // 可选访问口令：设了就必须由 X-Gateway-Token 带上
  const needToken = (env.ALLOW_TOKEN || '').trim();
  if (needToken && (request.headers.get('X-Gateway-Token') || '').trim() !== needToken) {
    return json({ error: '访问口令不对：请在平板「访问口令」框填 Worker 里设置的 ALLOW_TOKEN。' }, 401);
  }

  if (path === '/ai/chat/completions' || path === '/ai/models') {
    return aiProxy(request, env, path === '/ai/models' ? 'models' : 'chat');
  }

  /* ---------- 题庄分支 ---------- */
  const tzSupplied = (request.headers.get('X-TZ-Key') || '').trim();
  const key = (env.TZ_API_KEY || '').trim() || tzSupplied;
  const llmPresent = !!(request.headers.get('X-LLM-Key-Present') === '1' ||
                        (request.headers.get('X-LLM-Key') || '').trim() ||
                        bearerFrom(request));

  if (path === '/ai/ping' || path === '/tz/ping' || path === '/tz/quota') {
    let quota = null, quotaErr = '';
    if (key) {
      try {
        const r = await fetch(API + '/v1/quota', {
          headers: { 'X-API-Key': key, 'Accept': 'application/json' },
        });
        if (r.ok) quota = quotaNumber(await r.json());
        else quotaErr = '额度查询 HTTP ' + r.status;
      } catch (e) { quotaErr = String(e && e.message || e); }
    }
    return json({
      ok: true, service: 'tizhuang-worker-dual',
      mode: 'Cloudflare Worker · 双代理',
      key_source: env.TZ_API_KEY ? 'Worker Secret' : (key ? '平板传入' : '未配置'),
      quota_remaining_today: quota, quota_error: quotaErr,
      llm: {
        key_source: env.LLM_API_KEY ? 'Worker Secret' : (llmPresent ? '平板已填写' : '未配置'),
        base: request.headers.get('X-LLM-Base') || env.LLM_BASE || '(由平板设置页提供)',
        gateway: '/ai/chat/completions',
      },
    });
  }

  if (!key) {
    return json({
      error: '没拿到题庄 Key：在平板「设置 → 平板快速配置」填题庄 API Key，' +
             '或在本 Worker 的 Secret 里配 TZ_API_KEY。',
    }, 500);
  }

/* 题庄 v0.3.0 起题目与答案分离：/v1/questions 只给题干和选项，
   必须按题号调官方 POST /v1/answers/unlock 批量解锁（每题 4 积分，
   一次最多 100 个 id），再把 answer / analysis 回填到原题缺失字段。
   积分耗尽时题庄返回 200 + points.remaining=0 + items=[]，不报错、不空转。 */
async function tzUnlock(key, items) {
  const stat = { charged: 0, got: 0, remaining: null, answer_cost: 4 };
  const need = items.filter(x => x && x.id !== undefined && !(x.answer || x.answer_html))
                    .map(x => Math.trunc(Number(x.id))).filter(Number.isFinite);
  if (!need.length) return stat;
  const byId = new Map(items.filter(x => x && x.id !== undefined)
                            .map(x => [Math.trunc(Number(x.id)), x]));
  for (let i = 0; i < need.length; i += 100) {
    const batch = need.slice(i, i + 100);
    let r;
    try {
      r = await fetch(API + '/v1/answers/unlock', {
        method: 'POST',
        headers: { 'X-API-Key': key, 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_ids: batch }),
      });
    } catch (e) { break; }
    if (!r.ok) break;
    const d = await r.json();
    const pts = d.points || {};
    stat.charged += Number(d.points_charged || 0);
    stat.got += (d.items || []).length;
    for (const av of (d.items || [])) {
      const q = byId.get(Math.trunc(Number(av.id)));
      if (!q) continue;
      for (const f of ['answer', 'answer_html', 'analysis', 'analysis_html']) {
        if (!q[f] && av[f]) q[f] = av[f];
      }
    }
    if (pts.remaining !== undefined) stat.remaining = pts.remaining;
    if (pts.answer_cost !== undefined) stat.answer_cost = Number(pts.answer_cost);
    if (stat.remaining !== null && stat.remaining <= stat.answer_cost) break;
  }
  return stat;
}

  if (path === '/tz/fetch') {
    const subject = url.searchParams.get('subject') || '历史';
    const grade = url.searchParams.get('grade') || '九年级';
    let limit = parseInt(url.searchParams.get('limit') || '10', 10);
    if (!Number.isFinite(limit)) limit = 10;
    limit = Math.max(1, Math.min(50, limit));

    const m = await tzMeta(key);
    const sid = m.subjects[subject], gid = m.grades[grade];
    if (!sid) return json({ error: '找不到学科「' + subject + '」，可用：' + Object.keys(m.subjects).join('/') }, 400);
    if (!gid) return json({ error: '找不到年级「' + grade + '」，可用：' + Object.keys(m.grades).join('/') }, 400);

    const q = new URLSearchParams({
      subject_id: String(sid), grade_id: String(gid),
      question_type: '选择题', auto_gradable: 'true', has_images: 'false',
      limit: String(limit), random_order: 'true',
    });
    let r;
    for (let attempt = 0; attempt < 3; attempt++) {
      r = await fetch(API + '/v1/questions?' + q.toString(), {
        headers: { 'X-API-Key': key, 'Accept': 'application/json' },
      });
      if (r.status !== 429 || attempt === 2) break;
      await new Promise(res => setTimeout(res, 2500 * (attempt + 1)));
    }
    if (!r.ok) {
      const t = (await r.text()).slice(0, 200);
      return json({
        error: r.status === 429
          ? '题庄 429：短时间请求过快或今日额度已用完，请稍等几秒再点一次；也可把题数调小。'
          : '题庄取题 HTTP ' + r.status + '：' + t,
      }, 502);
    }
    const d = await r.json();
    const items = listOf(d);
    const points = await tzUnlock(key, items);
    return json({
      items,
      count: d.count !== undefined ? d.count : items.length,
      quota_remaining_today: d.quota_remaining_today !== undefined ? d.quota_remaining_today : quotaNumber(d),
      points,
      mode: 'Cloudflare Worker · 双代理',
      scope: url.searchParams.get('scope') || 'all',
      note: '题庄原始题 + v0.3.0 官方解锁答案；清洗与质量把关在平板端 window.TZ 完成。',
    });
  }

  return json({ error: '未知路径：' + path }, 404);
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== 'GET' && request.method !== 'POST') {
      return json({ error: '只支持 GET / POST' }, 405);
    }
    try {
      return await handle(request, env || {});
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 502);
    }
  },
};
