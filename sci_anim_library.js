/* ===== 互动动画库（v2.69 升级：按科目 + 年级区分汇总）=====
   解决两个问题：
   ① 此前动画模型只能从「公式页 → 对应公式 → ▶ 看动画」进入，
      没匹配到公式的模型用户在 App 里根本摸不到；
   ② 全部模型混在一个长列表里，无法按科目、学段、年级对标学习。
   本模块提供与「练习/公式/母题」平级的「动画」入口：
   科目 × 年级汇总矩阵（点格子直达）+ 学段/年级/科目联动筛选 +
   关键词搜索 + 按年级有序排列 + 卡片直达 SCI_ANIM.open(id)。
   独立 IIFE，只依赖 window.SCI_ANIM.all() 与 window.__uiRender()，
   不触碰主脚本的私有变量。 */
(function () {
  var ST = { sub: 'all', stage: 'all', grade: 'all', q: '', limit: 60 };
  var SUBS = [
    { id: 'all', name: '全部' },
    { id: 'math', name: '数学' },
    { id: 'physics', name: '物理' },
    { id: 'chemistry', name: '化学' },
    { id: 'geography', name: '地理' },
    { id: 'biology', name: '生物' }
  ];
  var SUB_IDS = ['math', 'physics', 'chemistry', 'geography', 'biology'];
  var SUB_NAME = { math: '数学', physics: '物理', chemistry: '化学', geography: '地理', biology: '生物' };
  var SUB_COL = { math: '#7b61ff', physics: '#2f6fed', chemistry: '#e8592a', geography: '#0e9aa7', biology: '#4a8f3c' };
  var SUB_ORDER = { math: 0, physics: 1, chemistry: 2, geography: 3, biology: 4 };
  var STAGES = [
    { id: 'all', name: '全部学段' },
    { id: 'junior', name: '初中' },
    { id: 'senior', name: '高中' }
  ];
  var GRADES = [
    { id: 'g7', name: '七年级', stage: 'junior' },
    { id: 'g8', name: '八年级', stage: 'junior' },
    { id: 'g9', name: '九年级', stage: 'junior' },
    { id: 'h1', name: '高一', stage: 'senior' },
    { id: 'h2', name: '高二', stage: 'senior' },
    { id: 'h3', name: '高三', stage: 'senior' }
  ];
  var GNAME = {}, GSTAGE = {}, GORDER = {};
  GRADES.forEach(function (g, i) { GNAME[g.id] = g.name; GSTAGE[g.id] = g.stage; GORDER[g.id] = i; });

  /* ---- 年级归类规则（与 anim_grade_map.py 保持一致，回归逐条核对）----
     口径：按知识点在教材中首次系统学习的年级归类；跨年级综合压轴模型归高三。
     不修改任何动画模型注册代码，规则集中在此，便于核对与维护。 */
  var PHY_BASE = {
    'phy-buoyancy': 'g8', 'phy-density': 'g8', 'phy-press': 'g8', 'phy-lever': 'g8',
    'phy-lens': 'g8', 'phy-speed': 'g8', 'phy-reflect': 'g8', 'phy-pulley': 'g8',
    'phy-measure-density': 'g8', 'phy-mirror': 'g8', 'phy-refract': 'g8', 'phy-balance': 'g8',
    'phy-ohm': 'g9', 'phy-heat': 'g9', 'phy-circuit': 'g9', 'phy-power': 'g9',
    'phy-osted': 'g9', 'phy-magnet': 'g9', 'phy-motor': 'g9',
    'phy-uvat': 'h1', 'phy-projectile': 'h1', 'phy-kinetic': 'h1', 'phy-mech-conserve': 'h1',
    'phy-momentum': 'h2', 'phy-shm': 'h2', 'phy-closed-circuit': 'h2',
    'phy-faraday': 'h2', 'phy-ampere': 'h2', 'phy-ac': 'h2'
  };
  var MATH_BASE = {
    'math-pythagoras': 'g8', 'math-linear': 'g8', 'math-algebra': 'g8',
    'math-quad': 'g9', 'math-inverse': 'g9', 'math-chord': 'g9', 'math-similar': 'g9',
    'math-sector': 'g9', 'math-quadratic': 'g9', 'math-trig': 'g9',
    'math-solid': 'h1', 'math-vector': 'h1',
    'math-derivative': 'h2', 'math-sequence': 'h2', 'math-combinatorics': 'h2',
    'math-probability': 'h2', 'math-conic': 'h2', 'math-extrema': 'h2'
  };
  var JM_GRADE = {
    'jm-numberline': 'g7', 'jm-linear-eq': 'g7', 'jm-linear-system': 'g7',
    'jm-inequality': 'g7', 'jm-coordinates': 'g7', 'jm-parallel-lines': 'g7',
    'jm-triangle': 'g7', 'jm-probability': 'g7',
    'jm-congruent': 'g8', 'jm-isosceles': 'g8', 'jm-factorize': 'g8',
    'jm-fraction': 'g8', 'jm-radical': 'g8', 'jm-parallelogram': 'g8',
    'jm-special-quad': 'g8', 'jm-midline': 'g8', 'jm-triangle-lines': 'g8',
    'jm-inscribed-angle': 'g9', 'jm-circle-position': 'g9', 'jm-trig-def': 'g9',
    'jm-height-measure': 'g9', 'jm-vieta': 'g9'
  };
  var CHE_GRADE = {
    'che-sol': 'g9', 'che-electrolysis': 'g9', 'che-burn': 'g9', 'che-solubility': 'g9',
    'che-ph': 'g9', 'che-conserve': 'g9', 'che-metal': 'g9',
    'che-gas-laws': 'h2', 'che-gas-eq': 'h2', 'che-equilibrium': 'h2',
    'che-ionization': 'h2', 'che-cell': 'h2', 'che-hess': 'h2'
  };
  function m99Grade(id) {
    if (id.indexOf('m99-solid-views') === 0 ||
        id === 'm99-solid-net' || id === 'm99-solid-section' || id === 'm99-solid-rotation') return 'g7';
    if (id === 'm99-set-venn') return 'h1';
    if (id.indexOf('m99-solid-') === 0 || id.indexOf('m99-analytic-') === 0) return 'h1';
    if (id.indexOf('m99-func-') === 0 || id.indexOf('m99-trig-') === 0 || id.indexOf('m99-seq-') === 0) return 'h1';
    if (id.indexOf('m99-deriv-') === 0 || id.indexOf('m99-prob-') === 0 || id.indexOf('m99-misc-') === 0) return 'h2';
    if (/^math99-g0[0-9]$/.test(id) || /^math99-g1[0-9]$/.test(id)) return 'h2';
    if (/^math99-g2[0-9]$/.test(id) || /^math99-g3[0-9]$/.test(id)) return 'h2';
    if (/^math99-g4[0-9]$/.test(id) || /^math99-g5[0-9]$/.test(id)) return 'h1';
    if (/^math99-g6[0-9]$/.test(id)) return 'h2';
    if (/^math99-g[789][0-9]$/.test(id)) return 'h3';
    if (id.indexOf('math99-') === 0) return 'h2';
    return 'h2';
  }
  function phyJuniorGrade(n) {
    if ((n >= 1 && n <= 20) || (n >= 22 && n <= 41) || (n >= 42 && n <= 78)) return 'g8';
    if (n >= 82 && n <= 106) return 'g9';
    return 'g8';
  }
  function phySeniorGrade(n) {
    if (n >= 3 && n <= 78) return 'h1';
    if ((n >= 79 && n <= 95) || (n >= 101 && n <= 133) || (n >= 143 && n <= 167) ||
        (n >= 201 && n <= 226) || (n >= 308 && n <= 312)) return 'h2';
    if (n >= 301 && n <= 322) return 'h3';
    return 'h2';
  }
  function gradeOf(m) {
    var id = m && m.id ? m.id : '', mt;
    if (PHY_BASE[id]) return PHY_BASE[id];
    if (MATH_BASE[id]) return MATH_BASE[id];
    if (JM_GRADE[id]) return JM_GRADE[id];
    if (CHE_GRADE[id]) return CHE_GRADE[id];
    if (id.indexOf('jc-') === 0 || id.indexOf('chem-j-') === 0) return 'g9';
    if (id.indexOf('chem-h1-') === 0 || id.indexOf('chem-h2-') === 0) return 'h1';
    if (id.indexOf('chem-s1-') === 0 || id.indexOf('chem-s2-') === 0 || id.indexOf('chem-s3-') === 0) return 'h2';
    /* 地理：初中七年级世界地理、八年级中国地理；高中必修一/二高一，选必一/二/三高二 */
    mt = /^geo-j(\d+)/.exec(id);
    if (mt) return parseInt(mt[1], 10) <= 35 ? 'g7' : 'g8';
    mt = /^geo-s(\d+)/.exec(id);
    if (mt) {
      var gn = parseInt(mt[1], 10);
      return (gn <= 36 || (gn >= 45 && gn <= 66)) ? 'h1' : 'h2';
    }
    /* 生物：初中七年级细胞/植物/人体、八年级动物/微生物/生殖遗传；高中必修高一，选必高二 */
    mt = /^bio-j(\d+)/.exec(id);
    if (mt) return parseInt(mt[1], 10) <= 42 ? 'g7' : 'g8';
    mt = /^bio-s(\d+)/.exec(id);
    if (mt) return parseInt(mt[1], 10) <= 63 ? 'h1' : 'h2';
    mt = /^phy-j(\d+)/.exec(id);
    if (mt) return phyJuniorGrade(parseInt(mt[1], 10));
    mt = /^phy-s(\d+)/.exec(id);
    if (mt) return phySeniorGrade(parseInt(mt[1], 10));
    if (id.indexOf('phy-m') === 0) return 'h3';
    if (id.indexOf('m99-') === 0 || id.indexOf('math99-') === 0) return m99Grade(id);
    return 'h2';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function allModels() {
    return (window.SCI_ANIM && window.SCI_ANIM.all) ? window.SCI_ANIM.all() : [];
  }
  function firstSub(m) {
    var ss = m.subjects || [];
    return ss.indexOf('math') >= 0 ? 'math' : (ss.indexOf('physics') >= 0 ? 'physics' : (ss[0] || 'math'));
  }
  function ensureStyle() {
    if (document.getElementById('al-style')) return;
    var s = document.createElement('style');
    s.id = 'al-style';
    s.textContent =
      '.al-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:10px}' +
      '.al-stats{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}' +
      '.al-stat{font-size:12px;padding:3px 9px;border-radius:99px;background:var(--accent-soft);color:var(--accent-ink);font-weight:700}' +
      '.al-matrix-wrap{border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:10px 12px;margin-bottom:12px;overflow-x:auto}' +
      '.al-mtitle{font-size:12.5px;font-weight:800;color:var(--ink);margin-bottom:8px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
      '.al-mnote{font-size:11px;color:var(--ink2);margin-top:7px;line-height:1.45}' +
      '.al-matrix{width:100%;border-collapse:collapse;min-width:300px;font-size:12px}' +
      '.al-matrix th,.al-matrix td{text-align:center;padding:5px 4px;border-bottom:1px solid var(--line)}' +
      '.al-matrix th{font-size:11px;color:var(--ink2);font-weight:700}' +
      '.al-matrix th:first-child,.al-matrix td:first-child{text-align:left;padding-left:4px;font-weight:700;white-space:nowrap}' +
      '.al-matrix tr:last-child td{border-bottom:0}' +
      '.al-msep td{border-top:1px dashed var(--line);padding-top:7px}' +
      '.al-cell{border:1px solid transparent;border-radius:7px;min-width:42px;padding:4px 7px;' +
      'font-size:12px;font-weight:800;cursor:pointer;background:var(--card);color:var(--ink)}' +
      '.al-cell:hover{border-color:var(--accent)}' +
      '.al-cell.on{background:var(--accent);color:#fff}' +
      '.al-cell.zero{opacity:.35;cursor:default}' +
      '.al-rowsum{font-weight:800;color:var(--accent-ink);font-size:12px;white-space:nowrap}' +
      '.al-filters{display:flex;flex-direction:column;gap:7px;margin-bottom:10px}' +
      '.al-frow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
      '.al-flabel{font-size:11.5px;font-weight:800;color:var(--ink2);min-width:34px}' +
      '.al-search{display:flex;gap:8px;align-items:center;margin-bottom:12px}' +
      '.al-search input{flex:1;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--ink);' +
      'border-radius:10px;padding:10px 12px;font-size:14px;outline:none}' +
      '.al-search input:focus{border-color:var(--accent)}' +
      '.al-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}' +
      '.al-card{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:12px 13px;' +
      'display:flex;flex-direction:column;gap:7px;min-height:112px}' +
      '.al-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
      '.al-sub{font-size:10.5px;font-weight:800;color:#fff;padding:2px 7px;border-radius:6px;white-space:nowrap}' +
      '.al-grade{font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:6px;white-space:nowrap;' +
      'background:var(--accent-soft);color:var(--accent-ink)}' +
      '.al-title{font-size:13.5px;font-weight:800;color:var(--ink);line-height:1.35;width:100%}' +
      '.al-formula{font-size:11.5px;color:var(--ink2);line-height:1.45;' +
      'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
      '.al-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto}' +
      '.al-id{font-size:10px;color:var(--ink2);font-family:ui-monospace,monospace;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.al-btn{border:0;border-radius:8px;background:var(--accent);color:#fff;font-size:12px;font-weight:700;' +
      'padding:6px 11px;cursor:pointer;white-space:nowrap}' +
      '.al-more{display:block;width:100%;margin-top:12px;padding:10px;border:1px dashed var(--line);' +
      'border-radius:10px;background:var(--card);color:var(--accent-ink);font-weight:700;cursor:pointer}' +
      '.al-empty{text-align:center;padding:30px 12px;color:var(--ink2);font-size:13px}';
    document.head.appendChild(s);
  }
  function rowZero() {
    var r = {};
    SUB_IDS.forEach(function (s) { r[s] = 0; });
    return r;
  }
  function rowSum(r) {
    var t = 0;
    SUB_IDS.forEach(function (s) { t += r[s] || 0; });
    return t;
  }
  function matrixOf(all) {
    var mx = {};
    GRADES.forEach(function (g) { mx[g.id] = rowZero(); });
    all.forEach(function (m) {
      var g = gradeOf(m), s = firstSub(m);
      if (mx[g] && mx[g][s] != null) mx[g][s]++;
    });
    return mx;
  }
  function filtered() {
    var q = ST.q.trim().toLowerCase(), all = allModels();
    var list = all.filter(function (m) {
      var sid = firstSub(m), g = gradeOf(m);
      if (ST.sub !== 'all' && sid !== ST.sub) return false;
      if (ST.stage !== 'all' && GSTAGE[g] !== ST.stage) return false;
      if (ST.grade !== 'all' && g !== ST.grade) return false;
      if (!q) return true;
      var hay = ((m.title || '') + ' ' + (m.formula || '') + ' ' + (m.id || '') + ' ' +
        (m.match || []).join(' ') + ' ' + (m.hint || '')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    // 按 年级 → 科目 → 原标题顺序排列，同年级同科的模型聚在一起方便对标
    list.sort(function (a, b) {
      var d = GORDER[gradeOf(a)] - GORDER[gradeOf(b)];
      if (d) return d;
      d = SUB_ORDER[firstSub(a)] - SUB_ORDER[firstSub(b)];
      return d || String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hans-CN');
    });
    return list;
  }
  function cardHtml(m) {
    var sid = firstSub(m), g = gradeOf(m);
    return '<div class="al-card">' +
      '<div class="al-top"><span class="al-sub" style="background:' + (SUB_COL[sid] || '#5a6478') + '">' +
        (SUB_NAME[sid] || '实验') + '</span><span class="al-grade">' + (GNAME[g] || '综合') + '</span>' +
        '<span class="al-title">' + esc(m.title || m.id) + '</span></div>' +
      '<div class="al-formula">' + esc(m.formula || '') + '</div>' +
      '<div class="al-foot"><span class="al-id">' + esc(m.id || '') + '</span>' +
      '<button class="al-btn" data-act="anlib-open" data-id="' + esc(m.id || '') + '">▶ 看动画</button></div>' +
      '</div>';
  }
  function matrixHtml(all, mx) {
    var h = '<div class="al-matrix-wrap"><div class="al-mtitle">📊 按科目 × 年级汇总' +
      '<span class="al-stat">点数字直达对应模型</span>' +
      '<button class="mini-btn" data-act="anlib-reset" style="margin-left:auto;visibility:' +
      (ST.sub !== 'all' || ST.grade !== 'all' || ST.stage !== 'all' ? 'visible' : 'hidden') + '">重置筛选</button>' +
      '</div><table class="al-matrix"><thead><tr><th>年级</th>' +
      SUBS.slice(1).map(function (s) { return '<th>' + s.name + '</th>'; }).join('') +
      '<th>合计</th></tr></thead><tbody>';
    var colspan = SUB_IDS.length + 2, prevStage = null;
    GRADES.forEach(function (g, idx) {
      if (prevStage && prevStage !== g.stage) h += '<tr class="al-msep"><td colspan="' + colspan + '" style="padding:2px 0"></td></tr>';
      prevStage = g.stage;
      var row = mx[g.id], sum = rowSum(row);
      var stageTag = idx === 0 || (idx === 3) ? ' <span style="font-size:10px;font-weight:600;color:var(--ink2)">' +
        (g.stage === 'junior' ? '初中' : '高中') + '</span>' : '';
      h += '<tr><td>' + g.name + stageTag + '</td>';
      SUB_IDS.forEach(function (sid) {
        var n = row[sid], on = ST.grade === g.id && ST.sub === sid && ST.stage === 'all';
        h += '<td><button class="al-cell' + (on ? ' on' : '') + (n ? '' : ' zero') + '"' +
          (n ? ' data-act="anlib-cell" data-sub="' + sid + '" data-grade="' + g.id + '"' : ' disabled') +
          '>' + n + '</button></td>';
      });
      var onAll = ST.grade === g.id && ST.sub === 'all' && ST.stage === 'all';
      h += '<td><button class="al-cell' + (onAll ? ' on' : '') + (sum ? '' : ' zero') + '"' +
        (sum ? ' data-act="anlib-cell" data-sub="all" data-grade="' + g.id + '"' : ' disabled') +
        ' style="font-weight:800">' + sum + '</button></td></tr>';
    });
    var subTotals = {};
    SUB_IDS.forEach(function (s) { subTotals[s] = 0; });
    GRADES.forEach(function (g) { SUB_IDS.forEach(function (s) { subTotals[s] += mx[g.id][s] || 0; }); });
    h += '</tbody><tfoot><tr><td><b>合计</b></td>' +
      SUB_IDS.map(function (s) { return '<td><b>' + subTotals[s] + '</b></td>'; }).join('') +
      '<td><b>' + SUB_IDS.reduce(function (a, s) { return a + subTotals[s]; }, 0) + '</b></td></tr></tfoot></table>' +
      '<div class="al-mnote">归类口径：按知识点在教材中首次系统学习的年级；综合压轴模型归高三。' +
      '筛选时汇总表始终显示全量分布，方便对照各年级覆盖情况。</div></div>';
    return h;
  }
  function gridHtml() {
    var list = filtered(), show = list.slice(0, ST.limit);
    if (!list.length) {
      return '<div class="card al-empty">当前条件下没有动画模型，点上方「重置筛选」或换个关键词看看。</div>';
    }
    var h = '<div class="al-grid">' + show.map(cardHtml).join('') + '</div>';
    if (list.length > show.length) {
      h += '<button class="al-more" data-act="anlib-more">显示更多（还有 ' + (list.length - show.length) + ' 个）</button>';
    }
    return h;
  }
  function countText() {
    var list = filtered(), show = Math.min(list.length, ST.limit);
    var parts = [];
    if (ST.sub !== 'all') parts.push(SUB_NAME[ST.sub] || ST.sub);
    if (ST.grade !== 'all') parts.push(GNAME[ST.grade] || ST.grade);
    else if (ST.stage !== 'all') parts.push(ST.stage === 'junior' ? '初中' : '高中');
    return '当前显示 ' + show + ' / ' + list.length + ' 个模型' +
      (parts.length ? '（' + parts.join(' · ') + '）' : '') +
      (list.length > show ? '，点「显示更多」继续' : '，已全部列出');
  }
  function render() {
    ensureStyle();
    var all = allModels(), mx = matrixOf(all);
    var jr = 0, sr = 0, by = {};
    SUB_IDS.forEach(function (s) { by[s] = 0; });
    GRADES.forEach(function (g) {
      var n = rowSum(mx[g.id]);
      SUB_IDS.forEach(function (s) { by[s] += mx[g.id][s] || 0; });
      if (g.stage === 'junior') jr += n; else sr += n;
    });
    var subChips = SUBS.map(function (s) {
      var n = s.id === 'all' ? all.length :
        all.filter(function (m) { return firstSub(m) === s.id; }).length;
      return '<button class="fchip ' + (ST.sub === s.id ? 'on' : '') + '" data-act="anlib-sub" data-sub="' + s.id + '">' +
        s.name + '<span class="n">' + n + '</span></button>';
    }).join('');
    var stageChips = STAGES.map(function (s) {
      return '<button class="fchip ' + (ST.stage === s.id ? 'on' : '') + '" data-act="anlib-stage" data-stage="' + s.id + '">' +
        s.name + '</button>';
    }).join('');
    var gradeList = GRADES.filter(function (g) { return ST.stage === 'all' || GSTAGE[g.id] === ST.stage; });
    var gradeChips = '<button class="fchip ' + (ST.grade === 'all' ? 'on' : '') + '" data-act="anlib-grade" data-grade="all">全部年级</button>' +
      gradeList.map(function (g) {
        var n = rowSum(mx[g.id]);
        return '<button class="fchip ' + (ST.grade === g.id ? 'on' : '') + '" data-act="anlib-grade" data-grade="' + g.id + '">' +
          g.name + '<span class="n">' + n + '</span></button>';
      }).join('');
    return '<div class="card">' +
      '<div class="al-head"><div><div class="section-title">▶ 互动动画库</div>' +
      '<div class="al-stats"><span class="al-stat">共 ' + all.length + ' 个可交互模型</span>' +
      '<span class="al-stat">初中 ' + jr + '</span><span class="al-stat">高中 ' + sr + '</span>' +
      SUBS.slice(1).map(function (s) {
        return '<span class="al-stat">' + s.name + ' ' + by[s.id] + '</span>';
      }).join('') + '</div></div></div>' +
      '<p class="section-sub">这里列出 App 内<b>全部</b>互动动画，按<b>科目 × 年级</b>汇总，' +
      '先选年级再对标练习，或点汇总表数字直达。卡片点开即可拖滑块、看图形与读数同步变化。</p>' +
      matrixHtml(all, mx) +
      '<div class="al-filters">' +
        '<div class="al-frow"><span class="al-flabel">科目</span>' + subChips + '</div>' +
        '<div class="al-frow"><span class="al-flabel">学段</span>' + stageChips + '</div>' +
        '<div class="al-frow"><span class="al-flabel">年级</span>' + gradeChips + '</div>' +
      '</div>' +
      '<div class="al-search"><input id="anlib-q" type="search" placeholder="搜模型名、公式、关键词或 id（如：机场模型、同构、外接球、切线、浮力…）" value="' + esc(ST.q) + '">' +
      '<button id="al-clear" class="mini-btn" data-act="anlib-clear" style="display:' + (ST.q ? '' : 'none') + '">清空</button></div>' +
      '<div id="al-count" class="section-sub" style="margin:0 0 10px">' + countText() + '</div>' +
      '<div id="anlib-grid">' + gridHtml() + '</div>' +
      '</div>';
  }
  function refreshGrid() {
    var g = document.getElementById('anlib-grid');
    var c = document.getElementById('al-count');
    var clr = document.getElementById('al-clear');
    if (g) g.innerHTML = gridHtml();
    if (c) c.textContent = countText();
    if (clr) clr.style.display = ST.q ? '' : 'none';
  }
  document.addEventListener('input', function (ev) {
    if (!ev.target || ev.target.id !== 'anlib-q') return;
    ST.q = ev.target.value || '';
    ST.limit = 60;
    refreshGrid();
  });
  function act(a, el) {
    if (a === 'anlib-sub') { ST.sub = el.dataset.sub || 'all'; ST.limit = 60; return true; }
    if (a === 'anlib-stage') {
      ST.stage = el.dataset.stage || 'all';
      if (ST.grade !== 'all' && GSTAGE[ST.grade] !== ST.stage) ST.grade = 'all';
      ST.limit = 60; return true;
    }
    if (a === 'anlib-grade') { ST.grade = el.dataset.grade || 'all'; ST.limit = 60; return true; }
    if (a === 'anlib-cell') {
      ST.sub = el.dataset.sub || 'all';
      ST.grade = el.dataset.grade || 'all';
      ST.stage = 'all';
      ST.limit = 60; return true;
    }
    if (a === 'anlib-reset') {
      ST.sub = 'all'; ST.stage = 'all'; ST.grade = 'all'; ST.q = ''; ST.limit = 60; return true;
    }
    if (a === 'anlib-more') { ST.limit += 60; return true; }
    if (a === 'anlib-clear') { ST.q = ''; ST.limit = 60; return true; }
    if (a === 'anlib-open') {
      var id = el.dataset.id;
      if (window.SCI_ANIM && window.SCI_ANIM.open) window.SCI_ANIM.open(id);
      return false;
    }
    return false;
  }
  window.ANIMLIB = {
    render: render, act: act, state: ST,
    gradeOf: gradeOf, matrix: function () { return matrixOf(allModels()); },
    grades: GRADES, filtered: filtered
  };
})();
