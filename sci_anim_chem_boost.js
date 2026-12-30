/* ===== 化学互动动画补全包 v2.69 =====
   依据人教版初中九年级全一册 + 高中必修一/二 + 选择性必修 1/2/3 可动画化清单编写。
   统一遵守 PHYS_MODEL_GUIDE.md：
     · id/title/subjects/match/formula/hint/params/calc/draw/readouts/note 齐全；
     · 540×330 画布，calc 全数值且无 NaN/Infinity，draw 与 readouts 同源；
     · 所有箭头走 A.P.arrow（tip 在终点）；文字不越界，不臆造反应与读数。
   分册编号：chem-j-*（初中九年级）、chem-h1-*（必修一）、chem-h2-*（必修二）、
             chem-s1-*（选必一）、chem-s2-*（选必二）、chem-s3-*（选必三）。 */
(function () {
  var A = window.SCI_ANIM, P = A && A.P;
  if (!A || !P) return;
  var BLUE = '#2f6fed', ORANGE = '#e8592a', GREEN = '#4a8f3c', PURPLE = '#7b61ff',
      RED = '#c0392b', GRAY = '#5a6478', LGRAY = '#9aa6bb', GOLD = '#d99a1e', CYAN = '#0ea5b7';

  function n(v, d) { return A.num(v, d); }
  function clamp(v, a, b) { return P.clamp(v, a, b); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function reg(o) { o.subjects = ['chemistry']; A.reg(o); }
  function T(x, y, s, col, sz, wt, an) { return P.txt(x, y, s, col || GRAY, sz || 12, wt || 600, an); }
  function B(x, y, w, h, fill, stroke, sw, r) {
    return '<rect x="' + n(x, 1) + '" y="' + n(y, 1) + '" width="' + n(Math.max(0, w), 1) +
      '" height="' + n(Math.max(0, h), 1) + '"' + (r ? ' rx="' + r + '"' : '') +
      ' fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') +
      '" stroke-width="' + (sw || 1.6) + '"/>';
  }
  function L(x1, y1, x2, y2, col, w, dash) { return P.seg(x1, y1, x2, y2, col || GRAY, w || 2, dash); }
  function AR(x1, y1, x2, y2, col, w) { return P.arrow(x1, y1, x2, y2, col || ORANGE, w || 2.2); }
  function C(x, y, r, fill, stroke, sw) {
    return '<circle cx="' + n(x, 1) + '" cy="' + n(y, 1) + '" r="' + n(Math.max(0.5, r), 1) +
      '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 1.6) + '"/>';
  }
  function EL(x, y, rx, ry, fill, stroke, sw, dash) {
    return '<ellipse cx="' + n(x, 1) + '" cy="' + n(y, 1) + '" rx="' + n(Math.max(0.5, rx), 1) +
      '" ry="' + n(Math.max(0.5, ry), 1) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') +
      '" stroke-width="' + (sw || 1.6) + '"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>';
  }
  function TT(x, y, w, h, frac, col, label) {
    var fh = h * clamp(frac, 0, 1), s = '';
    s += '<path d="M ' + n(x + 2, 1) + ',' + n(y, 1) + ' L ' + n(x + w - 2, 1) + ',' + n(y, 1) +
      ' L ' + n(x + w - 2, 1) + ',' + n(y + h - 10, 1) + ' Q ' + n(x + w - 2, 1) + ',' + n(y + h, 1) +
      ' ' + n(x + w / 2, 1) + ',' + n(y + h, 1) + ' Q ' + n(x + 2, 1) + ',' + n(y + h, 1) +
      ' ' + n(x + 2, 1) + ',' + n(y + h - 10, 1) + ' Z" fill="#fff" stroke="' + BLUE + '" stroke-width="2"/>';
    if (fh > 1) s += '<path d="M ' + n(x + 4, 1) + ',' + n(y + h - fh, 1) + ' L ' + n(x + w - 4, 1) + ',' + n(y + h - fh, 1) +
      ' L ' + n(x + w - 4, 1) + ',' + n(y + h - 11, 1) + ' Q ' + n(x + w - 4, 1) + ',' + n(y + h - 2, 1) +
      ' ' + n(x + w / 2, 1) + ',' + n(y + h - 2, 1) + ' Q ' + n(x + 4, 1) + ',' + n(y + h - 2, 1) +
      ' ' + n(x + 4, 1) + ',' + n(y + h - 11, 1) + ' Z" fill="' + (col || '#dbeaff') + '" opacity="0.9"/>';
    s += L(x - 3, y, x + w + 3, y, BLUE, 2.6);
    if (label) s += T(x + w / 2, y - 6, label, BLUE, 10.5, 700, 'middle');
    return s;
  }
  function BK(x, y, w, h, frac, col, label) {
    var fh = h * clamp(frac, 0, 1), s = '';
    s += B(x, y, w, h, '#fff', BLUE, 2, 3);
    if (fh > 1) s += B(x + 2, y + h - fh, w - 4, fh - 2, col || '#dbeaff', 'none', 0);
    s += L(x + w - 6, y + 2, x + w - 6, y + 12, BLUE, 1.4);
    if (label) s += T(x + w / 2, y + h + 14, label, GRAY, 10.5, 700, 'middle');
    return s;
  }
  function BURN(x, y, on) {
    var s = B(x - 18, y + 16, 36, 24, '#fff4dc', GRAY, 1.6, 4) + B(x - 6, y + 8, 12, 8, '#e8e8e8', GRAY, 1.2);
    if (on) {
      s += '<path d="M ' + x + ',' + (y - 26) + ' Q ' + (x + 15) + ',' + (y - 4) + ' ' + x + ',' + (y + 8) +
        ' Q ' + (x - 15) + ',' + (y - 4) + ' ' + x + ',' + (y - 26) + ' Z" fill="#f5a524" opacity="0.85"/>';
      s += '<path d="M ' + x + ',' + (y - 12) + ' Q ' + (x + 7) + ',' + (y - 1) + ' ' + x + ',' + (y + 7) +
        ' Q ' + (x - 7) + ',' + (y - 1) + ' ' + x + ',' + (y - 12) + ' Z" fill="#4ea8de"/>';
    }
    return s;
  }
  function JAR(x, y, w, h, col, frac) {
    var fh = h * clamp(frac, 0, 1), s = B(x, y, w, h, 'rgba(255,255,255,.85)', BLUE, 2, 4);
    if (fh > 1) s += B(x + 2, y + h - fh, w - 4, fh - 2, col || '#e0f2fe', 'none', 0);
    s += EL(x + w / 2, y, w / 2, 6, '#f8fbff', BLUE, 1.8);
    return s;
  }
  function MOL(x, y, r, label, col, txtcol) {
    return C(x, y, r, col || '#dbeaff', '#1f2a3d', 1.4) +
      (label ? T(x, y + 4, label, txtcol || '#1f2a3d', Math.min(11, r * 0.9), 800, 'middle') : '');
  }
  function HEAD(t, sub) { return P.title(t) + (sub ? T(16, 46, sub, GRAY, 11.5, 600) : ''); }
  function NOTEBOX(x, y, w, h, lines) {
    var s = B(x, y, w, h, '#f7f9fc', '#c3cad6', 1.4, 8);
    var n = lines.length || 1, rowH = Math.min(24, (h - 8) / n);
    /* 行数据格式为 [标签, 数值, 数值颜色, 字号]；字号自适应行高、整组垂直居中于框内，严禁溢出框底或画布底 */
    var firstBase = y + (h - rowH * n) / 2 + rowH * 0.74;
    for (var i = 0; i < n; i++) {
      var ln = lines[i], by = firstBase + i * rowH;
      var reqSz = Number(ln[3]) || 11.5, sz = Math.max(8.4, Math.min(reqSz, rowH * 0.72));
      var estL = String(ln[0]).length * sz, estV = ln[1] != null ? String(ln[1]).length * (sz * 0.72) : 0;
      if (estL + estV > w - 24) { var k = Math.max(0.72, (w - 24) / (estL + estV)); sz *= k; }
      s += T(x + 10, by, ln[0], GRAY, sz, 600);
      if (ln[1] != null) s += T(x + w - 10, by, ln[1], ln[2] || BLUE, Math.min(12.5, sz + 0.8), 800, 'end');
    }
    return s;
  }
  function KV(k, v) { return P.kv(k, v); }
  function SVG(s) { return P.svg(540, 330, s); }

  /* ===================== 初中九年级 · 基本实验操作 ===================== */
  reg({
    id: 'chem-j-op-drug', title: '药品取用规范（块状 / 粉末 / 液体）',
    match: ['药品取用', '固体药品取用', '液体药品取用', '滴管使用', '一横二放三慢竖'],
    formula: '块状：一横二放三慢竖；粉末：一斜二送三直立；液体倾倒：瓶塞倒放、标签向手心、瓶口紧挨',
    hint: '切换取用方式，拖「操作规范度」看试管姿态与药品落点；规范操作避免打破试管底或腐蚀标签。',
    params: [
      { key: 'way', label: '取用方式', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['块状固体', '粉末状固体', '倾倒液体'][Math.round(v)]; } },
      { key: 'std', label: '操作规范度（0 错误 → 1 规范）', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '规范' : '错误'; } }
    ],
    calc: function (v) {
      var way = Math.round(clamp(v.way, 0, 2)), std = v.std ? 1 : 0;
      var risk = way === 0 ? (std ? 0 : 85) : way === 1 ? (std ? 0 : 35) : (std ? 0 : 60);
      return { way: way, std: std, risk: risk };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('药品取用：姿态决定安全', '块状「一横二放三慢竖」；粉末「一斜二送三直立」');
      var ang = c.way === 0 ? (c.std ? 62 : 0) : c.way === 1 ? (c.std ? 70 : 0) : 0;
      var rad = ang * Math.PI / 180;
      var tx = 190, ty = 120;
      /* 试管：按角度旋转 */
      s += '<g transform="rotate(' + n(-ang, 1) + ' ' + tx + ' ' + ty + ')">' +
        TT(tx - 22, ty, 44, 140, c.way === 2 ? 0.45 : 0.18, c.way === 2 ? '#bfe6ff' : '#e8dcb8') + '</g>';
      /* 药匙 / 镊子 / 试剂瓶 */
      if (c.way === 0) {
        s += L(340, 100, 250, 100, GRAY, 3) + C(242, 100, 8, '#c9a86b', GRAY, 1.4);
        if (!c.std) s += AR(242, 108, 232, 248, RED, 2.5) + T(300, 235, '直立投入 → 砸破管底！', RED, 12, 800);
        else s += AR(242, 106, 228, 152, GREEN, 2.2) + T(300, 235, '横放管口 → 缓缓竖起滑到底', GREEN, 12, 800);
      } else if (c.way === 1) {
        s += L(360, 92, 250, 128, GRAY, 3) + C(244, 131, 7, '#d4b483', GRAY, 1.2);
        s += AR(244, 136, 208, 220, c.std ? GREEN : RED, 2.2);
        s += T(290, 235, c.std ? '送入管底再直立，不沾管壁' : '直接撒落 → 沾在试管内壁', c.std ? GREEN : RED, 12, 800);
      } else {
        var bx = 330, by = 96;
        s += B(bx, by, 56, 96, '#eef4ff', BLUE, 2, 5) + B(bx + 18, by - 16, 20, 16, '#dbeaff', BLUE, 1.8) +
          B(bx + 6, by + 26, 44, 30, '#fff', 'none', 0) + T(bx + 28, by + 46, '标签', BLUE, 10, 700, 'middle');
        if (c.std) {
          s += '<g transform="rotate(-38 340 130)">' + B(330, 88, 50, 88, '#eef4ff', BLUE, 2, 5) + '</g>';
          s += T(285, 235, '瓶塞倒放 · 标签向手心 · 瓶口紧挨', GREEN, 11.5, 800);
        } else {
          s += AR(bx + 30, by + 94, 220, 200, RED, 2.4);
          s += T(285, 235, '瓶塞正放污染 · 标签朝外被残液腐蚀', RED, 11.5, 800);
        }
      }
      s += NOTEBOX(36, 268, 468, 46, [['风险评分', c.risk + ' / 100', c.risk ? RED : GREEN, 12]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('取用方式', ['块状固体', '粉末状固体', '液体倾倒'][c.way]) +
        KV('操作', c.std ? '规范' : '不规范') + KV('破损/污染风险', c.risk + ' / 100');
    },
    note: '块状固体用镊子「一横二放三慢竖」防砸破管底；粉末用药匙或纸槽「一斜二送三直立」防沾壁；倾倒液体时瓶塞倒放、标签向手心、瓶口紧挨试管口。'
  });
  reg({
    id: 'chem-j-op-heat', title: '给物质加热（外焰与试管朝向）',
    match: ['给物质加热', '酒精灯加热', '试管加热', '外焰加热', '预热'],
    formula: '外焰温度最高（约 500~600 ℃）；先来回预热，再集中加热；试管口不得朝向自己或他人',
    hint: '调「火焰部位」和「是否预热」，看温度与试管炸裂风险；试管内液体不超过容积 1/3。',
    params: [
      { key: 'part', label: '火焰部位', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['外焰', '内焰', '焰心'][Math.round(v)]; } },
      { key: 'pre', label: '先预热', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '是' : '否'; } },
      { key: 'frac', label: '液体占试管容积', min: 0.1, max: 0.8, step: 0.05, def: 0.25, display: function (v) { return n(v * 100, 0) + '%'; } }
    ],
    calc: function (v) {
      var part = Math.round(clamp(v.part, 0, 2));
      var temp = [560, 380, 220][part];
      var risk = (part ? 45 : 5) + (v.pre ? 0 : 40) + (v.frac > 1 / 3 ? 30 : 0);
      return { part: part, temp: temp, risk: clamp(risk, 0, 100), volOK: v.frac <= 1 / 3 + 1e-9 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('给物质加热：外焰 + 预热 + 1/3', '温度越高、受热越匀越安全；试管口严禁朝人');
      var fy = 215, fx = 160;
      s += BURN(fx, fy, 1);
      s += T(fx + 42, fy - 8, '外焰', ORANGE, 10.5, 700) + T(fx + 42, fy + 6, '内焰', GOLD, 10.5, 700) + T(fx + 42, fy + 20, '焰心', BLUE, 10.5, 700);
      var hx = fx + (c.part === 0 ? -2 : c.part === 1 ? 2 : 4);
      s += '<g transform="rotate(-22 250 160)">' + TT(228, 96, 44, 132, v.frac, '#cfe9ff') + '</g>';
      s += AR(hx, fy - 22, 232, 178, c.part === 0 ? GREEN : RED, 2.2);
      s += T(300, 110, '受热温度 ≈ ' + c.temp + ' ℃', c.part === 0 ? GREEN : ORANGE, 12.5, 800);
      s += T(300, 138, c.pre ? '先来回预热：管壁受热均匀' : '未预热：局部骤热易炸裂', c.pre ? GREEN : RED, 11.5, 800);
      s += T(300, 166, c.volOK ? '液体 ≤ 1/3：沸腾不易喷出' : '液体 > 1/3：沸腾易喷出！', c.volOK ? GREEN : RED, 11.5, 800);
      s += T(300, 194, '试管口斜向上，且不得朝人', GRAY, 11, 600);
      s += NOTEBOX(36, 268, 468, 46, [['炸裂/喷溅风险', c.risk + ' / 100', c.risk > 40 ? RED : GREEN, 12]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('火焰部位', ['外焰', '内焰', '焰心'][c.part]) + KV('该部位温度', c.temp + ' ℃') +
        KV('液体体积是否合规', c.volOK ? '≤ 1/3，合规' : '> 1/3，不合规') + KV('安全风险', c.risk + ' / 100');
    },
    note: '外焰与空气接触最充分、温度最高，加热用外焰；先来回预热再集中加热；液体不超过试管容积 1/3，管口与桌面约 45° 且不对人。'
  });
  reg({
    id: 'chem-j-op-airtight', title: '装置气密性检查（手握升温法）',
    match: ['气密性检查', '检查装置气密性', '装置气密性'],
    formula: '手握试管 → 气体受热膨胀（p↑）→ 若气密性良好，导管口冒气泡；松手后导管内形成一段水柱',
    hint: '先把导管一端浸入水中，再用手紧握试管；拖「气密性」看导管口是否冒气泡及松手后水柱。',
    params: [
      { key: 'tight', label: '装置气密性', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '良好' : '漏气'; } },
      { key: 'grip', label: '手握试管', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '紧握' : '松开'; } }
    ],
    calc: function (v) {
      var dT = v.grip ? 6 : 0;
      var bubble = v.tight && v.grip ? 1 : 0;
      var column = v.tight && !v.grip ? 1 : 0;
      return { dT: dT, bubble: bubble, column: column, tight: v.tight, grip: v.grip };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('气密性检查：热胀冷缩看气泡', '先把导管浸水，再手握试管；漏气则无气泡、无水柱');
      s += BK(300, 170, 160, 110, 0.72, '#dbeaff', '水槽');
      s += TT(90, 78, 54, 140, 0, 'rgba(255,255,255,0)');
      s += '<path d="M 144 96 Q 210 96 220 130 L 340 130 L 340 215" fill="none" stroke="' + BLUE + '" stroke-width="2.6"/>';
      if (c.grip) s += B(100, 130, 34, 52, '#f6d6c8', ORANGE, 1.5, 8) + T(117, 200, '手握', ORANGE, 10.5, 700, 'middle');
      else s += T(117, 165, '松手', GRAY, 10.5, 700, 'middle');
      for (var i = 0; i < 3; i++) {
        var by = 232 - i * 20 - (c.grip ? 6 : 0);
        if (c.bubble) s += C(340 + (i - 1) * 9, by, 5 + i, 'rgba(255,255,255,.8)', BLUE, 1.4);
      }
      if (c.column) s += B(336, 155, 8, 58, '#9fd6ff', BLUE, 1);
      s += T(360, c.bubble ? 150 : c.column ? 150 : 150,
        c.bubble ? '冒气泡 → 气密性良好' : c.column ? '形成水柱 → 气密性良好' : (c.tight ? '未握紧/未松手' : '无气泡、无水柱 → 漏气'),
        c.tight ? GREEN : RED, 11.5, 800);
      s += NOTEBOX(36, 290, 468, 34, [['ΔT', '+' + c.dT + ' ℃', ORANGE, 11.5]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('手握升温', '+' + c.dT + ' ℃') +
        KV('导管口现象', c.bubble ? '冒气泡' : c.column ? '松手形成一段水柱' : '无明显现象') +
        KV('结论', c.tight ? '气密性良好' : '装置漏气，需重接');
    },
    note: '检查气密性必须先形成密闭体系（导管末端浸水），再用手握（或微热）使气体受热膨胀；冒气泡说明气密性好，松手后水柱上升也是密闭良好的证据。'
  });
  reg({
    id: 'chem-j-op-filter', title: '过滤操作（一贴二低三靠）',
    match: ['过滤', '过滤操作', '一贴二低三靠', '粗盐过滤'],
    formula: '一贴：滤纸紧贴漏斗内壁；二低：滤纸边缘低于漏斗口、液面低于滤纸边缘；三靠：烧杯口靠玻璃棒、棒靠三层滤纸、漏斗下端靠烧杯内壁',
    hint: '切「规范 / 错误」并调「液面高度」，看滤液是否浑浊与违规点标红。',
    params: [
      { key: 'std', label: '操作规范', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '规范' : '有违规'; } },
      { key: 'level', label: '液面 / 滤纸高度', min: 0.3, max: 1.2, step: 0.1, def: 0.7, display: function (v) { return n(v * 100, 0) + '%'; } }
    ],
    calc: function (v) {
      var bad = (v.level > 1 ? 1 : 0) + (v.std ? 0 : 2);
      return { std: v.std, level: v.level, bad: bad, clear: bad === 0 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('过滤：一贴 · 二低 · 三靠', '液面高于滤纸边缘或玻璃棒靠单层滤纸都会使滤液浑浊');
      /* 铁架台与漏斗 */
      s += L(80, 60, 80, 285, GRAY, 4) + L(50, 285, 210, 285, GRAY, 4);
      s += L(80, 130, 236, 130, GRAY, 3);
      s += '<path d="M 170 130 L 260 130 L 228 205 L 202 205 Z" fill="#fff" stroke="' + BLUE + '" stroke-width="2.2"/>';
      s += '<path d="M 174 132 L 256 132 L 226 198 L 204 198 Z" fill="#f3f6fa" stroke="' + LGRAY + '" stroke-width="1.4"/>';
      var fy = 198 - c.level * 64;
      s += B(180, fy, 68, 198 - fy, '#e6d5b8', 'none', 0);
      for (var i = 0; i < 6; i++) s += C(196 + (i % 3) * 18, fy + 8 + Math.floor(i / 3) * 12, 2.5, '#9a7b4f');
      /* 倾倒烧杯与玻璃棒 */
      s += '<g transform="rotate(-38 130 92)">' + BK(92, 62, 66, 62, 0.6, '#e6d5b8') + '</g>';
      s += L(156, 100, 212, 152, c.std ? GREEN : RED, 3);
      /* 接收烧杯 */
      s += BK(186, 232, 88, 52, 0.45, c.clear ? '#dbeaff' : '#d9cbb0', '滤液');
      s += L(215, 205, 215, 236, BLUE, 2.2);
      s += T(300, 104, '一贴：滤纸紧贴漏斗内壁', GREEN, 11.5, 700);
      s += T(300, 132, '二低：滤纸低于漏斗、液面低于滤纸', c.level > 1 ? RED : GREEN, 11.5, 700);
      s += T(300, 160, '三靠：杯口靠棒、棒靠三层滤纸、下端靠杯壁', c.std ? GREEN : RED, 11.5, 700);
      s += T(300, 205, c.clear ? '滤液澄清：固体被滤纸截留' : '滤液浑浊：固液未有效分离', c.clear ? GREEN : RED, 12.5, 800);
      s += NOTEBOX(36, 290, 468, 34, [['违规点', c.bad + ' 处', c.bad ? RED : GREEN, 11.5]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('液面/滤纸', n(c.level, 1) + '（应 < 1）') + KV('违规点', c.bad + ' 处') +
        KV('滤液', c.clear ? '澄清' : '浑浊，需重滤');
    },
    note: '过滤分离不溶性固体与液体。核心是「一贴二低三靠」；若液面高于滤纸边缘，液体会从滤纸与漏斗之间直接流下导致滤液浑浊。'
  });
  reg({
    id: 'chem-j-op-evap', title: '蒸发结晶（玻璃棒搅拌与停止时机）',
    match: ['蒸发', '蒸发结晶', '蒸发皿', '玻璃棒搅拌'],
    formula: '蒸发溶剂使溶质析出；出现较多固体时停止加热，利用余热蒸干，防止固体飞溅',
    hint: '拖「加热时间」和「是否搅拌」，看水分减少、晶体析出与飞溅风险。',
    params: [
      { key: 'time', label: '加热时间 (min)', min: 0, max: 10, step: 1, def: 6, unit: ' min' },
      { key: 'stir', label: '玻璃棒搅拌', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '持续搅拌' : '不搅拌'; } }
    ],
    calc: function (v) {
      var water = Math.max(0, 100 - v.time * 12);
      var crystals = Math.max(0, 20 - water);
      var splash = (!v.stir && v.time >= 6) ? 80 : (v.time >= 9 ? 45 : 5);
      return { water: water, crystals: crystals, splash: splash, stop: crystals >= 48 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('蒸发：余热蒸干，出现较多固体即停', '玻璃棒不断搅拌，防止局部过热造成液滴飞溅');
      var ex = 170, ey = 185;
      s += L(80, 60, 80, 285, GRAY, 4) + L(50, 285, 230, 285, GRAY, 4) + L(80, 185, 140, 185, GRAY, 3);
      s += '<path d="M ' + (ex - 70) + ',' + ey + ' Q ' + ex + ',' + (ey + 54) + ' ' + (ex + 70) + ',' + ey + ' Z" fill="#f3f4f6" stroke="' + GRAY + '" stroke-width="2.2"/>';
      s += BURN(ex, 250, v.time > 0 ? 1 : 0);
      var h = clamp(c.water / 100, 0, 1) * 22;
      if (h > 1) s += '<path d="M ' + (ex - 58) + ',' + (ey + 1) + ' L ' + (ex + 58) + ',' + (ey + 1) + ' Q ' + ex + ',' + (ey + h + 8) + ' ' + (ex - 58) + ',' + (ey + 1) + ' Z" fill="#cfe9ff"/>';
      var cnt = Math.round(c.crystals / 5);
      for (var i = 0; i < cnt; i++) s += C(ex - 48 + (i * 17) % 96, ey + 6 + (i % 3) * 6, 3.5, '#fff', GOLD, 1.2);
      if (v.stir) s += L(156, 132, ex + 26, ey + 12, GRAY, 3.2);
      if (c.splash > 40) {
        for (var k = 0; k < 5; k++) s += C(ex - 40 + k * 20, ey - 30 - (k % 3) * 10, 3, ORANGE);
        s += T(285, 120, '⚠ 局部过热：液滴飞溅！', RED, 12, 800);
      } else s += T(285, 120, '受热均匀，无明显飞溅', GREEN, 12, 800);
      s += T(285, 155, '剩余水分 ' + n(c.water, 0) + ' g', BLUE, 12, 800);
      s += T(285, 185, '析出晶体 ' + n(c.crystals, 0) + ' g', GOLD, 12, 800);
      s += T(285, 220, c.stop ? '已达「较多固体」：停火用余热蒸干' : '继续加热并搅拌', c.stop ? GREEN : GRAY, 11, 700);
      s += NOTEBOX(36, 290, 468, 34, [['飞溅风险', c.splash + ' / 100', c.splash > 40 ? RED : GREEN, 11.5]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('剩余水分', n(c.water, 0) + ' g') + KV('析出晶体', n(c.crystals, 0) + ' g') +
        KV('是否该停火', c.stop ? '是（较多固体，用余热）' : '否') + KV('飞溅风险', c.splash + ' / 100');
    },
    note: '蒸发时用玻璃棒不断搅拌，使液体受热均匀；当蒸发皿中出现较多量固体时停止加热，利用余热将剩余水分蒸干，避免固体因过热飞溅。'
  });
  reg({
    id: 'chem-j-op-wash', title: '仪器洗涤与洗净标准',
    match: ['仪器洗涤', '洗净标准', '试管洗涤', '玻璃仪器洗净'],
    formula: '洗净标准：内壁附着的水膜均匀，既不聚成水滴，也不成股流下',
    hint: '调「油污残留」和「冲洗次数」，看水膜是否均匀（洗净）或成股/成滴（未净）。',
    params: [
      { key: 'grease', label: '油污残留 (%)', min: 0, max: 100, step: 10, def: 60, unit: '%' },
      { key: 'wash', label: '冲洗次数', min: 0, max: 6, step: 1, def: 2, unit: ' 次' }
    ],
    calc: function (v) {
      var left = Math.max(0, v.grease - v.wash * 20);
      return { left: left, clean: left <= 10 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('玻璃仪器洗净标准：水膜均匀', '既不聚成水滴，也不成股流下');
      var x = 160, y = 90;
      s += TT(x, y, 62, 160, 0.15, '#e0f2fe');
      if (c.left > 10) {
        for (var i = 0; i < 6; i++) s += C(x + 12 + (i % 3) * 18, y + 60 + Math.floor(i / 3) * 38, 4 + (i % 2), '#c8a86b');
        s += T(x + 31, y + 20, '油膜导致水聚成滴/成股', RED, 11, 800, 'middle');
      } else {
        s += B(x + 3, y + 20, 56, 132, 'rgba(126,206,244,.45)', 'none', 0);
        s += T(x + 31, y + 20, '水膜均匀 → 已洗净', GREEN, 11, 800, 'middle');
      }
      s += L(x + 90, 120, x + 140, 120, CYAN, 3) + AR(x + 140, 120, x + 152, 148, CYAN, 2);
      s += NOTEBOX(280, 100, 224, 140, [
        ['初始油污', v.grease + '%', ORANGE], ['冲洗次数', v.wash + ' 次', BLUE],
        ['残留油污', c.left + '%', c.clean ? GREEN : RED], ['结论', c.clean ? '洗净' : '未洗净', c.clean ? GREEN : RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('残留油污', c.left + '%') + KV('水膜状态', c.clean ? '均匀，不成滴不成股' : '聚成水滴或成股流下') +
        KV('结论', c.clean ? '已洗净' : '需继续洗涤');
    },
    note: '洗涤玻璃仪器：先倒净废液、注水振荡、用试管刷转动或上下移动刷洗，再用水冲洗；洗净标志是内壁水膜均匀，既不聚成水滴也不成股流下。'
  });
  reg({
    id: 'chem-j-op-measure', title: '量筒量取液体与视数误差',
    match: ['量筒读数', '量取液体', '仰视俯视', '量筒', '视数误差'],
    formula: '读数时视线与凹液面最低处相平；仰视读数偏小（实际偏大），俯视读数偏大（实际偏小）',
    hint: '设目标体积与读数视角，看「读到的数」和「实际量取体积」的偏差方向。',
    params: [
      { key: 'target', label: '目标体积 (mL)', min: 10, max: 80, step: 5, def: 40, unit: ' mL' },
      { key: 'eye', label: '读数视角', min: -1, max: 1, step: 1, def: 0, display: function (v) { return v < 0 ? '仰视' : v > 0 ? '俯视' : '平视'; } }
    ],
    calc: function (v) {
      var err = v.eye < 0 ? -5 : v.eye > 0 ? 5 : 0;
      /* 视线仰视：看到液面在更高刻度才与目标对齐 → 读数偏小、实际量取偏多 */
      var actual = clamp(v.target - err, 5, 95);
      return { eye: v.eye, target: v.target, read: v.target, actual: actual, delta: actual - v.target };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('量筒读数：视线平凹液面最低处', '仰视 → 实际偏多；俯视 → 实际偏少（量取一定体积时）');
      var bx = 130, by = 60, bw = 66, bh = 210, topY = by + bh - c.actual / 100 * bh;
      s += B(bx, by, bw, bh, '#f8fbff', BLUE, 2.2, 4) + B(bx - 12, by + bh, bw + 24, 10, '#dbeaff', BLUE, 1.6);
      s += B(bx + 2, topY, bw - 4, by + bh - topY, '#bfe6ff', 'none', 0);
      s += '<path d="M ' + (bx + 2) + ',' + topY + ' Q ' + (bx + bw / 2) + ',' + (topY + 7) + ' ' + (bx + bw - 2) + ',' + topY + '" fill="none" stroke="' + BLUE + '" stroke-width="2"/>';
      for (var k = 1; k < 10; k++) {
        var yy = by + bh - k * bh / 10;
        s += L(bx + bw - (k % 5 === 0 ? 16 : 9), yy, bx + bw, yy, GRAY, 1.2);
        s += T(bx + bw + 20, yy + 4, String(k * 10), GRAY, 9.5, 600);
      }
      var eyeY = topY + c.eye * 34;
      s += C(bx + bw + 78, eyeY, 10, '#ffe0c2', ORANGE, 1.4) + T(bx + bw + 78, eyeY + 4, '眼', ORANGE, 10, 800, 'middle');
      s += L(bx + bw / 2, topY, bx + bw + 68, eyeY, c.eye ? RED : GREEN, 1.6, c.eye ? true : false);
      s += NOTEBOX(300, 90, 204, 160, [
        ['目标读数', c.read + ' mL', BLUE], ['实际体积', c.actual + ' mL', c.eye ? RED : GREEN],
        ['偏差', (c.delta >= 0 ? '+' : '') + n(c.delta, 0) + ' mL', c.eye ? RED : GREEN],
        ['视角', c.eye < 0 ? '仰视' : c.eye > 0 ? '俯视' : '平视', c.eye ? RED : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('目标读数', c.read + ' mL') + KV('实际量取', c.actual + ' mL') +
        KV('误差', (c.delta >= 0 ? '+' : '') + n(c.delta, 0) + ' mL') +
        KV('规律', c.eye < 0 ? '仰视：实际偏多' : c.eye > 0 ? '俯视：实际偏少' : '平视：无误差');
    },
    note: '量筒读数视线须与凹液面最低点相平。量取指定体积时：仰视会使实际量取体积偏大（读数偏小），俯视会使实际体积偏小（读数偏大）；量筒不能作反应容器，也不能加热。'
  });
  reg({
    id: 'chem-j-op-lamp', title: '酒精灯火焰分层与温度',
    match: ['酒精灯', '酒精灯火焰', '外焰内焰焰心', '火焰温度'],
    formula: '火焰分外焰、内焰、焰心三层；外焰燃烧最充分、温度最高；禁止用燃着的酒精灯对点',
    hint: '切换是否盖灯帽与取用部位，看火焰三层与温度分布。',
    params: [
      { key: 'cap', label: '灯帽盖灭', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '盖灭' : '点燃'; } },
      { key: 'part', label: '加热部位', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['外焰', '内焰', '焰心'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var part = Math.round(clamp(v.part, 0, 2)), temp = v.cap ? 25 : [560, 380, 220][part];
      return { part: part, cap: v.cap, temp: temp };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('酒精灯：外焰温度最高', '用外焰加热；盖灯帽盖灭，不可用嘴吹或对点');
      var x = 175, y = 190;
      s += BURN(x, y, !c.cap);
      if (c.cap) s += B(x - 22, y - 32, 44, 14, '#e8e8e8', GRAY, 1.5, 3) + T(x, y - 44, '灯帽盖灭', GRAY, 11, 800, 'middle');
      else {
        s += '<path d="M ' + x + ',' + (y - 58) + ' Q ' + (x + 25) + ',' + (y - 12) + ' ' + x + ',' + (y + 8) +
          ' Q ' + (x - 25) + ',' + (y - 12) + ' ' + x + ',' + (y - 58) + ' Z" fill="none" stroke="' + RED + '" stroke-width="1.6" stroke-dasharray="4 3"/>';
        s += T(x + 38, y - 36, '外焰 ≈ 560 ℃', ORANGE, 11.5, 800);
        s += T(x + 38, y - 16, '内焰 ≈ 380 ℃', GOLD, 11.5, 700);
        s += T(x + 38, y + 4, '焰心 ≈ 220 ℃', BLUE, 11.5, 700);
      }
      s += NOTEBOX(310, 100, 194, 140, [
        ['状态', c.cap ? '已盖灭' : '燃烧中', c.cap ? GRAY : GREEN],
        ['取用部位', ['外焰', '内焰', '焰心'][c.part], ORANGE],
        ['温度', c.temp + ' ℃', c.cap ? GRAY : BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('状态', c.cap ? '盖灭' : '点燃') + KV('加热部位', ['外焰', '内焰', '焰心'][c.part]) +
        KV('温度', c.temp + ' ℃') + KV('熄灭方式', '灯帽盖灭，不可用嘴吹');
    },
    note: '酒精灯火焰分三层，外焰与氧气接触充分、温度最高，故用外焰加热；添酒精不超过容积 2/3、不少于 1/4；绝对禁止用一只燃着的酒精灯去点燃另一只，禁止用嘴吹灭，须用灯帽盖灭。'
  });

  /* ===================== 初中九年级 · 气体制备与性质 ===================== */
  reg({
    id: 'chem-j-o2-prep', title: '氧气的实验室制取与排水收集',
    match: ['氧气制取', '实验室制氧气', '高锰酸钾制氧', '过氧化氢制氧', '排水法收集'],
    formula: '2KMnO₄ △ K₂MnO₄ + MnO₂ + O₂↑；或 2H₂O₂ —MnO₂→ 2H₂O + O₂↑；O₂ 不易溶于水，可排水法收集',
    hint: '拖「反应时间」看气泡产生、集气瓶中水被排出、氧气纯度上升；排水法收集前先排尽装置内空气。',
    params: [
      { key: 't', label: '反应进度 (%)', min: 0, max: 100, step: 5, def: 60, unit: '%' },
      { key: 'method', label: '发生装置', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? 'H₂O₂ + MnO₂' : 'KMnO₄ 加热'; } }
    ],
    calc: function (v) {
      var frac = clamp(v.t / 100, 0, 1);
      var o2mL = Math.round(frac * 120);
      return { method: Math.round(v.method), frac: frac, o2: o2mL, waterLeft: 120 - o2mL, pure: frac >= 0.2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氧气制取：排水法收集', '2KMnO₄ △ K₂MnO₄+MnO₂+O₂↑ ｜ 2H₂O₂ —MnO₂→ 2H₂O+O₂↑');
      s += BURN(90, 200, c.method === 0 && c.frac > 0 ? 1 : 0);
      s += '<g transform="rotate(-18 190 130)">' + TT(168, 68, 44, 136, 0.25, '#d9c6e8') + '</g>';
      if (c.method === 1) s += T(120, 66, 'MnO₂ 催化剂', PURPLE, 10.5, 800);
      s += '<path d="M 208 86 Q 250 86 258 120 L 258 175 L 320 175 L 320 220" fill="none" stroke="' + BLUE + '" stroke-width="2.4"/>';
      s += BK(270, 188, 170, 106, 0.6, '#dbeaff', '水槽');
      /* 倒置集气瓶 */
      var jx = 308, jy = 146, jh = 106, fill = 1 - c.frac;
      s += B(jx, jy + (1 - fill) * 0, 64, jh, 'rgba(255,255,255,.9)', BLUE, 2, 3);
      s += B(jx + 2, jy + (1 - fill) * jh, 60, fill * jh, '#bfe6ff', 'none', 0);
      s += T(jx + 32, jy + 118, 'O₂ 收集 ' + n(c.o2, 0) + ' mL', BLUE, 10.5, 800, 'middle');
      if (c.frac > 0) for (var i = 0; i < 4; i++) s += C(320 + (i % 2) * 12, 205 - ((v.t + i * 20) % 60), 3.5, '#fff', BLUE, 1);
      s += T(380, 100, c.pure ? '气泡连续均匀 → 开始收集' : '先排尽装置内空气', c.pure ? GREEN : ORANGE, 11.5, 800);
      s += NOTEBOX(36, 302, 468, 24, [['O₂', c.o2 + ' mL', BLUE, 11]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('发生装置', c.method ? 'H₂O₂ + MnO₂（不需加热）' : 'KMnO₄ 加热') +
        KV('收集 O₂', c.o2 + ' mL') + KV('集气瓶余水', c.waterLeft + ' mL') +
        KV('收集时机', c.pure ? '空气已排尽，可收集' : '先排空气');
    },
    note: '用高锰酸钾制氧气时试管口要放一小团棉花（防粉末进导管），试管口略向下倾斜；排水法收集前须等气泡连续均匀冒出再收集，实验结束时先移导管后熄灯，防水倒吸。'
  });
  reg({
    id: 'chem-j-o2-prop', title: '氧气的化学性质（复燃 · 硫 · 铁丝燃烧）',
    match: ['氧气性质', '带火星复燃', '硫在氧气中燃烧', '铁丝在氧气中燃烧', '氧气浓度'],
    formula: 'O₂ 浓度越高燃烧越剧烈；S + O₂ 点燃 SO₂；3Fe + 2O₂ 点燃 Fe₃O₄（集气瓶底放少量水或细沙防炸裂）',
    hint: '调氧气浓度，看带火星木条是否复燃、硫的火焰亮度与铁丝剧烈程度。',
    params: [
      { key: 'o2', label: '氧气浓度 (%)', min: 21, max: 100, step: 1, def: 100, unit: '%' },
      { key: 'sub', label: '放入物质', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['带火星木条', '硫磺', '铁丝'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var sub = Math.round(clamp(v.sub, 0, 2)), relight = v.o2 >= 35;
      var intensity = clamp((v.o2 - 21) / 79, 0, 1);
      return { sub: sub, o2: v.o2, relight: relight, intensity: intensity };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氧气性质：浓度决定剧烈程度', '带火星木条复燃是检验氧气的方法；铁丝燃烧瓶底须放水或细沙');
      s += JAR(150, 84, 110, 168, '#e0f2fe', c.o2 / 100);
      s += L(205, 250, 205, 165, GRAY, 3);
      if (c.sub === 0) {
        s += L(205, 165, 205, 118, '#9a7b4f', 3);
        if (c.relight) {
          s += '<path d="M 205 118 Q 222 96 205 78 Q 188 96 205 118 Z" fill="' + ORANGE + '"/>';
          s += T(290, 130, '木条复燃 → 是氧气', GREEN, 12.5, 800);
        } else s += T(290, 130, '仅带火星，不复燃（浓度偏低）', ORANGE, 12, 800);
      } else if (c.sub === 1) {
        var rr = 10 + c.intensity * 14;
        s += '<path d="M 205 165 Q ' + (205 + rr) + ',' + (140 - c.intensity * 20) + ' 205,' + (120 - c.intensity * 20) +
          ' Q ' + (205 - rr) + ',' + (140 - c.intensity * 20) + ' 205,165 Z" fill="#7b61ff" opacity="' + n(0.35 + c.intensity * 0.55, 2) + '"/>';
        s += T(290, 130, '蓝紫色火焰，放热生成 SO₂', PURPLE, 12, 800);
        s += T(290, 158, '空气中仅为淡蓝色火焰', GRAY, 11);
      } else {
        s += B(162, 236, 86, 10, '#cfe9ff', BLUE, 1);
        s += C(205, 160, 6, '#444', '#222', 1);
        for (var k = 0; k < 7; k++) {
          var ang = k * 0.9;
          s += L(205, 160, 205 + Math.cos(ang) * (18 + c.intensity * 24), 160 + Math.sin(ang) * (18 + c.intensity * 24), ORANGE, 1.6);
        }
        s += T(290, 130, '剧烈火星四射 → Fe₃O₄', RED, 12, 800);
        s += T(290, 158, '瓶底放水/细沙防熔融物炸裂瓶底', GRAY, 11);
      }
      s += NOTEBOX(36, 286, 468, 38, [['O₂ 浓度', c.o2 + '%', BLUE, 12], ['燃烧强度', n(c.intensity * 100, 0) + '%', ORANGE, 12]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('O₂ 浓度', c.o2 + '%') + KV('带火星木条', c.relight ? '复燃' : '不复燃') +
        KV('反应剧烈程度', n(c.intensity * 100, 0) + '%') +
        KV('检验方法', '带火星木条复燃 → 氧气');
    },
    note: '氧气具有助燃性但不可燃。检验氧气用带火星木条（复燃），验满用带火星木条放在集气瓶口。物质在纯氧中比在空气中燃烧更剧烈，铁丝燃烧生成 Fe₃O₄ 而非 Fe₂O₃。'
  });
  reg({
    id: 'chem-j-co2-prep', title: '二氧化碳的实验室制取与向上排空气收集',
    match: ['二氧化碳制取', '实验室制二氧化碳', '大理石稀盐酸', '向上排空气法', 'CO2制取'],
    formula: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑；CO₂ 密度大于空气、能溶于水，用向上排空气法收集',
    hint: '拖「反应时间」看石灰石消耗、气泡产生与 CO₂ 充满集气瓶；不能用稀硫酸（生成微溶 CaSO₄ 覆盖表面阻碍反应）。',
    params: [
      { key: 't', label: '反应进度 (%)', min: 0, max: 100, step: 5, def: 50, unit: '%' },
      { key: 'acid', label: '酸的选择', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '稀硫酸（错误）' : '稀盐酸（正确）'; } }
    ],
    calc: function (v) {
      var rate = v.acid ? 0.1 : 1;
      var co2 = Math.round(clamp(v.t, 0, 100) * rate * 1.1);
      return { co2: co2, acid: Math.round(v.acid), rate: rate, full: co2 >= 95 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('CO₂ 制取：大理石 + 稀盐酸', 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑；向上排空气法');
      s += B(70, 76, 118, 150, '#f8fbff', BLUE, 2, 6) + B(72, 150, 114, 74, '#dbeaff', 'none', 0);
      for (var i = 0; i < 5; i++) s += C(92 + (i % 3) * 26, 208 - Math.floor(i / 3) * 16, 8, '#e5e0d0', GRAY, 1.2);
      s += B(110, 56, 38, 20, '#dbeaff', BLUE, 1.6);
      s += '<path d="M 148 78 Q 210 78 218 112 L 218 184 L 300 184 L 300 232" fill="none" stroke="' + BLUE + '" stroke-width="2.4"/>';
      s += B(272, 120, 76, 150, 'rgba(255,255,255,.85)', BLUE, 2, 4);
      s += B(274, 270 - c.co2 * 1.4, 72, c.co2 * 1.4, 'rgba(180,205,235,.55)', 'none', 0);
      s += T(310, 108, 'CO₂ 集气瓶', BLUE, 10.5, 800, 'middle');
      if (c.co2 > 0) for (var k = 0; k < 4; k++) s += C(292 + (k % 2) * 20, 240 - ((v.t + k * 25) % 90), 3.5, '#fff', BLUE, 1);
      s += T(372, 120, c.acid ? '稀硫酸生成 CaSO₄ 微溶膜' : '稀盐酸持续放出 CO₂', c.acid ? RED : GREEN, 11.5, 800);
      s += T(372, 150, c.acid ? '反应很快停止' : (c.full ? '已满：燃着木条放瓶口熄灭' : '导管伸到瓶底，向上排空气'), c.acid ? RED : GRAY, 11);
      s += NOTEBOX(36, 290, 468, 34, [['CO₂ 产生', c.co2 + ' mL', c.acid ? RED : BLUE, 11.5]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('酸', c.acid ? '稀硫酸（不推荐）' : '稀盐酸') + KV('CO₂ 产生量', c.co2 + ' mL') +
        KV('收集方法', '向上排空气法（ρCO₂ > ρ空气）') + KV('验满', '燃着木条置于瓶口熄灭');
    },
    note: '实验室制 CO₂ 用大理石/石灰石与稀盐酸，不用稀硫酸（CaSO₄ 微溶覆盖表面使反应停止），也不用浓盐酸（挥发出 HCl 使气体不纯）。CO₂ 能溶于水且密度比空气大，用向上排空气法，导管要伸到集气瓶底部。'
  });
  reg({
    id: 'chem-j-co2-prop', title: '二氧化碳性质（不支持燃烧 · 石灰水变浑浊）',
    match: ['二氧化碳性质', '石灰水变浑浊', 'CO2不支持燃烧', '阶梯蜡烛', '碳酸'],
    formula: 'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O；CO₂ + H₂O ⇌ H₂CO₃；CO₂ 一般不支持燃烧、密度大于空气',
    hint: '调「通入 CO₂ 量」看澄清石灰水先浑浊后（过量时）变清，以及蜡烛自下而上熄灭。',
    params: [
      { key: 'co2', label: '通入 CO₂ 量', min: 0, max: 100, step: 5, def: 40, unit: '%' }
    ],
    calc: function (v) {
      var p = clamp(v.co2, 0, 100);
      var turbid = p <= 60 ? p / 60 : Math.max(0, (100 - p) / 40);
      return { co2: p, turbid: turbid, over: p > 60 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('CO₂ 性质：不支持燃烧 + 使石灰水变浑浊', 'CO₂+Ca(OH)₂→CaCO₃↓+H₂O；过量 CO₂ 使 CaCO₃ 溶解变澄清');
      /* 烧杯 + 阶梯蜡烛 */
      s += BK(50, 130, 160, 140, 0, 'none', '');
      s += B(80, 220, 20, 46, '#fff', GRAY, 1.4) + B(140, 190, 20, 76, '#fff', GRAY, 1.4);
      s += '<path d="M 90 220 Q 98 205 90 194 Q 82 205 90 220 Z" fill="' + (c.co2 >= 20 ? '#9aa6bb' : ORANGE) + '"/>';
      s += '<path d="M 150 190 Q 158 175 150 164 Q 142 175 150 190 Z" fill="' + (c.co2 >= 45 ? '#9aa6bb' : ORANGE) + '"/>';
      s += T(130, 112, c.co2 >= 45 ? '下层先灭、上层后灭' : '蜡烛正常燃烧', c.co2 >= 45 ? GREEN : GRAY, 11, 800, 'middle');
      /* 石灰水试管 */
      s += TT(270, 76, 56, 160, 0.62, c.turbid > 0.15 ? 'rgba(230,230,225,.95)' : '#e0f2fe');
      for (var i = 0; i < Math.round(c.turbid * 22); i++) s += C(282 + (i * 13) % 34, 156 + (i * 7) % 60, 2, '#fff');
      s += L(298, 68, 298, 205, GRAY, 2);
      s += T(360, 120, c.over ? '过量 CO₂：浑浊又变清' : (c.turbid > 0.15 ? '生成 CaCO₃ 白色沉淀' : '澄清石灰水'), c.over ? ORANGE : BLUE, 11.5, 800);
      s += T(360, 152, 'CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂', GRAY, 10.5);
      s += NOTEBOX(36, 288, 468, 36, [['浑浊度', n(c.turbid * 100, 0) + '%', BLUE, 11.5]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('通入 CO₂', c.co2 + '%') + KV('石灰水浑浊度', n(c.turbid * 100, 0) + '%') +
        KV('蜡烛', c.co2 >= 45 ? '由下而上依次熄灭' : '正常燃烧') +
        KV('结论', 'CO₂ 不支持燃烧且密度大于空气');
    },
    note: 'CO₂ 一般不能燃烧也不支持燃烧、密度比空气大，故阶梯蜡烛下层先熄灭；通入澄清石灰水生成 CaCO₃ 白色沉淀（检验 CO₂），继续通入过量 CO₂ 则生成可溶性 Ca(HCO₃)₂ 而变澄清。'
  });
  reg({
    id: 'chem-j-burn-cond', title: '燃烧的三个条件与灭火原理',
    match: ['燃烧条件', '燃烧的三个条件', '着火点', '灭火原理'],
    formula: '燃烧需同时满足：① 可燃物 ② 与 O₂ 接触 ③ 温度达到着火点；破坏任一条件即可灭火',
    hint: '切换三个条件是否满足，看燃烧是否发生；再选灭火措施，看破坏了哪个条件。',
    params: [
      { key: 'fuel', label: '有可燃物', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '有' : '无'; } },
      { key: 'o2', label: '与 O₂ 接触', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '接触' : '隔绝'; } },
      { key: 'temp', label: '温度 ≥ 着火点', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '达到' : '未达到'; } }
    ],
    calc: function (v) {
      var burn = !!(v.fuel && v.o2 && v.temp);
      var ways = [];
      if (!v.fuel) ways.push('清除/隔离可燃物');
      if (!v.o2) ways.push('隔绝氧气');
      if (!v.temp) ways.push('降温至着火点以下');
      return { burn: burn, ways: ways };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('燃烧三条件：缺一不可', '可燃物 · 与 O₂ 接触 · 温度达着火点；灭火只需破坏其一');
      var cx = 175, cy = 195;
      s += B(125, 225, 100, 16, '#a8813d', '#8a652b', 1.5, 3);
      if (v.fuel) s += B(150, 198, 50, 27, '#d9b26f', '#a8813d', 1.5, 3);
      if (c.burn) s += '<path d="M ' + cx + ',' + (cy - 92) + ' Q ' + (cx + 44) + ',' + (cy - 22) + ' ' + cx + ',' + (cy + 8) +
        ' Q ' + (cx - 44) + ',' + (cy - 22) + ' ' + cx + ',' + (cy - 92) + ' Z" fill="' + ORANGE + '" opacity="0.9"/>';
      if (!v.o2) s += B(110, 120, 130, 110, 'rgba(154,166,187,.35)', LGRAY, 1.5, 8) + T(cx, 178, '隔绝 O₂', RED, 11, 800, 'middle');
      if (!v.temp) s += AR(cx + 90, 140, cx + 90, 205, CYAN, 2.5) + T(cx + 100, 175, '降温', CYAN, 10.5, 700);
      /* 三个条件卡片 */
      var items = [['① 可燃物', v.fuel], ['② 与 O₂ 接触', v.o2], ['③ 达着火点', v.temp]];
      for (var i = 0; i < 3; i++) {
        var y0 = 92 + i * 54;
        s += B(330, y0, 170, 42, items[i][1] ? '#eaf7ea' : '#fdeaea', items[i][1] ? GREEN : RED, 1.6, 8);
        s += T(415, y0 + 26, items[i][0] + '：' + (items[i][1] ? '满足' : '破坏'), items[i][1] ? GREEN : RED, 11.5, 800, 'middle');
      }
      s += T(330, 285, c.burn ? '✅ 燃烧发生' : '灭火原理：' + c.ways.join(' / '), c.burn ? GREEN : BLUE, 11.5, 800);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('燃烧是否发生', c.burn ? '是（三条件全满足）' : '否') +
        KV('已破坏条件', c.ways.length ? c.ways.join('、') : '无');
    },
    note: '燃烧三条件必须同时具备。灭火不是「降低着火点」（着火点是物质固有属性），而是清除可燃物、隔绝氧气或降温到着火点以下。'
  });
  reg({
    id: 'chem-j-water-elec', title: '电解水实验（体积比 2:1 与水的组成）',
    match: ['电解水', '水的组成', '水电解', '氢氧体积比'],
    formula: '2H₂O 通电 2H₂↑ + O₂↑；V(H₂) : V(O₂) = 2 : 1（同温同压）；水由氢、氧元素组成',
    hint: '调「通电时间」，看两管气体体积比恒为 2:1，并验证 H₂ 可燃烧、O₂ 使带火星木条复燃。',
    params: [
      { key: 't', label: '通电时间 (min)', min: 0, max: 10, step: 1, def: 6, unit: ' min' }
    ],
    calc: function (v) {
      var h2 = v.t * 4, o2 = v.t * 2;
      return { h2: h2, o2: o2, ratio: o2 > 0 ? h2 / o2 : 2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('电解水：V(H₂) : V(O₂) = 2 : 1', '2H₂O 通电 2H₂↑ + O₂↑；正极产 O₂，负极产 H₂');
      s += BK(60, 130, 240, 140, 0.78, '#dbeaff', '水槽（含少量 NaOH 增强导电）');
      s += B(110, 62, 44, 180, 'rgba(255,255,255,.9)', BLUE, 2, 4) + B(208, 62, 44, 180, 'rgba(255,255,255,.9)', BLUE, 2, 4);
      var hh = clamp(c.h2 * 1.5, 0, 130), ho = clamp(c.o2 * 1.5, 0, 65);
      s += B(112, 240 - hh, 40, hh, '#eaf7ea', 'none', 0) + B(210, 240 - ho, 40, ho, '#fdeaea', 'none', 0);
      s += T(132, 50, '阴极(−) H₂', GREEN, 11, 800, 'middle') + T(230, 50, '阳极(+) O₂', RED, 11, 800, 'middle');
      s += T(132, 240 - hh - 6, c.h2 + ' mL', GREEN, 10.5, 800, 'middle');
      s += T(230, 240 - ho - 6, c.o2 + ' mL', RED, 10.5, 800, 'middle');
      s += B(78, 100, 22, 14, '#cbd5e1', GRAY, 1) + B(260, 100, 22, 14, '#cbd5e1', GRAY, 1);
      s += NOTEBOX(320, 96, 184, 150, [
        ['负极 H₂', c.h2 + ' mL', GREEN], ['正极 O₂', c.o2 + ' mL', RED],
        ['体积比', '2 : 1', BLUE], ['结论', '水由 H、O 元素组成', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('负极 H₂', c.h2 + ' mL') + KV('正极 O₂', c.o2 + ' mL') +
        KV('体积比 H₂:O₂', '2 : 1') + KV('结论', '水由氢元素和氧元素组成');
    },
    note: '电解水「正氧负氢，氢二氧一」（体积比）。为增强水的导电性常加少量 NaOH 或 H₂SO₄；该实验证明水由氢、氧两种元素组成，不能推出水由 H₂ 和 O₂ 组成。'
  });

  /* ===================== 初中九年级 · 物质构成与微观 ===================== */
  reg({
    id: 'chem-j-mol-motion', title: '分子运动与扩散（温度影响）',
    match: ['分子运动', '扩散现象', '分子不停运动', '温度与分子运动'],
    formula: '分子总在不断运动；温度越高，分子运动速率越快，扩散越快',
    hint: '调「温度」与「时间」，看品红/氨分子在水中的扩散速度与均匀程度。',
    params: [
      { key: 'temp', label: '水温 (℃)', min: 0, max: 100, step: 5, def: 25, unit: ' ℃' },
      { key: 't', label: '扩散时间 (s)', min: 0, max: 60, step: 5, def: 20, unit: ' s' }
    ],
    calc: function (v) {
      var speed = 0.4 + v.temp / 100 * 1.8;
      var spread = clamp(v.t * speed / 60, 0, 1);
      return { speed: speed, spread: spread, temp: v.temp };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('分子运动：温度越高扩散越快', '品红分子从高浓度向低浓度自发扩散，最终均匀分布');
      s += BK(60, 90, 260, 165, 0.78, '#e0f2fe', '烧杯中的水');
      var x0 = 190, spreadPx = c.spread * 120;
      s += C(x0, 175, 12, '#e8592a', 'none', 0);
      for (var i = 0; i < 28; i++) {
        var ang = i * 2.399, rad = (i / 28) * spreadPx;
        var px = clamp(x0 + Math.cos(ang) * rad, 66, 314), py = clamp(175 + Math.sin(ang) * rad * 0.8, 96, 248);
        s += C(px, py, 3.5, ORANGE, 'none', 0);
      }
      s += AR(x0 + 18, 175, x0 + 20 + spreadPx, 175, ORANGE, 1.8);
      s += NOTEBOX(340, 96, 164, 150, [
        ['温度', c.temp + ' ℃', ORANGE], ['相对速率', n(c.speed, 2) + '×', BLUE],
        ['扩散程度', n(c.spread * 100, 0) + '%', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('水温', c.temp + ' ℃') + KV('相对扩散速率', n(c.speed, 2) + '×') +
        KV('均匀程度', n(c.spread * 100, 0) + '%') + KV('微观解释', '温度越高，分子热运动越剧烈');
    },
    note: '扩散现象说明分子在永不停息地做无规则运动，且分子间有间隔；温度越高分子运动越快，扩散越迅速（如热水中的品红扩散更快）。'
  });
  reg({
    id: 'chem-j-atom-struct', title: '原子结构：原子核与核外电子排布',
    match: ['原子结构', '原子核', '质子中子电子', '核外电子排布', '原子序数'],
    formula: '原子序数 = 核电荷数 = 质子数 = 核外电子数；相对原子质量 ≈ 质子数 + 中子数',
    hint: '选前 18 号元素，看质子、中子与分层排布电子数如何随原子序数变化。',
    params: [
      { key: 'Z', label: '原子序数 Z (1~18)', min: 1, max: 18, step: 1, def: 11, display: function (v) { return 'Z=' + Math.round(v); } },
      { key: 'shell', label: '显示电子层', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '分层' : '核式'; } }
    ],
    calc: function (v) {
      var Z = Math.round(clamp(v.Z, 1, 18));
      var names = ['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar'];
      var shells = Z <= 2 ? [Z] : Z <= 10 ? [2, Z - 2] : [2, 8, Z - 10];
      var N = Math.max(0, Math.round(Z * 2) - Z);
      return { Z: Z, name: names[Z - 1], shells: shells, e: Z, N: N, mass: Z + Math.max(0, N) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('原子结构：质子数 = 核外电子数', c.name + '：Z=' + c.Z + '，电子层 ' + c.shells.join(' / '));
      var cx = 175, cy = 175;
      s += C(cx, cy, 16, '#fdeaea', RED, 2) + T(cx - 6, cy - 2, '+' + c.Z, RED, 10, 800, 'middle');
      s += C(cx + 5, cy + 6, 4, '#9aa6bb', GRAY, 1);
      var r = [46, 78, 110];
      for (var k = 0; k < c.shells.length; k++) {
        s += C(cx, cy, r[k], 'none', LGRAY, 1.2);
        if (!v.shell) continue;
        var cnt = c.shells[k];
        for (var j = 0; j < cnt; j++) {
          var a = -Math.PI / 2 + j * 2 * Math.PI / cnt;
          s += C(cx + r[k] * Math.cos(a), cy + r[k] * Math.sin(a), 4.2, BLUE, 'none', 0);
        }
      }
      s += NOTEBOX(315, 88, 190, 170, [
        ['元素', c.name, BLUE], ['质子数', c.Z, RED], ['中子数(估计)', c.N, GRAY],
        ['核外电子', c.e, BLUE], ['电子排布', c.shells.join('/'), GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('元素 / 序数', c.name + ' / ' + c.Z) + KV('质子数 = 电子数', c.Z) +
        KV('电子层排布', c.shells.join('、')) + KV('相对原子质量≈', c.mass);
    },
    note: '原子由原子核（质子带正电、中子不带电）和核外电子（带负电）构成；原子不显电性是因为质子数 = 核外电子数 = 原子序数。最外层电子数决定元素化学性质。'
  });
  reg({
    id: 'chem-j-mass-conserve', title: '质量守恒定律的微观解释',
    match: ['质量守恒定律', '质量守恒微观', '化学反应前后原子不变', '原子守恒'],
    formula: '化学反应前后：原子种类、原子数目、原子质量均不变 → 物质总质量守恒；分子种类一定改变',
    hint: '调反应进度，数一数反应前后 H、O、C 原子个数，验证原子不增不减。',
    params: [
      { key: 'prog', label: '反应进度 (%)', min: 0, max: 100, step: 10, def: 50, display: function (v) { return Math.round(v) + '%'; } }
    ],
    calc: function (v) {
      /* 示意：2H₂ + O₂ → 2H₂O，固定 4 H + 2 O */
      var p = clamp(v.prog / 100, 0, 1);
      return { H: 4, O: 2, H2: 2 * (1 - p), O2: (1 - p), H2O: 2 * p, mass: 36 };
    },
    draw: function (v) {
      var c = this.calc(v), p = clamp(v.prog / 100, 0, 1);
      var s = HEAD('质量守恒：原子只是重新组合', '2H₂ + O₂ → 2H₂O；反应前后 H=4、O=2 恒不变；进度 ' + n(p * 100, 0) + '%');
      s += B(30, 74, 210, 164, '#f7f9fc', '#c3cad6', 1.4, 8) + T(135, 96, '反应前', BLUE, 12, 800, 'middle');
      s += B(300, 74, 210, 164, '#f7f9fc', '#c3cad6', 1.4, 8) + T(405, 96, '反应后', GREEN, 12, 800, 'middle');
      /* 反应前：2 个 H₂ + 1 个 O₂（随反应进度淡出） */
      s += '<g opacity="' + n(1 - 0.75 * p, 2) + '">';
      for (var i = 0; i < 2; i++) {
        s += MOL(66 + i * 60, 150, 11, 'H', '#dbeaff') + MOL(80 + i * 60, 150, 11, 'H', '#dbeaff') + L(77 + i * 60, 150, 80 + i * 60, 150, GRAY, 1.5);
      }
      s += MOL(165, 195, 13, 'O', '#fdeaea') + MOL(185, 195, 13, 'O', '#fdeaea') + L(177, 195, 173, 195, GRAY, 1.5);
      s += '</g>';
      /* 反应后：2 个 H₂O（随反应进度淡入） */
      s += '<g opacity="' + n(0.25 + 0.75 * p, 2) + '">';
      for (var k = 0; k < 2; k++) {
        var ox = 350 + k * 90, oy = 160;
        s += MOL(ox, oy - 22, 13, 'O', '#fdeaea') + MOL(ox - 20, oy + 12, 11, 'H', '#dbeaff') + MOL(ox + 20, oy + 12, 11, 'H', '#dbeaff');
        s += L(ox - 11, oy - 12, ox - 15, oy + 4, GRAY, 1.4) + L(ox + 11, oy - 12, ox + 15, oy + 4, GRAY, 1.4);
      }
      s += '</g>';
      s += AR(245, 156, 295, 156, ORANGE, 2.6);
      s += B(36, 246, 468 * p, 8, '#dbeaff', BLUE, 0.8, 3);
      s += NOTEBOX(36, 260, 468, 56, [
        ['H 原子数', '4 → 4（不变）', GREEN, 12], ['O 原子数', '2 → 2（不变）', GREEN, 12]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('剩余 H₂ / O₂', n(c.H2, 1) + ' / ' + n(c.O2, 1) + ' 个分子') +
        KV('生成 H₂O', n(c.H2O, 1) + ' 个分子') + KV('H 原子总数', c.H + ' → ' + c.H) +
        KV('O 原子总数', c.O + ' → ' + c.O);
    },
    note: '质量守恒的微观本质：化学反应只是原子的重新组合，反应前后原子的种类、数目、质量都不变；分子种类一定改变，元素种类不变，物质总质量守恒。'
  });
  reg({
    id: 'chem-j-solubility', title: '溶解度曲线与结晶方法',
    match: ['溶解度曲线', '溶解度', '结晶', '降温结晶', '蒸发结晶', '饱和溶液'],
    formula: '溶解度 S：100 g 水中最多溶解的溶质质量；陡升型（KNO₃）用降温结晶，平缓型（NaCl）用蒸发结晶',
    hint: '选物质与温度，看曲线上对应的溶解度、饱和溶液溶质质量分数与结晶方法。',
    params: [
      { key: 'kind', label: '物质', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? 'NaCl（平缓）' : 'KNO₃（陡升）'; } },
      { key: 'T', label: '温度 (℃)', min: 0, max: 100, step: 5, def: 40, unit: ' ℃' },
      { key: 'm', label: '加入溶质 (g / 100g 水)', min: 10, max: 160, step: 5, def: 80, unit: ' g' }
    ],
    calc: function (v) {
      var S = v.kind ? (36 + v.T * 0.0035) : (13.3 + v.T * 0.55 + v.T * v.T * 0.008);
      var dissolved = Math.min(v.m, S);
      return { S: S, dissolved: dissolved, solid: Math.max(0, v.m - S), sat: v.m >= S,
               w: dissolved / (100 + dissolved) * 100 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('溶解度曲线：陡升降温、平缓蒸发', 'S = 100 g 水中最多溶解的溶质质量（g）');
      var x0 = 60, y0 = 250, gw = 260, gh = 190;
      function X(t) { return x0 + t / 100 * gw; }
      function Y(sv) { return y0 - clamp(sv, 0, 170) / 170 * gh; }
      s += L(x0, y0, x0 + gw + 10, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 10, GRAY, 1.6);
      s += T(x0 + gw + 14, y0 + 4, 'T/℃', GRAY, 10.5, 700) + T(x0 - 34, y0 - gh - 6, 'S/g', GRAY, 10.5, 700);
      var p1 = [], p2 = [], t;
      for (t = 0; t <= 100; t += 2) {
        p1.push([X(t), Y(13.3 + t * 0.55 + t * t * 0.008)]);
        p2.push([X(t), Y(36 + t * 0.0035)]);
      }
      s += P.polyline(p1, ORANGE, 2.4) + P.polyline(p2, BLUE, 2.4);
      s += T(X(80), Y(13.3 + 80 * 0.55 + 80 * 80 * 0.008) - 10, 'KNO₃', ORANGE, 11, 800);
      s += T(X(82), Y(36 + 82 * 0.0035) - 10, 'NaCl', BLUE, 11, 800);
      s += C(X(v.T), Y(c.S), 5, v.kind ? BLUE : ORANGE, '#fff', 1.6);
      s += L(X(v.T), y0, X(v.T), Y(c.S), LGRAY, 1, true) + L(x0, Y(c.S), X(v.T), Y(c.S), LGRAY, 1, true);
      s += NOTEBOX(340, 80, 164, 180, [
        ['该温度 S', n(c.S, 1) + ' g', v.kind ? BLUE : ORANGE],
        ['已溶解', n(c.dissolved, 1) + ' g', GREEN],
        ['未溶固体', n(c.solid, 1) + ' g', c.solid ? RED : GRAY],
        ['质量分数', n(c.w, 1) + '%', BLUE],
        ['结晶方法', v.kind ? '降温结晶' : '蒸发结晶', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('S(' + v.T + '℃)', n(c.S, 1) + ' g / 100 g 水') + KV('已溶解', n(c.dissolved, 1) + ' g') +
        KV('未溶固体', n(c.solid, 1) + ' g') + KV('饱和质量分数', n(c.w, 1) + '%') +
        KV('推荐结晶', v.kind ? '蒸发结晶（受温度影响小）' : '降温结晶（受温度影响大）');
    },
    note: '溶解度随温度变化大的物质（KNO₃）适合降温结晶（冷却热饱和溶液）；变化小的（NaCl）适合蒸发结晶。饱和溶液溶质质量分数 = S/(100+S)×100%。'
  });
  reg({
    id: 'chem-j-indicator', title: '酸碱指示剂与溶液酸碱性',
    match: ['酸碱指示剂', '石蕊', '酚酞', '酸碱性', '紫色石蕊'],
    formula: '紫色石蕊：遇酸变红、遇碱变蓝、中性仍紫；无色酚酞：遇碱变红、遇酸和中性不变色',
    hint: '调 pH 并切换指示剂，看真实变色；注意「使紫色石蕊变红的是酸溶液，不是酸本身」。',
    params: [
      { key: 'pH', label: '溶液 pH', min: 1, max: 14, step: 1, def: 3, display: function (v) { return 'pH=' + Math.round(v); } },
      { key: 'ind', label: '指示剂', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '无色酚酞' : '紫色石蕊'; } }
    ],
    calc: function (v) {
      var pH = Math.round(clamp(v.pH, 1, 14)), ind = Math.round(v.ind);
      var type = pH < 7 ? '酸性' : pH > 7 ? '碱性' : '中性';
      var col = ind === 0 ? (pH < 7 ? '#e05a5a' : pH > 7 ? '#2f6fed' : '#7b61ff')
                          : (pH > 7 ? '#e05a8a' : '#f2f4f7');
      return { pH: pH, ind: ind, type: type, col: col };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('指示剂变色：石蕊酸红碱蓝，酚酞遇碱红', 'pH<7 酸性；pH=7 中性；pH>7 碱性');
      s += TT(130, 72, 66, 168, 0.65, c.col, c.ind ? '酚酞' : '石蕊');
      s += L(163, 58, 163, 222, GRAY, 2.5);
      s += T(163, 258, '溶液呈' + c.type + '（pH=' + c.pH + '）', c.pH === 7 ? GRAY : (c.pH < 7 ? RED : BLUE), 12, 800, 'middle');
      s += NOTEBOX(260, 84, 244, 160, [
        ['紫色石蕊', c.pH < 7 ? '变红' : c.pH > 7 ? '变蓝' : '仍紫', c.col],
        ['无色酚酞', c.pH > 7 ? '变红' : '不变色', c.pH > 7 ? '#e05a8a' : GRAY],
        ['酸碱性', c.type, c.pH < 7 ? RED : c.pH > 7 ? BLUE : GRAY],
        ['当前 pH', c.pH, BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('pH', c.pH) + KV('酸碱性', c.type) +
        KV('紫色石蕊', c.pH < 7 ? '红色' : c.pH > 7 ? '蓝色' : '紫色') +
        KV('无色酚酞', c.pH > 7 ? '红色' : '无色');
    },
    note: '指示剂只能检验溶液酸碱性，不能测具体 pH（测 pH 用 pH 试纸或 pH 计）；使紫色石蕊变红、无色酚酞不变色的是酸性溶液。'
  });
  reg({
    id: 'chem-j-neutral', title: '中和反应与酸碱滴定 pH 曲线',
    match: ['中和反应', '酸碱中和', '中和滴定', 'pH变化曲线', 'H+ + OH-'],
    formula: 'H⁺ + OH⁻ → H₂O；强酸强碱恰好中和时 pH=7，放热（中和热）',
    hint: '拖「加入碱体积」，看 H⁺ 与 OH⁻ 粒子数减少、pH 曲线跃变与放热。',
    params: [
      { key: 'vB', label: '加入 NaOH 体积 (mL)', min: 0, max: 40, step: 2, def: 20, unit: ' mL' },
      { key: 'c', label: '酸碱浓度 (mol/L)', min: 0.05, max: 0.2, step: 0.05, def: 0.1, display: function (v) { return n(v, 2) + ' mol/L'; } }
    ],
    calc: function (v) {
      var V0 = 20, veq = V0; /* 等浓度、等体积恰好中和 */
      /* mL × mol/L ÷ mL = mol/L，无需 ×1000；放热需把 mL 换算为 L 再乘中和热 */
      var excess = (v.vB - veq) * v.c / (V0 + v.vB);
      var pH = Math.abs(excess) < 1e-6 ? 7 : excess < 0 ? -Math.log10(-excess) : 14 + Math.log10(excess);
      pH = clamp(pH, 0.5, 13.5);
      var heat = Math.min(v.vB, veq) / 1000 * v.c * 57.3; /* kJ，按 1:1 与中和热 57.3 kJ/mol */
      return { pH: pH, heat: heat, eq: veq, vB: v.vB };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中和反应：H⁺ + OH⁻ → H₂O', '20 mL 酸 + ' + c.vB + ' mL 等浓度 NaOH；20 mL 恰好中和');
      var x0 = 56, y0 = 256, gw = 240, gh = 186;
      function X(vv) { return x0 + vv / 40 * gw; }
      function Y(ph) { return y0 - ph / 14 * gh; }
      s += L(x0, y0, x0 + gw + 8, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 8, GRAY, 1.6);
      s += L(x0, Y(7), x0 + gw, Y(7), LGRAY, 1, true) + T(x0 + gw + 10, Y(7) + 4, 'pH=7', GRAY, 9.5, 700);
      var pts = [];
      for (var b = 0; b <= 40; b += 0.5) {
        var ex = (b - 20) * v.c / (20 + b);
        var ph = Math.abs(ex) < 1e-6 ? 7 : ex < 0 ? -Math.log10(-ex) : 14 + Math.log10(ex);
        pts.push([X(b), Y(clamp(ph, 0.5, 13.5))]);
      }
      s += P.polyline(pts, PURPLE, 2.6);
      s += C(X(c.vB), Y(c.pH), 5, c.pH < 6.5 ? RED : c.pH > 7.5 ? BLUE : GREEN, '#fff', 1.6);
      s += L(X(c.vB), y0, X(c.vB), Y(c.pH), LGRAY, 1, true);
      s += NOTEBOX(315, 80, 190, 170, [
        ['加入 NaOH', c.vB + ' mL', BLUE], ['溶液 pH', n(c.pH, 2), c.pH < 7 ? RED : c.pH > 7 ? BLUE : GREEN],
        ['累计放热', n(c.heat, 2) + ' kJ', ORANGE], ['恰好中和', '20 mL（pH=7）', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('加入 NaOH', c.vB + ' mL') + KV('溶液 pH', n(c.pH, 2)) +
        KV('反应放热', n(c.heat, 2) + ' kJ') +
        KV('状态', Math.abs(c.vB - 20) < 1 ? '恰好中和' : c.vB < 20 ? '酸过量' : '碱过量');
    },
    note: '中和反应实质是 H⁺ + OH⁻ → H₂O，放热。强酸强碱恰好完全反应时 pH=7；滴定突跃在等当点附近，可用酚酞或甲基橙指示终点。'
  });
  reg({
    id: 'chem-j-metal-acid', title: '金属与酸反应制氢气（活动性 · 速率）',
    match: ['金属与酸', '制氢气', '锌粒稀硫酸', '金属活动性与速率', '氢气制取'],
    formula: 'Zn + H₂SO₄ → ZnSO₄ + H₂↑；Mg + 2HCl → MgCl₂ + H₂↑；金属越活泼、酸越浓、接触面积越大，反应越快',
    hint: '选金属与酸浓度，看气泡速率、生成 H₂ 体积与反应热。',
    params: [
      { key: 'metal', label: '金属', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['镁 Mg', '锌 Zn', '铁 Fe'][Math.round(v)]; } },
      { key: 'conc', label: '盐酸浓度 (mol/L)', min: 0.2, max: 2, step: 0.2, def: 1, display: function (v) { return n(v, 1) + ' mol/L'; } },
      { key: 't', label: '反应时间 (s)', min: 0, max: 60, step: 5, def: 30, unit: ' s' }
    ],
    calc: function (v) {
      var act = [1.8, 1.0, 0.55][Math.round(clamp(v.metal, 0, 2))];
      var rate = act * v.conc;
      var h2 = clamp(rate * v.t * 2.2, 0, 120); /* mL，底物充足示意 */
      return { metal: Math.round(v.metal), rate: rate, h2: h2, act: act };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('金属 + 酸 → H₂：活动性决定快慢', 'Mg > Zn > Fe > (H) > Cu；Cu 与稀盐酸不反应');
      s += BK(70, 120, 150, 140, 0.65, '#dbeaff', '稀盐酸');
      for (var i = 0; i < 4; i++) s += C(96 + (i % 2) * 34, 235 - Math.floor(i / 2) * 16, 9, '#b7bec9', GRAY, 1.2);
      var nb = Math.min(12, Math.round(c.rate * 6));
      for (var k = 0; k < nb; k++) s += C(92 + (k * 17) % 105, 225 - ((v.t * 2 + k * 23) % 95), 3.5, '#fff', BLUE, 1);
      s += '<path d="M 215 120 Q 250 120 255 150 L 255 205 L 295 205 L 295 250" fill="none" stroke="' + BLUE + '" stroke-width="2.2"/>';
      s += JAR(272, 130, 62, 128, '#eaf7ea', clamp(c.h2 / 120, 0, 1));
      s += NOTEBOX(350, 92, 154, 168, [
        ['金属', ['Mg', 'Zn', 'Fe'][c.metal], BLUE],
        ['相对速率', n(c.rate, 2) + '×', ORANGE],
        ['H₂ 体积', n(c.h2, 0) + ' mL', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('金属', ['镁', '锌', '铁'][c.metal]) + KV('相对反应速率', n(c.rate, 2) + '×') +
        KV('生成 H₂', n(c.h2, 0) + ' mL') + KV('检验 H₂', '点燃有淡蓝色火焰/爆鸣声');
    },
    note: '金属与酸反应放出 H₂ 的速率取决于金属活动性、酸浓度、温度与接触面积；等质量镁、锌、铁与足量酸反应，生成 H₂ 质量 Mg > Fe > Zn（按相对原子质量反比）。'
  });
  reg({
    id: 'chem-j-iron-rust', title: '铁生锈条件与防锈',
    match: ['铁生锈', '铁锈蚀', '防锈', '铁生锈条件', '吸氧腐蚀'],
    formula: '铁生锈需同时接触 O₂ 和 H₂O（有盐/酸加速）；隔绝 O₂ 或水、涂保护层、牺牲阳极均可防锈',
    hint: '切换「有水」「有氧气」「有盐」三条件及防护措施，看锈蚀程度。',
    params: [
      { key: 'water', label: '有水', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '有' : '干燥'; } },
      { key: 'o2', label: '有 O₂', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '有' : '隔绝'; } },
      { key: 'salt', label: '含盐/酸', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '是' : '否'; } },
      { key: 'coat', label: '涂油/刷漆防护', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '有防护' : '无防护'; } }
    ],
    calc: function (v) {
      var rust = (v.water && v.o2 && !v.coat) ? (v.salt ? 100 : 65) : 0;
      return { rust: rust, cond: !!(v.water && v.o2) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('铁生锈：水 + 氧气缺一不可', '盐/酸加速电化学腐蚀；涂油、刷漆、镀锌可隔绝保护');
      var x = 170, y = 165;
      s += B(x - 80, y - 20, 160, 24, '#aeb6c2', GRAY, 1.6, 4);
      if (v.water) s += B(x - 86, y + 8, 172, 62, '#bfe6ff', 'none', 0, 4) + T(x, y + 48, v.salt ? '盐水（加速）' : '水', BLUE, 10.5, 700, 'middle');
      if (v.coat) s += B(x - 82, y - 22, 164, 28, '#d9b26f', '#a8813d', 1.6, 4) + T(x, y - 4, '防护涂层', '#5c421c', 10, 800, 'middle');
      var dots = Math.round(c.rust / 8);
      for (var i = 0; i < dots; i++) s += C(x - 72 + (i * 19) % 144, y - 14 + (i % 3) * 7, 4.5, ORANGE, 'none', 0);
      s += NOTEBOX(310, 92, 194, 160, [
        ['同时有 H₂O 与 O₂', c.cond ? '是' : '否', c.cond ? ORANGE : GREEN],
        ['盐/酸加速', v.salt ? '是' : '否', v.salt ? RED : GRAY],
        ['防护措施', v.coat ? '有' : '无', v.coat ? GREEN : GRAY],
        ['锈蚀程度', c.rust + '%', c.rust ? RED : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('生锈条件', c.cond ? '水与氧气同时存在' : '缺少水或氧气') +
        KV('锈蚀程度', c.rust + '%') + KV('防锈方法', '涂油/刷漆/镀层/保持干燥');
    },
    note: '铁在潮湿空气中（同时接触 O₂ 与 H₂O）发生电化学腐蚀生成疏松的铁锈（主要成分 Fe₂O₃·xH₂O），不能保护内部铁；盐和酸会加速锈蚀。防锈核心是隔绝空气或水。'
  });

  /* ===================== 初中九年级 · 化学变化与物质世界 ===================== */
  reg({
    id: 'chem-j-candle', title: '蜡烛燃烧产物探究（水与二氧化碳）',
    match: ['蜡烛燃烧', '蜡烛燃烧探究', '检验水和二氧化碳', '蜡烛 flame'],
    formula: '石蜡 + O₂ 点燃 CO₂ + H₂O；干冷烧杯内壁有水雾，内壁涂石灰水变浑浊',
    hint: '调「燃烧时间」，看罩在火焰上方的干冷烧杯出现水雾、涂石灰水变浑浊，以及熄灭后白烟复燃。',
    params: [
      { key: 't', label: '燃烧时间 (s)', min: 0, max: 60, step: 5, def: 30, unit: ' s' },
      { key: 'test', label: '检验方式', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['干冷烧杯(水)', '石灰水(CO₂)', '熄灭后点白烟'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var test = Math.round(clamp(v.test, 0, 2));
      var amount = clamp(v.t / 60, 0, 1);
      return { test: test, amount: amount, water: amount * 100, co2: amount * 100 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('蜡烛燃烧：检验 H₂O 与 CO₂', '石蜡 + O₂ → CO₂ + H₂O；熄灭时的白烟是石蜡蒸气凝成的固体小颗粒');
      var cx = 175, cy = 220;
      s += B(cx - 16, cy - 12, 32, 72, '#fff4dc', GRAY, 1.5, 3) + L(cx, cy - 12, cx, cy - 22, '#333', 2);
      s += '<path d="M ' + cx + ',' + (cy - 72) + ' Q ' + (cx + 14) + ',' + (cy - 40) + ' ' + cx + ',' + (cy - 22) +
        ' Q ' + (cx - 14) + ',' + (cy - 40) + ' ' + cx + ',' + (cy - 72) + ' Z" fill="' + ORANGE + '"/>';
      if (c.test === 0) {
        s += B(cx - 52, cy - 132, 104, 56, 'rgba(255,255,255,.7)', BLUE, 2, 6);
        for (var i = 0; i < Math.round(c.amount * 16); i++) s += C(cx - 42 + (i * 13) % 84, cy - 120 + (i % 3) * 10, 3, '#9fd6ff');
        s += T(cx, cy - 145, '干冷烧杯内壁出现水雾', BLUE, 11, 800, 'middle');
      } else if (c.test === 1) {
        s += B(cx - 52, cy - 132, 104, 56, 'rgba(230,230,225,.9)', BLUE, 2, 6);
        for (var k = 0; k < Math.round(c.amount * 20); k++) s += C(cx - 42 + (k * 11) % 84, cy - 120 + (k % 3) * 10, 2.5, '#fff');
        s += T(cx, cy - 145, '石灰水变浑浊 → 有 CO₂', ORANGE, 11, 800, 'middle');
      } else {
        s += L(cx, cy - 26, cx + 6, cy - 60, LGRAY, 1.5, true);
        s += AR(cx + 36, cy - 56, cx + 8, cy - 52, RED, 2);
        s += T(cx, cy - 145, '点燃白烟 → 蜡烛重新燃烧', GREEN, 11, 800, 'middle');
      }
      s += NOTEBOX(300, 90, 204, 150, [
        ['生成水', n(c.water, 0) + '%', BLUE], ['生成 CO₂', n(c.co2, 0) + '%', ORANGE],
        ['元素推断', '石蜡含 C、H', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('检验方式', ['干冷烧杯（水雾）', '石灰水（变浑浊）', '点燃白烟（复燃）'][c.test]) +
        KV('生成程度', n(c.amount * 100, 0) + '%') + KV('结论', '石蜡含碳、氢元素');
    },
    note: '蜡烛燃烧生成水和二氧化碳：干冷烧杯内壁出现水雾证明有水，内壁涂澄清石灰水变浑浊证明有 CO₂；熄灭后白烟是石蜡蒸气凝成的固体小颗粒，可被点燃使蜡烛复燃。'
  });
  reg({
    id: 'chem-j-carbon', title: '碳的同素异形体：金刚石 · 石墨 · C₆₀',
    match: ['金刚石', '石墨', 'C60', '碳的同素异形体', '木炭吸附'],
    formula: '金刚石：空间网状（正四面体，最硬）；石墨：层状（层间易滑、导电）；C₆₀：足球状分子',
    hint: '切换三种结构，看碳原子的连接方式如何决定硬度、导电性等性质；同素异形体化学性质相似、物理性质差异大。',
    params: [
      { key: 'form', label: '碳单质', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['金刚石', '石墨', 'C₆₀'][Math.round(v)]; } },
      { key: 'layer', label: '石墨层数 / 观察', min: 1, max: 3, step: 1, def: 2, display: function (v) { return v + ' 层'; } }
    ],
    calc: function (v) {
      var f = Math.round(clamp(v.form, 0, 2));
      var hard = [10, 1, 2][f], cond = [0, 1, 0][f];
      return { form: f, hard: hard, cond: cond, layers: Math.round(clamp(v.layer, 1, 3)) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('碳的同素异形体：结构决定性质', '碳原子排列方式不同 → 物理性质差异大，化学性质相似');
      var cx = 175, cy = 175;
      if (c.form === 0) {
        for (var i = 0; i < 4; i++) {
          var a = i * Math.PI / 2 + Math.PI / 4;
          s += L(cx, cy, cx + 62 * Math.cos(a), cy + 62 * Math.sin(a), BLUE, 2.4);
          s += C(cx + 62 * Math.cos(a), cy + 62 * Math.sin(a), 9, '#dbeaff', BLUE, 1.5);
        }
        s += C(cx, cy, 9, '#dbeaff', BLUE, 1.5) + T(cx, cy + 96, '正四面体空间网状', BLUE, 11, 800, 'middle');
      } else if (c.form === 1) {
        for (var L0 = 0; L0 < c.layers; L0++) {
          var ly = 120 + L0 * 42;
          for (var r = 0; r < 3; r++) for (var q = 0; q < 6; q++) {
            var hx = 95 + q * 30 + (r % 2) * 15, hy = ly + r * 11;
            s += C(hx, hy, 4.5, '#dbeaff', BLUE, 1);
            if (q < 5) s += L(hx + 4, hy, hx + 26, hy, LGRAY, 1);
          }
          if (L0 < c.layers - 1) s += L(95, ly + 38, 250, ly + 38, LGRAY, 1, true);
        }
        s += T(cx, cy + 96, '层状结构，层间可滑动', BLUE, 11, 800, 'middle');
      } else {
        for (var k = 0; k < 20; k++) {
          var ang = k * 2 * Math.PI / 20;
          s += C(cx + 62 * Math.cos(ang), cy + 62 * Math.sin(ang), 7, '#dbeaff', BLUE, 1.2);
        }
        s += C(cx, cy, 42, 'none', BLUE, 1.5) + T(cx, cy + 96, 'C₆₀ 足球状分子', BLUE, 11, 800, 'middle');
      }
      s += NOTEBOX(300, 90, 204, 160, [
        ['硬度(莫氏)', c.hard + ' / 10', c.hard === 10 ? GREEN : ORANGE],
        ['导电性', c.cond ? '良好（自由电子）' : '不导电', c.cond ? GREEN : GRAY],
        ['碳原子连接', c.form === 0 ? '立体网状' : c.form === 1 ? '层状六元环' : '五/六元环笼状', BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('碳单质', ['金刚石', '石墨', 'C₆₀'][c.form]) + KV('硬度（莫氏）', c.hard + ' / 10') +
        KV('导电性', c.cond ? '良好' : '不导电') + KV('关系', '互为同素异形体');
    },
    note: '金刚石、石墨、C₆₀ 都由碳元素组成，互为同素异形体。金刚石硬度大（空间网状），石墨质软且导电（层状、有自由移动电子）；它们燃烧充分产物都是 CO₂。'
  });
  reg({
    id: 'chem-j-co-reduce', title: '一氧化碳还原氧化铁（炼铁原理）',
    match: ['一氧化碳还原氧化铁', '炼铁', 'CO还原Fe2O3', '赤铁矿'],
    formula: '3CO + Fe₂O₃ 高温 2Fe + 3CO₂；先通 CO 后加热（防爆炸），先停热后停 CO（防铁被氧化与倒吸）',
    hint: '拖「反应进度」，看红棕色 Fe₂O₃ 变黑（铁粉）、尾气 CO₂ 使石灰水变浑浊；尾气 CO 必须点燃或收集。',
    params: [
      { key: 'prog', label: '反应进度 (%)', min: 0, max: 100, step: 10, def: 60, display: function (v) { return Math.round(v) + '%'; } }
    ],
    calc: function (v) {
      var p = clamp(v.prog / 100, 0, 1);
      return { prog: p, fe: 2 * p, co2: 3 * p, coLeft: 3 * (1 - p) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('CO 还原 Fe₂O₃：先通气后点灯', '3CO + Fe₂O₃ 高温 2Fe + 3CO₂；尾气 CO 有毒须处理');
      s += L(50, 140, 150, 140, GRAY, 3) + L(50, 240, 150, 240, GRAY, 3);
      s += B(130, 108, 150, 54, '#fff', GRAY, 2, 8);
      s += B(148, 122, 112, 24, c.prog > 0.5 ? '#4b4f57' : '#b85c47', 'none', 0);
      s += BURN(205, 210, 1);
      s += L(280, 135, 330, 135, BLUE, 2.4) + L(330, 135, 330, 215, BLUE, 2.4) + L(330, 215, 355, 215, BLUE, 2.4);
      s += TT(350, 170, 52, 138, 0.55, 'rgba(235,235,230,.9)');
      s += T(80, 118, 'CO →', BLUE, 11.5, 800);
      s += T(375, 118, '尾气点燃处理 CO', ORANGE, 10.5, 800);
      s += NOTEBOX(36, 288, 468, 36, [
        ['生成 Fe', n(c.fe, 2) + ' mol', GREEN, 11.5], ['生成 CO₂', n(c.co2, 2) + ' mol', BLUE, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('反应进度', n(c.prog * 100, 0) + '%') + KV('生成 Fe', n(c.fe, 2) + ' mol') +
        KV('生成 CO₂', n(c.co2, 2) + ' mol') + KV('实验顺序', '先通 CO 后加热，先停热后停 CO');
    },
    note: 'CO 还原 Fe₂O₃ 生成铁和 CO₂（红棕色粉末变黑），实验前必须先通 CO 排尽空气再加热以防爆炸，结束时先停止加热继续通 CO 至冷却以防铁被重新氧化；尾气 CO 有毒，必须点燃或收集。'
  });
  reg({
    id: 'chem-j-dissolve', title: '溶解、乳化与饱和溶液',
    match: ['溶解', '乳化', '饱和溶液', '洗涤剂乳化', '溶质溶剂'],
    formula: '一定温度下，一定量溶剂中达到饱和后不能再溶解该溶质；洗涤剂有乳化作用，把油污分散成细小液滴',
    hint: '调「加入溶质」与「是否加洗涤剂」，看溶解/乳化与是否出现未溶固体或分层。',
    params: [
      { key: 'm', label: '加入溶质 (g)', min: 0, max: 80, step: 5, def: 40, unit: ' g' },
      { key: 'limit', label: '该温度溶解度上限 (g)', min: 20, max: 60, step: 5, def: 36, unit: ' g' },
      { key: 'soap', label: '加洗涤剂（乳化油污）', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '加' : '不加'; } }
    ],
    calc: function (v) {
      var dis = Math.min(v.m, v.limit), solid = Math.max(0, v.m - v.limit);
      return { dis: dis, solid: solid, sat: v.m >= v.limit, w: dis / (100 + dis) * 100, soap: v.soap };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('溶解与乳化：溶解有限，乳化分散', '饱和后固体不再溶解；洗涤剂使油污乳化成细小液滴随水冲走');
      s += BK(70, 80, 190, 170, 0.72, '#dbeaff', '100 g 水');
      if (c.soap) {
        for (var i = 0; i < 18; i++) s += C(86 + (i * 17) % 158, 150 + (i * 13) % 85, 3.5, '#f5d9a8', ORANGE, 0.8);
        s += T(165, 272, '油污被乳化成细小液滴，不再分层', GREEN, 11, 800, 'middle');
      } else {
        for (var k = 0; k < Math.round(c.dis / 4); k++) s += C(86 + (k * 19) % 158, 140 + (k * 11) % 95, 2.5, BLUE);
        if (c.solid) s += B(78, 228, 174, 16, '#d9cbb0', '#a8813d', 1);
        s += T(165, 272, c.sat ? '已达饱和：底部有未溶固体' : '不饱和：溶质全部溶解', c.sat ? ORANGE : GREEN, 11, 800, 'middle');
      }
      s += NOTEBOX(290, 90, 214, 160, [
        ['已溶解', n(c.dis, 0) + ' g', BLUE], ['未溶固体', n(c.solid, 0) + ' g', c.solid ? RED : GRAY],
        ['溶质质量分数', n(c.w, 1) + '%', GREEN], ['乳化', c.soap ? '发生' : '未加洗涤剂', ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('已溶解', n(c.dis, 0) + ' g') + KV('未溶固体', n(c.solid, 0) + ' g') +
        KV('溶质质量分数', n(c.w, 1) + '%') + KV('状态', c.sat ? '饱和溶液' : '不饱和溶液');
    },
    note: '溶解是溶质以分子/离子形式均匀分散到溶剂中；乳化是洗涤剂把大油滴分散成细小液滴随水冲走，并非溶解。饱和溶液指一定温度下不能继续溶解该溶质的溶液。'
  });
  reg({
    id: 'chem-j-crude-salt', title: '粗盐提纯四步（溶解 · 过滤 · 蒸发 · 计算产率）',
    match: ['粗盐提纯', '粗盐提纯步骤', '产率计算', '蒸发滤液'],
    formula: '产率 = 精盐质量 / 粗盐质量 × 100%；不溶性杂质用溶解—过滤—蒸发除去',
    hint: '调「粗盐质量」与「杂质比例」和「回收率」，看四步流程与精盐产率。',
    params: [
      { key: 'crude', label: '粗盐质量 (g)', min: 5, max: 20, step: 1, def: 10, unit: ' g' },
      { key: 'imp', label: '不溶性杂质 (%)', min: 0, max: 20, step: 2, def: 8, unit: '%' },
      { key: 'loss', label: '过滤蒸发损失 (%)', min: 0, max: 15, step: 1, def: 4, unit: '%' }
    ],
    calc: function (v) {
      var pure = v.crude * (1 - v.imp / 100);
      var got = pure * (1 - v.loss / 100);
      return { pure: pure, got: got, yield: got / v.crude * 100, imp: v.crude * v.imp / 100 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('粗盐提纯：溶解 → 过滤 → 蒸发 → 算产率', '玻璃棒作用：搅拌加速溶解 / 引流 / 搅拌防飞溅 / 转移固体');
      var steps = ['① 溶解', '② 过滤', '③ 蒸发', '④ 计算产率'];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 120;
        s += B(x, 90, 104, 76, '#f7f9fc', i === 3 ? GREEN : BLUE, 1.6, 8);
        s += T(x + 52, 120, steps[i], BLUE, 12, 800, 'middle');
        s += T(x + 52, 148, ['玻璃棒搅拌', '一贴二低三靠', '较多固体停火', n(c.yield, 1) + '%'][i], GRAY, 10.5, 600, 'middle');
        if (i < 3) s += AR(x + 106, 128, x + 118, 128, ORANGE, 2);
      }
      s += NOTEBOX(40, 195, 460, 96, [
        ['粗盐', v.crude + ' g', GRAY, 12], ['不溶性杂质', n(c.imp, 2) + ' g', ORANGE, 12],
        ['理论 NaCl', n(c.pure, 2) + ' g', BLUE, 12], ['精盐实得', n(c.got, 2) + ' g（产率 ' + n(c.yield, 1) + '%）', GREEN, 12]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('粗盐', v.crude + ' g') + KV('不溶性杂质', n(c.imp, 2) + ' g') +
        KV('精盐实得', n(c.got, 2) + ' g') + KV('产率', n(c.yield, 1) + '%');
    },
    note: '粗盐提纯（除不溶性杂质）四步：溶解、过滤、蒸发、计算产率。玻璃棒四次作用分别是搅拌加速溶解、引流、搅拌防局部过热飞溅、转移固体；产率偏低常因过滤/蒸发损失或转移不彻底。'
  });
  reg({
    id: 'chem-j-valence', title: '化合价与化学式书写（交叉法）',
    match: ['化合价', '化学式书写', '交叉法', '正负化合价代数和为零'],
    formula: '化合物中正负化合价代数和为零；交叉法：|正价|与|负价|约简后交叉作下标',
    hint: '选择常见元素组合，看化合价绝对值交叉、约简得到化学式并验证代数和为 0。',
    params: [
      { key: 'pair', label: '元素组合', min: 0, max: 3, step: 1, def: 0,
        display: function (v) { return ['Na / Cl', 'Mg / O', 'Al / O', 'Ca / OH'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var P0 = [[1, -1, 'NaCl', 1, 1], [2, -2, 'MgO', 1, 1], [3, -2, 'Al₂O₃', 2, 3], [2, -1, 'Ca(OH)₂', 1, 2]][Math.round(clamp(v.pair, 0, 3))];
      return { pos: P0[0], neg: P0[1], formula: P0[2], a: P0[3], b: P0[4], sum: P0[0] * P0[3] + P0[1] * P0[4] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('化合价交叉法：代数和为零', '先约简绝对值再交叉，原子团作整体加括号');
      s += B(60, 92, 150, 100, '#eef4ff', BLUE, 2, 8) + B(330, 92, 150, 100, '#fdeaea', RED, 2, 8);
      s += T(135, 132, '+' + c.pos, BLUE, 26, 800, 'middle') + T(135, 168, '正价', BLUE, 10.5, 700, 'middle');
      s += T(405, 132, c.neg, RED, 26, 800, 'middle') + T(405, 168, '负价', RED, 10.5, 700, 'middle');
      s += AR(215, 142, 325, 142, ORANGE, 2.6);
      s += T(270, 126, '约简后交叉', ORANGE, 11, 800, 'middle');
      s += B(150, 218, 240, 52, '#f7f9fc', GREEN, 2, 8);
      s += T(270, 254, '化学式：' + c.formula, GREEN, 20, 800, 'middle');
      s += T(270, 292, '验证：(+' + c.pos + ')×' + c.a + ' + (' + c.neg + ')×' + c.b + ' = ' + c.sum, GRAY, 11.5, 700, 'middle');
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('正 / 负化合价', '+' + c.pos + ' / ' + c.neg) + KV('化学式', c.formula) +
        KV('正负化合价代数和', c.sum + '（应为 0）');
    },
    note: '化合物中各元素正负化合价代数和为零；原子团（如 OH、SO₄、NO₃）在反应中常作整体，化合价代数和等于其离子电荷数。'
  });
  reg({
    id: 'chem-j-ph-test', title: 'pH 试纸的使用与比色',
    match: ['pH试纸', '测定溶液pH', 'pH比色', '溶液酸碱度'],
    formula: '用玻璃棒蘸取待测液滴在干燥 pH 试纸上，与标准比色卡对照读出整数 pH；不可先润湿试纸',
    hint: '选 pH 与「是否先润湿试纸」，看测得值与真实值的偏差（酸性稀释偏高、碱性稀释偏低）。',
    params: [
      { key: 'pH', label: '真实 pH', min: 1, max: 13, step: 1, def: 3, display: function (v) { return 'pH=' + Math.round(v); } },
      { key: 'wet', label: '先把试纸润湿', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '是（错误）' : '否（规范）'; } }
    ],
    calc: function (v) {
      var pH = Math.round(clamp(v.pH, 1, 13));
      var read = v.wet ? (pH < 7 ? Math.min(14, pH + 1) : pH > 7 ? Math.max(1, pH - 1) : pH) : pH;
      return { pH: pH, read: read, wet: v.wet, err: read - pH };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('pH 试纸：干燥、蘸取、比色', '不可直接把试纸伸入待测液，也不可先用水润湿');
      var cols = ['#e54b4b','#f07b3f','#f4b942','#e8d84b','#b8d64b','#7bc84b','#4cb96b','#3fbba8','#3aa9c9','#3d87d6','#4b5fd0','#7b4fd0','#a641b5'];
      var pH = c.pH, read = c.read;
      s += B(60, 96, 200, 60, '#fff', '#c3cad6', 1.4, 5);
      for (var i = 0; i < 13; i++) {
        s += B(70 + i * 14, 106, 12, 40, cols[i], 'none', 0, 2);
        s += T(76 + i * 14, 166, String(i + 1), GRAY, 9, 600, 'middle');
      }
      s += B(140, 198, 44, 44, cols[read - 1], '#1f2a3d', 1.6, 3);
      s += T(162, 258, '测得 pH = ' + read, c.err ? RED : GREEN, 12, 800, 'middle');
      s += NOTEBOX(290, 96, 214, 160, [
        ['真实 pH', c.pH, BLUE], ['润湿试纸', c.wet ? '是（稀释）' : '否', c.wet ? RED : GREEN],
        ['测得 pH', read, c.err ? RED : GREEN], ['偏差', (c.err >= 0 ? '+' : '') + c.err, c.err ? RED : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('真实 pH', c.pH) + KV('测得 pH', c.read) +
        KV('偏差', (c.err >= 0 ? '+' : '') + c.err) +
        KV('规范', '干燥试纸 + 玻璃棒蘸取 + 与标准比色卡比色');
    },
    note: 'pH 试纸测得的数值为整数；先用水润湿相当于稀释溶液，酸性溶液 pH 偏大、碱性溶液 pH 偏小、中性不变；严禁将试纸直接浸入待测液污染试剂。'
  });
  reg({
    id: 'chem-j-fuel', title: '燃料燃烧、热值与能源利用',
    match: ['燃料', '热值', '化石燃料', '完全燃烧', '新能源'],
    formula: 'Q放 = mq（固体/液体燃料）或 Q放 = Vq（气体燃料）；完全燃烧放热更多、污染更少',
    hint: '选燃料与质量，看放热与 CO₂ 排放，理解热值是燃料本身的特性。',
    params: [
      { key: 'fuel', label: '燃料', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['煤', '天然气 CH₄', '氢气 H₂'][Math.round(v)]; } },
      { key: 'm', label: '消耗量（kg 或 m³）', min: 0.1, max: 2, step: 0.1, def: 1, display: function (v) { return n(v, 1); } }
    ],
    calc: function (v) {
      var q = [3.0e7, 3.6e7, 1.26e8][Math.round(clamp(v.fuel, 0, 2))]; /* J/kg 或 J/m³ */
      var co2 = [2.6, 1.96, 0][Math.round(clamp(v.fuel, 0, 2))] * v.m; /* kg CO₂ */
      return { q: q / 1e7, Q: q * v.m / 1e7, co2: co2, fuel: Math.round(v.fuel) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('燃料热值：Q = mq（或 Vq）', '热值是燃料本身属性，只与种类有关，与质量/是否完全燃烧无关');
      var cx = 160, cy = 185;
      s += B(95, cy - 12, 130, 36, '#d9b26f', '#a8813d', 1.6, 5);
      if (c.fuel === 2) s += '<path d="M ' + cx + ',' + (cy - 92) + ' Q ' + (cx + 28) + ',' + (cy - 34) + ' ' + cx + ',' + (cy - 12) +
        ' Q ' + (cx - 28) + ',' + (cy - 34) + ' ' + cx + ',' + (cy - 92) + ' Z" fill="#4ea8de" opacity="0.85"/>';
      else s += '<path d="M ' + cx + ',' + (cy - 92) + ' Q ' + (cx + 38) + ',' + (cy - 34) + ' ' + cx + ',' + (cy - 12) +
        ' Q ' + (cx - 38) + ',' + (cy - 34) + ' ' + cx + ',' + (cy - 92) + ' Z" fill="' + ORANGE + '" opacity="0.85"/>';
      s += AR(cx, cy - 100, cx, cy - 142, ORANGE, 2.4) + T(cx + 14, cy - 120, '放热 ' + n(c.Q, 2) + '×10⁷ J', ORANGE, 11, 800);
      s += NOTEBOX(300, 90, 204, 160, [
        ['燃料', ['煤', '天然气', '氢气'][c.fuel], BLUE], ['热值', n(c.q, 2) + '×10⁷ J', PURPLE],
        ['用量', n(v.m, 1), GRAY], ['CO₂ 排放', n(c.co2, 2) + ' kg', c.co2 ? ORANGE : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('燃料', ['煤', '天然气', '氢气'][c.fuel]) + KV('热值 q', n(c.q, 2) + '×10⁷ J/kg(或 m³)') +
        KV('放热 Q', n(c.Q, 2) + '×10⁷ J') + KV('CO₂ 排放', n(c.co2, 2) + ' kg');
    },
    note: '热值是单位质量（或体积）燃料完全燃烧放出的热量，只由燃料种类决定；Q=mq 或 Q=Vq。氢气燃烧只生成水，是最清洁的能源；化石燃料不可再生，应节约并开发新能源。'
  });

  /* ===================== 高中必修一 · 分离提纯与计量 ===================== */
  reg({
    id: 'chem-h1-distill', title: '蒸馏与沸点分离',
    match: ['蒸馏', '沸点分离', '蒸馏装置', '温度计水银球位置'],
    formula: '利用互溶液体沸点差分离；温度计水银球位于蒸馏烧瓶支管口处；冷凝水下进上出',
    hint: '调混合液沸点差与加热温度，看低沸点组分先蒸出、馏出液组成与温度计读数。',
    params: [
      { key: 'T', label: '加热温度 (℃)', min: 60, max: 130, step: 2, def: 82, unit: ' ℃' },
      { key: 'bp1', label: '组分 A 沸点 (℃)', min: 60, max: 100, step: 2, def: 78, unit: ' ℃' },
      { key: 'bp2', label: '组分 B 沸点 (℃)', min: 95, max: 125, step: 2, def: 110, unit: ' ℃' }
    ],
    calc: function (v) {
      var evap1 = v.T >= v.bp1 ? clamp((v.T - v.bp1) / 10 + 0.4, 0.4, 1) : 0;
      var evap2 = v.T >= v.bp2 ? clamp((v.T - v.bp2) / 10 + 0.4, 0.4, 1) : 0;
      var purity = evap1 + evap2 > 0 ? evap1 / (evap1 + evap2) * 100 : 0;
      return { evap1: evap1, evap2: evap2, purity: purity, T: v.T, bp1: v.bp1, bp2: v.bp2, doing: v.T >= v.bp1 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('蒸馏：低沸点先汽化再冷凝', '温度计水银球在支管口；冷凝水「下进上出」保证充满夹层');
      s += BURN(110, 224, 1);
      s += '<path d="M 72 168 Q 72 224 130 224 Q 188 224 188 168 L 188 130 L 72 130 Z" fill="#fff" stroke="' + BLUE + '" stroke-width="2.2"/>';
      s += B(76, 168, 108, 50, '#dbeaff', 'none', 0);
      s += L(180, 126, 240, 126, BLUE, 2.4) + L(188, 126, 188, 90, BLUE, 2);
      s += L(240, 126, 240, 205, BLUE, 2.4) + L(240, 205, 330, 205, BLUE, 2.4);
      s += B(244, 140, 24, 54, '#fdeaea', RED, 1.4) + T(256, 170, 'A', RED, 10, 800, 'middle');
      s += T(256, 130, '水银球在支管口', RED, 10, 700, 'middle');
      s += BK(320, 215, 70, 60, clamp(c.evap1 * 0.7, 0, 0.8), '#cfe9ff', '馏出液');
      s += T(350, 110, '冷凝水 ↑ 下进上出', CYAN, 10.5, 800, 'middle');
      s += NOTEBOX(390, 84, 124, 160, [
        ['温度', c.T + '℃', ORANGE], ['A 沸点', c.bp1 + '℃', RED],
        ['B 沸点', c.bp2 + '℃', BLUE], ['馏出 A 纯度', n(c.purity, 0) + '%', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('加热温度', c.T + ' ℃') + KV('蒸出 A', c.evap1 > 0 ? '是' : '否') +
        KV('蒸出 B', c.evap2 > 0 ? '是' : '否') + KV('馏出液 A 占比', n(c.purity, 0) + '%');
    },
    note: '蒸馏分离沸点相差较大（一般 >30 ℃）的互溶液体；温度计水银球上沿与蒸馏烧瓶支管口下沿相平，测的是蒸气温度；冷凝水下进上出，加沸石防暴沸。'
  });
  reg({
    id: 'chem-h1-extract', title: '萃取与分液（碘水 / CCl₄）',
    match: ['萃取', '分液', '萃取分液', '碘水萃取', '分液漏斗'],
    formula: '萃取剂与原溶剂互不相溶、溶质在萃取剂中溶解度更大；分液时下层从下口放、上层从上口倒',
    hint: '调「萃取剂溶解度比」与「振荡次数」，看两层颜色深浅与分液操作方向。',
    params: [
      { key: 'ratio', label: 'I₂ 在萃取剂/水溶解度比', min: 1, max: 20, step: 1, def: 10, display: function (v) { return v + ' : 1'; } },
      { key: 'shake', label: '振荡次数', min: 0, max: 5, step: 1, def: 3, unit: ' 次' }
    ],
    calc: function (v) {
      var eff = clamp(v.ratio / (v.ratio + 1), 0, 1) * clamp(v.shake / 4, 0, 1);
      return { eff: eff, upper: 1 - eff, lower: eff, pct: eff * 100 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('萃取分液：溶质向更溶的溶剂转移', 'I₂ 在 CCl₄ 中溶解度远大于水中，CCl₄ 密度大在下层（紫红色）');
      var cx = 175, cy = 175;
      s += '<path d="M ' + (cx - 40) + ',60 L ' + (cx + 40) + ',60 L ' + (cx + 40) + ',120 L ' + (cx + 74) + ',232 L ' + (cx - 74) + ',232 L ' + (cx - 40) + ',120 Z" fill="#fff" stroke="' + BLUE + '" stroke-width="2.2"/>';
      s += B(cx - 12, 44, 24, 16, '#dbeaff', BLUE, 1.5);
      s += B(cx - 58, 158, 116, 72, 'rgba(123,97,255,' + n(0.2 + c.lower * 0.65, 2) + ')', 'none', 0);
      s += B(cx - 42, 126, 84, 32, 'rgba(220,235,250,' + n(0.3 + c.upper * 0.4, 2) + ')', 'none', 0);
      s += L(cx - 58, 158, cx + 58, 158, LGRAY, 1.2);
      s += T(cx, 146, '上层：水层（浅黄）', GRAY, 10, 700, 'middle');
      s += T(cx, 206, '下层：CCl₄ 层（紫红）', PURPLE, 10, 800, 'middle');
      s += AR(cx + 80, 230, cx + 120, 230, PURPLE, 2.2);
      s += T(cx + 124, 234, '下层从下口放', PURPLE, 10.5, 800);
      s += NOTEBOX(330, 84, 174, 160, [
        ['萃取率', n(c.pct, 0) + '%', GREEN], ['上层 I₂', n(c.upper * 100, 0) + '%', GRAY],
        ['下层 I₂', n(c.lower * 100, 0) + '%', PURPLE], ['上层倒出', '从上口倒', BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('萃取率', n(c.pct, 0) + '%') + KV('下层(I₂/CCl₄)', n(c.lower * 100, 0) + '%') +
        KV('上层(水)', n(c.upper * 100, 0) + '%') + KV('分液', '下层下口放，上层上口倒');
    },
    note: '萃取剂须与原溶剂互不相溶、与溶质不反应、溶质在其中溶解度更大。CCl₄ 密度大于水在下层，苯/汽油密度小于水在上层；分液时下层从活塞放出、上层从上口倒出。'
  });
  reg({
    id: 'chem-h1-molar-sol', title: '配制一定物质的量浓度溶液（容量瓶定容）',
    match: ['配制溶液', '容量瓶', '一定物质的量浓度', '定容', '仰视俯视容量瓶'],
    formula: 'c = n / V；定容时视线与刻度线、凹液面最低处相切；仰视 V 偏大 c 偏小，俯视 V 偏小 c 偏大',
    hint: '设称取溶质质量与定容视角，看实际浓度与目标浓度的偏差。',
    params: [
      { key: 'm', label: '称取 NaOH 质量 (g)', min: 2, max: 10, step: 0.4, def: 4.0, display: function (v) { return n(v, 1) + ' g'; } },
      { key: 'eye', label: '定容视角', min: -1, max: 1, step: 1, def: 0, display: function (v) { return v < 0 ? '仰视' : v > 0 ? '俯视' : '平视'; } }
    ],
    calc: function (v) {
      /* eye=-1 仰视：液面超过刻度线，V 偏大、c 偏小；eye=+1 俯视：液面低于刻度线，V 偏小、c 偏大 */
      var n0 = v.m / 40, V = 0.25 - v.eye * 0.006; /* 250 mL 容量瓶，±6 mL */
      return { n0: n0, V: V * 1000, c: n0 / V, target: n0 / 0.25, eye: v.eye };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('容量瓶定容：平视刻度线', 'c = n / V；仰视加水过多 → c 偏小；俯视加水不足 → c 偏大');
      var cx = 175, by = 60, bh = 200, markY = 132, liqY = markY + c.eye * 24;
      s += B(cx - 14, 44, 28, 26, '#dbeaff', BLUE, 1.6) + B(cx - 12, 60, 24, 12, '#dbeaff', BLUE, 1.4);
      s += '<path d="M ' + (cx - 10) + ',72 L ' + (cx - 10) + ',118 L ' + (cx - 46) + ',224 Q ' + cx + ',246 ' + (cx + 46) + ',224 L ' + (cx + 10) + ',118 L ' + (cx + 10) + ',72 Z" fill="#fff" stroke="' + BLUE + '" stroke-width="2.2"/>';
      s += B(cx - 38, liqY, 76, 222 - liqY, '#cfe9ff', 'none', 0);
      s += '<path d="M ' + (cx - 38) + ',' + liqY + ' Q ' + cx + ',' + (liqY + 7) + ' ' + (cx + 38) + ',' + liqY + '" fill="none" stroke="' + BLUE + '" stroke-width="2"/>';
      s += L(cx - 46, markY, cx + 46, markY, RED, 1.8);
      var eyeY = markY - c.eye * 36;
      s += L(cx + 38, liqY, cx + 76, eyeY, ORANGE, 1.2, true);
      s += C(cx + 86, eyeY, 10, '#ffe0c2', ORANGE, 1.4) + T(cx + 86, eyeY + 4, '眼', ORANGE, 9, 800, 'middle');
      s += NOTEBOX(300, 90, 204, 160, [
        ['n(NaOH)', n(c.n0, 3) + ' mol', BLUE], ['实际体积', n(c.V, 0) + ' mL', c.eye ? RED : GREEN],
        ['实际浓度', n(c.c, 3) + ' mol/L', c.eye ? RED : GREEN], ['目标浓度', n(c.target, 3) + ' mol/L', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('n(NaOH)', n(c.n0, 3) + ' mol') + KV('实际定容体积', n(c.V, 0) + ' mL') +
        KV('实际浓度', n(c.c, 3) + ' mol/L') +
        KV('误差', c.eye < 0 ? '仰视：V 偏大，c 偏小' : c.eye > 0 ? '俯视：V 偏小，c 偏大' : '平视：无误差');
    },
    note: '配制步骤：计算→称量→溶解（烧杯中冷却至室温）→转移（玻璃棒引流）→洗涤（烧杯和玻璃棒 2~3 次）→定容→摇匀。容量瓶不能用来溶解或长期贮存溶液，定容摇匀后液面下降不能再加水。'
  });

  /* ===================== 高中必修一 · 离子反应与氧化还原 ===================== */
  reg({
    id: 'chem-h1-electrolyte', title: '电解质电离与导电性',
    match: ['电解质', '电离', '强电解质', '弱电解质', '导电性'],
    formula: 'NaCl = Na⁺ + Cl⁻（强电解质完全电离）；CH₃COOH ⇌ CH₃COO⁻ + H⁺（弱电解质部分电离）',
    hint: '切换强/弱电解质与浓度，看溶液中自由移动离子比例与导电性。',
    params: [
      { key: 'kind', label: '电解质', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['NaCl（强）', 'CH₃COOH（弱）', '蔗糖（非）'][Math.round(v)]; } },
      { key: 'conc', label: '浓度 (mol/L)', min: 0.1, max: 1, step: 0.1, def: 0.5, display: function (v) { return n(v, 1) + ' mol/L'; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.kind, 0, 2));
      var alpha = [1, 0.03, 0][k];
      var ions = v.conc * alpha;
      return { kind: k, alpha: alpha, ions: ions, cond: ions > 0.001 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('电解质电离：自由离子决定导电性', '强电解质完全电离，弱电解质部分电离，非电解质不电离');
      s += BK(60, 88, 230, 150, 0.7, c.cond ? '#dbeaff' : '#f2f4f7', '水溶液');
      s += B(82, 74, 12, 180, '#cbd5e1', GRAY, 1) + B(256, 74, 12, 180, '#cbd5e1', GRAY, 1);
      s += B(82, 62, 186, 14, '#eef4ff', BLUE, 1.4);
      s += T(175, 55, c.cond ? '接通电源 → 灯泡发光' : '无自由离子 → 不导电', c.cond ? GREEN : GRAY, 10.5, 800, 'middle');
      var cnt = c.kind === 0 ? 12 : c.kind === 1 ? 2 : 0;
      for (var i = 0; i < cnt; i++) {
        s += MOL(88 + (i * 23) % 170, 130 + (i * 17) % 90, 9, i % 2 ? '+' : '−', i % 2 ? '#fdeaea' : '#dbeaff');
      }
      s += NOTEBOX(310, 90, 194, 160, [
        ['电离度 α', n(c.alpha * 100, 1) + '%', BLUE],
        ['离子浓度', n(c.ions, 3) + ' mol/L', GREEN],
        ['导电性', c.cond ? '导电' : '不导电', c.cond ? GREEN : GRAY],
        ['类别', ['强电解质', '弱电解质', '非电解质'][c.kind], PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('物质', ['NaCl', 'CH₃COOH', '蔗糖'][c.kind]) + KV('电离度', n(c.alpha * 100, 1) + '%') +
        KV('自由离子浓度', n(c.ions, 3) + ' mol/L') + KV('导电性', c.cond ? '导电' : '几乎不导电');
    },
    note: '电解质是在水溶液或熔融状态下能导电的化合物（本身电离出离子）；强弱电解质按电离程度分，与溶解度无关；单质和混合物既不是电解质也不是非电解质。'
  });
  reg({
    id: 'chem-h1-ion-react', title: '离子反应微观过程（沉淀 · 气体 · 水）',
    match: ['离子反应', '离子方程式', '复分解反应实质', '离子共存'],
    formula: '复分解型离子反应条件：生成沉淀、气体或弱电解质（水）；Ba²⁺ + SO₄²⁻ → BaSO₄↓；H⁺ + OH⁻ → H₂O',
    hint: '选反应类型，看哪些离子真正减少（旁观离子不变），并核对离子方程式。',
    params: [
      { key: 'type', label: '反应类型', min: 0, max: 2, step: 1, def: 0,
        display: function (v) { return ['BaSO₄ 沉淀', 'CO₂ 气体', 'H₂O 弱电解质'][Math.round(v)]; } },
      { key: 'n', label: '反应物物质的量 (mol)', min: 0.1, max: 1, step: 0.1, def: 0.5, display: function (v) { return n(v, 1) + ' mol'; } }
    ],
    calc: function (v) {
      var t = Math.round(clamp(v.type, 0, 2)), prod = v.n;
      return { type: t, prod: prod, eq: ['Ba²⁺ + SO₄²⁻ → BaSO₄↓', '2H⁺ + CO₃²⁻ → CO₂↑ + H₂O', 'H⁺ + OH⁻ → H₂O'][t] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('离子反应实质：某些离子浓度减小', c.eq);
      s += B(40, 80, 200, 160, '#f7f9fc', '#c3cad6', 1.4, 8) + T(140, 102, '反应前离子', BLUE, 11.5, 800, 'middle');
      s += B(300, 80, 200, 160, '#f7f9fc', '#c3cad6', 1.4, 8) + T(400, 102, '反应后', GREEN, 11.5, 800, 'middle');
      var left = [['Ba²⁺','SO₄²⁻','Na⁺','Cl⁻'], ['H⁺','CO₃²⁻','Na⁺','Cl⁻'], ['H⁺','OH⁻','Na⁺','Cl⁻']][c.type];
      for (var i = 0; i < 4; i++) s += MOL(74 + (i % 2) * 90, 142 + Math.floor(i / 2) * 52, 18, left[i], i < 2 ? '#dbeaff' : '#f2f4f7');
      s += AR(246, 160, 294, 160, ORANGE, 2.6);
      var right = c.type === 0 ? ['BaSO₄↓', 'Na⁺', 'Cl⁻'] : c.type === 1 ? ['CO₂↑', 'H₂O', 'Na⁺', 'Cl⁻'] : ['H₂O', 'Na⁺', 'Cl⁻'];
      for (var k = 0; k < right.length; k++) {
        var y = 138 + k * 27;
        s += MOL(400, y, 11, right[k], k === 0 ? '#fdeaea' : '#f2f4f7');
      }
      s += NOTEBOX(36, 262, 468, 54, [
        ['生成产物', n(c.prod, 1) + ' mol', GREEN, 12],
        ['离子方程式', c.eq, BLUE, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('离子方程式', c.eq) + KV('反应进度', n(c.prod, 1) + ' mol') +
        KV('旁观离子', 'Na⁺、Cl⁻ 数目不变');
    },
    note: '离子反应发生的条件是溶液中某些离子结合生成沉淀、气体或弱电解质，使这些离子浓度减小；写离子方程式时易溶强电解质拆成离子，沉淀、气体、水、弱酸弱碱保留化学式。'
  });
  reg({
    id: 'chem-h1-redox', title: '氧化还原反应与电子转移（双线桥）',
    match: ['氧化还原', '电子转移', '氧化剂还原剂', '双线桥', '化合价升降'],
    formula: '升失氧（还原剂）· 降得还（氧化剂）；得失电子总数相等；Zn + Cu²⁺ → Zn²⁺ + Cu',
    hint: '调「反应进度」，看 Zn 失电子、Cu²⁺ 得电子数与化合价变化，验证电子守恒。',
    params: [
      { key: 'prog', label: '反应进度 (%)', min: 0, max: 100, step: 10, def: 60, display: function (v) { return Math.round(v) + '%'; } }
    ],
    calc: function (v) {
      var p = clamp(v.prog / 100, 0, 1);
      return { prog: p, eLost: 2 * p, eGain: 2 * p, zn: 1 - p, cu: p };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氧化还原：电子守恒 + 化合价升降', 'Zn⁰ → Zn²⁺（失 2e⁻，还原剂）；Cu²⁺ → Cu⁰（得 2e⁻，氧化剂）');
      s += B(50, 100, 140, 100, '#eef4ff', BLUE, 2, 8) + T(120, 134, 'Zn⁰', BLUE, 18, 800, 'middle');
      s += T(120, 168, '还原剂', BLUE, 11, 700, 'middle');
      s += B(350, 100, 140, 100, '#fdeaea', RED, 2, 8) + T(420, 134, 'Cu²⁺', RED, 18, 800, 'middle');
      s += T(420, 168, '氧化剂', RED, 11, 700, 'middle');
      s += AR(195, 128, 345, 128, ORANGE, 2.6) + T(270, 118, '失 2e⁻（化合价升）', ORANGE, 10.5, 800, 'middle');
      s += AR(345, 178, 195, 178, GREEN, 2.6) + T(270, 200, '得 2e⁻（化合价降）', GREEN, 10.5, 800, 'middle');
      s += NOTEBOX(36, 248, 468, 68, [
        ['失电子总数', n(c.eLost, 2) + ' mol', ORANGE, 12], ['得电子总数', n(c.eGain, 2) + ' mol', GREEN, 12]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('失电子 (Zn)', n(c.eLost, 2) + ' mol') + KV('得电子 (Cu²⁺)', n(c.eGain, 2) + ' mol') +
        KV('电子守恒', '失 = 得') + KV('口诀', '升失氧、降得还');
    },
    note: '氧化还原反应的特征是化合价升降，本质是电子转移；氧化剂得电子被还原，还原剂失电子被氧化，得失电子总数必然相等。'
  });

  /* ===================== 高中必修一 · 钠、铁、铝及其化合物 ===================== */
  reg({
    id: 'chem-h1-na-oxide', title: '钠在空气中和加热时的氧化',
    match: ['钠的氧化', '钠燃烧', '氧化钠', '过氧化钠', 'Na2O2'],
    formula: '常温：4Na + O₂ → 2Na₂O（白色）；点燃：2Na + O₂ △ Na₂O₂（淡黄色）',
    hint: '切换常温/点燃条件，看产物颜色与氧元素化合价（−2 与 −1）的差别。',
    params: [
      { key: 'heat', label: '条件', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '点燃' : '常温'; } }
    ],
    calc: function (v) {
      var heat = v.heat ? 1 : 0;
      return { heat: heat, oxState: heat ? -1 : -2, prod: heat ? 'Na₂O₂' : 'Na₂O', color: heat ? '#f5d79b' : '#f2f4f7' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('钠与氧气：条件不同产物不同', '常温生成白色 Na₂O（O 为 −2 价）；点燃生成淡黄色 Na₂O₂（O 为 −1 价）');
      s += B(110, 180, 180, 60, '#eef4ff', BLUE, 2, 6) + T(200, 214, '金属钠', BLUE, 14, 800, 'middle');
      if (c.heat) {
        s += '<path d="M 200 176 Q 232 130 200 96 Q 168 130 200 176 Z" fill="' + ORANGE + '" opacity="0.85"/>';
        s += T(200, 82, '点燃 △', ORANGE, 11.5, 800, 'middle');
      } else s += T(200, 150, '常温放置', GRAY, 11.5, 800, 'middle');
      s += AR(300, 170, 355, 170, ORANGE, 2.4);
      s += B(360, 130, 130, 96, c.color, GRAY, 2, 8);
      s += T(425, 170, c.prod, '#1f2a3d', 17, 800, 'middle');
      s += T(425, 200, c.heat ? '淡黄色固体' : '白色固体', GRAY, 10.5, 700, 'middle');
      s += NOTEBOX(36, 262, 468, 54, [
        ['氧元素化合价', c.oxState, c.heat ? ORANGE : BLUE, 12],
        ['方程式', c.heat ? '2Na + O₂ △ Na₂O₂' : '4Na + O₂ → 2Na₂O', GREEN, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('反应条件', c.heat ? '点燃' : '常温') + KV('产物', c.prod) +
        KV('产物颜色', c.heat ? '淡黄色' : '白色') + KV('O 化合价', c.oxState);
    },
    note: '钠非常活泼，常温氧化生成白色 Na₂O，点燃生成淡黄色 Na₂O₂；Na₂O₂ 中氧为 −1 价，既有氧化性又有还原性，可作供氧剂和漂白剂。钠须保存在煤油中。'
  });
  reg({
    id: 'chem-h1-na-water', title: '钠与水反应（浮 · 熔 · 游 · 响 · 红）',
    match: ['钠与水反应', '钠与水', '浮熔游响红', 'Na + H2O'],
    formula: '2Na + 2H₂O → 2NaOH + H₂↑（放热，钠熔点低熔成小球，生成碱使酚酞变红）',
    hint: '调钠块大小，看产氢速率、放热与酚酞变红范围；理解「浮熔游响红」五现象。',
    params: [
      { key: 'size', label: '钠块大小 (g)', min: 0.1, max: 1, step: 0.1, def: 0.5, display: function (v) { return n(v, 1) + ' g'; } }
    ],
    calc: function (v) {
      var h2 = v.size / 23 * 22.4 * 1000 / 2; /* mL */
      var naoh = v.size / 23 * 40;
      return { h2: h2, naoh: naoh, heat: v.size * 2.0 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('钠与水：浮 · 熔 · 游 · 响 · 红', '2Na + 2H₂O → 2NaOH + H₂↑；钠浮水面、熔成小球、四处游动');
      s += BK(60, 100, 250, 160, 0.72, '#fce4ec', '滴有酚酞的水');
      var px = 120 + (v.size * 80) % 120;
      s += C(px, 174, 8 + v.size * 6, 'rgba(255,230,180,.95)', ORANGE, 1.6);
      s += AR(px - 20, 148, px - 44, 148, ORANGE, 2);
      for (var i = 0; i < 6; i++) s += C(90 + (i * 33) % 190, 210 - (i * 17) % 60, 3.5, '#fff', RED, 1);
      var names = ['浮：ρNa < ρ水', '熔：反应放热、熔点低', '游：H₂ 推动', '响：剧烈放出气体', '红：生成 NaOH 使酚酞变红'];
      for (var k = 0; k < names.length; k++) s += T(335, 96 + k * 36, names[k], k === 4 ? RED : BLUE, 11.5, 700);
      s += NOTEBOX(36, 288, 468, 36, [
        ['生成 H₂', n(c.h2, 0) + ' mL', GREEN, 11.5], ['生成 NaOH', n(c.naoh, 2) + ' g', RED, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('生成 H₂', n(c.h2, 0) + ' mL') + KV('生成 NaOH', n(c.naoh, 2) + ' g') +
        KV('现象', '浮、熔、游、响、红');
    },
    note: '钠与水反应「浮熔游响红」：浮（密度比水小）、熔（放热且熔点 97.8℃）、游（H₂ 推动）、响（气体逸出）、红（生成 NaOH 使酚酞变红）。钠块不可取太大，防止剧烈反应飞溅。'
  });
  reg({
    id: 'chem-h1-na2o2', title: '过氧化钠与 H₂O / CO₂ 反应（供氧原理）',
    match: ['过氧化钠', 'Na2O2与水', 'Na2O2与CO2', '供氧剂', '呼吸面具'],
    formula: '2Na₂O₂ + 2H₂O → 4NaOH + O₂↑；2Na₂O₂ + 2CO₂ → 2Na₂CO₃ + O₂',
    hint: '切换反应物，调 Na₂O₂ 质量，看放出 O₂ 体积；理解 Na₂O₂ 既是氧化剂又是还原剂。',
    params: [
      { key: 'mode', label: '反应对象', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? 'CO₂（供氧）' : 'H₂O'; } },
      { key: 'm', label: 'Na₂O₂ 质量 (g)', min: 7.8, max: 78, step: 7.8, def: 39, display: function (v) { return n(v, 1) + ' g'; } }
    ],
    calc: function (v) {
      var mol = v.m / 78; /* 2 Na2O2 -> 1 O2 */
      return { o2: mol / 2 * 22.4, mol: mol, mode: Math.round(v.mode) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('Na₂O₂：与水或 CO₂ 反应都放 O₂', '2Na₂O₂ + 2CO₂ → 2Na₂CO₃ + O₂；呼吸面具/潜水艇供氧');
      s += B(60, 120, 150, 90, '#f5d79b', GOLD, 2, 8);
      s += T(135, 160, 'Na₂O₂', '#5c421c', 16, 800, 'middle') + T(135, 188, n(v.m, 1) + ' g', '#5c421c', 11, 700, 'middle');
      s += AR(215, 165, 285, 165, ORANGE, 2.6);
      s += T(250, 150, c.mode ? '+ CO₂' : '+ H₂O', BLUE, 11, 800, 'middle');
      s += JAR(295, 96, 90, 148, '#eaf7ea', clamp(c.o2 / 20, 0, 1));
      s += T(340, 262, 'O₂ ' + n(c.o2, 2) + ' L', GREEN, 12, 800, 'middle');
      s += NOTEBOX(400, 96, 112, 160, [
        ['n(Na₂O₂)', n(c.mol, 2) + ' mol', GOLD, 11],
        ['n(O₂)', n(c.mol / 2, 2) + ' mol', GREEN, 11],
        ['O 化合价', '−1 → 0 / −2', PURPLE, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('反应', c.mode ? '2Na₂O₂ + 2CO₂ → 2Na₂CO₃ + O₂' : '2Na₂O₂ + 2H₂O → 4NaOH + O₂') +
        KV('放出 O₂', n(c.o2, 2) + ' L（标况）') + KV('用途', '供氧剂、漂白剂');
    },
    note: 'Na₂O₂ 与 H₂O、CO₂ 反应均放出 O₂，故用作呼吸面具和潜水艇供氧剂；Na₂O₂ 中 O 为 −1 价，反应中一部分升到 0 价、一部分降到 −2 价（歧化反应）。'
  });
  reg({
    id: 'chem-h1-flame', title: '焰色反应（钠黄 · 钾紫）',
    match: ['焰色反应', '钠黄', '钾紫', '蓝色钴玻璃', '焰色试验'],
    formula: '钠：黄色；钾：紫色（须透过蓝色钴玻璃滤去钠黄光干扰）；焰色反应是物理变化',
    hint: '切换金属离子与是否透过蓝色钴玻璃，看火焰真实颜色与钾的检验条件。',
    params: [
      { key: 'ion', label: '金属离子', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['钠 Na⁺', '钾 K⁺', '铜 Cu²⁺'][Math.round(v)]; } },
      { key: 'glass', label: '透过蓝色钴玻璃', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '是' : '否'; } }
    ],
    calc: function (v) {
      var ion = Math.round(clamp(v.ion, 0, 2));
      var col = ion === 0 ? '#f5c518' : ion === 2 ? '#22a06b' : (v.glass ? '#9b6dff' : '#f5c518');
      return { ion: ion, glass: v.glass, col: col, name: ion === 0 ? '黄色' : ion === 2 ? '绿色' : v.glass ? '紫色（滤去钠黄）' : '被钠黄掩盖' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('焰色反应：钠黄、钾紫', '钾的焰色须透过蓝色钴玻璃观察，以滤去微量钠的黄光');
      s += L(140, 240, 140, 140, GRAY, 3) + '<path d="M 140 140 Q 182 88 140 42 Q 98 88 140 140 Z" fill="' + c.col + '" opacity="0.9"/>';
      s += T(140, 275, ['Na⁺', 'K⁺', 'Cu²⁺'][c.ion], BLUE, 12, 800, 'middle');
      if (c.ion === 1 && c.glass) s += B(255, 62, 44, 130, 'rgba(47,111,237,.38)', BLUE, 2, 4) + T(277, 210, '蓝色钴玻璃', BLUE, 10, 700, 'middle');
      s += NOTEBOX(330, 90, 174, 150, [
        ['观察到', c.name, c.col, 11.5],
        ['变化类型', '物理变化', GREEN, 11.5],
        ['操作', '铂丝盐酸洗净灼烧', GRAY, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('离子', ['Na⁺', 'K⁺', 'Cu²⁺'][c.ion]) + KV('火焰颜色', c.name) +
        KV('蓝色钴玻璃', c.glass ? '透过' : '未用') + KV('本质', '电子跃迁发光，属物理变化');
    },
    note: '焰色反应是元素的物理性质（电子受激跃迁发光），钠呈黄色、钾呈紫色（须透过蓝色钴玻璃滤去钠黄光）、铜呈绿色。铂丝先用稀盐酸洗净并在火焰上灼烧至无色。'
  });
  reg({
    id: 'chem-h1-fe-io', title: '铁盐与亚铁盐的相互转化（Fe²⁺ ↔ Fe³⁺）',
    match: ['铁盐亚铁盐', 'Fe2+ Fe3+', 'Fe3+检验', 'KSCN', '铁离子转化'],
    formula: '2Fe²⁺ + Cl₂ → 2Fe³⁺ + 2Cl⁻（氧化）；2Fe³⁺ + Fe → 3Fe²⁺（还原）；Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃（血红色）',
    hint: '切换氧化剂/还原剂与加 KSCN，看 Fe²⁺/Fe³⁺ 比例与溶液颜色（浅绿 ↔ 棕黄 ↔ 血红）。',
    params: [
      { key: 'act', label: '加入试剂', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['Cl₂（氧化）', '铁粉（还原）', 'KSCN（检验）'][Math.round(v)]; } },
      { key: 'n', label: '试剂量', min: 0, max: 2, step: 0.2, def: 1, display: function (v) { return n(v, 1) + ' 当量'; } }
    ],
    calc: function (v) {
      var a = Math.round(clamp(v.act, 0, 2));
      var fe3 = a === 0 ? clamp(v.n / 2, 0, 1) : a === 1 ? clamp(1 - v.n / 2, 0, 1) : 0.6;
      return { act: a, fe3: fe3, fe2: 1 - fe3, scn: a === 2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('Fe²⁺ ↔ Fe³⁺：氧化还原 + KSCN 检验', 'Fe²⁺ 浅绿色；Fe³⁺ 棕黄色；Fe³⁺ + SCN⁻ → 血红色络合物');
      var col = c.scn ? '#c0392b' : c.fe3 > 0.5 ? '#d9a441' : '#a8d5b5';
      s += BK(70, 90, 150, 150, 0.65, col, '溶液');
      s += T(145, 175, c.scn ? '血红色' : c.fe3 > 0.5 ? 'Fe³⁺ 为主' : 'Fe²⁺ 为主', '#fff', 12.5, 800, 'middle');
      s += NOTEBOX(260, 90, 244, 160, [
        ['Fe³⁺ 比例', n(c.fe3 * 100, 0) + '%', '#c0392b'],
        ['Fe²⁺ 比例', n(c.fe2 * 100, 0) + '%', GREEN],
        ['加 KSCN', c.scn ? '变血红（有 Fe³⁺）' : '未加', c.scn ? RED : GRAY],
        ['转化', c.act === 0 ? '氧化 2Fe²⁺+Cl₂' : c.act === 1 ? '还原 2Fe³⁺+Fe' : '络合显色', BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('Fe³⁺', n(c.fe3 * 100, 0) + '%') + KV('Fe²⁺', n(c.fe2 * 100, 0) + '%') +
        KV('KSCN 检验', c.scn ? '血红色（含 Fe³⁺）' : '未加') + KV('Cu 也能还原 Fe³⁺', '2Fe³⁺ + Cu → 2Fe²⁺ + Cu²⁺');
    },
    note: 'Fe²⁺ 有还原性（被 Cl₂、H₂O₂、O₂ 氧化为 Fe³⁺），Fe³⁺ 有氧化性（被 Fe、Cu 还原为 Fe²⁺）；检验 Fe³⁺ 用 KSCN 溶液显血红色，检验 Fe²⁺ 可先加 KSCN 无现象再加氯水变红。'
  });
  reg({
    id: 'chem-h1-feoh2', title: 'Fe(OH)₂ 制备与颜色变化（白 → 灰绿 → 红褐）',
    match: ['Fe(OH)2变色', '氢氧化亚铁', '白色沉淀变红褐', 'Fe(OH)2制备'],
    formula: 'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓（白色）；4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃（红褐色）',
    hint: '拖「接触空气时间」，看白色 Fe(OH)₂ 迅速被氧化成灰绿色再变红褐色 Fe(OH)₃；吸氧须排除。',
    params: [
      { key: 't', label: '接触空气时间 (s)', min: 0, max: 60, step: 5, def: 25, unit: ' s' },
      { key: 'iso', label: '隔绝空气（煮沸水+油层）', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '隔绝' : '接触空气'; } }
    ],
    calc: function (v) {
      var ox = v.iso ? 0 : clamp(v.t / 40, 0, 1);
      return { ox: ox, feoh3: ox * 100, feoh2: (1 - ox) * 100 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('Fe(OH)₂：隔绝空气才能看到白色', '4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃；白 → 灰绿 → 红褐');
      var col = c.ox < 0.15 ? '#f4f6f8' : c.ox < 0.65 ? '#9fa99a' : '#b4523c';
      s += TT(130, 74, 66, 172, 0.5, '#eef4ff', 'FeSO₄ + NaOH');
      if (v.iso) s += B(134, 88, 58, 10, '#f5d79b', 'none', 0) + T(163, 78, '植物油隔绝 O₂', GOLD, 10, 800, 'middle');
      for (var i = 0; i < 10; i++) s += C(140 + (i * 13) % 46, 172 + (i % 3) * 14, 5, col, GRAY, 0.8);
      s += T(163, 268, c.ox < 0.15 ? '白色 Fe(OH)₂' : c.ox < 0.65 ? '灰绿色（部分氧化）' : '红褐色 Fe(OH)₃', col === '#f4f6f8' ? GRAY : RED, 11.5, 800, 'middle');
      s += NOTEBOX(265, 90, 239, 160, [
        ['Fe(OH)₂ 剩余', n(c.feoh2, 0) + '%', BLUE], ['已氧化为 Fe(OH)₃', n(c.feoh3, 0) + '%', RED],
        ['隔绝空气', v.iso ? '是' : '否', v.iso ? GREEN : ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('Fe(OH)₂', n(c.feoh2, 0) + '%') + KV('Fe(OH)₃', n(c.feoh3, 0) + '%') +
        KV('颜色', c.ox < 0.15 ? '白色' : c.ox < 0.65 ? '灰绿色' : '红褐色') +
        KV('关键操作', '用长滴管伸入液面下加 NaOH，隔绝 O₂');
    },
    note: 'Fe(OH)₂ 是白色沉淀，极易被空气中 O₂ 氧化为红褐色 Fe(OH)₃（中间呈灰绿色）。制备时要用新制 FeSO₄、煮沸除氧的蒸馏水配 NaOH，滴管伸入液面以下，必要时加植物油液封。'
  });
  reg({
    id: 'chem-h1-al', title: '铝的两性（与酸、强碱均反应放 H₂）',
    match: ['铝与酸', '铝与碱', '铝的两性', 'Al + NaOH', '氢氧化铝两性'],
    formula: '2Al + 6HCl → 2AlCl₃ + 3H₂↑；2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑',
    hint: '切换酸/碱并调浓度，看 Al 溶解、H₂ 生成量；注意铝与冷浓硫酸/浓硝酸钝化。',
    params: [
      { key: 'med', label: '介质', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['稀盐酸', 'NaOH 溶液', '冷浓硫酸'][Math.round(v)]; } },
      { key: 'm', label: '铝质量 (g)', min: 0.27, max: 2.7, step: 0.27, def: 1.35, display: function (v) { return n(v, 2) + ' g'; } }
    ],
    calc: function (v) {
      var med = Math.round(clamp(v.med, 0, 2));
      var h2 = med === 2 ? 0 : v.m / 27 * 1.5 * 22.4;
      return { med: med, h2: h2, passivation: med === 2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('铝的两性：酸、强碱都能溶', '2Al + 6HCl → 2AlCl₃ + 3H₂↑；2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑');
      s += BK(70, 100, 180, 150, 0.65, c.med === 0 ? '#eef4ff' : c.med === 1 ? '#ede7ff' : '#f5f2e6', ['稀盐酸', 'NaOH', '冷浓硫酸'][c.med]);
      s += B(125, 180, 70, 28, '#b7bec9', GRAY, 1.6, 4) + T(160, 199, 'Al 片', '#333', 11, 800, 'middle');
      var nb = c.passivation ? 0 : 9;
      for (var i = 0; i < nb; i++) s += C(90 + (i * 21) % 140, 225 - ((v.m * 100 + i * 23) % 95), 3.5, '#fff', BLUE, 1);
      if (c.passivation) s += B(118, 174, 84, 36, 'rgba(74,143,60,.25)', GREEN, 1.4, 4) + T(160, 198, '钝化膜', GREEN, 10, 800, 'middle');
      s += NOTEBOX(275, 92, 229, 160, [
        ['介质', ['稀盐酸', 'NaOH 溶液', '冷浓硫酸'][c.med], BLUE],
        ['生成 H₂', n(c.h2, 2) + ' L', c.passivation ? GRAY : GREEN],
        ['现象', c.passivation ? '钝化，不继续反应' : '溶解并放 H₂', c.passivation ? ORANGE : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('介质', ['稀盐酸', 'NaOH 溶液', '冷浓硫酸'][c.med]) + KV('生成 H₂', n(c.h2, 2) + ' L（标况）') +
        KV('结果', c.passivation ? '钝化（致密氧化膜）' : '铝溶解，放出 H₂');
    },
    note: '铝是两性金属，既能与强酸又能与强碱溶液反应放出 H₂；常温下遇冷浓硫酸、浓硝酸表面生成致密氧化膜而钝化，可用铝槽车运输冷浓硫酸。'
  });

  /* ===================== 高中必修一 · 氯、硫、氮非金属 ===================== */
  reg({
    id: 'chem-h1-cl2', title: '氯气性质与氯离子检验',
    match: ['氯气', '氯气性质', '氯离子检验', 'AgNO3检验Cl-', 'Cl2 + H2'],
    formula: 'H₂ + Cl₂ 点燃 2HCl（苍白色火焰、白雾）；Cl⁻ + Ag⁺ → AgCl↓（白色，不溶于稀 HNO₃）',
    hint: '切换 Cl₂ 反应或 Cl⁻ 检验，看现象与方程式；注意 Cl₂ 有毒，尾气用 NaOH 吸收。',
    params: [
      { key: 'mode', label: '实验', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['H₂ 在 Cl₂ 中燃烧', 'Cl₂ 通 NaOH', 'Cl⁻ + AgNO₃'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var m = Math.round(clamp(v.mode, 0, 2));
      return { mode: m, eq: ['H₂ + Cl₂ 点燃 2HCl', 'Cl₂ + 2NaOH → NaCl + NaClO + H₂O', 'Ag⁺ + Cl⁻ → AgCl↓'][m] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氯气：有毒、强氧化性；Cl⁻ 用 AgNO₃ 检验', c.eq);
      if (c.mode === 0) {
        s += JAR(80, 96, 100, 150, '#e6f2c8', 0.7);
        s += '<path d="M 130 190 Q 158 140 130 100 Q 102 140 130 190 Z" fill="' + ORANGE + '" opacity="0.85"/>';
        s += T(130, 264, '苍白色火焰，瓶口白雾', ORANGE, 11, 800, 'middle');
      } else if (c.mode === 1) {
        s += BK(80, 120, 160, 126, 0.65, '#dbeaff', 'NaOH 吸收尾气');
        s += AR(135, 78, 135, 190, GREEN, 2.6);
        s += T(160, 264, 'Cl₂ + 2NaOH → NaCl + NaClO + H₂O', GREEN, 10.5, 800, 'middle');
      } else {
        s += TT(130, 74, 66, 168, 0.6, '#f4f6f8');
        for (var i = 0; i < 9; i++) s += C(142 + (i * 13) % 42, 175 + (i % 3) * 15, 3.5, '#fff', GRAY, 0.8);
        s += T(163, 264, '白色 AgCl 沉淀，不溶于稀 HNO₃', BLUE, 11, 800, 'middle');
      }
      s += NOTEBOX(275, 90, 229, 160, [
        ['方程式', c.eq, BLUE, 10.5], ['Cl₂ 性质', '黄绿色、有毒强氧化剂', ORANGE, 11],
        ['尾气处理', 'NaOH 溶液吸收', GREEN, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('实验', ['H₂+Cl₂ 燃烧', 'Cl₂+NaOH 尾气', 'AgNO₃ 检 Cl⁻'][c.mode]) + KV('方程式', c.eq) +
        KV('注意', '检验 Cl⁻ 先加稀 HNO₃ 酸化，排除 CO₃²⁻');
    },
    note: '氯气黄绿色、有毒，可用 NaOH 溶液吸收尾气（制漂白液）；H₂ 在 Cl₂ 中安静燃烧发苍白色火焰并产生 HCl 白雾。检验 Cl⁻ 用稀硝酸酸化的 AgNO₃，生成不溶于稀硝酸的白色 AgCl 沉淀。'
  });
  reg({
    id: 'chem-h1-cl2-bleach', title: '干燥氯气不漂白与次氯酸漂白',
    match: ['干燥氯气不漂白', '氯水漂白', '次氯酸', 'HClO漂白', '湿润有色布条'],
    formula: 'Cl₂ + H₂O ⇌ HCl + HClO；HClO 具强氧化性可漂白；干燥 Cl₂ 本身无漂白性',
    hint: '切换干燥/湿润布条与光照，看是否褪色；理解真正起漂白作用的是 HClO 而非 Cl₂。',
    params: [
      { key: 'wet', label: '布条湿润', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '湿润' : '干燥'; } },
      { key: 'light', label: '光照时间', min: 0, max: 60, step: 10, def: 30, unit: ' s' }
    ],
    calc: function (v) {
      var bleach = v.wet ? clamp(v.light / 30, 0, 1) : 0;
      return { bleach: bleach, wet: v.wet, hclo: v.wet ? 1 : 0 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('干燥 Cl₂ 不漂白，HClO 才漂白', 'Cl₂ + H₂O ⇌ HCl + HClO；2HClO 光照 2HCl + O₂↑');
      s += B(90, 96, 160, 140, 'rgba(255,255,255,.9)', BLUE, 2, 6);
      s += B(96, 102, 148, 128, 'rgba(123,97,255,' + n(0.72 * (1 - c.bleach), 2) + ')', 'none', 0);
      s += T(170, 168, c.bleach > 0.7 ? '已褪色' : '紫色布条', c.bleach > 0.7 ? GRAY : '#fff', 13, 800, 'middle');
      s += AR(170, 68, 170, 96, GREEN, 2.4) + T(170, 58, '通入 Cl₂', GREEN, 10.5, 800, 'middle');
      s += NOTEBOX(280, 90, 224, 160, [
        ['布条', c.wet ? '湿润' : '干燥', BLUE],
        ['HClO 生成', c.hclo ? '是' : '否', c.hclo ? GREEN : GRAY],
        ['褪色程度', n(c.bleach * 100, 0) + '%', c.bleach ? ORANGE : GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('布条', c.wet ? '湿润' : '干燥') + KV('褪色程度', n(c.bleach * 100, 0) + '%') +
        KV('漂白成分', 'HClO（次氯酸）') + KV('久置氯水', 'HClO 分解，变成稀盐酸，失去漂白性');
    },
    note: '干燥的氯气不能使干燥有色布条褪色；氯气与水反应生成 HClO，HClO 的强氧化性使其具有漂白、杀菌作用。HClO 见光分解，故新制氯水漂白性强于久置氯水。'
  });
  reg({
    id: 'chem-h1-so2', title: 'SO₂ 漂白与加热复原',
    match: ['二氧化硫漂白', 'SO2漂白', '品红复原', 'SO2性质'],
    formula: 'SO₂ 与品红等有色物质结合生成不稳定无色物，加热分解又显红色；SO₂ 不能漂白酸碱指示剂',
    hint: '调「通入 SO₂ 量」与「加热温度」，看品红褪色及加热后重新变红（与 HClO 不可逆漂白对比）。',
    params: [
      { key: 'so2', label: '通入 SO₂', min: 0, max: 100, step: 10, def: 100, unit: '%' },
      { key: 'T', label: '加热温度 (℃)', min: 20, max: 100, step: 10, def: 20, unit: ' ℃' }
    ],
    calc: function (v) {
      var fade = clamp(v.so2 / 100, 0, 1), restore = clamp((v.T - 40) / 60, 0, 1);
      var color = fade * (1 - restore);
      return { color: color, fade: fade, restore: restore };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('SO₂ 漂白：暂时性、可逆', '与品红结合成不稳定无色物，加热分解又变红；HClO 漂白不可逆');
      s += TT(130, 74, 66, 168, 0.62, 'rgba(224,90,138,' + n(0.75 * c.color, 2) + ')', '品红溶液');
      s += BURN(163, 260, v.T > 40 ? 1 : 0);
      s += T(265, 120, '通入 SO₂：' + n(c.fade * 100, 0) + '%', ORANGE, 11.5, 800);
      s += T(265, 158, '加热复原：' + n(c.restore * 100, 0) + '%', RED, 11.5, 800);
      s += T(265, 200, c.color > 0.5 ? '品红显色' : '品红褪色（无色）', c.color > 0.5 ? RED : GRAY, 12.5, 800);
      s += NOTEBOX(265, 224, 239, 56, [['与 HClO 区别', 'SO₂ 可逆，HClO 不可逆', PURPLE, 11]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('品红颜色强度', n(c.color * 100, 0) + '%') + KV('SO₂ 通入', c.fade * 100 + '%') +
        KV('加热复原', c.restore * 100 + '%') + KV('漂白类型', '化合型、可逆');
    },
    note: 'SO₂ 漂白原理是与某些有色物质结合生成不稳定的无色物质，加热可恢复原色（暂时性、可逆）；HClO、O₃、H₂O₂ 靠强氧化性漂白（永久性、不可逆）；SO₂ 不能漂白紫色石蕊（只变红不褪色）。'
  });
  reg({
    id: 'chem-h1-fountain', title: '喷泉实验（NH₃ / HCl 极易溶于水）',
    match: ['喷泉实验', '氨气喷泉', 'HCl喷泉', 'NH3溶解度', '极易溶于水'],
    formula: 'NH₃ 或 HCl 极易溶于水（1 体积水溶解约 700 / 500 体积气体）→ 烧瓶内压强骤降 → 大气压将水压入形成喷泉',
    hint: '挤压胶头滴管使少量水进入烧瓶，看气体溶解、内外压强差与喷泉形成。',
    params: [
      { key: 'sol', label: '气体溶解度 (体积/体积水)', min: 1, max: 700, step: 10, def: 700, display: function (v) { return n(v, 0) + ' : 1'; } },
      { key: 'drop', label: '挤入水量', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '挤入少量水' : '未挤入'; } }
    ],
    calc: function (v) {
      var dissolve = v.drop ? clamp(v.sol / 700, 0, 1) : 0;
      var dp = dissolve * 100; /* kPa 压差示意 */
      return { dissolve: dissolve, dp: dp, fountain: dissolve > 0.2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('喷泉实验：气体极易溶 → 压强骤降', '大气压把水压入烧瓶形成喷泉；NH₃ 1:700、HCl 1:500');
      s += '<path d="M 120 220 A 72 72 0 0 1 264 220 Z" fill="#f0f7ff" stroke="' + BLUE + '" stroke-width="2.4"/>';
      s += L(192, 220, 192, 275, BLUE, 3) + L(150, 275, 234, 275, BLUE, 2);
      s += BK(110, 255, 164, 60, 0.6, '#dbeaff', '滴有酚酞的水');
      s += TT(210, 165, 22, 52, 0.8, '#dbeaff');
      if (c.fountain) {
        for (var i = 0; i < 7; i++) s += C(192 + Math.sin(i * 0.9) * (10 + i * 3), 215 - i * 16, 3 + (i % 2), CYAN, 'none', 0);
        s += T(192, 150, '形成红色喷泉（NH₃ 溶于水呈碱性）', RED, 10.5, 800, 'middle');
      } else s += T(192, 150, '未形成喷泉', GRAY, 11, 800, 'middle');
      s += NOTEBOX(310, 90, 194, 160, [
        ['溶解比例', n(v.sol, 0) + ' : 1', BLUE],
        ['内外压差', n(c.dp, 0) + ' kPa', ORANGE],
        ['喷泉', c.fountain ? '形成' : '不形成', c.fountain ? GREEN : GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('气体溶解度', n(v.sol, 0) + ' 体积/1 体积水') + KV('压强差', n(c.dp, 0) + ' kPa') +
        KV('喷泉', c.fountain ? '形成' : '不形成') + KV('原理', '气体溶解→瓶内压强骤降→大气压压入');
    },
    note: '喷泉实验成功的关键是气体极易溶于水（或能与溶液快速反应）且装置气密性良好；NH₃ 喷泉加酚酞显红色（生成 NH₃·H₂O 呈碱性），HCl 喷泉加石蕊显红色。'
  });
  reg({
    id: 'chem-h1-h2so4-cu', title: '浓硫酸与铜反应（氧化性 + SO₂）',
    match: ['浓硫酸与铜', 'Cu + 浓H2SO4', '浓硫酸氧化性', 'SO2制备'],
    formula: 'Cu + 2H₂SO₄(浓) △ CuSO₄ + SO₂↑ + 2H₂O；稀硫酸与 Cu 不反应',
    hint: '切换浓硫酸/稀硫酸并加热，看是否生成 SO₂ 与蓝色 CuSO₄ 溶液。',
    params: [
      { key: 'conc', label: '硫酸', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '浓硫酸 + 加热' : '稀硫酸'; } },
      { key: 'm', label: '铜质量 (g)', min: 3.2, max: 12.8, step: 3.2, def: 6.4, display: function (v) { return n(v, 1) + ' g'; } }
    ],
    calc: function (v) {
      var mol = v.m / 64, so2 = v.conc ? mol * 22.4 : 0, cuso4 = v.conc ? mol * 160 : 0;
      return { conc: v.conc, so2: so2, cuso4: cuso4, mol: mol };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('Cu + 浓硫酸 △ CuSO₄ + SO₂↑ + 2H₂O', '浓硫酸表现强氧化性；稀硫酸与铜不反应');
      s += TT(110, 74, 60, 160, 0.48, c.conc ? '#b6dcf5' : '#dbeaff', 'Cu + H₂SO₄');
      s += B(126, 198, 28, 24, '#c87f4a', '#a8813d', 1.4, 3);
      s += BURN(140, 260, c.conc ? 1 : 0);
      s += L(170, 92, 225, 92, BLUE, 2.2) + L(225, 92, 225, 160, BLUE, 2.2) + L(225, 160, 270, 160, BLUE, 2.2);
      s += TT(268, 140, 52, 138, 0.55, 'rgba(255,240,210,.85)', '品红（检 SO₂）');
      s += NOTEBOX(340, 92, 164, 160, [
        ['生成 SO₂', n(c.so2, 2) + ' L', c.conc ? ORANGE : GRAY],
        ['生成 CuSO₄', n(c.cuso4, 1) + ' g', c.conc ? BLUE : GRAY],
        ['是否反应', c.conc ? '是（需加热）' : '不反应', c.conc ? GREEN : RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('硫酸', c.conc ? '浓硫酸（加热）' : '稀硫酸') + KV('生成 SO₂', n(c.so2, 2) + ' L（标况）') +
        KV('生成 CuSO₄', n(c.cuso4, 1) + ' g') + KV('结论', c.conc ? '浓硫酸有强氧化性' : '稀硫酸不与 Cu 反应');
    },
    note: '浓硫酸与铜加热生成 CuSO₄、SO₂ 和水，浓硫酸既表现强氧化性又表现酸性；稀硫酸与铜不反应。SO₂ 可使品红褪色，尾气用 NaOH 吸收。'
  });
  reg({
    id: 'chem-h1-s-valence', title: '不同价态含硫物质的转化',
    match: ['含硫物质转化', '硫的价态', 'S -2 0 +4 +6', '硫元素价态'],
    formula: 'H₂S(−2) ← S(0) → SO₂(+4) → SO₃ / H₂SO₄(+6)；低价硫有还原性、高价硫有氧化性',
    hint: '选转化方向，看硫化合价升降与所需氧化剂/还原剂。',
    params: [
      { key: 'step', label: '转化', min: 0, max: 3, step: 1, def: 2, display: function (v) { return ['H₂S → S', 'S → SO₂', 'SO₂ → SO₃', 'SO₃ → H₂SO₄'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var s = Math.round(clamp(v.step, 0, 3));
      var from = [-2, 0, 4, 6][s], to = [0, 4, 6, 6][s];
      return { step: s, from: from, to: to, de: to - from };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('硫元素价态：−2 → 0 → +4 → +6', '中间价态 S、SO₂ 既有氧化性又有还原性');
      var xs = [62, 168, 274, 380, 486], labels = ['H₂S', 'S', 'SO₂', 'SO₃', 'H₂SO₄'], vals = ['−2', '0', '+4', '+6', '+6'];
      for (var i = 0; i < 5; i++) {
        s += B(xs[i] - 34, 130, 68, 60, i === c.step || i === c.step + 1 ? '#dbeaff' : '#f7f9fc', i === c.step || i === c.step + 1 ? BLUE : LGRAY, 1.8, 8);
        s += T(xs[i], 157, labels[i], BLUE, 12.5, 800, 'middle') + T(xs[i], 180, vals[i], ORANGE, 11, 800, 'middle');
        if (i < 4) s += AR(xs[i] + 36, 160, xs[i + 1] - 38, 160, ORANGE, 2);
      }
      s += NOTEBOX(36, 232, 468, 76, [
        ['当前转化', labels[c.step] + ' → ' + labels[c.step + 1], BLUE, 12],
        ['化合价变化', c.from + ' → ' + c.to + '（' + (c.de > 0 ? '升 ' + c.de + '，被氧化，需氧化剂' : '不变，与水化合') + '）', ORANGE, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('转化', ['H₂S→S', 'S→SO₂', 'SO₂→SO₃', 'SO₃→H₂SO₄'][c.step]) +
        KV('硫价态', c.from + ' → ' + c.to) + KV('变化', c.de > 0 ? '升高 ' + c.de + '，被氧化' : '非氧化还原（水合）');
    },
    note: '硫常见价态 −2（H₂S）、0（S）、+4（SO₂、SO₃²⁻）、+6（SO₃、H₂SO₄、SO₄²⁻）；高价硫具氧化性（浓硫酸），低价硫具还原性（H₂S），SO₂ 处于中间价态兼有两性。'
  });
  reg({
    id: 'chem-h1-n-cycle', title: '氮及其化合物转化（氨催化氧化 · 硝酸）',
    match: ['氮的转化', '氨催化氧化', '硝酸工业', 'NO NO2', '氮循环'],
    formula: 'N₂ + 3H₂ ⇌ 2NH₃；4NH₃ + 5O₂ 催化△ 4NO + 6H₂O；2NO + O₂ → 2NO₂；3NO₂ + H₂O → 2HNO₃ + NO',
    hint: '按步骤切换工业制硝酸流程，看氮元素化合价由 −3 逐步升到 +5。',
    params: [
      { key: 'step', label: '反应步骤', min: 0, max: 3, step: 1, def: 1, display: function (v) { return ['合成氨', '氨催化氧化', 'NO 氧化', 'NO₂ 吸收'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var s = Math.round(clamp(v.step, 0, 3));
      var from = [-3, -3, 2, 4][s], to = [-3, 2, 4, 5][s];
      return { step: s, from: from, to: to, eq: ['N₂+3H₂⇌2NH₃', '4NH₃+5O₂→4NO+6H₂O', '2NO+O₂→2NO₂', '3NO₂+H₂O→2HNO₃+NO'][s] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氮的转化：−3 → 0 → +2 → +4 → +5', c.eq);
      var xs = [72, 182, 292, 402], labels = ['NH₃', 'NO', 'NO₂', 'HNO₃'], vals = ['−3', '+2', '+4', '+5'];
      for (var i = 0; i < 4; i++) {
        s += B(xs[i] - 34, 128, 68, 58, i === c.step + 1 || (i === 0 && c.step === 0) ? '#dbeaff' : '#f7f9fc', BLUE, 1.7, 8);
        s += T(xs[i], 154, labels[i], BLUE, 12.5, 800, 'middle') + T(xs[i], 176, vals[i], ORANGE, 11, 800, 'middle');
        if (i < 3) s += AR(xs[i] + 36, 157, xs[i + 1] - 36, 157, ORANGE, 2);
      }
      s += NOTEBOX(36, 224, 468, 86, [
        ['当前步骤', ['合成氨', '氨催化氧化', 'NO 氧化', 'NO₂ 被水吸收'][c.step], BLUE, 12],
        ['氮价态', c.from + ' → ' + c.to, ORANGE, 12]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('步骤', ['合成氨', '氨催化氧化', 'NO 氧化', 'NO₂ 吸收'][c.step]) +
        KV('方程式', c.eq) + KV('氮价态', c.from + ' → ' + c.to);
    },
    note: '工业制硝酸：NH₃ 催化氧化生成 NO，NO 被 O₂ 氧化为 NO₂，NO₂ 被水吸收生成 HNO₃ 并放出 NO（循环氧化）。NO 无色不溶于水须用排水法收集，NO₂ 红棕色易溶于水。'
  });

  /* ===================== 高中必修二 · 元素递变、有机与速率 ===================== */
  reg({
    id: 'chem-h2-periodic', title: '元素周期律：同周期与同主族递变',
    match: ['元素周期律', '同周期递变', '同主族递变', '原子半径递变', '金属性非金属性'],
    formula: '同周期左→右：半径减小、金属性减弱、非金属性增强；同主族上→下：半径增大、金属性增强、非金属性减弱',
    hint: '选同周期或同主族，调位置，看原子半径与金属性/非金属性的定量趋势。',
    params: [
      { key: 'dir', label: '方向', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '同主族（上→下）' : '同周期（左→右）'; } },
      { key: 'pos', label: '位置序号', min: 1, max: 7, step: 1, def: 3, display: function (v) { return '第 ' + Math.round(v) + ' 位'; } }
    ],
    calc: function (v) {
      var s = Math.round(clamp(v.dir, 0, 1)), p = Math.round(clamp(v.pos, 1, 7));
      var radius = s ? 60 + p * 18 : 160 - p * 14;
      var metal = s ? clamp(p * 14, 0, 100) : clamp(100 - p * 14, 0, 100);
      return { dir: s, pos: p, radius: radius, metal: metal, nonmetal: 100 - metal };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('元素周期律：结构决定递变', '同周期核电荷数↑半径↓；同主族电子层数↑半径↑');
      var x0 = 60, y0 = 245;
      var pts1 = [], pts2 = [];
      for (var i = 1; i <= 7; i++) {
        var rad = c.dir ? 60 + i * 18 : 160 - i * 14, met = c.dir ? i * 14 : 100 - i * 14;
        pts1.push([x0 + i * 58, y0 - rad * 0.85]);
        pts2.push([x0 + i * 58, y0 - met * 1.4]);
      }
      s += L(x0, y0, x0 + 440, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - 170, GRAY, 1.6);
      s += P.polyline(pts1, BLUE, 2.4) + P.polyline(pts2, ORANGE, 2.4);
      s += C(pts1[c.pos - 1][0], pts1[c.pos - 1][1], 5, BLUE, '#fff', 1.6);
      s += T(360, 82, '— 原子半径（蓝）', BLUE, 10.5, 700) + T(360, 100, '— 金属性（橙）', ORANGE, 10.5, 700);
      s += NOTEBOX(36, 266, 468, 54, [
        ['相对半径', n(c.radius, 0) + ' pm', BLUE, 11.5], ['金属性', n(c.metal, 0) + ' / 100', ORANGE, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('方向', c.dir ? '同主族上→下' : '同周期左→右') + KV('相对原子半径', n(c.radius, 0) + ' pm') +
        KV('金属性', n(c.metal, 0) + ' / 100') + KV('非金属性', n(c.nonmetal, 0) + ' / 100');
    },
    note: '元素周期律本质：同周期电子层数相同、核电荷数增大→半径减小、失电子减弱得电子增强；同主族最外层电子数相同、电子层数增加→半径增大、金属性增强。'
  });
  reg({
    id: 'chem-h2-galvanic', title: '原电池原理（铜锌稀硫酸原电池）',
    match: ['原电池', '铜锌原电池', 'Zn-Cu原电池', '负极正极', '电子流向'],
    formula: '负极(Zn)：Zn − 2e⁻ → Zn²⁺（氧化）；正极(Cu)：2H⁺ + 2e⁻ → H₂↑（还原）；电子经外电路 Zn → Cu',
    hint: '调「外电路电阻」，看电流、负极溶解与正极气泡速率；电子只走外电路，离子走内电路。',
    params: [
      { key: 'R', label: '外电路电阻 R (Ω)', min: 1, max: 20, step: 1, def: 5, unit: ' Ω' }
    ],
    calc: function (v) {
      var E = 1.10, I = E / (v.R + 0.5);
      return { E: E, I: I, rate: I / (1.10 / 5.5), h2: I * 0.5 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('铜锌原电池：负极氧化、正极还原', 'Zn − 2e⁻ → Zn²⁺（负极）｜ 2H⁺ + 2e⁻ → H₂↑（正极）');
      s += BK(60, 140, 210, 120, 0.7, '#dbeaff', '稀 H₂SO₄');
      s += B(100, 96, 24, 120, '#b7bec9', GRAY, 1.6) + T(112, 86, 'Zn 负极', GRAY, 11, 800, 'middle');
      s += B(210, 96, 24, 120, '#c87f4a', '#a8813d', 1.6) + T(222, 86, 'Cu 正极', ORANGE, 11, 800, 'middle');
      s += L(112, 96, 112, 62, BLUE, 2.2) + L(112, 62, 222, 62, BLUE, 2.2) + L(222, 62, 222, 96, BLUE, 2.2);
      s += B(150, 52, 34, 20, '#fff', GRAY, 1.4) + T(167, 66, 'R', GRAY, 10, 800, 'middle');
      s += AR(140, 62, 190, 62, ORANGE, 2.4) + T(167, 44, 'e⁻ 流向', ORANGE, 10, 800, 'middle');
      var nb = Math.min(9, Math.round(c.rate * 5));
      for (var i = 0; i < nb; i++) s += C(212 + (i % 2) * 20, 195 - ((v.R * 3 + i * 21) % 55), 3.5, '#fff', BLUE, 1);
      s += NOTEBOX(295, 92, 209, 160, [
        ['电动势 E', c.E + ' V', BLUE], ['电流 I', n(c.I, 3) + ' A', GREEN],
        ['相对速率', n(c.rate, 2) + '×', ORANGE], ['负极', 'Zn 溶解', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('负极 (Zn)', 'Zn − 2e⁻ → Zn²⁺（氧化）') + KV('正极 (Cu)', '2H⁺ + 2e⁻ → H₂↑（还原）') +
        KV('电流 I', n(c.I, 3) + ' A') + KV('电子流向', '外电路 Zn → Cu');
    },
    note: '原电池把化学能转化为电能：较活泼金属作负极失电子发生氧化反应，较不活泼导体作正极，电子经外电路流向正极，溶液中阳离子移向正极、阴离子移向负极。'
  });
  reg({
    id: 'chem-h2-rate', title: '化学反应速率的影响因素',
    match: ['化学反应速率', '反应速率影响因素', '浓度温度催化剂', '有效碰撞'],
    formula: 'v = Δc / Δt；浓度↑、温度↑、催化剂、增大接触面积均使有效碰撞增多、反应速率加快',
    hint: '调浓度、温度、催化剂和固体颗粒大小，看相对速率与完成时间。',
    params: [
      { key: 'conc', label: '浓度倍数', min: 0.5, max: 3, step: 0.5, def: 1, display: function (v) { return n(v, 1) + '×'; } },
      { key: 'T', label: '温度 (℃)', min: 20, max: 80, step: 10, def: 30, unit: ' ℃' },
      { key: 'cat', label: '加催化剂', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '加' : '不加'; } },
      { key: 'area', label: '固体颗粒', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '粉末（大面积）' : '块状'; } }
    ],
    calc: function (v) {
      var tFac = Math.pow(1.45, (v.T - 20) / 10);
      var rate = v.conc * tFac * (v.cat ? 4 : 1) * (v.area ? 2 : 1);
      return { rate: rate, time: 60 / rate };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('反应速率：有效碰撞频率决定快慢', '浓度↑、温度↑、催化剂、接触面积↑ → 速率加快');
      var x0 = 60, y0 = 250, gw = 260, gh = 160;
      s += L(x0, y0, x0 + gw + 8, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 8, GRAY, 1.6);
      s += T(x0 + gw + 10, y0 + 4, 't', GRAY, 11, 700) + T(x0 - 16, y0 - gh - 6, 'c', GRAY, 11, 700);
      var pts = [], tmax = clamp(c.time, 8, 60);
      for (var i = 0; i <= 30; i++) {
        var t = tmax * i / 30;
        pts.push([x0 + t / 60 * gw, y0 - Math.exp(-3 * t / tmax) * gh]);
      }
      s += P.polyline(pts, ORANGE, 2.6);
      s += NOTEBOX(345, 90, 159, 170, [
        ['浓度', n(v.conc, 1) + '×', BLUE], ['温度', v.T + ' ℃', ORANGE],
        ['催化剂', v.cat ? '有' : '无', GREEN], ['相对速率', n(c.rate, 2) + '×', RED],
        ['完成时间', n(c.time, 1) + ' s', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('相对速率', n(c.rate, 2) + '×') + KV('预计完成时间', n(c.time, 1) + ' s') +
        KV('微观解释', '单位体积内有效碰撞次数增加');
    },
    note: '其他条件不变时：增大浓度、升高温度、使用催化剂、增大固体表面积都能加快反应速率；催化剂降低活化能，不改变化学平衡位置与反应热。'
  });
  reg({
    id: 'chem-h2-methane', title: '甲烷的取代反应（光照）',
    match: ['甲烷取代', 'CH4 + Cl2', '甲烷性质', '取代反应'],
    formula: 'CH₄ + Cl₂ 光照 CH₃Cl + HCl（逐步取代，产物为 CH₃Cl、CH₂Cl₂、CHCl₃、CCl₄ 与 HCl 混合物）',
    hint: '调光照强度与 Cl₂ 比例，看黄绿色变浅、油状液滴与 HCl 生成；反应须光照，不能强光直射防爆炸。',
    params: [
      { key: 'light', label: '光照强度', min: 0, max: 100, step: 10, def: 60, unit: '%' },
      { key: 'cl2', label: 'Cl₂ 相对量', min: 1, max: 4, step: 1, def: 2, display: function (v) { return v + ' 倍'; } }
    ],
    calc: function (v) {
      var conv = clamp(v.light / 100 * v.cl2 / 4, 0, 1);
      return { conv: conv, hcl: conv * v.cl2, ch3cl: conv };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('甲烷取代：光照下 H 被 Cl 逐步替换', 'CH₄ + Cl₂ 光照 CH₃Cl + HCl；液面上升，瓶壁有油状液滴');
      s += JAR(90, 84, 130, 160, 'rgba(230,242,200,' + n(0.85 * (1 - c.conv * 0.75), 2) + ')', 0.55);
      s += B(98, 214, 114, 26, '#cfe9ff', 'none', 0);
      if (c.conv > 0.2) for (var i = 0; i < 6; i++) s += C(108 + (i * 19) % 94, 200 - (i % 3) * 8, 3.5, '#f5d79b', GOLD, 0.8);
      s += T(155, 264, 'Cl₂ 黄绿色变浅，出现油状液滴', GREEN, 10.5, 800, 'middle');
      s += NOTEBOX(250, 90, 254, 160, [
        ['光照强度', v.light + '%', ORANGE], ['反应程度', n(c.conv * 100, 0) + '%', GREEN],
        ['生成 HCl', n(c.hcl, 2) + ' mol', BLUE], ['反应类型', '取代反应', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('反应程度', n(c.conv * 100, 0) + '%') + KV('生成 HCl', n(c.hcl, 2) + ' mol') +
        KV('反应条件', '光照（漫射光）') + KV('有机产物', 'CH₃Cl、CH₂Cl₂、CHCl₃、CCl₄ 混合物');
    },
    note: '甲烷与氯气在光照下发生取代反应，产物是多种氯代物和 HCl 的混合物（CH₃Cl 为气体，其余三种为油状液体）；HCl 易溶于水使饱和食盐水液面上升。'
  });
  reg({
    id: 'chem-h2-ethene', title: '乙烯的加成反应（使溴水褪色）',
    match: ['乙烯加成', '乙烯与溴水', 'CH2=CH2', '加成反应', '不饱和烃'],
    formula: 'CH₂=CH₂ + Br₂ → CH₂Br—CH₂Br（1,2-二溴乙烷）；碳碳双键断裂一根键，两端各加一个原子',
    hint: '调乙烯通入量，看溴水橙黄色褪去及双键变单键；区别甲烷取代（需光照）与乙烯加成。',
    params: [
      { key: 'c2h4', label: '通入乙烯量', min: 0, max: 100, step: 10, def: 60, unit: '%' }
    ],
    calc: function (v) {
      var conv = clamp(v.c2h4 / 100, 0, 1);
      return { conv: conv, br2: 1 - conv, prod: conv };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('乙烯加成：双键打开，溴水褪色', 'CH₂=CH₂ + Br₂ → CH₂Br—CH₂Br（不需光照）');
      s += TT(130, 78, 64, 168, 0.6, 'rgba(224,130,50,' + n(0.75 * c.br2, 2) + ')', '溴水');
      s += AR(130, 62, 130, 96, GREEN, 2.4);
      s += T(130, 266, c.conv > 0.8 ? '溴水已褪色' : '橙黄色逐渐变浅', c.conv > 0.8 ? GREEN : ORANGE, 11, 800, 'middle');
      /* 结构式对比 */
      var y = 145, x1 = 330, x2 = 420;
      s += T(x1, y - 16, 'CH₂', BLUE, 12, 800, 'middle') + T(x2, y - 16, 'CH₂', BLUE, 12, 800, 'middle');
      s += L(x1 + 18, y - 20, x2 - 18, y - 20, BLUE, 2) + L(x1 + 18, y - 14, x2 - 18, y - 14, BLUE, 2);
      s += AR(375, y + 2, 375, y + 30, ORANGE, 2);
      s += T(x1, y + 56, 'CH₂Br', GREEN, 12, 800, 'middle') + T(x2, y + 56, 'CH₂Br', GREEN, 12, 800, 'middle');
      s += L(x1 + 26, y + 52, x2 - 26, y + 52, GREEN, 2);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('Br₂ 剩余', n(c.br2 * 100, 0) + '%') + KV('加成产物', n(c.prod * 100, 0) + '%') +
        KV('反应类型', '加成反应');
    },
    note: '乙烯含碳碳双键，能与 Br₂、H₂、H₂O、HCl 等发生加成反应，使溴的四氯化碳溶液/溴水褪色；也能被酸性 KMnO₄ 氧化而使其褪色（氧化，不是加成）。'
  });
  reg({
    id: 'chem-h2-ethanol', title: '乙醇的催化氧化（铜催化）',
    match: ['乙醇催化氧化', '乙醇氧化', '乙醛', 'Cu催化', 'CH3CH2OH'],
    formula: '2CH₃CH₂OH + O₂ —Cu/Ag,△→ 2CH₃CHO + 2H₂O；铜丝先变黑(CuO)再变红(Cu)',
    hint: '调「加热次数」，看铜丝红↔黑交替与乙醛生成；氧化的实质是去氢氧化。',
    params: [
      { key: 'cycle', label: '循环次数', min: 0, max: 6, step: 1, def: 3, display: function (v) { return Math.round(v) + ' 次'; } }
    ],
    calc: function (v) {
      var c = Math.round(clamp(v.cycle, 0, 6));
      return { cycle: c, aldehyde: c * 0.2, hot: c % 2 === 1 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('乙醇催化氧化：铜丝红 ↔ 黑交替', '2Cu + O₂ △ 2CuO（黑）；CH₃CH₂OH + CuO △ CH₃CHO + Cu + H₂O');
      s += TT(90, 90, 60, 150, 0.45, '#f3e5c8', '乙醇（温热）');
      s += BURN(215, 250, 1);
      s += L(215, 170, 255, 105, c.hot ? '#2f2f2f' : '#c87f4a', 4);
      s += T(215, 78, c.hot ? 'CuO 黑色' : 'Cu 红色（催化剂）', c.hot ? GRAY : ORANGE, 11, 800, 'middle');
      s += NOTEBOX(300, 90, 204, 160, [
        ['循环次数', c.cycle + ' 次', BLUE], ['生成乙醛', n(c.aldehyde, 2) + ' mol', GREEN],
        ['铜丝颜色', c.hot ? '黑（CuO）' : '红（Cu）', c.hot ? GRAY : ORANGE],
        ['催化剂', 'Cu / Ag', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('生成乙醛', n(c.aldehyde, 2) + ' mol') + KV('铜丝状态', c.hot ? 'CuO（黑）' : 'Cu（红）') +
        KV('总反应', '2CH₃CH₂OH + O₂ → 2CH₃CHO + 2H₂O');
    },
    note: '乙醇在铜/银催化加热下被 O₂ 氧化为乙醛，铜丝先被氧化成黑色 CuO，再被乙醇还原回红色 Cu，铜起催化剂作用；催化氧化要求与羟基相连的碳上有氢。'
  });
  reg({
    id: 'chem-h2-ester', title: '乙酸乙酯的制备（酯化反应）',
    match: ['乙酸乙酯', '酯化反应', '乙醇乙酸浓硫酸', '可逆反应'],
    formula: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O（浓硫酸催化、吸水，加热）；饱和 Na₂CO₃ 溶液吸收',
    hint: '调「反应时间」与「是否用浓硫酸」，看酯层生成与平衡转化率；导管不能插入吸收液防倒吸。',
    params: [
      { key: 't', label: '反应时间 (min)', min: 0, max: 20, step: 2, def: 10, unit: ' min' },
      { key: 'cat', label: '浓硫酸催化吸水', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '加' : '不加'; } }
    ],
    calc: function (v) {
      var keq = v.cat ? 4 : 1;
      var conv = v.cat ? clamp(1 - Math.exp(-v.t / 6), 0, 0.75) : clamp(0.5 * (1 - Math.exp(-v.t / 20)), 0, 0.35);
      return { conv: conv, ester: conv * 0.1 * 88, keq: keq };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('乙酸乙酯：酯化可逆，浓硫酸催化吸水', 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O；饱和 Na₂CO₃ 吸收乙醇、中和乙酸');
      s += '<g transform="rotate(-35 150 110)">' + TT(128, 60, 44, 128, 0.5, '#f7e6c8') + '</g>';
      s += BURN(145, 226, 1);
      s += L(190, 82, 250, 82, BLUE, 2.2) + L(250, 82, 250, 175, BLUE, 2.2);
      s += TT(240, 170, 54, 130, 0.55, '#e6d7ff', '饱和 Na₂CO₃');
      s += B(242, 194, 50, 16, 'rgba(250,235,190,.9)', GOLD, 1);
      s += T(267, 315, '酯层（有香味、不溶于水）', GOLD, 10, 800, 'middle');
      s += NOTEBOX(320, 90, 184, 160, [
        ['转化率', n(c.conv * 100, 0) + '%', GREEN], ['生成酯', n(c.ester, 2) + ' g', GOLD],
        ['浓硫酸', v.cat ? '催化 + 吸水' : '未加（慢）', v.cat ? BLUE : GRAY],
        ['导管', '不插入液面下（防倒吸）', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('平衡转化率', n(c.conv * 100, 0) + '%') + KV('生成乙酸乙酯', n(c.ester, 2) + ' g') +
        KV('浓硫酸作用', '催化剂 + 吸水剂（促平衡右移）');
    },
    note: '酯化反应可逆且需加热，浓硫酸兼作催化剂和吸水剂；加料顺序先加乙醇再沿壁缓慢加浓硫酸，冷却后加乙酸；导管末端在饱和 Na₂CO₃ 液面上方防倒吸，Na₂CO₃ 用于溶解乙醇、中和乙酸、降低酯溶解度。'
  });
  reg({
    id: 'chem-h2-ballstick', title: '球棍模型与同分异构（C₄H₁₀）',
    match: ['球棍模型', '同分异构体', '正丁烷异丁烷', '碳骨架'],
    formula: 'C₄H₁₀ 有两种碳骨架：正丁烷（直链）、异丁烷（2-甲基丙烷，支链）；分子式相同、结构不同',
    hint: '切换直链/支链并旋转视角，看碳骨架连接与沸点差异（支链越多沸点越低）。',
    params: [
      { key: 'iso', label: '异构体', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '异丁烷（支链）' : '正丁烷（直链）'; } },
      { key: 'rot', label: '旋转角度 (°)', min: 0, max: 360, step: 30, def: 0, unit: '°' }
    ],
    calc: function (v) {
      var iso = v.iso ? 1 : 0;
      return { iso: iso, bp: iso ? -11.7 : -0.5, C: 4, H: 10 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('球棍模型：C₄H₁₀ 的两种碳骨架', '分子式相同、碳骨架不同 → 同分异构体；支链越多沸点越低');
      var a = v.rot * Math.PI / 180, cx = 175, cy = 175;
      function P3(x, y) { return [cx + (x * Math.cos(a) - y * Math.sin(a)) * 44, cy + (x * Math.sin(a) + y * Math.cos(a)) * 44]; }
      var pts = c.iso ? [[-1, 0], [0, 0], [1, 0], [0, 1]] : [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0]];
      var edges = c.iso ? [[0, 1], [1, 2], [1, 3]] : [[0, 1], [1, 2], [2, 3]];
      for (var e = 0; e < edges.length; e++) {
        var p = P3(pts[edges[e][0]][0], pts[edges[e][0]][1]), q = P3(pts[edges[e][1]][0], pts[edges[e][1]][1]);
        s += L(p[0], p[1], q[0], q[1], GRAY, 4);
      }
      for (var i = 0; i < pts.length; i++) {
        var pc = P3(pts[i][0], pts[i][1]);
        s += MOL(pc[0], pc[1], 15, 'C', '#4b5563', '#fff');
      }
      s += NOTEBOX(300, 90, 204, 160, [
        ['分子式', 'C₄H₁₀', BLUE], ['碳骨架', c.iso ? '支链（异丁烷）' : '直链（正丁烷）', PURPLE],
        ['沸点', c.bp + ' ℃', ORANGE], ['异构体数', '2 种', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('分子式', 'C₄H₁₀') + KV('结构', c.iso ? '异丁烷（2-甲基丙烷）' : '正丁烷') +
        KV('沸点', c.bp + ' ℃') + KV('规律', '支链越多，沸点越低');
    },
    note: '同分异构体分子式相同但结构不同。C₄H₁₀ 有正丁烷与异丁烷 2 种，C₄H₈ 除碳链异构还有位置异构，C₂H₆O 有乙醇与二甲醚（官能团异构）。'
  });

  /* ===================== 选择性必修 1 · 化学反应原理 ===================== */
  reg({
    id: 'chem-s1-enthalpy', title: '焓变与反应热（断键吸热 · 成键放热）',
    match: ['焓变', '反应热', 'ΔH', '放热反应吸热反应', '键能计算'],
    formula: 'ΔH = ΣE(断键) − ΣE(成键)；ΔH < 0 放热，ΔH > 0 吸热；ΔH = H(生成物) − H(反应物)',
    hint: '调反应物与生成物总键能，看能量图高低与 ΔH 正负；放热反应 ΔH<0。',
    params: [
      { key: 'breakE', label: '断键吸收能量 (kJ/mol)', min: 200, max: 1000, step: 20, def: 680, unit: ' kJ' },
      { key: 'formE', label: '成键放出能量 (kJ/mol)', min: 200, max: 1000, step: 20, def: 860, unit: ' kJ' }
    ],
    calc: function (v) {
      var dH = v.breakE - v.formE;
      return { dH: dH, exo: dH < 0 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('焓变 ΔH = 断键吸热 − 成键放热', c.exo ? 'ΔH < 0：放热反应，生成物能量更低' : 'ΔH > 0：吸热反应，生成物能量更高');
      var x0 = 70, y0 = 240, gw = 340, gh = 150;
      var yR = c.exo ? 105 : 180, yP = c.exo ? 180 : 105;
      s += L(x0, y0, x0 + gw + 8, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 10, GRAY, 1.6);
      s += B(90, yR, 70, 16, c.exo ? '#dbeaff' : '#fdeaea', BLUE, 1.5) + T(125, yR + 12, '反应物', BLUE, 10, 700, 'middle');
      s += B(330, yP, 70, 16, c.exo ? '#fdeaea' : '#dbeaff', ORANGE, 1.5) + T(365, yP + 12, '生成物', ORANGE, 10, 700, 'middle');
      s += '<path d="M 90 ' + (yR - 4) + ' Q 245 ' + (Math.min(yR, yP) - 88) + ' 400 ' + (yP - 4) + '" fill="none" stroke="' + ORANGE + '" stroke-width="2.6"/>';
      s += AR(120, yR - 20, 120, Math.min(yR, yP) - 80, ORANGE, 2);
      s += T(140, yR - 50, '断键吸热 +' + v.breakE, ORANGE, 10.5, 700);
      s += AR(370, Math.min(yR, yP) - 80, 370, yP - 20, GREEN, 2);
      s += T(200, Math.min(yR, yP) - 84, '成键放热 −' + v.formE, GREEN, 10.5, 700);
      s += NOTEBOX(430, 92, 86, 150, [
        ['ΔH', (c.dH >= 0 ? '+' : '') + c.dH + ' kJ', c.exo ? GREEN : RED, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('ΔH = 断键 − 成键', (c.dH >= 0 ? '+' : '') + c.dH + ' kJ/mol') +
        KV('反应类型', c.exo ? '放热反应' : '吸热反应') + KV('能量关系', c.exo ? '反应物总能量 > 生成物' : '反应物总能量 < 生成物');
    },
    note: 'ΔH = Σ反应物键能 − Σ生成物键能 = H(生成物) − H(反应物)。放热反应 ΔH<0，吸热反应 ΔH>0；ΔH 只与始态终态有关，与反应途径无关（盖斯定律）。'
  });
  reg({
    id: 'chem-s1-activation', title: '活化能与有效碰撞（催化剂作用）',
    match: ['活化能', '有效碰撞', '催化剂降低活化能', '反应历程'],
    formula: '只有能量 ≥ 活化能 Ea 的碰撞才是有效碰撞；催化剂降低正、逆反应活化能，不改变 ΔH 与平衡位置',
    hint: '切换是否加催化剂，看能垒峰值下降而起点终点高度（ΔH）不变。',
    params: [
      { key: 'cat', label: '加入催化剂', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '加催化剂' : '无催化剂'; } },
      { key: 'T', label: '温度 (℃)', min: 20, max: 200, step: 20, def: 60, unit: ' ℃' }
    ],
    calc: function (v) {
      var Ea = v.cat ? 55 : 120;
      var frac = clamp(Math.exp(-Ea / (v.T + 273) * 8), 0, 1);
      return { Ea: Ea, frac: frac, dH: -60 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('活化能：催化剂降能垒，不改 ΔH', '有效碰撞 = 能量达标 + 取向合适；升温提高活化分子百分数');
      var x0 = 60, y0 = 255, gw = 280, gh = 190;
      s += L(x0, y0, x0 + gw + 8, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 8, GRAY, 1.6);
      var pts = [], peak = v.cat ? 90 : 170;
      for (var i = 0; i <= 40; i++) {
        var t = i / 40;
        var y = 155 - 30 * t - peak * Math.sin(Math.PI * t) * Math.sin(Math.PI * t) * 1.2;
        pts.push([x0 + t * gw, y]);
      }
      s += P.polyline(pts, v.cat ? GREEN : ORANGE, 2.8);
      s += T(x0 + 14, 155, '反应物', BLUE, 10.5, 700) + T(x0 + gw - 56, 125, '生成物', BLUE, 10.5, 700);
      var px = x0 + gw / 2, py = 140 - peak * 1.2;
      s += AR(px, py, px, 155, v.cat ? GREEN : RED, 2);
      s += T(px + 10, (py + 155) / 2, 'Ea=' + c.Ea + ' kJ/mol', v.cat ? GREEN : RED, 10.5, 800);
      s += NOTEBOX(360, 90, 144, 160, [
        ['活化能 Ea', c.Ea + ' kJ', v.cat ? GREEN : ORANGE],
        ['ΔH', '−60 kJ（不变）', BLUE],
        ['有效碰撞比例', n(c.frac * 100, 1) + '%', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('活化能 Ea', c.Ea + ' kJ/mol') + KV('反应热 ΔH', '−60 kJ/mol（不变）') +
        KV('有效碰撞相对比例', n(c.frac * 100, 1) + '%');
    },
    note: '催化剂通过改变反应历程降低活化能，同时同等降低正、逆反应活化能，因此加快正逆反应速率但不改变 ΔH、K 和平衡移动；升温则提高活化分子百分数。'
  });
  reg({
    id: 'chem-s1-equil', title: '化学平衡的建立（正逆反应速率）',
    match: ['化学平衡', '平衡建立', '正逆反应速率', '动态平衡'],
    formula: 'v正 = v逆 ≠ 0 时达到化学平衡；各组分浓度保持不变（动态平衡，反应未停止）',
    hint: '调「起始浓度」与「平衡时间」，看 v正 下降、v逆 上升直至相等，理解动态平衡。',
    params: [
      { key: 'c0', label: '反应物起始浓度', min: 0.2, max: 2, step: 0.2, def: 1, display: function (v) { return n(v, 1) + ' mol/L'; } },
      { key: 't', label: '反应时间', min: 0, max: 60, step: 2, def: 30, unit: ' s' }
    ],
    calc: function (v) {
      var keq = 2, x = v.c0 * (1 - Math.exp(-v.t / 8));
      var vf = Math.max(0, v.c0 - x) * 1.2, vb = x * 1.2;
      return { vf: vf, vb: vb, x: x, eq: Math.abs(vf - vb) < 0.02 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('化学平衡：v正 = v逆 ≠ 0', '浓度不再变化是平衡的标志，正逆反应仍在动态进行');
      var x0 = 60, y0 = 250, gw = 270, gh = 170;
      function X(t) { return x0 + t / 60 * gw; }
      function Y(r) { return y0 - clamp(r, 0, 3) / 3 * gh; }
      s += L(x0, y0, x0 + gw + 8, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 8, GRAY, 1.6);
      var pf = [], pb = [];
      for (var t = 0; t <= 60; t += 2) {
        var xx = v.c0 * (1 - Math.exp(-t / 8));
        pf.push([X(t), Y((v.c0 - xx) * 1.2)]);
        pb.push([X(t), Y(xx * 1.2)]);
      }
      s += P.polyline(pf, BLUE, 2.6) + P.polyline(pb, ORANGE, 2.6);
      s += C(X(v.t), Y(c.vf), 5, BLUE, '#fff', 1.6) + C(X(v.t), Y(c.vb), 5, ORANGE, '#fff', 1.6);
      s += T(360, 96, '— v正（蓝）', BLUE, 11, 700) + T(360, 118, '— v逆（橙）', ORANGE, 11, 700);
      s += NOTEBOX(350, 150, 154, 120, [
        ['v正', n(c.vf, 2), BLUE], ['v逆', n(c.vb, 2), ORANGE],
        ['状态', c.eq ? '已达平衡' : '趋向平衡', c.eq ? GREEN : GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('v正', n(c.vf, 3) + ' (相对)') + KV('v逆', n(c.vb, 3) + ' (相对)') +
        KV('状态', c.eq ? '已平衡（v正=v逆≠0）' : '未平衡');
    },
    note: '可逆反应达到平衡的标志是 v正 = v逆 ≠ 0、各组分浓度保持不变；平衡是动态平衡，外界条件改变时平衡将重新建立（勒夏特列原理）。'
  });
  reg({
    id: 'chem-s1-lechatelier', title: '勒夏特列原理与平衡移动',
    match: ['勒夏特列', '平衡移动', '增大压强平衡', '升温平衡移动', '浓度对平衡影响'],
    formula: '改变浓度/压强/温度，平衡向「减弱这种改变」的方向移动；催化剂只改速率不移动平衡',
    hint: '选条件改变（增压/升温/加反应物/催化剂），看 N₂+3H₂⇌2NH₃ 的平衡移动方向与 NH₃ 产率。',
    params: [
      { key: 'act', label: '条件改变', min: 0, max: 3, step: 1, def: 0,
        display: function (v) { return ['增大压强', '升高温度(放热反应)', '增加 N₂ 浓度', '加催化剂'][Math.round(v)]; } },
      { key: 'k', label: '改变强度', min: 1, max: 5, step: 1, def: 2, display: function (v) { return n(v, 0) + ' 档'; } }
    ],
    calc: function (v) {
      var a = Math.round(clamp(v.act, 0, 3)), shift = [1, -1, 1, 0][a] * v.k;
      var yieldPct = clamp(50 + shift * 8, 10, 90);
      return { act: a, shift: shift, yield: yieldPct, dir: shift > 0 ? '正向（右移）' : shift < 0 ? '逆向（左移）' : '不移动' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('勒夏特列：平衡向减弱改变的方向移动', 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)　ΔH < 0（气体分子数 4 → 2）');
      s += B(120, 118, 300, 66, '#f7f9fc', '#c3cad6', 1.6, 8);
      s += T(270, 158, 'N₂ + 3H₂', BLUE, 15, 800, 'middle') + T(270, 178, '⇌', ORANGE, 14, 800, 'middle') + T(270, 198, '2NH₃', GREEN, 15, 800, 'middle');
      if (c.shift > 0) s += AR(150, 218, 390, 218, GREEN, 3);
      else if (c.shift < 0) s += AR(390, 218, 150, 218, RED, 3);
      else s += L(150, 218, 390, 218, LGRAY, 2, true);
      s += T(270, 240, c.dir, c.shift > 0 ? GREEN : c.shift < 0 ? RED : GRAY, 12, 800, 'middle');
      s += NOTEBOX(36, 262, 468, 54, [
        ['NH₃ 平衡产率', n(c.yield, 0) + '%', c.shift > 0 ? GREEN : c.shift < 0 ? RED : BLUE, 12]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('条件改变', ['增大压强', '升高温度', '增加 N₂', '加催化剂'][c.act]) +
        KV('平衡移动', c.dir) + KV('NH₃ 产率', n(c.yield, 0) + '%');
    },
    note: '勒夏特列原理：平衡向能够减弱外界改变的方向移动。增压向气体分子数减少方向，升温向吸热方向，增加反应物向正方向；催化剂同等加快正逆反应，平衡不移动。'
  });
  reg({
    id: 'chem-s1-weak-ion', title: '弱电解质电离平衡与稀释',
    match: ['弱电解质电离', '醋酸电离', '越稀越电离', '电离平衡'],
    formula: 'CH₃COOH ⇌ CH₃COO⁻ + H⁺；加水稀释：电离度 α 增大，但 [H⁺] 减小，pH 增大',
    hint: '调稀释倍数，看电离度 α 上升而氢离子浓度下降（「越稀越电离」但酸性变弱）。',
    params: [
      { key: 'dil', label: '稀释倍数', min: 1, max: 100, step: 1, def: 10, display: function (v) { return Math.round(v) + ' 倍'; } },
      { key: 'Ka', label: 'Ka (×10⁻⁵)', min: 1, max: 10, step: 1, def: 1.8, display: function (v) { return n(v, 1) + '×10⁻⁵'; } }
    ],
    calc: function (v) {
      var c = 0.1 / v.dil, Ka = v.Ka * 1e-5;
      var H = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
      return { alpha: H / c * 100, H: H, pH: -Math.log10(Math.max(H, 1e-12)), c: c };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('弱电解质：越稀越电离，但 [H⁺] 变小', 'CH₃COOH ⇌ CH₃COO⁻ + H⁺；Ka 只随温度变化');
      var tot = 24, ion = Math.round(tot * c.alpha / 100);
      s += BK(60, 88, 220, 152, 0.72, '#eef4ff', '稀释 ' + v.dil + ' 倍');
      for (var i = 0; i < tot; i++) {
        var px = 78 + (i * 23) % 186, py = 120 + (i * 17) % 105;
        s += C(px, py, 5.5, i < ion ? '#fdeaea' : '#dbeaff', i < ion ? RED : BLUE, 1);
      }
      s += NOTEBOX(300, 90, 204, 160, [
        ['电离度 α', n(c.alpha, 2) + '%', GREEN], ['[H⁺]', c.H.toExponential(2) + ' mol/L', ORANGE],
        ['pH', n(c.pH, 2), BLUE], ['总浓度', c.c.toFixed(4) + ' mol/L', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('电离度 α', n(c.alpha, 2) + '%') + KV('[H⁺]', c.H.toExponential(2) + ' mol/L') +
        KV('pH', n(c.pH, 2)) + KV('规律', '稀释使 α 增大，[H⁺] 减小');
    },
    note: '弱电解质存在电离平衡，加水稀释促进电离（电离度 α 增大），但溶液体积增大的影响更显著，故 [H⁺] 减小、pH 增大；Ka 只与温度有关。'
  });
  reg({
    id: 'chem-s1-water-ph', title: '水的电离、Kw 与温度对纯水 pH 的影响',
    match: ['水的电离', 'Kw', '离子积常数', '纯水pH', '中性溶液'],
    formula: 'H₂O ⇌ H⁺ + OH⁻；Kw = [H⁺][OH⁻]；25℃ Kw=1×10⁻¹⁴，升温 Kw 增大，纯水 pH 减小但仍中性',
    hint: '调温度，看 Kw 与纯水 pH 同步变化；判断中性只看 [H⁺]=[OH⁻] 而非 pH=7。',
    params: [
      { key: 'T', label: '温度 (℃)', min: 0, max: 100, step: 5, def: 25, unit: ' ℃' }
    ],
    calc: function (v) {
      var pKw = 14.94 - 0.033 * v.T + 0.00017 * v.T * v.T; /* 近似 25℃≈14.00, 100℃≈12.3 */
      return { pKw: pKw, pH: pKw / 2, Kw: Math.pow(10, -pKw) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('水的电离：中性看 [H⁺]=[OH⁻]', '升温促进水电离，Kw 增大，纯水 pH 减小但仍为中性');
      var x0 = 60, y0 = 250, gw = 250, gh = 160;
      s += L(x0, y0, x0 + gw + 8, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 8, GRAY, 1.6);
      var pts = [];
      for (var t = 0; t <= 100; t += 5) {
        var pk = 14.94 - 0.033 * t + 0.00017 * t * t;
        pts.push([x0 + t / 100 * gw, y0 - (pk - 11.5) / 3.5 * gh]);
      }
      s += P.polyline(pts, BLUE, 2.6);
      s += C(x0 + v.T / 100 * gw, y0 - (c.pKw - 11.5) / 3.5 * gh, 5, ORANGE, '#fff', 1.6);
      s += T(x0 + gw + 12, y0 + 4, 'T/℃', GRAY, 10.5, 700) + T(x0 - 10, y0 - gh - 8, 'pKw', GRAY, 10.5, 700);
      s += NOTEBOX(335, 90, 169, 170, [
        ['pKw', n(c.pKw, 2), BLUE], ['Kw', c.Kw.toExponential(2), PURPLE],
        ['纯水 pH', n(c.pH, 2), ORANGE], ['是否中性', '是（[H⁺]=[OH⁻]）', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('pKw', n(c.pKw, 2)) + KV('Kw', c.Kw.toExponential(2)) +
        KV('纯水 pH', n(c.pH, 2)) + KV('酸碱性', '中性（[H⁺]=[OH⁻]）');
    },
    note: '水的电离吸热，升温 Kw 增大、纯水 pH 减小，但 [H⁺] 始终等于 [OH⁻]，仍为中性；中性判据是 [H⁺]=[OH⁻]，而不是 pH=7（pH=7 只在常温成立）。'
  });
  reg({
    id: 'chem-s1-hydrolysis', title: '盐类水解（谁弱谁水解 · 谁强显谁性）',
    match: ['盐类水解', '水解平衡', 'CH3COONa碱性', 'NH4Cl酸性', '谁强显谁性'],
    hint: '选盐的类型，看水解离子、消耗水电离的 H⁺/OH⁻ 及溶液酸碱性。',
    params: [
      { key: 'salt', label: '盐', min: 0, max: 3, step: 1, def: 0,
        display: function (v) { return ['CH₃COONa', 'NH₄Cl', 'NaCl', 'CH₃COONH₄'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var s = Math.round(clamp(v.salt, 0, 3));
      return { salt: s, pH: [8.9, 5.1, 7, 7][s], type: ['碱性', '酸性', '中性', '近中性'][s],
               eq: ['CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻', 'NH₄⁺ + H₂O ⇌ NH₃·H₂O + H⁺', '不水解', '双水解，近中性'][s] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('盐类水解：有弱才水解，谁强显谁性', c.eq);
      s += BK(80, 100, 160, 140, 0.65, c.pH > 7.5 ? '#fce4ec' : c.pH < 6.5 ? '#e3f2fd' : '#eef4ff', c.salt);
      s += T(160, 175, 'pH ≈ ' + c.pH, c.pH > 7.5 ? RED : c.pH < 6.5 ? BLUE : GREEN, 16, 800, 'middle');
      s += T(160, 205, c.type, c.pH > 7.5 ? RED : c.pH < 6.5 ? BLUE : GREEN, 12, 800, 'middle');
      s += NOTEBOX(275, 90, 229, 160, [
        ['水解离子', ['CH₃COO⁻', 'NH₄⁺', '无', 'CH₃COO⁻、NH₄⁺'][c.salt], BLUE],
        ['溶液酸碱性', c.type, c.pH > 7.5 ? RED : c.pH < 6.5 ? BLUE : GREEN],
        ['水解方程式', c.eq, GRAY, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('盐', ['CH₃COONa', 'NH₄Cl', 'NaCl', 'CH₃COONH₄'][c.salt]) + KV('水解式', c.eq) +
        KV('溶液酸碱性', c.type) + KV('规律', '有弱才水解，谁弱谁水解，谁强显谁性');
    },
    note: '盐类水解实质是盐的弱离子结合水电离出的 H⁺ 或 OH⁻，促进水的电离；强酸弱碱盐显酸性（NH₄Cl），强碱弱酸盐显碱性（CH₃COONa），强酸强碱盐不水解显中性。'
  });
  reg({
    id: 'chem-s1-ksp', title: '沉淀溶解平衡与 Ksp（同离子效应）',
    match: ['沉淀溶解平衡', 'Ksp', '溶度积', '同离子效应', '沉淀转化'],
    formula: 'AgCl(s) ⇌ Ag⁺ + Cl⁻；Ksp = [Ag⁺][Cl⁻]；Q > Ksp 生成沉淀，Q < Ksp 沉淀溶解',
    hint: '调加入 Cl⁻ 浓度与 Ag⁺ 初始浓度，看 Q 与 Ksp 比较及 Ag⁺ 平衡浓度。',
    params: [
      { key: 'cl', label: '加入 Cl⁻ 浓度 (mol/L)', min: 0, max: 0.02, step: 0.001, def: 0.001, display: function (v) { return n(v, 3); } },
      { key: 'ag', label: 'Ag⁺ 初始浓度 (mol/L)', min: 0.0001, max: 0.01, step: 0.0001, def: 0.001, display: function (v) { return n(v, 4); } }
    ],
    calc: function (v) {
      var Ksp = 1.8e-10, Q = v.ag * (v.cl + 1e-9);
      var agEq = v.cl > 0 ? Ksp / v.cl : Math.sqrt(Ksp);
      return { Ksp: Ksp, Q: Q, agEq: agEq, precip: Q > Ksp };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('沉淀溶解平衡：Q 与 Ksp 比较', 'AgCl(s) ⇌ Ag⁺ + Cl⁻，Ksp = 1.8×10⁻¹⁰（25℃）');
      s += BK(70, 100, 200, 140, 0.7, '#f7f9fc', 'AgCl 饱和溶液');
      for (var i = 0; i < 12; i++) s += C(88 + (i * 17) % 164, 210 + (i % 2) * 12, 4.5, '#fff', GRAY, 1);
      var dissolved = Math.min(12, Math.round(c.agEq / Math.sqrt(c.Ksp) * 6));
      for (var k = 0; k < dissolved; k++) s += C(90 + (k * 29) % 160, 140 + (k * 19) % 55, 4, '#dbeaff', BLUE, 1);
      s += NOTEBOX(295, 90, 209, 160, [
        ['Q = [Ag⁺][Cl⁻]', c.Q.toExponential(2), c.precip ? RED : GREEN],
        ['Ksp', '1.8×10⁻¹⁰', BLUE],
        ['[Ag⁺]平衡', c.agEq.toExponential(2) + ' M', PURPLE],
        ['结果', c.precip ? 'Q>Ksp：析出沉淀' : 'Q≤Ksp：无沉淀', c.precip ? RED : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('离子积 Q', c.Q.toExponential(2)) + KV('Ksp', '1.8×10⁻¹⁰') +
        KV('平衡 [Ag⁺]', c.agEq.toExponential(2) + ' mol/L') +
        KV('结论', c.precip ? 'Q>Ksp，生成 AgCl 沉淀' : 'Q≤Ksp，无沉淀');
    },
    note: 'Ksp 只与温度有关；同离子效应使难溶电解质的溶解度降低；沉淀转化的方向是向 Ksp 更小的物质进行（如 AgCl → AgI → Ag₂S）。'
  });
  reg({
    id: 'chem-s1-electrolysis', title: '电解池原理（惰性电极电解 CuCl₂）',
    match: ['电解池', '惰性电极电解', '阳极氧化阴极还原', 'CuCl2电解', '电解水'],
    formula: '阴极(接电源负极)：Cu²⁺ + 2e⁻ → Cu；阳极(接正极)：2Cl⁻ − 2e⁻ → Cl₂↑；电子：电源负极→阴极，阳极→电源正极',
    hint: '调「通电时间」，看阴极析出铜、阳极放出 Cl₂；对比原电池（自发放电）与电解池（外接电源）。',
    params: [
      { key: 't', label: '通电时间 (min)', min: 0, max: 20, step: 2, def: 10, unit: ' min' },
      { key: 'I', label: '电流 (A)', min: 0.5, max: 3, step: 0.5, def: 1, display: function (v) { return n(v, 1) + ' A'; } }
    ],
    calc: function (v) {
      var Q = v.I * v.t * 60, molE = Q / 96485;
      return { molE: molE, cu: molE / 2 * 64, cl2: molE / 2 * 22.4 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('电解池：阳极氧化、阴极还原', '外接电源强制非自发反应；阴极 Cu²⁺+2e⁻→Cu，阳极 2Cl⁻−2e⁻→Cl₂↑');
      s += BK(60, 130, 220, 130, 0.72, '#dbeaff', 'CuCl₂ 溶液');
      s += B(100, 96, 18, 120, '#c87f4a', '#a8813d', 1.6) + T(109, 86, '阳极(+)', RED, 10.5, 800, 'middle');
      s += B(222, 96, 18, 120, '#b7bec9', GRAY, 1.6) + T(231, 86, '阴极(−)', BLUE, 10.5, 800, 'middle');
      s += L(109, 96, 109, 62, RED, 2.2) + L(231, 96, 231, 62, BLUE, 2.2);
      s += B(135, 48, 70, 26, '#fff', GRAY, 1.6, 3) + T(170, 66, '直流电源', GRAY, 10, 800, 'middle');
      s += AR(118, 62, 135, 62, RED, 1.8) + AR(205, 62, 222, 62, BLUE, 1.8);
      for (var i = 0; i < Math.min(9, Math.round(c.cu * 2)); i++) s += C(220 + (i % 3) * 8, 195 - Math.floor(i / 3) * 8, 4, '#c87f4a');
      for (var k = 0; k < 5; k++) s += C(90 + (k * 15) % 30, 200 - ((v.t * 3 + k * 20) % 80), 3.5, '#e6f2c8', GREEN, 1);
      s += NOTEBOX(300, 90, 204, 160, [
        ['析出 Cu', n(c.cu, 3) + ' g', ORANGE], ['放出 Cl₂', n(c.cl2, 3) + ' L', GREEN],
        ['阴极', 'Cu²⁺ + 2e⁻ → Cu', BLUE], ['阳极', '2Cl⁻ − 2e⁻ → Cl₂↑', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('阴极析出 Cu', n(c.cu, 3) + ' g') + KV('阳极放出 Cl₂', n(c.cl2, 3) + ' L（标况）') +
        KV('电子转移', n(c.molE, 4) + ' mol');
    },
    note: '电解池与电源正极相连的是阳极（失电子氧化），与负极相连的是阴极（得电子还原）。惰性电极电解 CuCl₂ 溶液：阴极析铜、阳极放氯气，溶液蓝色变浅。'
  });
  reg({
    id: 'chem-s1-corrosion', title: '金属电化学腐蚀与防护（吸氧 / 析氢 / 牺牲阳极）',
    match: ['电化学腐蚀', '吸氧腐蚀', '析氢腐蚀', '牺牲阳极', '外加电流阴极保护'],
    formula: '较强酸性：析氢腐蚀（正极 2H⁺+2e⁻→H₂↑）；中性/弱酸性：吸氧腐蚀（正极 O₂+2H₂O+4e⁻→4OH⁻）',
    hint: '选环境酸碱性及防护方式，看负极 Fe 溶解速率与保护效果。',
    params: [
      { key: 'env', label: '环境', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['较强酸性', '中性/弱酸（潮湿空气）', '干燥空气'][Math.round(v)]; } },
      { key: 'prot', label: '防护', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['无防护', '牺牲阳极(接 Zn)', '外加电流阴极保护'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var e = Math.round(clamp(v.env, 0, 2)), p = Math.round(clamp(v.prot, 0, 2));
      var rate = e === 2 ? 0 : (e === 0 ? 80 : 60);
      if (p === 1 || p === 2) rate = 0;
      return { env: e, prot: p, rate: rate, type: e === 0 ? '析氢腐蚀' : e === 1 ? '吸氧腐蚀' : '几乎不腐蚀' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('电化学腐蚀与防护：让被保护金属作正极/阴极', 'Fe − 2e⁻ → Fe²⁺（负极）；牺牲 Zn 或外加电源让 Fe 作阴极');
      s += B(80, 150, 200, 90, c.env === 2 ? '#f7f9fc' : c.env === 0 ? '#fdeaea' : '#dbeaff', LGRAY, 1.6, 6);
      s += B(110, 170, 140, 34, '#aeb6c2', GRAY, 1.6, 4) + T(180, 192, 'Fe 制品', '#333', 12, 800, 'middle');
      if (c.prot === 1) s += B(60, 176, 44, 22, '#b7bec9', GRAY, 1.4, 3) + T(82, 192, 'Zn', '#333', 10, 800, 'middle') + L(104, 187, 110, 187, BLUE, 2);
      if (c.prot === 2) s += B(300, 170, 60, 34, '#fff', BLUE, 1.6, 4) + T(330, 192, '电源−', BLUE, 10, 800, 'middle') + L(250, 187, 300, 187, BLUE, 2);
      var dots = Math.round(c.rate / 10);
      for (var i = 0; i < dots; i++) s += C(118 + (i * 19) % 124, 152 + (i % 2) * 6, 3.5, ORANGE);
      s += NOTEBOX(300, 90, 204, 160, [
        ['腐蚀类型', c.type, c.rate ? ORANGE : GREEN],
        ['防护方式', ['无', '牺牲阳极 Zn', '外加电流'][c.prot], c.prot ? GREEN : GRAY],
        ['Fe 腐蚀速率', c.rate + ' / 100', c.rate ? RED : GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('腐蚀类型', c.type) + KV('Fe 腐蚀速率', c.rate + ' / 100') +
        KV('防护', ['无', '牺牲阳极（Zn 作负极）', '外加电流阴极保护'][c.prot]);
    },
    note: '钢铁在潮湿空气中主要发生吸氧腐蚀（Fe 作负极，C/杂质作正极，O₂ 得电子生成 OH⁻）；防护可涂覆盖层、牺牲阳极（接比 Fe 活泼的 Zn）或外加电流使被保护金属作阴极。'
  });

  /* ===================== 选择性必修 2 · 物质结构与性质 ===================== */
  reg({
    id: 'chem-s2-electron-config', title: '核外电子排布与能级顺序',
    match: ['核外电子排布', '能级', '构造原理', '电子排布式', '1s2s2p'],
    formula: '构造原理：1s → 2s → 2p → 3s → 3p → 4s → 3d → 4p…；各能级最多容纳 s:2、p:6、d:10、f:14',
    hint: '选原子序数 1~30，看电子按能级顺序逐个填充与价层排布。',
    params: [
      { key: 'Z', label: '原子序数 Z', min: 1, max: 30, step: 1, def: 26, display: function (v) { return 'Z=' + Math.round(v); } }
    ],
    calc: function (v) {
      var lev = ['1s','2s','2p','3s','3p','4s','3d','4p'], cap = [2,2,6,2,6,2,10,6], left = Math.round(clamp(v.Z, 1, 30)), out = [];
      for (var i = 0; i < lev.length && left > 0; i++) { var k = Math.min(left, cap[i]); out.push([lev[i], k]); left -= k; }
      return { Z: Math.round(clamp(v.Z, 1, 30)), fill: out, text: out.map(function (x) { return x[0] + (x[1] > 1 ? x[1] : ''); }).join(' ') };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('构造原理：电子按能量由低到高填充', '注意 4s 能量低于 3d，先填 4s 再填 3d');
      var lev = ['1s','2s','2p','3s','3p','4s','3d','4p'], cap = [2,2,6,2,6,2,10,6];
      for (var i = 0; i < lev.length; i++) {
        var y = 72 + i * 26, filled = 0;
        for (var j = 0; j < c.fill.length; j++) if (c.fill[j][0] === lev[i]) filled = c.fill[j][1];
        s += T(60, y + 12, lev[i], BLUE, 11, 800);
        for (var k = 0; k < cap[i]; k++) s += B(100 + k * 22, y, 17, 17, k < filled ? '#dbeaff' : '#f7f9fc', k < filled ? BLUE : LGRAY, 1.2, 2);
      }
      s += NOTEBOX(310, 88, 194, 170, [
        ['Z', c.Z, BLUE], ['电子排布式', c.text, GREEN, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('原子序数', c.Z) + KV('电子排布式', c.text) + KV('填充顺序', '1s 2s 2p 3s 3p 4s 3d 4p');
    },
    note: '构造原理按能级能量由低到高填充（4s 先于 3d）；s/p/d/f 能级分别最多容纳 2/6/10/14 个电子，每个轨道最多 2 个且自旋相反。'
  });
  reg({
    id: 'chem-s2-orbital', title: '电子云与原子轨道（s / p 轨道形状）',
    match: ['电子云', '原子轨道', 's轨道', 'p轨道', '电子云轮廓图'],
    formula: 's 轨道球形（1 种取向）；p 轨道哑铃形（px、py、pz 三种互相垂直取向）；电子云密集处表示概率密度大',
    hint: '切换 1s / 2s / 2p 与取向，看轨道轮廓与径向 node；电子云不是电子运动轨迹。',
    params: [
      { key: 'orb', label: '轨道', min: 0, max: 3, step: 1, def: 2, display: function (v) { return ['1s', '2s', '2pₓ', '2p_z'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.orb, 0, 3));
      return { orb: k, nodes: k === 0 ? 0 : k === 1 ? 1 : 0, shape: k <= 1 ? '球形' : '哑铃形', max: 2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('电子云与原子轨道：概率密度分布', 's 球形、p 哑铃形；电子云小黑点疏密表示概率密度，不是运动轨迹');
      var cx = 175, cy = 175;
      if (c.orb <= 1) {
        var R = c.orb === 0 ? 70 : 88;
        s += C(cx, cy, R, 'rgba(47,111,237,.14)', BLUE, 2);
        if (c.orb === 1) s += EL(cx, cy, 40, 40, 'none', LGRAY, 1.4, true);
        for (var i = 0; i < 30; i++) {
          var a = i * 2.399, r = Math.sqrt(i / 30) * (R - 6);
          s += C(cx + r * Math.cos(a), cy + r * Math.sin(a), 1.8, BLUE);
        }
      } else {
        var horiz = c.orb === 2;
        if (horiz) {
          s += EL(cx - 50, cy, 48, 28, 'rgba(47,111,237,.16)', BLUE, 2) + EL(cx + 50, cy, 48, 28, 'rgba(47,111,237,.16)', BLUE, 2);
          s += L(cx - 100, cy, cx + 100, cy, GRAY, 1.2, true);
        } else {
          s += EL(cx, cy - 50, 28, 48, 'rgba(47,111,237,.16)', BLUE, 2) + EL(cx, cy + 50, 28, 48, 'rgba(47,111,237,.16)', BLUE, 2);
          s += L(cx, cy - 100, cx, cy + 100, GRAY, 1.2, true);
        }
        s += C(cx, cy, 4, ORANGE);
      }
      s += NOTEBOX(310, 90, 194, 160, [
        ['轨道', ['1s', '2s', '2pₓ', '2p_z'][c.orb], BLUE],
        ['形状', c.shape, PURPLE], ['节面数', c.nodes, ORANGE], ['最大容纳', '2 电子', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('轨道', ['1s', '2s', '2pₓ', '2p_z'][c.orb]) + KV('轮廓形状', c.shape) +
        KV('径向节面', c.nodes) + KV('最大容纳电子', 2);
    },
    note: '电子云表示电子在空间某处出现的概率密度（小黑点自身无意义，疏密才有意义）；s 轨道球形，p 轨道哑铃形且有 px/py/pz 三种空间取向，每个轨道最多容纳 2 个电子。'
  });
  reg({
    id: 'chem-s2-pauli-hund', title: '泡利原理与洪特规则（轨道表示式）',
    match: ['泡利原理', '洪特规则', '轨道表示式', '电子排布图', '自旋平行'],
    formula: '泡利原理：同一轨道两电子自旋相反（↑↓）；洪特规则：简并轨道电子先单独占据且自旋平行（↑ ↑ ↑）',
    hint: '选 2p 电子数 1~6，看是否先分占不同轨道且自旋同向，违背则高亮标红。',
    params: [
      { key: 'n', label: '2p 电子数', min: 1, max: 6, step: 1, def: 4, display: function (v) { return '2p' + Math.round(v); } },
      { key: 'wrong', label: '故意违背洪特规则', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '错误排法' : '正确排法'; } }
    ],
    calc: function (v) {
      var n = Math.round(clamp(v.n, 1, 6)), w = v.wrong ? 1 : 0;
      var unpaired = w ? Math.max(0, n - 2) : (n <= 3 ? n : 6 - n);
      return { n: n, wrong: w, unpaired: unpaired, energy: w ? '较高（违反洪特）' : '最低能量' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('泡利原理 + 洪特规则：轨道表示式', '同一轨道 ↑↓ 自旋相反；简并轨道先单占且自旋平行');
      var bx = 120, by = 130, n = c.n;
      s += T(90, 164, '2p', BLUE, 14, 800);
      var arrs = [[], [], []];
      for (var k = 0; k < n; k++) {
        if (c.wrong) { var g = Math.floor(k / 2); arrs[g].push(k % 2 === 0 ? '↑' : '↓'); }
        else { if (k < 3) arrs[k].push('↑'); else arrs[k - 3].push('↓'); }
      }
      for (var i = 0; i < 3; i++) {
        s += B(bx + i * 64, by, 52, 52, '#f7f9fc', c.wrong ? RED : BLUE, 2);
        s += T(bx + i * 64 + 15, by + 36, arrs[i][0] || '', GREEN, 22, 800, 'middle');
        s += T(bx + i * 64 + 37, by + 36, arrs[i][1] || '', ORANGE, 22, 800, 'middle');
      }
      s += T(200, 232, c.wrong ? '❌ 未先单占且自旋平行 → 能量较高' : '✅ 先单占且自旋平行 → 能量最低', c.wrong ? RED : GREEN, 12, 800, 'middle');
      s += NOTEBOX(36, 262, 468, 54, [
        ['2p 电子数', n, BLUE, 11.5], ['未成对电子', c.unpaired, c.wrong ? RED : GREEN, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('2p 电子数', c.n) + KV('未成对电子数', c.unpaired) +
        KV('状态', c.wrong ? '违背洪特规则（能量较高）' : '基态（能量最低）');
    },
    note: '泡利原理：一个原子轨道最多容纳 2 个自旋相反的电子；洪特规则：电子填入简并轨道时优先单独占据不同轨道且自旋平行，全满/半满/全空更稳定。'
  });
  reg({
    id: 'chem-s2-ionization', title: '第一电离能的周期性突跃',
    match: ['电离能', '第一电离能', '电离能突跃', 'Be B N O反常'],
    formula: '同周期总体增大；ⅡA > ⅢA（全满 s 稳定）、ⅤA > ⅥA（半满 p 稳定）；同主族自上而下减小',
    hint: '切换第二或第三周期，看 Be/B、N/O（或 Mg/Al、P/S）处的反常突跃。',
    params: [
      { key: 'period', label: '周期', min: 2, max: 3, step: 1, def: 2, display: function (v) { return '第 ' + Math.round(v) + ' 周期'; } }
    ],
    calc: function (v) {
      var p2 = [520, 900, 800, 1086, 1402, 1314, 1681, 2081];
      var p3 = [496, 738, 578, 787, 1012, 1000, 1251, 1521];
      return { vals: v.period >= 3 ? p3 : p2, period: Math.round(v.period) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('第一电离能：总体升高的两处反常', 'ⅡA > ⅢA（ns²全满）；ⅤA > ⅥA（np³半满）');
      var syms = ['Li','Be','B','C','N','O','F','Ne'], x0 = 65, y0 = 250, gw = 320, gh = 160;
      s += L(x0, y0, x0 + gw + 10, y0, GRAY, 1.6) + L(x0, y0, x0, y0 - gh - 8, GRAY, 1.6);
      var pts = [];
      for (var i = 0; i < 8; i++) {
        var x = x0 + (i + 0.5) / 8 * gw, y = y0 - c.vals[i] / 2200 * gh;
        pts.push([x, y]);
        s += T(x, y0 + 18, syms[i], GRAY, 10.5, 700, 'middle');
        s += C(x, y, 4.5, (i === 1 || i === 4) ? GREEN : BLUE, '#fff', 1.2);
      }
      s += P.polyline(pts, BLUE, 2.4);
      s += T(390, 92, '反常点：', GREEN, 11.5, 800) +
           T(390, 118, c.period >= 3 ? 'Mg > Al' : 'Be > B', GREEN, 11.5, 800) +
           T(390, 144, c.period >= 3 ? 'P > S' : 'N > O', GREEN, 11.5, 800) +
           T(390, 176, '全满/半满稳定', GRAY, 10.5);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('周期', c.period) + KV('Be/B 或 Mg/Al', c.vals[1] + ' > ' + c.vals[2] + ' kJ/mol') +
        KV('N/O 或 P/S', c.vals[4] + ' > ' + c.vals[5] + ' kJ/mol');
    },
    note: '同周期第一电离能总体增大，但ⅡA(ns²全满)大于ⅢA、ⅤA(np³半满)大于ⅥA；同主族自上而下原子半径增大、第一电离能减小。'
  });
  reg({
    id: 'chem-s2-sigma-pi', title: '共价键 σ 键与 π 键的形成',
    match: ['σ键', 'π键', '共价键', '单键双键三键', '头碰头肩并肩'],
    formula: '单键 = 1 个 σ 键；双键 = 1 σ + 1 π；三键 = 1 σ + 2 π；σ 键「头碰头」重叠更大更牢固',
    hint: '切换单/双/三键，看头碰头 σ 与肩并肩 π 的数量与键能比较。',
    params: [
      { key: 'order', label: '键级', min: 1, max: 3, step: 1, def: 2, display: function (v) { return ['单键', '双键', '三键'][Math.round(v) - 1]; } }
    ],
    calc: function (v) {
      var o = Math.round(clamp(v.order, 1, 3));
      return { order: o, sigma: 1, pi: o - 1, energy: [348, 614, 839][o - 1] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('σ 键头碰头，π 键肩并肩', '单键 1σ；双键 1σ+1π；三键 1σ+2π；π 键重叠小，较易断裂');
      s += L(110, 175, 280, 175, BLUE, 4) + T(195, 160, 'σ 键（头碰头，沿键轴）', BLUE, 11, 800, 'middle');
      for (var i = 0; i < c.pi; i++) {
        var yy = 155 - i * 30;
        s += '<path d="M 110 175 Q 195 ' + yy + ' 280 175" fill="none" stroke="' + ORANGE + '" stroke-width="2.4"/>';
        s += '<path d="M 110 175 Q 195 ' + (350 - yy) + ' 280 175" fill="none" stroke="' + ORANGE + '" stroke-width="2.4"/>';
      }
      s += C(110, 175, 8, '#4b5563') + C(280, 175, 8, '#4b5563');
      s += NOTEBOX(320, 90, 184, 160, [
        ['σ 键', '1 个', BLUE], ['π 键', c.pi + ' 个', ORANGE],
        ['键能', c.energy + ' kJ/mol', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('键级', c.order) + KV('σ 键数', 1) + KV('π 键数', c.pi) + KV('典型键能', c.energy + ' kJ/mol');
    },
    note: '两原子间最多只有 1 个 σ 键（头碰头重叠，可绕键轴旋转），其余为 π 键（肩并肩重叠，不能自由旋转）。π 键重叠程度小、键能较小，故烯烃/炔烃易发生加成反应。'
  });
  reg({
    id: 'chem-s2-vsepr', title: '价层电子对互斥（VSEPR）分子构型',
    match: ['VSEPR', '价层电子对互斥', '分子空间构型', '孤电子对', 'CH4 NH3 H2O构型'],
    formula: '价层电子对数 = σ 键电子对 + 孤电子对；2 直线、3 平面三角、4 正四面体（电子对构型）',
    hint: '选 CH₄ / NH₃ / H₂O / BF₃ / CO₂，看孤电子对如何压缩键角。',
    params: [
      { key: 'mol', label: '分子', min: 0, max: 4, step: 1, def: 2,
        display: function (v) { return ['CO₂', 'BF₃', 'CH₄', 'NH₃', 'H₂O'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var M = [
        { name:'CO₂', bp:2, lp:0, ang:180, shape:'直线形' },
        { name:'BF₃', bp:3, lp:0, ang:120, shape:'平面三角形' },
        { name:'CH₄', bp:4, lp:0, ang:109.5, shape:'正四面体形' },
        { name:'NH₃', bp:3, lp:1, ang:107, shape:'三角锥形' },
        { name:'H₂O', bp:2, lp:2, ang:104.5, shape:'V 形' }
      ][Math.round(clamp(v.mol, 0, 4))];
      return M;
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('VSEPR：' + c.name + ' → ' + c.shape, 'σ 键对 ' + c.bp + ' + 孤对 ' + c.lp + ' = ' + (c.bp + c.lp) + ' 对；键角 ≈ ' + c.ang + '°');
      var cx = 175, cy = 175, R = 68;
      var dirs = c.bp + c.lp === 2 ? [180, 0] : c.bp + c.lp === 3 ? [90, 210, 330] : [90, 210, 330, -30];
      for (var i = 0; i < c.bp; i++) {
        var a = dirs[i] * Math.PI / 180;
        s += L(cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a), BLUE, 2.6);
        s += C(cx + R * Math.cos(a), cy + R * Math.sin(a), 10, '#dbeaff', BLUE, 1.4);
      }
      for (var k = c.bp; k < c.bp + c.lp; k++) {
        var a2 = dirs[k] * Math.PI / 180;
        s += EL(cx + 50 * Math.cos(a2), cy + 50 * Math.sin(a2), 13, 9, '#fdeaea', RED, 1.4);
      }
      s += C(cx, cy, 12, '#4b5563', '#222', 1.4);
      s += NOTEBOX(310, 90, 194, 160, [
        ['分子', c.name, BLUE], ['成键电子对', c.bp, GREEN], ['孤电子对', c.lp, RED],
        ['空间构型', c.shape, PURPLE], ['键角', c.ang + '°', ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('分子', c.name) + KV('σ 键对 / 孤对', c.bp + ' / ' + c.lp) +
        KV('空间构型', c.shape) + KV('键角', c.ang + '°');
    },
    note: '孤电子对排斥力 > 成键电子对，故 NH₃(107°)、H₂O(104.5°) 键角小于 CH₄(109.5°)；价层电子对构型看总数，分子空间构型只看原子位置。'
  });
  reg({
    id: 'chem-s2-hybrid', title: '杂化轨道（sp · sp² · sp³）',
    match: ['杂化轨道', 'sp杂化', 'sp2杂化', 'sp3杂化', '杂化类型判断'],
    formula: '杂化轨道数 = 中心原子 σ 键数 + 孤电子对数：2→sp 直线 180°；3→sp² 平面三角 120°；4→sp³ 四面体 109.5°',
    hint: '选杂化类型，看杂化前后轨道能量与空间取向。',
    params: [
      { key: 'type', label: '杂化类型', min: 0, max: 2, step: 1, def: 2, display: function (v) { return ['sp', 'sp²', 'sp³'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var t = Math.round(clamp(v.type, 0, 2));
      return { type: t, name: ['sp', 'sp²', 'sp³'][t], n: t + 2, ang: [180, 120, 109.5][t], shape: ['直线形', '平面三角形', '正四面体'][t] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('杂化轨道：' + c.name + ' 杂化', c.n + ' 个等价杂化轨道，键角 ' + c.ang + '°，构型 ' + c.shape);
      var cx = 175, cy = 175, R = 74;
      var dirs = c.type === 0 ? [180, 0] : c.type === 1 ? [90, 210, 330] : [90, 210, 330, -30];
      for (var i = 0; i < dirs.length; i++) {
        var a = dirs[i] * Math.PI / 180;
        s += AR(cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a), BLUE, 2.6);
      }
      s += C(cx, cy, 11, '#4b5563');
      s += NOTEBOX(310, 90, 194, 160, [
        ['杂化类型', c.name, BLUE], ['杂化轨道数', c.n, GREEN],
        ['键角', c.ang + '°', ORANGE], ['空间构型', c.shape, PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('杂化类型', c.name) + KV('杂化轨道数', c.n) + KV('键角', c.ang + '°') + KV('构型', c.shape);
    },
    note: '杂化轨道数 = 中心原子价层电子对数；sp 直线（CO₂、C₂H₂）、sp² 平面三角（BF₃、乙烯碳）、sp³ 四面体（CH₄、NH₃、H₂O）。'
  });
  reg({
    id: 'chem-s2-isoelectronic', title: '等电子体原理（相同价电子数与原子数）',
    match: ['等电子体', '等电子原理', 'N2与CO', 'CO2与N2O'],
    formula: '原子总数相同、价电子总数相同的分子/离子具有相似的结构与性质（等电子体）',
    hint: '切换等电子体组，看原子数与价电子总数相同、空间构型一致。',
    params: [
      { key: 'grp', label: '等电子体组', min: 0, max: 2, step: 1, def: 0,
        display: function (v) { return ['N₂ / CO', 'CO₂ / N₂O / N₃⁻', 'SO₂ / O₃'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var g = [
        { pair:'N₂ / CO', atoms:2, val:10, shape:'直线形' },
        { pair:'CO₂ / N₂O / N₃⁻', atoms:3, val:16, shape:'直线形' },
        { pair:'SO₂ / O₃', atoms:3, val:18, shape:'V 形' }
      ][Math.round(clamp(v.grp, 0, 2))];
      return g;
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('等电子体：原子数 + 价电子数都相同', c.pair + ' → 均为 ' + c.shape);
      var cx = 175, cy = 175;
      if (c.atoms === 2) {
        s += MOL(120, cy, 20, 'N', '#dbeaff') + MOL(230, cy, 20, 'C', '#fdeaea');
        s += L(140, cy, 210, cy, BLUE, 3) + L(140, cy - 5, 210, cy - 5, BLUE, 2) + L(140, cy + 5, 210, cy + 5, BLUE, 2);
      } else if (c.shape === '直线形') {
        s += MOL(90, cy, 17, 'O', RED) + MOL(175, cy, 20, 'C', '#4b5563', '#fff') + MOL(260, cy, 17, 'O', RED);
        s += L(107, cy, 155, cy, BLUE, 3) + L(195, cy, 243, cy, BLUE, 3);
      } else {
        s += MOL(175, 110, 17, 'S', GOLD) + MOL(115, 220, 17, 'O', RED) + MOL(235, 220, 17, 'O', RED);
        s += L(166, 126, 124, 206, BLUE, 2.6) + L(184, 126, 226, 206, BLUE, 2.6);
      }
      s += NOTEBOX(310, 90, 194, 160, [
        ['等电子体', c.pair, BLUE, 10.5], ['原子总数', c.atoms, GREEN],
        ['价电子总数', c.val, ORANGE], ['构型', c.shape, PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('等电子体', c.pair) + KV('原子总数', c.atoms) + KV('价电子总数', c.val) + KV('空间构型', c.shape);
    },
    note: '等电子体要求原子总数相同且价电子总数相同（如 N₂ 与 CO、CO₂ 与 N₂O/N₃⁻、SO₂ 与 O₃），它们往往具有相似的空间构型和某些物理性质。'
  });
  reg({
    id: 'chem-s2-complex', title: '配合物的形成（[Cu(NH₃)₄]²⁺）',
    match: ['配合物', '配位键', '铜氨络离子', '中心离子配体', '配位数'],
    formula: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺；Cu²⁺ 提供空轨道（中心离子），NH₃ 提供孤电子对（配体），配位数 4',
    hint: '调加入 NH₃ 分子数 0~4，看配位键逐个形成与深蓝色络离子生成。',
    params: [
      { key: 'n', label: '配位 NH₃ 数', min: 0, max: 4, step: 1, def: 4, display: function (v) { return Math.round(v) + ' 个'; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.n, 0, 4));
      return { n: k, coord: k, col: k === 4 ? '#1d4ed8' : k > 0 ? '#5b8def' : '#77b6e8' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('配合物：中心离子 + 配位体', 'Cu²⁺ 提供空轨道，NH₃ 的 N 提供孤电子对形成配位键');
      var cx = 175, cy = 175, dirs = [180, 0, 90, 270];
      s += C(cx, cy, 20, c.col, '#1e3a8a', 2) + T(cx, cy + 5, 'Cu²⁺', '#fff', 11, 800, 'middle');
      for (var i = 0; i < c.n; i++) {
        var a = dirs[i] * Math.PI / 180, x = cx + 74 * Math.cos(a), y = cy + 74 * Math.sin(a);
        s += AR(cx + 22 * Math.cos(a), cy + 22 * Math.sin(a), x - 16 * Math.cos(a), y - 16 * Math.sin(a), ORANGE, 2.2);
        s += MOL(x, y, 16, 'NH₃', '#eef4ff', BLUE);
      }
      s += NOTEBOX(310, 90, 194, 160, [
        ['中心离子', 'Cu²⁺（空轨道）', BLUE], ['配体', 'NH₃（孤对）', GREEN],
        ['配位数', c.coord, ORANGE], ['络离子颜色', c.n === 4 ? '深蓝色' : '浅蓝→深蓝', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('中心离子', 'Cu²⁺') + KV('配体', 'NH₃') + KV('配位数', c.coord) +
        KV('络离子', c.n === 4 ? '[Cu(NH₃)₄]²⁺（深蓝色）' : '配位未饱和');
    },
    note: '配合物由提供空轨道的中心原子/离子与提供孤电子对的配位体通过配位键结合；[Cu(NH₃)₄]²⁺ 呈深蓝色，可用于检验 Cu²⁺ 或鉴别氨。'
  });
  reg({
    id: 'chem-s2-hbond', title: '分子间作用力与氢键（沸点反常）',
    match: ['氢键', '分子间作用力', '范德华力', 'H2O沸点反常', 'HF NH3 H2O'],
    formula: 'N—H、O—H、F—H 与另一分子中 N/O/F 的孤对之间形成氢键；氢键使 H₂O、HF、NH₃ 沸点反常偏高',
    hint: '选 H₂O / H₂S / HF / HCl，看是否形成氢键与沸点高低对比。',
    params: [
      { key: 'mol', label: '氢化物', min: 0, max: 3, step: 1, def: 0, display: function (v) { return ['H₂O', 'H₂S', 'HF', 'HCl'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var M = [
        { name: 'H₂O', bp: 100, hb: 1, atom: 'O', col: RED },
        { name: 'H₂S', bp: -60.3, hb: 0, atom: 'S', col: GOLD },
        { name: 'HF', bp: 19.5, hb: 1, atom: 'F', col: GREEN },
        { name: 'HCl', bp: -85, hb: 0, atom: 'Cl', col: GREEN }
      ][Math.round(clamp(v.mol, 0, 3))];
      return M;
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氢键：含 H—F/O/N 时沸点反常高', c.name + ' 沸点 ' + c.bp + ' ℃；' + (c.hb ? '存在分子间氢键' : '无氢键，仅范德华力'));
      /* 分子 A：电负性原子与自身 H 以共价键相连；分子 B：自身 H 与其电负性原子相连。
         氢键为 A 的 H 与 B 的电负性原子之间的虚线，绝不能把 H 画在两分子受体之间。 */
      s += MOL(98, 162, 20, c.atom, c.col) + MOL(142, 130, 11, 'H', '#dbeaff') + L(113, 151, 134, 136, GRAY, 2);
      s += MOL(246, 200, 20, c.atom, c.col) + MOL(282, 172, 11, 'H', '#dbeaff') + L(261, 189, 275, 178, GRAY, 2);
      if (c.hb) {
        s += L(150, 139, 233, 188, BLUE, 2, true) + T(188, 152, '氢键', BLUE, 10.5, 800);
      } else s += T(188, 152, '仅范德华力', GRAY, 10.5, 700);
      s += NOTEBOX(310, 90, 194, 160, [
        ['物质', c.name, BLUE], ['沸点', c.bp + ' ℃', c.hb ? ORANGE : GRAY],
        ['分子间氢键', c.hb ? '有' : '无', c.hb ? GREEN : GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('物质', c.name) + KV('沸点', c.bp + ' ℃') +
        KV('分子间氢键', c.hb ? '有（沸点反常偏高）' : '无');
    },
    note: '氢键形成条件：H 与电负性大、半径小的 N/O/F 相连，且另一分子有 N/O/F 的孤电子对。氢键属于分子间作用力（不是化学键），使熔沸点升高；分子内氢键则可能降低沸点。'
  });
  reg({
    id: 'chem-s2-crystal-ion', title: '离子晶体与 NaCl 晶胞（均摊法）',
    match: ['离子晶体', 'NaCl晶胞', '晶胞均摊', '配位数', '氯化钠晶体'],
    formula: 'NaCl 晶胞：Na⁺ 与 Cl⁻ 各 4 个（顶点 8×1/8 + 面心 6×1/2 = 4；棱心 12×1/4 + 体心 1 = 4），配位数 6',
    hint: '切换计数 Na⁺/Cl⁻，看顶点、面心、棱心、体心按均摊法各贡献多少。',
    params: [
      { key: 'ion', label: '统计离子', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? 'Cl⁻（面心+顶点）' : 'Na⁺（棱心+体心）'; } }
    ],
    calc: function (v) {
      return v.ion ? { n: 8 * 0.125 + 6 * 0.5, coord: 6, ion: 'Cl⁻' } : { n: 12 * 0.25 + 1, coord: 6, ion: 'Na⁺' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('NaCl 晶胞：均摊法计数', '顶点 1/8 · 棱心 1/4 · 面心 1/2 · 体心 1；Na⁺ 与 Cl⁻ 各 4 个');
      var x = 90, y = 80, w = 150, h = 150, col = v.ion ? BLUE : ORANGE;
      s += B(x, y, w, h, 'rgba(247,249,252,.6)', GRAY, 1.6);
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) for (var k = 0; k < 2; k++) {
        s += C(x + i * w, y + j * h, 7, (i + j + k) % 2 ? '#dbeaff' : '#fdeaea', (i + j + k) % 2 ? BLUE : RED, 1.2);
      }
      s += C(x + w / 2, y, 8, v.ion ? col : '#dbeaff', col, 1.4) + C(x + w / 2, y + h, 8, v.ion ? col : '#dbeaff', col, 1.4);
      s += C(x, y + h / 2, 8, v.ion ? col : '#dbeaff', col, 1.4) + C(x + w, y + h / 2, 8, v.ion ? col : '#dbeaff', col, 1.4);
      s += C(x + w / 2, y + h / 2, 9, v.ion ? col : col, col, 1.6);
      s += NOTEBOX(290, 88, 214, 170, [
        ['统计离子', c.ion, col], ['晶胞内个数', c.n, GREEN],
        ['配位数', c.coord, BLUE], ['化学式', 'NaCl（1:1）', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('统计', c.ion) + KV('晶胞中数目', c.n) + KV('配位数', c.coord) +
        KV('均摊', v.ion ? '8×1/8 + 6×1/2 = 4' : '12×1/4 + 1 = 4');
    },
    note: '晶胞均摊法：顶点占 1/8、棱上占 1/4、面心占 1/2、体心占 1。NaCl 晶胞中 Na⁺ 和 Cl⁻ 各 4 个、配位数均为 6；离子晶体熔点较高、熔融态或水溶液导电。'
  });
  reg({
    id: 'chem-s2-crystal-cov', title: '共价晶体（金刚石空间网状结构）',
    match: ['共价晶体', '金刚石晶胞', '原子晶体', 'SiO2结构', '共价晶体熔点'],
    formula: '金刚石中每个 C 以 sp³ 杂化与 4 个 C 形成共价键（正四面体，键角 109.5°），无独立分子，熔沸点极高',
    hint: '调「层数」，看三维共价网状如何延伸；与分子晶体对比熔点差异。',
    params: [
      { key: 'layer', label: '网络层数', min: 1, max: 3, step: 1, def: 2, display: function (v) { return Math.round(v) + ' 层'; } }
    ],
    calc: function (v) {
      var L0 = Math.round(clamp(v.layer, 1, 3));
      return { C: 5 + L0 * 4, bond: 4, mp: 3550 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('共价晶体：全部以共价键连成空间网', '金刚石：C 为 sp³ 杂化、配位数 4、键角 109.5°，熔点 >3500 ℃');
      var cx = 175, cy = 175;
      var pts = [[cx, cy], [cx - 55, cy - 45], [cx + 55, cy - 45], [cx - 55, cy + 45], [cx + 55, cy + 45]];
      for (var i = 1; i < pts.length; i++) s += L(cx, cy, pts[i][0], pts[i][1], BLUE, 2.4);
      for (var L0 = 1; L0 <= Math.round(clamp(v.layer, 1, 3)); L0++) {
        var qx = pts[L0 % 4][0], qy = pts[L0 % 4][1], ex = qx + (qx < cx ? -45 : 45), ey = qy + (qy < cy ? -40 : 40);
        s += L(qx, qy, ex, ey, BLUE, 2.2) + C(ex, ey, 9, '#dbeaff', BLUE, 1.4);
        s += L(qx, qy, qx + (qy < cy ? -8 : 8), qy + (qx < cx ? 45 : -45), BLUE, 1.6);
      }
      for (var k = 0; k < pts.length; k++) s += C(pts[k][0], pts[k][1], 11, '#dbeaff', BLUE, 1.5);
      s += NOTEBOX(300, 90, 204, 160, [
        ['作用力和键', '共价键（sp³）', BLUE], ['配位数', 4, GREEN],
        ['键角', '109.5°', ORANGE], ['熔点', '约 3550 ℃', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('晶体类型', '共价晶体（原子晶体）') + KV('配位数', 4) + KV('键角', '109.5°') + KV('熔点', '约 3550 ℃');
    },
    note: '共价晶体中原子间以强共价键形成空间网状结构，不存在独立分子，熔沸点极高、硬度大、一般不导电；典型代表金刚石、晶体硅、SiO₂、SiC。'
  });
  reg({
    id: 'chem-s2-crystal-metal', title: '金属晶体与电子气模型',
    match: ['金属晶体', '电子气', '金属键', '金属导电导热延展性'],
    formula: '金属键 = 金属阳离子与自由电子间的静电作用；自由电子使金属导电、导热，阳离子层滑移而不断键使其有延展性',
    hint: '调「外加电场」，看自由电子定向移动形成电流；对比离子晶体熔融导电。',
    params: [
      { key: 'E', label: '外加电场', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '通电' : '无电场'; } }
    ],
    calc: function (v) { return { E: v.E, current: v.E ? 1 : 0 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('金属晶体：阳离子 + 自由电子气', '自由电子定向移动 → 导电；层间滑移仍保持金属键 → 延展性');
      for (var r = 0; r < 3; r++) for (var q = 0; q < 6; q++) {
        var x = 80 + q * 42 + (r % 2) * 18, y = 110 + r * 46;
        s += C(x, y, 14, '#dbeaff', BLUE, 1.5) + T(x, y + 4, '+', BLUE, 13, 800, 'middle');
      }
      for (var i = 0; i < 14; i++) {
        var ex = 75 + (i * 31) % 260, ey = 100 + (i * 23) % 130;
        s += C(ex, ey, 3.5, ORANGE);
        if (c.E) s += AR(ex, ey, ex + 18, ey, ORANGE, 1.4);
      }
      if (c.E) s += T(210, 260, '电子定向移动 → 导电', ORANGE, 11.5, 800, 'middle');
      else s += T(210, 260, '自由电子做无规则运动', GRAY, 11.5, 700, 'middle');
      s += NOTEBOX(345, 92, 159, 160, [
        ['金属键', '阳离子+自由电子', BLUE, 11], ['导电', c.E ? '是' : '未通电', GREEN],
        ['延展性', '层滑移不断键', PURPLE, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('晶体类型', '金属晶体') + KV('载流子', '自由电子') +
        KV('导电', c.E ? '通电导电' : '无外电场');
    },
    note: '金属键无方向性，金属阳离子层发生相对滑动时金属键不被破坏，因此金属有良好延展性；自由电子使金属导电导热，多数金属熔点、硬度差异较大。'
  });
  reg({
    id: 'chem-s2-crystal-mol', title: '分子晶体（干冰 / 冰的堆积）',
    match: ['分子晶体', '干冰晶体', '冰的氢键', '分子晶体熔点', 'CO2晶体'],
    formula: '分子间以范德华力（或氢键）结合，熔沸点低；干冰 CO₂ 分子面心立方堆积，熔化只克服分子间作用力',
    hint: '切换干冰/冰，看分子间作用力类型与熔点差异（冰因氢键熔点高于同类）。',
    params: [
      { key: 'kind', label: '分子晶体', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '冰 H₂O（氢键）' : '干冰 CO₂（范德华力）'; } }
    ],
    calc: function (v) {
      return v.kind ? { name: '冰', mp: 0, force: '氢键 + 范德华力' } : { name: '干冰', mp: -78.5, force: '范德华力' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('分子晶体：分子间作用力决定熔沸点', c.name + '：' + c.force + '，熔点 ' + c.mp + ' ℃');
      var pts = [[110, 110], [200, 110], [290, 110], [155, 180], [245, 180], [110, 250], [200, 250], [290, 250]];
      for (var i = 0; i < pts.length; i++) {
        s += C(pts[i][0], pts[i][1], 14, '#dbeaff', BLUE, 1.4);
        if (!v.kind) s += T(pts[i][0], pts[i][1] + 4, 'CO₂', BLUE, 8, 800, 'middle');
        else s += T(pts[i][0], pts[i][1] + 4, 'H₂O', BLUE, 8, 800, 'middle');
      }
      if (v.kind) for (var k = 0; k < 5; k++) s += L(pts[k][0] + 10, pts[k][1] + 10, pts[k + 1][0] - 10, pts[k + 1][1] - 10, RED, 1.4, true);
      s += NOTEBOX(340, 92, 164, 160, [
        ['晶体', c.name, BLUE], ['作用力', c.force, v.kind ? RED : GRAY],
        ['熔点', c.mp + ' ℃', ORANGE], ['熔化破坏', '分子间作用力', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('晶体', c.name) + KV('分子间作用力', c.force) + KV('熔点', c.mp + ' ℃') +
        KV('熔化时', '不破坏分子内共价键');
    },
    note: '分子晶体熔沸点低，熔化只克服分子间作用力而不破坏分子内共价键；含氢键的分子晶体（冰、固态 HF/NH₃）熔沸点显著高于同族氢化物。'
  });
  reg({
    id: 'chem-s2-unitcell', title: '晶胞密度与均摊计算',
    match: ['晶胞计算', '晶胞密度', '均摊法计算', '晶体密度公式'],
    formula: '晶胞密度 ρ = (Z × M) / (N_A × a³)；Z 为一个晶胞内化学式单位数，a 为晶胞边长',
    hint: '选简单立方/体心立方/面心立方与边长，看原子数 Z、体积与密度。',
    params: [
      { key: 'type', label: '堆积方式', min: 0, max: 2, step: 1, def: 2, display: function (v) { return ['简单立方', '体心立方', '面心立方'][Math.round(v)]; } },
      { key: 'a', label: '晶胞边长 a (pm)', min: 200, max: 600, step: 20, def: 400, unit: ' pm' },
      { key: 'M', label: '摩尔质量 M (g/mol)', min: 20, max: 200, step: 10, def: 60, unit: ' g/mol' }
    ],
    calc: function (v) {
      var Z = [1, 2, 4][Math.round(clamp(v.type, 0, 2))];
      var aCm = v.a * 1e-10, vol = aCm * aCm * aCm;
      return { Z: Z, rho: Z * v.M / (6.022e23 * vol), vol: vol };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('晶胞计算：ρ = Z·M / (N_A·a³)', '均摊：简单立方 Z=1，体心立方 Z=2，面心立方 Z=4');
      var x = 90, y = 85, w = 150, h = 150, t = Math.round(clamp(v.type, 0, 2));
      s += B(x, y, w, h, '#f7f9fc', GRAY, 2);
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) s += C(x + i * w, y + j * h, 8, '#dbeaff', BLUE, 1.4);
      if (t >= 1) s += C(x + w / 2, y + h / 2, 9, '#fdeaea', ORANGE, 1.6);
      if (t === 2) {
        s += C(x + w / 2, y, 8, '#fdeaea', ORANGE, 1.4) + C(x + w / 2, y + h, 8, '#fdeaea', ORANGE, 1.4);
        s += C(x, y + h / 2, 8, '#fdeaea', ORANGE, 1.4) + C(x + w, y + h / 2, 8, '#fdeaea', ORANGE, 1.4);
      }
      s += L(x, y + h + 12, x + w, y + h + 12, GRAY, 1.4) + T(x + w / 2, y + h + 28, 'a = ' + v.a + ' pm', GRAY, 10.5, 700, 'middle');
      s += NOTEBOX(285, 90, 219, 170, [
        ['堆积', ['简单立方', '体心立方', '面心立方'][t], BLUE], ['Z', c.Z, GREEN],
        ['晶胞体积', c.vol.toExponential(2) + ' cm³', GRAY], ['密度 ρ', n(c.rho, 2) + ' g/cm³', ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('晶胞内粒子数 Z', c.Z) + KV('边长 a', v.a + ' pm') +
        KV('晶胞体积', c.vol.toExponential(2) + ' cm³') + KV('密度 ρ', n(c.rho, 2) + ' g/cm³');
    },
    note: '晶胞密度计算先按均摊法求一个晶胞中实际含有的粒子数 Z，再用 ρ = Z·M/(N_A·V晶胞)；注意把 pm 换算成 cm（1 pm = 10⁻¹⁰ cm）。'
  });

  /* ===================== 选择性必修三 · 有机化学基础 ===================== */
  /* 有机结构绘图 helper：BOND 画单/双/三键，SKEL 画碳骨架，RING 画苯环 */
  function BOND(x1, y1, x2, y2, ord, col) {
    var c = col || '#1f2a3d', dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len, s = '';
    if (ord === 2) {
      s += L(x1 + nx * 3, y1 + ny * 3, x2 + nx * 3, y2 + ny * 3, c, 1.8);
      s += L(x1 - nx * 3, y1 - ny * 3, x2 - nx * 3, y2 - ny * 3, c, 1.8);
    } else if (ord === 3) {
      s += L(x1, y1, x2, y2, c, 1.8);
      s += L(x1 + nx * 4.5, y1 + ny * 4.5, x2 + nx * 4.5, y2 + ny * 4.5, c, 1.8);
      s += L(x1 - nx * 4.5, y1 - ny * 4.5, x2 - nx * 4.5, y2 - ny * 4.5, c, 1.8);
    } else s += L(x1, y1, x2, y2, c, 2);
    return s;
  }
  function SKEL(x0, y0, atoms, links, sc) {
    var s = '', k = sc || 44, i, a, t;
    for (i = 0; i < links.length; i++) {
      a = links[i];
      s += BOND(x0 + a[0][0] * k, y0 + a[0][1] * k, x0 + a[1][0] * k, y0 + a[1][1] * k, a[2] || 1);
    }
    for (i = 0; i < atoms.length; i++) {
      t = atoms[i];
      s += MOL(x0 + t[0] * k, y0 + t[1] * k, t[3] || 17, t[2], t[4] || '#dbeaff');
    }
    return s;
  }
  function RING(cx, cy, r, rep, subs) {
    var pts = [], s = '', i, j, p;
    for (i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 3;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    for (j = 0; j < 6; j++) {
      s += BOND(pts[j][0], pts[j][1], pts[(j + 1) % 6][0], pts[(j + 1) % 6][1], rep === 0 && j % 2 === 0 ? 2 : 1);
    }
    if (rep === 1) s += C(cx, cy, r * 0.54, 'none', BLUE, 2);
    if (subs) for (j = 0; j < subs.length; j++) {
      p = pts[subs[j].pos];
      s += MOL(p[0], p[1], 13, subs[j].label, '#fdeaea', RED);
    }
    return s;
  }

  reg({
    id: 'chem-s3-isomer', title: '同分异构现象（碳链 / 位置 / 官能团异构）',
    match: ['同分异构体', '碳链异构', '位置异构', '官能团异构', 'C4H10同分异构'],
    formula: '分子式相同而结构不同的化合物互称同分异构体；异构类型：碳链异构、位置异构、官能团异构',
    hint: '切换分子式与异构体编号，对比碳骨架或官能团差异。',
    params: [
      { key: 'form', label: '分子式', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['C₄H₁₀', 'C₄H₈（链状烯烃）', 'C₂H₆O'][Math.round(v)]; } },
      { key: 'idx', label: '第几种异构体', min: 0, max: 2, step: 1, def: 0, display: function (v) { return '第 ' + (Math.round(v) + 1) + ' 种'; } }
    ],
    calc: function (v) {
      var db = [
        { form: 'C₄H₁₀', type: '碳链异构', total: 2, names: ['正丁烷 CH₃CH₂CH₂CH₃', '异丁烷 (CH₃)₃CH'] },
        { form: 'C₄H₈', type: '位置异构 + 碳链异构', total: 3, names: ['1-丁烯 CH₂=CHCH₂CH₃', '2-丁烯 CH₃CH=CHCH₃', '2-甲基丙烯 CH₂=C(CH₃)₂'] },
        { form: 'C₂H₆O', type: '官能团异构', total: 2, names: ['乙醇 CH₃CH₂OH', '二甲醚 CH₃OCH₃'] }
      ][Math.round(clamp(v.form, 0, 2))];
      var idx = Math.round(clamp(v.idx, 0, db.total - 1));
      return { form: db.form, type: db.type, total: db.total, idx: idx, name: db.names[idx], names: db.names };
    },
    draw: function (v) {
      var c = this.calc(v), key = Math.round(clamp(v.form, 0, 2)) + '-' + c.idx, s = HEAD('同分异构体：' + c.form + ' · ' + c.name, '类型：' + c.type + '；共 ' + c.total + ' 种（本例不含立体异构）');
      var A = [];
      if (key === '0-0') A = [
        [[0, 0, 'CH₃'], [1, 0, 'CH₂'], [2, 0, 'CH₂'], [3, 0, 'CH₃']],
        [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1], [[2, 0], [3, 0], 1]]
      ];
      else if (key === '0-1') A = [
        [[0, 0, 'CH₃'], [1, 0, 'CH'], [2, 0, 'CH₃'], [1, -1, 'CH₃'], [1, 1, 'CH₃']],
        [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1], [[1, 0], [1, -1], 1], [[1, 0], [1, 1], 1]]
      ];
      else if (key === '1-0') A = [
        [[0, 0, 'CH₂'], [1, 0, 'CH'], [2, 0, 'CH₂'], [3, 0, 'CH₃']],
        [[[0, 0], [1, 0], 2], [[1, 0], [2, 0], 1], [[2, 0], [3, 0], 1]]
      ];
      else if (key === '1-1') A = [
        [[0, 0, 'CH₃'], [1, 0, 'CH'], [2, 0, 'CH'], [3, 0, 'CH₃']],
        [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 2], [[2, 0], [3, 0], 1]]
      ];
      else if (key === '1-2') A = [
        [[0, 0, 'CH₂'], [1, 0, 'C'], [2, 0, 'CH₃'], [1, -1, 'CH₃']],
        [[[0, 0], [1, 0], 2], [[1, 0], [2, 0], 1], [[1, 0], [1, -1], 1]]
      ];
      else if (key === '2-0') A = [
        [[0, 0, 'CH₃'], [1, 0, 'CH₂'], [2, 0, 'OH', 15, ORANGE]],
        [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]]
      ];
      else A = [
        [[0, 0, 'CH₃'], [1, 0, 'O', 16, BLUE], [2, 0, 'CH₃']],
        [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]]
      ];
      s += SKEL(64, 206, A[0], A[1], 56);
      s += NOTEBOX(298, 88, 206, 178, [
        ['异构类型', c.type, BLUE], ['本分子式总数', c.total + ' 种', PURPLE],
        ['当前', '第 ' + (c.idx + 1) + ' 种', GREEN], ['名称', c.name, ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('分子式', c.form) + KV('异构类型', c.type) + KV('异构体总数', c.total + ' 种') + KV('当前结构', c.name);
    },
    note: '同分异构体分子式相同、结构不同。C₄H₁₀ 有 2 种碳链异构；C₄H₈ 链状烯烃有 3 种；C₂H₆O 有乙醇与二甲醚 2 种官能团异构。判断时注意题目是否限定链状或是否计入顺反异构。'
  });

  reg({
    id: 'chem-s3-alkane-name', title: '烷烃系统命名（最长主链与最低位次）',
    match: ['烷烃命名', '系统命名法', '最低系列原则', '主链编号', '2,3-二甲基戊烷'],
    formula: '命名原则：选最长碳链为主链；从离支链最近一端编号（最低位次组）；先简后繁写取代基',
    hint: '切换编号方向，比较位次组 [2,3] 与 [3,4]，体会「最低系列原则」。',
    params: [
      { key: 'dir', label: '编号方向', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '从右向左（错误）' : '从左向右（正确）'; } }
    ],
    calc: function (v) {
      var right = !!v.dir, loc = right ? [3, 4] : [2, 3];
      return { right: right, loc: loc, name: right ? '3,4-二甲基戊烷（编号错误）' : '2,3-二甲基戊烷', ok: !right };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('烷烃系统命名：最低系列原则', '主链 5 个碳 → 戊烷；两个甲基支链，编号要使位次组最小');
      var at = [[0, 0, 'CH₃'], [1, 0, 'CH'], [2, 0, 'CH'], [3, 0, 'CH₂'], [4, 0, 'CH₃'], [1, -1, 'CH₃'], [2, 1, 'CH₃']];
      var lk = [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1], [[2, 0], [3, 0], 1], [[3, 0], [4, 0], 1], [[1, 0], [1, -1], 1], [[2, 0], [2, 1], 1]];
      s += SKEL(52, 196, at, lk, 46);
      for (var i = 0; i < 5; i++) {
        var num = c.right ? 5 - i : i + 1;
        s += T(52 + i * 46, 168, num + '', c.ok ? GREEN : RED, 13, 800, 'middle');
      }
      s += AR(c.right ? 272 : 52, 140, c.right ? 52 : 272, 140, c.ok ? GREEN : RED, 2.2);
      s += T(162, 132, c.right ? '从右往左编号：位次 3,4' : '从左往右编号：位次 2,3', c.ok ? GREEN : RED, 11.5, 800, 'middle');
      s += NOTEBOX(290, 88, 214, 178, [
        ['主链', '5 个碳（戊烷）', BLUE], ['位次组', '[' + c.loc[0] + ',' + c.loc[1] + ']', c.ok ? GREEN : RED],
        ['比较', '[2,3] < [3,4]', PURPLE], ['名称', c.name, c.ok ? GREEN : RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('编号方向', c.right ? '右→左' : '左→右') + KV('甲基位次', c.loc.join(' , ')) +
        KV('是否符合最低系列', c.ok ? '是' : '否') + KV('名称', c.name);
    },
    note: '烷烃命名三步：①选最长连续碳链为主链（等长时选支链最多的）；②从离支链最近端编号，首个不同位次最小者优先；③写「取代基位次-数目+名称+主链名」，相同取代基合并。'
  });

  reg({
    id: 'chem-s3-alkene-add', title: '烯烃加成反应（乙烯与 Br₂ / H₂O）',
    match: ['烯烃加成', '乙烯与溴水', '乙烯水化', '加成反应', '溴水褪色'],
    formula: 'CH₂=CH₂ + Br₂ → CH₂Br—CH₂Br；CH₂=CH₂ + H₂O →(催化剂) CH₃CH₂OH',
    hint: '切换试剂，看碳碳双键中较弱的 π 键断裂、两个原子分别加到两个碳上。',
    params: [
      { key: 'reagent', label: '加成试剂', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['Br₂（溴水褪色）', 'H₂O（制乙醇）', 'H₂（催化加氢）'][Math.round(v)]; } },
      { key: 'p', label: '反应进度', min: 0, max: 1, step: 0.05, def: 0.65, display: function (v) { return n(v * 100, 0) + '%'; } }
    ],
    calc: function (v) {
      var R = [
        { a: 'Br', b: 'Br', prod: 'CH₂Br—CH₂Br', name: '1,2-二溴乙烷', cond: '常温，溴水褪色' },
        { a: 'H', b: 'OH', prod: 'CH₃CH₂OH', name: '乙醇', cond: '催化剂，加热加压' },
        { a: 'H', b: 'H', prod: 'CH₃—CH₃', name: '乙烷', cond: 'Ni 催化加热' }
      ][Math.round(clamp(v.reagent, 0, 2))];
      return { a: R.a, b: R.b, prod: R.prod, name: R.name, cond: R.cond, p: clamp(v.p, 0, 1) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('烯烃加成：π 键断裂，两端各接一个原子', c.cond);
      s += SKEL(48, 150, [[0, 0, 'CH₂'], [1, 0, 'CH₂']], [[[0, 0], [1, 0], 2]], 50);
      s += AR(160, 150, 218, 150, ORANGE, 2.4);
      s += SKEL(236, 150, [[0, 0, c.a === 'Br' ? 'CH₂Br' : c.a === 'H' && c.b === 'H' ? 'CH₃' : 'CH₃'], [1, 0, c.b === 'Br' ? 'CH₂Br' : c.b === 'OH' ? 'OH' : 'CH₃']], [[[0, 0], [1, 0], 1]], 50);
      var bx = 78, by = 232;
      s += B(bx, by, 110, 44, c.p > 0.5 ? '#f4f7fc' : '#fde8e8', BLUE, 1.8, 6);
      s += T(bx + 55, by + 27, c.p > 0.5 ? 'π 键已断裂' : '双键：σ + π', c.p > 0.5 ? GREEN : RED, 11.5, 800, 'middle');
      s += AR(bx + 116, by + 22, bx + 196, by + 22, ORANGE, 2.2);
      s += T(bx + 235, by + 27, '加成产物：' + c.prod, BLUE, 11.5, 800, 'middle');
      s += NOTEBOX(300, 86, 204, 122, [
        ['试剂', c.a + ' — ' + c.b, BLUE], ['产物', c.name, GREEN],
        ['反应类型', '加成反应', ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('加成试剂', c.a + ' — ' + c.b) + KV('产物', c.prod) + KV('产物名称', c.name) + KV('反应条件', c.cond);
    },
    note: '烯烃含碳碳双键（1 个 σ 键 + 1 个较易断裂的 π 键），可发生加成、氧化和加聚反应；能使溴水褪色（加成）及酸性 KMnO₄ 溶液褪色（氧化，两者原理不同）。'
  });

  reg({
    id: 'chem-s3-alkene-geom', title: '顺反异构（顺 / 反-2-丁烯）',
    match: ['顺反异构', '顺2丁烯', '反2丁烯', '立体异构', 'Z型E型'],
    formula: '2-丁烯双键两端碳各连 —CH₃ 与 —H：同侧为顺式（Z），异侧为反式（E）',
    hint: '切换顺/反构型，比较两端甲基在双键同侧还是异侧与熔点差异。',
    params: [
      { key: 'geo', label: '构型', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '反-2-丁烯（E）' : '顺-2-丁烯（Z）'; } }
    ],
    calc: function (v) {
      return v.geo ? { cis: false, name: '反-2-丁烯（E）', mp: -139, bp: 0.9 } : { cis: true, name: '顺-2-丁烯（Z）', mp: -180, bp: 3.7 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('顺反异构：双键不能自由旋转', '条件：双键每个碳上连两个不同的原子或原子团');
      var x1 = 130, x2 = 215, y = 172, cis = c.cis;
      s += BOND(x1, y, x2, y, 2);
      s += MOL(x1, y, 15, 'CH', '#dbeaff') + MOL(x2, y, 15, 'CH', '#dbeaff');
      /* 左碳：CH₃ 固定在上、H 在下；顺式时右碳 CH₃ 也在上（同侧），反式时右碳 CH₃ 在下（异侧） */
      s += L(x1 - 4, y - 12, x1 - 42, y - 52, '#1f2a3d', 2) + MOL(x1 - 48, y - 58, 19, 'CH₃', '#fdeaea');
      s += L(x1 - 4, y + 12, x1 - 42, y + 52, '#1f2a3d', 2) + MOL(x1 - 48, y + 58, 13, 'H', '#eef4ff');
      s += L(x2 + 4, y - 12, x2 + 42, y - 52, '#1f2a3d', 2) +
        MOL(x2 + 48, y - 58, cis ? 19 : 13, cis ? 'CH₃' : 'H', cis ? '#fdeaea' : '#eef4ff');
      s += L(x2 + 4, y + 12, x2 + 42, y + 52, '#1f2a3d', 2) +
        MOL(x2 + 48, y + 58, cis ? 13 : 19, cis ? 'H' : 'CH₃', cis ? '#eef4ff' : '#fdeaea');
      s += T(172, 252, c.cis ? '两个 —CH₃ 在双键同侧（顺式）' : '两个 —CH₃ 在双键异侧（反式）', c.cis ? GREEN : ORANGE, 11.5, 800, 'middle');
      s += NOTEBOX(300, 88, 204, 176, [
        ['构型', c.name, c.cis ? GREEN : ORANGE], ['熔点', c.mp + ' ℃', BLUE],
        ['沸点', c.bp + ' ℃', PURPLE], ['异构类别', '立体（顺反）异构', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('构型', c.name) + KV('甲基位置', c.cis ? '双键同侧' : '双键异侧') +
        KV('熔点', c.mp + ' ℃') + KV('沸点', c.bp + ' ℃');
    },
    note: '顺反异构产生的条件：双键（或 ring）限制旋转，且双键两端每个碳都连接两个不同的基团。2-丁烯有顺、反两种；1-丁烯因 CH₂ 端连两个 H 而不能形成顺反异构。'
  });

  reg({
    id: 'chem-s3-alkyne', title: '炔烃三键与加成（乙炔）',
    match: ['炔烃', '乙炔', '碳碳三键', '氯乙烯', '乙炔加成'],
    formula: 'HC≡CH + H₂ →(催化剂) CH₂=CH₂；HC≡CH + HCl →(催化剂) CH₂=CHCl（氯乙烯）',
    hint: '切换加成试剂，看三键中两个 π 键可分步加成；乙炔是制聚氯乙烯的重要单体来源。',
    params: [
      { key: 'reagent', label: '加成试剂', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['1 mol H₂（→乙烯）', '1 mol HCl（→氯乙烯）', '2 mol H₂（→乙烷）'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.reagent, 0, 2));
      return [
        { prod: 'CH₂=CH₂', name: '乙烯', bonds: 2, sub: 'H、H' },
        { prod: 'CH₂=CHCl', name: '氯乙烯（PVC 单体）', bonds: 2, sub: 'H、Cl' },
        { prod: 'CH₃—CH₃', name: '乙烷', bonds: 1, sub: '2H、2H' }
      ][k];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('乙炔 HC≡CH：三键含 1 个 σ 键 + 2 个 π 键', '可发生加成、氧化与加聚；炔氢具弱酸性');
      s += SKEL(52, 150, [[0, 0, 'CH'], [1, 0, 'CH']], [[[0, 0], [1, 0], 3]], 52);
      s += AR(166, 150, 220, 150, ORANGE, 2.4);
      var right = c.bonds === 2 ? [[0, 0, c.name.indexOf('氯乙烯') >= 0 ? 'CH₂' : 'CH₂'], [1, 0, c.name.indexOf('氯乙烯') >= 0 ? 'CHCl' : 'CH₂']] : [[0, 0, 'CH₃'], [1, 0, 'CH₃']];
      s += SKEL(238, 150, right, [[[0, 0], [1, 0], c.bonds]], 52);
      s += T(145, 222, '加成试剂：' + c.sub, GRAY, 11.5, 700, 'middle');
      s += NOTEBOX(300, 88, 204, 174, [
        ['加成产物', c.prod, BLUE], ['产物名称', c.name, GREEN],
        ['剩余碳碳键', c.bonds === 2 ? '双键（可再加成）' : '单键（饱和）', ORANGE],
        ['杂化方式', 'sp 杂化，直线形', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('反应物', 'HC≡CH') + KV('产物', c.prod) + KV('产物名称', c.name) +
        KV('产物碳碳键', c.bonds === 2 ? '双键' : '单键');
    },
    note: '乙炔分子为直线形（sp 杂化，键角 180°），三键含 1σ+2π，可分步加成；乙炔在氧气中燃烧（氧炔焰）温度可达 3000 ℃ 以上，用于切割焊接。'
  });

  reg({
    id: 'chem-s3-benzene', title: '苯的结构与二氯苯同分异构（邻 / 间 / 对）',
    match: ['苯的结构', '大π键', '凯库勒式', '二氯苯', '邻间对'],
    formula: '苯为平面正六边形，6 个碳各以 sp² 杂化成键，形成 6 中心 6 电子离域大 π 键；二氯苯有邻、间、对 3 种',
    hint: '切换凯库勒式/离域式与二取代位置，看邻、间、对三种位置异构。',
    params: [
      { key: 'rep', label: '结构表示', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? '离域大π键（圆）' : '凯库勒交替双键'; } },
      { key: 'sub', label: '二氯取代位置', min: 0, max: 3, step: 1, def: 1, display: function (v) { return ['无取代（苯）', '邻二氯苯（1,2-）', '间二氯苯（1,3-）', '对二氯苯（1,4-）'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.sub, 0, 3));
      return { rep: Math.round(clamp(v.rep, 0, 1)), sub: k, name: ['苯 C₆H₆', '邻二氯苯', '间二氯苯', '对二氯苯'][k], n: k === 0 ? 0 : 3 };
    },
    draw: function (v) {
      var c = this.calc(v), pos = [[], [0, 1], [0, 2], [0, 3]][c.sub];
      var subs = [], i;
      for (i = 0; i < pos.length; i++) subs.push({ pos: pos[i], label: 'Cl' });
      var s = HEAD('苯：平面正六边形与离域大 π 键', c.rep ? '6 个 p 轨道侧向重叠，6 电子离域，碳碳键完全等同' : '凯库勒式：交替单双键（仅为经典表示）');
      s += RING(155, 176, 72, c.rep, subs);
      s += T(155, 276, c.name, BLUE, 12.5, 800, 'middle');
      s += NOTEBOX(292, 88, 212, 178, [
        ['结构表示', c.rep ? '离域大 π 键' : '凯库勒式', BLUE],
        ['二氯苯异构体', c.n ? '3 种' : '—', PURPLE],
        ['当前', c.name, ORANGE],
        ['碳碳键长', '均相等 0.139 nm', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('分子', c.name) + KV('结构表示', c.rep ? '离域大 π 键' : '凯库勒式') +
        KV('二氯取代位置数', c.n ? '3 种' : '0') + KV('键长特点', '所有 C—C 键等同');
    },
    note: '苯不能使溴水或酸性 KMnO₄ 溶液因加成/氧化而褪色（萃取使溴水层褪色属物理变化），主要发生取代反应；二氯苯因两个氯的相对位置不同有邻、间、对 3 种同分异构体。'
  });

  reg({
    id: 'chem-s3-halide', title: '卤代烃的水解与消去（条件决定产物）',
    match: ['卤代烃水解', '卤代烃消去', '溴乙烷', 'NaOH水溶液', 'NaOH醇溶液'],
    formula: '水解（NaOH 水溶液，Δ）：CH₃CH₂Br + NaOH → CH₃CH₂OH + NaBr；消去（NaOH 乙醇溶液，Δ）：CH₃CH₂Br + NaOH → CH₂=CH₂↑ + NaBr + H₂O',
    hint: '切换溶剂条件，对比取代（生成醇）与消去（生成烯烃）产物与条件差异。',
    params: [
      { key: 'cond', label: '反应条件', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? 'NaOH 乙醇溶液、加热（消去）' : 'NaOH 水溶液、加热（水解）'; } }
    ],
    calc: function (v) {
      return v.cond ? { kind: '消去反应', prod: 'CH₂=CH₂ + NaBr + H₂O', main: '乙烯', need: 'β 碳上有 H' } :
        { kind: '水解（取代）反应', prod: 'CH₃CH₂OH + NaBr', main: '乙醇', need: '—Br 被 —OH 取代' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('溴乙烷：溶剂不同，反应类型不同', '水解用 NaOH 水溶液；消去用 NaOH 乙醇溶液，均需加热');
      s += SKEL(48, 140, [[0, 0, 'CH₃'], [1, 0, 'CH₂'], [2, 0, 'Br', 16, ORANGE]], [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]], 46);
      s += AR(206, 140, 258, 140, ORANGE, 2.4);
      s += T(232, 126, v.cond ? 'NaOH/醇, Δ' : 'NaOH/水, Δ', GRAY, 9.5, 700, 'middle');
      if (v.cond) {
        s += SKEL(272, 140, [[0, 0, 'CH₂'], [1, 0, 'CH₂']], [[[0, 0], [1, 0], 2]], 46);
        s += T(318, 198, '+ NaBr + H₂O', GRAY, 11, 700, 'middle');
      } else {
        s += SKEL(272, 140, [[0, 0, 'CH₃'], [1, 0, 'CH₂'], [2, 0, 'OH', 16, BLUE]], [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]], 46);
        s += T(318, 198, '+ NaBr', GRAY, 11, 700, 'middle');
      }
      s += NOTEBOX(60, 232, 440, 66, [
        ['反应类型', c.kind, v.cond ? ORANGE : BLUE], ['主要有机产物', c.main, GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('条件', v.cond ? 'NaOH 乙醇溶液、加热' : 'NaOH 水溶液、加热') +
        KV('反应类型', c.kind) + KV('主要产物', c.main) + KV('总产物', c.prod);
    },
    note: '卤代烃水解是取代反应（—X 换为 —OH）；消去反应需与卤素原子相邻的 β-碳上有氢，脱去 HX 生成不饱和键。检验卤代烃中卤素：先 NaOH 水溶液水解，再加稀硝酸酸化，最后加 AgNO₃。'
  });

  reg({
    id: 'chem-s3-alcohol-ox', title: '乙醇的催化氧化与氧化链（醇 → 醛 → 酸）',
    match: ['乙醇催化氧化', '醇氧化成醛', '乙醛氧化成乙酸', '铜催化氧化', '伯醇氧化'],
    formula: '2CH₃CH₂OH + O₂ →(Cu/Ag, Δ) 2CH₃CHO + 2H₂O；2CH₃CHO + O₂ →(催化剂) 2CH₃COOH',
    hint: '拖动氧化进度，看羟基所在碳的 H 数变化：伯醇→醛→羧酸，官能团逐步氧化。',
    params: [
      { key: 'stage', label: '氧化阶段', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['乙醇（醇）', '乙醛（醛）', '乙酸（羧酸）'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.stage, 0, 2));
      return [
        { name: '乙醇', fg: '—OH', form: 'CH₃CH₂OH', ox: '伯醇，羟基碳有 2 个 H', col: BLUE },
        { name: '乙醛', fg: '—CHO', form: 'CH₃CHO', ox: '醛基可被继续氧化', col: ORANGE },
        { name: '乙酸', fg: '—COOH', form: 'CH₃COOH', ox: '羧酸，一般不再被温和氧化', col: GREEN }
      ][k];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('乙醇氧化链：醇 → 醛 → 羧酸', 'Cu/Ag 催化加热，羟基碳上脱去 2 个 H（一个来自 —OH，一个来自 α-C）');
      var names = ['乙醇', '乙醛', '乙酸'], forms = ['CH₃CH₂OH', 'CH₃CHO', 'CH₃COOH'];
      for (var i = 0; i < 3; i++) {
        var x = 30 + i * 166;
        s += B(x, 100, 144, 86, i === c.stage ? '#eef4ff' : '#f7f9fc', i === c.stage ? BLUE : '#c3cad6', i === c.stage ? 2.4 : 1.4, 8);
        s += T(x + 72, 132, names[i], i === c.stage ? c.col : GRAY, 13, 800, 'middle');
        s += T(x + 72, 160, forms[i], i === c.stage ? BLUE : GRAY, 11, 700, 'middle');
        if (i < 2) s += AR(x + 148, 143, x + 162, 143, ORANGE, 2.2);
      }
      s += T(103, 206, 'O₂ / Cu, Δ', GRAY, 10, 700, 'middle') + T(269, 206, 'O₂ / 催化剂', GRAY, 10, 700, 'middle');
      s += NOTEBOX(52, 232, 440, 66, [
        ['当前官能团', c.fg, c.col], ['氧化程度', c.ox + '（' + c.form + '）', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('当前物质', c.name) + KV('结构简式', c.form) + KV('官能团', c.fg) + KV('氧化特点', c.ox);
    },
    note: '醇催化氧化的结构条件：与 —OH 相连的碳（α-C）上必须有 H。α-C 有 2 个 H 的伯醇氧化成醛，有 1 个 H 的仲醇氧化成酮，无 H 的叔醇不能被催化氧化。'
  });

  reg({
    id: 'chem-s3-phenol', title: '苯酚的性质（弱酸性、显色与溴水沉淀）',
    match: ['苯酚', '苯酚酸性', '三氯化铁显色', '三溴苯酚', '碳酸与苯酚酸性强弱'],
    formula: 'C₆H₅OH + NaOH → C₆H₅ONa + H₂O；C₆H₅ONa + CO₂ + H₂O → C₆H₅OH↓ + NaHCO₃；遇 FeCl₃ 显紫色',
    hint: '切换四种典型实验，看现象与酸性强弱顺序：H₂CO₃ > 苯酚 > HCO₃⁻。',
    params: [
      { key: 'test', label: '实验', min: 0, max: 3, step: 1, def: 0, display: function (v) { return ['加 NaOH 溶液', '苯酚钠中通 CO₂', '加 FeCl₃ 溶液', '加浓溴水'][Math.round(v)]; } }
    ],
    calc: function (v) {
      return [
        { ph: '澄清', col: '#eef4ff', label: '生成苯酚钠（易溶）', eq: 'C₆H₅OH + NaOH → C₆H₅ONa + H₂O', tag: '表现弱酸性' },
        { ph: '变浑浊', col: '#f4f1e8', label: '析出苯酚（溶解度小）', eq: 'C₆H₅ONa + CO₂ + H₂O → C₆H₅OH↓ + NaHCO₃', tag: '酸性 H₂CO₃ > 苯酚' },
        { ph: '显紫色', col: '#e5d4f7', label: '形成紫色配合物', eq: '苯酚 + FeCl₃ → 紫色配合物', tag: '检验酚羟基' },
        { ph: '白色沉淀', col: '#f2f2f2', label: '2,4,6-三溴苯酚↓', eq: 'C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr', tag: '取代在邻、对位' }
      ][Math.round(clamp(v.test, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('苯酚：弱酸性 · 显色 · 邻对位取代', '现象：' + c.ph + '；' + c.tag);
      s += TT(118, 76, 76, 152, 0.52, c.col);
      s += T(156, 250, c.ph, c.ph === '显紫色' ? PURPLE : BLUE, 12.5, 800, 'middle');
      if (c.ph === '白色沉淀' || c.ph === '变浑浊') for (var i = 0; i < 7; i++) s += C(126 + i * 10, 206 - (i % 3) * 8, 3.2, '#b8c1d1', GRAY, 0.8);
      s += NOTEBOX(232, 88, 272, 178, [
        ['实验现象', c.ph, PURPLE], ['说明', c.label, BLUE],
        ['方程式 / 特征', c.eq, GRAY], ['酸性顺序', 'H₂CO₃ > 苯酚 > HCO₃⁻', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('实验现象', c.ph) + KV('结论', c.tag) + KV('方程式', c.eq);
    },
    note: '苯酚（石炭酸）具弱酸性，酸性弱于碳酸但强于 HCO₃⁻，故向苯酚钠通 CO₂ 只能生成 NaHCO₃ 而非 Na₂CO₃；苯酚遇 FeCl₃ 显紫色、与浓溴水生成 2,4,6-三溴苯酚白色沉淀，均用于检验酚羟基。'
  });

  reg({
    id: 'chem-s3-aldehyde-test', title: '醛基检验（银镜反应 / 斐林反应 / 还原）',
    match: ['银镜反应', '斐林试剂', '新制氢氧化铜', '醛基检验', '乙醛还原'],
    formula: 'CH₃CHO + 2[Ag(NH₃)₂]OH →(水浴) CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O；CH₃CHO + 2Cu(OH)₂ + NaOH →(Δ) CH₃COONa + Cu₂O↓ + 3H₂O',
    hint: '切换三种反应，看银镜、砖红色 Cu₂O 沉淀或还原成乙醇的不同现象。',
    params: [
      { key: 'test', label: '反应', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['银氨溶液（水浴）', '新制 Cu(OH)₂（加热）', 'H₂ 加成还原'][Math.round(v)]; } }
    ],
    calc: function (v) {
      return [
        { ph: '试管壁形成光亮银镜', col: '#dfe4ec', solid: 'Ag', tag: '氧化成乙酸铵，Ag⁺ 被还原', prod: 'CH₃COONH₄ + 2Ag↓' },
        { ph: '砖红色沉淀', col: '#d96b4a', solid: 'Cu₂O', tag: '氧化成乙酸钠，Cu(Ⅱ) 被还原', prod: 'CH₃COONa + Cu₂O↓' },
        { ph: '加成还原为乙醇', col: '#eef4ff', solid: 'Ni', tag: '醛基 C=O 催化加氢', prod: 'CH₃CH₂OH' }
      ][Math.round(clamp(v.test, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('醛基 —CHO：强还原性，可检验也可还原', c.ph);
      s += TT(106, 72, 76, 156, 0.5, c.col);
      if (v.test === 0) s += B(110, 84, 9, 130, '#eef2f8', '#aab4c6', 1);
      if (v.test === 1) for (var i = 0; i < 8; i++) s += C(118 + i * 9, 208 - (i % 3) * 7, 3.4, '#c0392b', '#8f2d22', 0.7);
      s += T(144, 252, c.ph, v.test === 1 ? RED : BLUE, 11.5, 800, 'middle');
      s += NOTEBOX(224, 88, 280, 178, [
        ['特征现象', c.ph, v.test === 0 ? GRAY : RED],
        ['关键产物', c.prod, BLUE], ['本质', c.tag, GREEN],
        ['条件', v.test === 0 ? '水浴加热，试管洁净' : v.test === 1 ? '加热至沸腾，Cu(OH)₂ 现制现用' : 'Ni 催化加热', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('方法', ['银镜反应', '新制 Cu(OH)₂', '催化加氢'][Math.round(clamp(v.test, 0, 2))]) +
        KV('现象', c.ph) + KV('主要产物', c.prod) + KV('本质', c.tag);
    },
    note: '银镜反应须水浴加热且试管洁净，银氨溶液现制现用；斐林反应须用新制 Cu(OH)₂ 悬浊液并加热至沸，产生砖红色 Cu₂O。两者均说明醛基具还原性。'
  });

  reg({
    id: 'chem-s3-esterification', title: '酯化反应（乙酸 + 乙醇 ⇌ 乙酸乙酯 + 水）',
    match: ['酯化反应', '乙酸乙酯制备', '酸脱羟基醇脱氢', '浓硫酸催化', '可逆反应'],
    formula: 'CH₃COOH + C₂H₅OH ⇌(浓 H₂SO₄, Δ) CH₃COOC₂H₅ + H₂O；机理：羧酸脱 —OH，醇脱 —H',
    hint: '拖动反应进度看可逆平衡；切换同位素标记验证「酸脱羟基醇脱氢」。',
    params: [
      { key: 'p', label: '反应进度（正/逆动态平衡）', min: 0, max: 1, step: 0.05, def: 0.6, display: function (v) { return n(v * 100, 0) + '%'; } },
      { key: 'mark', label: '¹⁸O 同位素标记位置', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '标记乙醇的 O' : '标记乙酸羟基的 O'; } }
    ],
    calc: function (v) {
      return { p: clamp(v.p, 0, 1), mark: !!v.mark, waterO: v.mark ? '乙醇的 ¹⁸O 进入酯' : '乙酸的 ¹⁸O 进入水' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('酯化反应：可逆、浓硫酸催化并吸水', '机理「酸脱羟基醇脱氢」；饱和 Na₂CO₃ 溶液接收产物以除酸、溶醇、降溶解度');
      s += SKEL(32, 152, [[0, 0, 'CH₃'], [1, 0, 'C', 15, ORANGE], [2, 0, 'OH', 17, c.mark ? GRAY : BLUE]], [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]], 36);
      s += T(62, 196, '+', GRAY, 16, 800, 'middle');
      s += SKEL(120, 152, [[0, 0, 'C₂H₅'], [1, 0, 'OH', 17, c.mark ? BLUE : GRAY]], [[[0, 0], [1, 0], 1]], 36);
      s += AR(196, 138, 236, 138, GREEN, 2.2) + AR(236, 166, 196, 166, ORANGE, 2.2);
      s += T(216, 124, '酯化', GREEN, 9.5, 700, 'middle') + T(216, 184, '水解', ORANGE, 9.5, 700, 'middle');
      s += SKEL(254, 152, [[0, 0, 'CH₃'], [1, 0, 'CO'], [2, 0, 'O', 16, BLUE], [3, 0, 'C₂H₅']], [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1], [[2, 0], [3, 0], 1]], 36);
      s += T(404, 157, '+ H₂O', GRAY, 12, 700);
      s += B(36, 232, 470 * c.p, 20, '#dbeaff', BLUE, 1, 4);
      s += T(270, 274, c.waterO + '（¹⁸O 示踪验证机理）', PURPLE, 11.5, 800, 'middle');
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('反应进度', n(c.p * 100, 0) + '%') + KV('断键方式', '酸脱 —OH、醇脱 —H') +
        KV('¹⁸O 去向', c.waterO) + KV('反应特点', '可逆，浓硫酸催化 + 吸水');
    },
    note: '酯化反应是可逆反应，浓硫酸兼作催化剂和吸水剂，加热提高速率并使平衡右移；用含 ¹⁸O 的乙醇可证明酯中 O 来自醇，即「酸脱羟基醇脱氢」。产物用饱和 Na₂CO₃ 溶液接收：中和乙酸、溶解乙醇、降低乙酸乙酯溶解度。'
  });

  reg({
    id: 'chem-s3-ester-hydrolysis', title: '酯的水解（酸性可逆 / 碱性皂化不可逆）',
    match: ['酯的水解', '皂化反应', '乙酸乙酯水解', '酸性水解', '碱性水解'],
    formula: '酸性：CH₃COOC₂H₅ + H₂O ⇌(H⁺, Δ) CH₃COOH + C₂H₅OH；碱性：CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH',
    hint: '切换酸/碱条件，看可逆箭头与不可逆箭头、产物是羧酸还是羧酸盐。',
    params: [
      { key: 'cond', label: '水解条件', min: 0, max: 1, step: 1, def: 1, display: function (v) { return v ? 'NaOH 溶液、加热（碱性）' : '稀 H₂SO₄、加热（酸性）'; } }
    ],
    calc: function (v) {
      return v.cond ? { rev: false, acid: 'CH₃COONa', alcohol: 'C₂H₅OH', cat: 'NaOH 参与反应，消耗酸使平衡彻底右移', name: '皂化反应（不可逆）' } :
        { rev: true, acid: 'CH₃COOH', alcohol: 'C₂H₅OH', cat: 'H⁺ 催化，与酯化互为可逆', name: '酸性水解（可逆）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('酯水解：条件决定可逆与产物形态', c.cat);
      s += SKEL(42, 144, [[0, 0, 'CH₃'], [1, 0, 'COO'], [2, 0, 'C₂H₅']], [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]], 40);
      s += T(196, 150, '+', GRAY, 14, 700);
      s += T(224, 150, v.cond ? 'NaOH' : 'H₂O', BLUE, 12, 800);
      s += AR(274, 144, 320, 144, ORANGE, 2.4);
      if (c.rev) s += AR(320, 166, 274, 166, GRAY, 1.8);
      s += SKEL(336, 144, [[0, 0, c.acid], [1, 0, c.alcohol]], [], 40);
      s += T(432, 196, '+ ' + c.alcohol, GRAY, 11, 700, 'middle');
      s += NOTEBOX(52, 228, 440, 70, [
        ['反应类型', c.name, c.rev ? ORANGE : GREEN],
        ['羧酸端产物', c.acid + '（' + c.alcohol + '）', BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('条件', v.cond ? 'NaOH 加热' : '稀 H₂SO₄ 加热') + KV('反应类型', c.name) +
        KV('产物', c.acid + ' + ' + c.alcohol) + KV('是否可逆', c.rev ? '可逆' : '不可逆');
    },
    note: '酯在酸催化下水解是可逆的，与酯化互为逆反应；在 NaOH 溶液中水解生成羧酸盐，消耗了羧酸使平衡不断右移，故反应不可逆（碱性水解又称皂化反应，油脂碱性水解制肥皂）。'
  });

  reg({
    id: 'chem-s3-addpoly', title: '加聚反应（聚乙烯 / 聚氯乙烯 / 聚丙烯）',
    match: ['加聚反应', '聚乙烯', '聚氯乙烯', '聚丙烯', '单体链节'],
    formula: 'n CH₂=CH₂ →(催化剂) [—CH₂—CH₂—]ₙ；加聚只打开不饱和键，无小分子副产物',
    hint: '切换单体并调节聚合度 n，看双键打开后连接成高分子链；注意链节与单体的对应关系。',
    params: [
      { key: 'mono', label: '单体', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['乙烯 → 聚乙烯', '氯乙烯 → 聚氯乙烯', '丙烯 → 聚丙烯'][Math.round(v)]; } },
      { key: 'n', label: '链节重复数 n', min: 2, max: 5, step: 1, def: 4, display: function (v) { return n(v, 0); } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.mono, 0, 2));
      return [
        { mono: 'CH₂=CH₂', unit: '—CH₂—CH₂—', poly: '聚乙烯 (PE)', r: '' },
        { mono: 'CH₂=CHCl', unit: '—CH₂—CHCl—', poly: '聚氯乙烯 (PVC)', r: 'Cl' },
        { mono: 'CH₂=CHCH₃', unit: '—CH₂—CH(CH₃)—', poly: '聚丙烯 (PP)', r: 'CH₃' }
      ][k];
    },
    draw: function (v) {
      var c = this.calc(v), rep = Math.round(clamp(v.n, 2, 5)), s = HEAD('加聚反应：n 个单体打开双键连成长链', '无小分子副产物；高分子相对分子质量 = 链节式量 × n');
      s += T(24, 100, 'n ' + c.mono, BLUE, 13, 800);
      s += AR(168, 96, 224, 96, ORANGE, 2.4);
      s += T(234, 100, '[ ' + c.unit + ' ]ₙ', GREEN, 12.5, 800);
      var x = 40, y = 194;
      s += T(x - 14, y + 4, '—', GRAY, 16, 800);
      for (var i = 0; i < rep; i++) {
        var x1 = x + i * 92, x2 = x1 + 46;
        s += C(x1, y, 14, '#dbeaff', '#1f2a3d', 1.4) + T(x1, y + 4, 'CH₂', '#1f2a3d', 9.5, 800, 'middle');
        s += C(x2, y, 15, c.r ? '#fdeaea' : '#dbeaff', '#1f2a3d', 1.4) + T(x2, y + 4, c.r ? 'CH' : 'CH₂', '#1f2a3d', 9.5, 800, 'middle');
        s += L(x1 + 14, y, x2 - 15, y, '#1f2a3d', 2);
        if (i < rep - 1) s += L(x2 + 15, y, x1 + 92 - 14, y, '#1f2a3d', 2);
        if (c.r) {
          var ry = c.r === 'Cl' ? y - 34 : y - 34;
          s += L(x2, y - 15, x2, ry + 11, '#1f2a3d', 1.8) + MOL(x2, ry, 13, c.r, '#fdeaea');
        }
      }
      s += T(x + rep * 92 - 6, y + 4, '—', GRAY, 16, 800);
      s += NOTEBOX(36, 256, 468, 50, [
        ['聚合物', c.poly, GREEN], ['链节', c.unit + '（n = ' + rep + '）', BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('单体', c.mono) + KV('链节', c.unit) + KV('聚合物', c.poly) +
        KV('链节数', Math.round(clamp(v.n, 2, 5))) + KV('副产物', '无');
    },
    note: '加聚反应的单体必须含碳碳双键（或三键）等不饱和键，反应只打开 π 键相互连接，不产生小分子。写链节时把主链上双键两碳放在主链，其余基团作支链；聚乙烯链节为 —CH₂—CH₂—。'
  });

  reg({
    id: 'chem-s3-condpoly', title: '缩聚反应（聚酯 / 聚酰胺与小分子副产物）',
    match: ['缩聚反应', '聚酯', '聚酰胺', '尼龙66', 'PET', '对苯二甲酸乙二醇酯'],
    formula: 'n HOOC—R—COOH + n HO—R′—OH → [—OC—R—COO—R′—O—]ₙ + (2n−1) H₂O；单体需含 ≥2 个官能团',
    hint: '切换聚酯/聚酰胺与重复数，看双官能团单体缩合成长链并脱去 H₂O。',
    params: [
      { key: 'kind', label: '缩聚类型', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '己二酸 + 己二胺 → 尼龙-66' : '对苯二甲酸 + 乙二醇 → PET'; } },
      { key: 'n', label: '重复单元数 n', min: 2, max: 4, step: 1, def: 3, display: function (v) { return n(v, 0); } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.kind, 0, 1)), nn = Math.round(clamp(v.n, 2, 4));
      return {
        kind: k, n: nn, water: 2 * nn - 1,
        a: k ? 'H₂N—(CH₂)₆—NH₂' : 'HO—CH₂CH₂—OH',
        b: k ? 'HOOC—(CH₂)₄—COOH' : 'HOOC—C₆H₄—COOH',
        link: k ? '—NH—CO—(CH₂)₄—CO—NH—(CH₂)₆—' : '—O—CH₂CH₂—O—CO—C₆H₄—CO—',
        poly: k ? '聚酰胺（尼龙-66）' : '聚酯（PET）',
        by: k ? 'H₂O（酰胺键形成）' : 'H₂O（酯基形成）'
      };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('缩聚反应：双官能团单体 · 边聚合边脱小分子', '每形成 1 个酰胺键或酯基脱去 1 分子 H₂O；n 个重复单元脱去 ' + c.water + ' 个 H₂O');
      s += T(24, 88, 'n ' + c.a + ' + n ' + c.b, BLUE, 11, 800);
      s += T(24, 114, '→ [ ' + c.link + ' ]ₙ + ' + c.water + ' H₂O', GREEN, 10.5, 800);
      var x = 24, y = 176;
      var lbA = c.kind ? '—NH—R—NH—' : '—O—R′—O—';
      var lbB = c.kind ? '—CO—R—CO—' : '—CO—Ar—CO—';
      for (var i = 0; i < c.n; i++) {
        var xa = x + i * 126;
        s += B(xa, y - 24, 50, 48, c.kind ? '#e0f2fe' : '#fdeaea', c.kind ? BLUE : ORANGE, 1.6, 6);
        s += T(xa + 25, y + 4, lbA, c.kind ? BLUE : ORANGE, 8.5, 800, 'middle');
        s += L(xa + 50, y, xa + 60, y, GRAY, 1.8);
        s += B(xa + 60, y - 24, 50, 48, '#eef6e8', GREEN, 1.6, 6);
        s += T(xa + 85, y + 4, lbB, GREEN, 8.5, 800, 'middle');
        s += T(xa + 25, y + 44, '+ H₂O', RED, 9.5, 700, 'middle');
        if (i < c.n - 1) s += L(xa + 110, y, xa + 126, y, GRAY, 1.8);
      }
      s += NOTEBOX(36, 250, 468, 56, [
        ['聚合物', c.poly, GREEN], ['小分子副产物', c.water + ' 个 H₂O（必须写进方程式）', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('单体 A', c.a) + KV('单体 B', c.b) + KV('聚合物', c.poly) +
        KV('重复单元数', c.n) + KV('脱去 H₂O 数', c.water);
    },
    note: '缩聚反应要求单体含两个或两个以上能相互反应的官能团（—COOH 与 —OH 或 —NH₂），聚合同时脱去 H₂O 等小分子；写方程式时务必配平小分子数目（2n−1 个 H₂O，两端保留未反应官能团）。'
  });

  reg({
    id: 'chem-s3-carbohydrate', title: '糖类结构与水解（葡萄糖 / 蔗糖 / 淀粉）',
    match: ['葡萄糖结构', '蔗糖水解', '淀粉水解', '糖类', '多羟基醛', '银镜反应 葡萄糖'],
    formula: '葡萄糖 C₆H₁₂O₆ 为多羟基醛（具还原性）；蔗糖 C₁₂H₂₂O₁₁ 水解 → 葡萄糖 + 果糖；(C₆H₁₀O₅)ₙ + nH₂O → nC₆H₁₂O₆',
    hint: '切换三种糖，看官能团差异、是否具还原性与水解产物。',
    params: [
      { key: 'sugar', label: '糖类', min: 0, max: 2, step: 1, def: 0, display: function (v) { return ['葡萄糖（单糖）', '蔗糖（二糖）', '淀粉（多糖）'][Math.round(v)]; } }
    ],
    calc: function (v) {
      return [
        { name: '葡萄糖', form: 'C₆H₁₂O₆', fg: '5 个 —OH + 1 个 —CHO', red: '有还原性（银镜、斐林）', hyd: '单糖，不水解', col: GREEN },
        { name: '蔗糖', form: 'C₁₂H₂₂O₁₁', fg: '无游离醛基（糖苷键）', red: '无还原性', hyd: '水解 → 葡萄糖 + 果糖', col: ORANGE },
        { name: '淀粉', form: '(C₆H₁₀O₅)ₙ', fg: '葡萄糖单元缩合', red: '无还原性', hyd: '水解（H⁺/酶）→ 葡萄糖', col: BLUE }
      ][Math.round(clamp(v.sugar, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('糖类：官能团决定还原性与水解', c.name + ' · ' + c.form);
      var pts = [], i;
      if (v.sugar === 0) {
        s += BOND(60, 176, 108, 176, 2, ORANGE);
        s += MOL(44, 176, 16, 'CHO', '#fdeaea') + MOL(124, 176, 16, 'CHOH', '#dbeaff') + MOL(188, 176, 16, 'CHOH', '#dbeaff') +
          MOL(252, 176, 16, 'CHOH', '#dbeaff') + MOL(316, 176, 16, 'CHOH', '#dbeaff');
        var lx = [124, 188, 252, 316];
        for (i = 0; i < 4; i++) {
          s += BOND(lx[i], 176, lx[i], 130, 1, GRAY);
          if (i < 3) s += BOND(lx[i] + 16, 176, lx[i + 1] - 16, 176, 1, '#1f2a3d');
        }
        s += MOL(380, 176, 16, 'CH₂OH', '#dbeaff') + BOND(332, 176, 364, 176, 1, '#1f2a3d');
        s += T(212, 224, 'CH₂OH—(CHOH)₄—CHO（多羟基醛）', BLUE, 11, 800, 'middle');
      } else if (v.sugar === 1) {
        s += MOL(108, 176, 28, '葡萄糖', '#dbeaff') + MOL(240, 176, 26, 'O', '#eef4ff') + MOL(368, 176, 28, '果糖', '#fdeaea');
        s += BOND(136, 176, 214, 176, 1) + BOND(266, 176, 340, 176, 1);
        s += T(238, 240, '稀 H⁺ 加热：蔗糖 + H₂O → 葡萄糖 + 果糖（转化糖，有还原性）', ORANGE, 11, 800, 'middle');
      } else {
        for (i = 0; i < 5; i++) {
          var xx = 54 + i * 82;
          s += B(xx, 154, 70, 44, '#eef4ff', BLUE, 1.6, 6) + T(xx + 35, 181, 'C₆H₁₀O₅', BLUE, 10, 800, 'middle');
          if (i < 4) s += L(xx + 70, 176, xx + 82, 176, GRAY, 2);
        }
        s += T(235, 240, '酸或酶催化水解，最终产物为葡萄糖（可用银镜/斐林检验水解程度）', PURPLE, 11, 800, 'middle');
      }
      s += NOTEBOX(36, 258, 468, 52, [
        ['官能团特点', c.fg, c.col], ['还原性', c.red, c.red.indexOf('有') === 0 ? GREEN : GRAY], ['水解', c.hyd, BLUE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('物质', c.name) + KV('分子式', c.form) + KV('官能团', c.fg) +
        KV('还原性', c.red) + KV('水解', c.hyd);
    },
    note: '葡萄糖是多羟基醛，具醛基还原性，能发生银镜反应并与新制 Cu(OH)₂ 生成砖红沉淀；蔗糖无游离醛基不具还原性，水解后生成有还原性的葡萄糖与果糖；淀粉水解最终得葡萄糖，检验水解完全需先中和酸再加新制 Cu(OH)₂。'
  });

  reg({
    id: 'chem-s3-protein', title: '氨基酸两性、肽键与蛋白质结构层次',
    match: ['氨基酸', '两性', '肽键', '蛋白质水解', '蛋白质变性', '甘氨酸'],
    formula: 'H₂N—CH(R)—COOH；—NH₂ 显碱性、—COOH 显酸性；缩合：—COOH + —NH₂ → —CONH— + H₂O',
    hint: '调节 pH 看氨基酸存在形式（阳离子/两性离子/阴离子），并切换肽链与蛋白质变性。',
    params: [
      { key: 'ph', label: '溶液酸碱性（pH）', min: 0, max: 2, step: 1, def: 1, display: function (v) { return ['强酸性', '近中性（等电点附近）', '强碱性'][Math.round(v)]; } },
      { key: 'proc', label: '蛋白质变化', min: 0, max: 1, step: 1, def: 0, display: function (v) { return v ? '加热/重金属盐（变性）' : '正常空间结构'; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.ph, 0, 2));
      return {
        ph: k, form: ['H₃N⁺—CH(R)—COOH', 'H₃N⁺—CH(R)—COO⁻', 'H₂N—CH(R)—COO⁻'][k],
        charge: ['+1（阳离子）', '0（两性离子）', '−1（阴离子）'][k],
        den: !!v.proc,
        effect: v.proc ? '空间结构破坏、生理活性丧失，不可逆' : '肽链折叠形成特定空间结构，具生理活性'
      };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氨基酸与蛋白质：两性 · 肽键 · 变性', c.form + '（净电荷 ' + c.charge + '）');
      s += SKEL(44, 126, [[0, 0, c.ph === 2 ? 'H₂N' : 'H₃N⁺', 18, BLUE], [1, 0, 'CH(R)'], [2, 0, c.ph === 0 ? 'COOH' : 'COO⁻', 20, ORANGE]], [[[0, 0], [1, 0], 1], [[1, 0], [2, 0], 1]], 46);
      var y = c.den ? 214 : 198;
      for (var i = 0; i < 5; i++) {
        var xx = 52 + i * 52, yy = y + (c.den ? (i % 2 ? 16 : -16) : Math.sin(i * 1.1) * 14);
        s += C(xx, yy, 11, '#dbeaff', BLUE, 1.4) + T(xx, yy + 4, 'AA', '#1f2a3d', 9, 800, 'middle');
        if (i < 4) s += L(xx + 11, yy, 52 + (i + 1) * 52 - 11, y + (c.den ? ((i + 1) % 2 ? 16 : -16) : Math.sin((i + 1) * 1.1) * 14), c.den ? RED : GRAY, 1.8);
      }
      s += T(170, 264, c.den ? '变性：空间结构展开/聚集，不可逆（如煮熟鸡蛋）' : '肽链经折叠形成蛋白质特定空间结构', c.den ? RED : GREEN, 11.5, 800, 'middle');
      s += NOTEBOX(300, 88, 204, 178, [
        ['存在形式', c.charge, BLUE],
        ['成键方式', '—CONH—（肽键）', PURPLE],
        ['当前变化', c.den ? '变性（不可逆）' : '天然构象', c.den ? RED : GREEN],
        ['检验', '双缩脲试剂显紫色', ORANGE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('pH 条件', ['强酸性', '近中性', '强碱性'][c.ph]) + KV('主要存在形式', c.form) +
        KV('净电荷', c.charge) + KV('蛋白质状态', c.den ? '变性不可逆' : '天然构象');
    },
    note: '氨基酸含碱性 —NH₂ 与酸性 —COOH，具有两性，在等电点附近以两性离子存在；氨基酸脱水缩合形成肽键 —CONH—。加热、强酸强碱、重金属盐、紫外线等使蛋白质变性（不可逆）；盐析是可逆的物理变化，不破坏生理活性。'
  });

  reg({
    id: 'chem-s3-route', title: '有机合成路线（乙烯 → 乙醇 → 乙醛 → 乙酸 → 乙酸乙酯）',
    match: ['有机合成路线', '官能团转化', '乙烯制乙酸乙酯', '有机推断', '逆向合成'],
    formula: 'CH₂=CH₂ →(H₂O/H⁺) CH₃CH₂OH →(O₂/Cu,Δ) CH₃CHO →(O₂/催化剂) CH₃COOH →(+C₂H₅OH,浓H₂SO₄) CH₃COOC₂H₅',
    hint: '拖动合成步骤，依次看每步试剂、反应类型与官能团转化，体会正向/逆向合成分析。',
    params: [
      { key: 'step', label: '合成步骤', min: 0, max: 3, step: 1, def: 1, display: function (v) { return ['第 1 步：水化', '第 2 步：催化氧化', '第 3 步：继续氧化', '第 4 步：酯化'][Math.round(v)]; } }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.step, 0, 3));
      return [
        { from: 'CH₂=CH₂', to: 'CH₃CH₂OH', reagent: 'H₂O / H⁺，加热加压', type: '加成反应', fg: '碳碳双键 → 羟基' },
        { from: 'CH₃CH₂OH', to: 'CH₃CHO', reagent: 'O₂ / Cu(Ag)，加热', type: '催化氧化', fg: '羟基 → 醛基' },
        { from: 'CH₃CHO', to: 'CH₃COOH', reagent: 'O₂ / 催化剂，加热', type: '氧化反应', fg: '醛基 → 羧基' },
        { from: 'CH₃COOH', to: 'CH₃COOC₂H₅', reagent: '+ C₂H₅OH，浓 H₂SO₄，Δ', type: '酯化（取代）反应', fg: '羧基 → 酯基' }
      ][k];
    },
    draw: function (v) {
      var c = this.calc(v), names = ['乙烯', '乙醇', '乙醛', '乙酸', '乙酸乙酯'];
      var forms = ['CH₂=CH₂', 'CH₃CH₂OH', 'CH₃CHO', 'CH₃COOH', 'CH₃COOC₂H₅'];
      var s = HEAD('有机合成路线：官能团逐步转化', '当前：' + c.type + ' · ' + c.reagent);
      for (var i = 0; i < 5; i++) {
        var x = 18 + i * 104;
        s += B(x, 88, 84, 68, i <= c.step + 1 ? '#eef4ff' : '#f7f9fc', i === c.step + 1 ? BLUE : '#c3cad6', i === c.step + 1 ? 2.2 : 1.2, 6);
        s += T(x + 42, 114, names[i], i <= c.step + 1 ? BLUE : GRAY, 11, 800, 'middle');
        s += T(x + 42, 138, forms[i], i <= c.step + 1 ? GRAY : LGRAY, 9, 600, 'middle');
        if (i < 4) s += AR(x + 86, 122, x + 102, 122, i <= c.step ? ORANGE : LGRAY, 2);
      }
      s += B(36, 186, 468, 62, '#f7f9fc', '#c3cad6', 1.4, 8);
      s += T(50, 212, '本步：' + c.from + '  →  ' + c.to, BLUE, 12.5, 800);
      s += T(50, 236, '试剂与条件：' + c.reagent + '；类型：' + c.type, GRAY, 11, 700);
      s += NOTEBOX(36, 260, 468, 50, [
        ['官能团转化', c.fg, GREEN], ['合成策略', '正向推官能团，逆向找前体与试剂', PURPLE]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return KV('步骤', Math.round(clamp(v.step, 0, 3)) + 1) + KV('转化', c.from + ' → ' + c.to) +
        KV('试剂条件', c.reagent) + KV('反应类型', c.type) + KV('官能团变化', c.fg);
    },
    note: '有机合成路线分析：先比较原料与目标的官能团差异，选择合适试剂实现转化；注意反应条件（如醇氧化需 Cu/Ag 加热、酯化需浓硫酸加热）与保护基、碳链增长/成环等策略。'
  });

  /* 后续批次由本文件继续追加 */
})();
