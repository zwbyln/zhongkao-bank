/* =========================================================================
 * SCI_ANIM v2.75 —— 全量动态模型修订（举一反三轮）
 *  1) 流动动画引擎：对含真实方向箭头的静态模型注入方向正确的流动圆点
 *     （方向取自箭头几何：line 端点 + 三角箭头尖点，绝不相反）
 *  2) 自动导览引擎：对无有效箭头的静态结构图注入标签轮询高亮（k/N 提示）
 *  3) 死滑块处置（审计确认 13 键）：
 *     - 接线 4 键：m99-solid-views-cubes layers（层数裁剪组合体）、
 *       phy-j71 Gd（公式文字动态化）、phy-s55 R（临界速度读数动态化）、
 *       phy-s221（行波相位动画，draw 补上 tick 推进的时间）
 *     - 条件显示 showIf 8 键（参数仅在语义相关时出现，不再"为滑动而设"）：
 *       math-conic b、m99-prob-geometric pos、phy-j35 u、phy-s31 m、
 *       phy-s38 m（无效参数直接移除）、phy-s52 mu、phy-s117 Ra、
 *       phy-s312 th、chem-h1-cl2-bleach light、phy-s122 m
 *  说明：名单由构建期逐模型审计生成（三点探测 + 结构签名 diff），非猜测。
 * ========================================================================= */
(function () {
  var A = window.SCI_ANIM;
  if (!A) return;

  var FLOW_IDS = ["geo-j08","geo-j14","geo-j15","geo-j16","geo-j21","geo-j22","geo-j24","geo-j27","geo-j32","geo-j48","geo-j50","geo-j51","geo-j53","geo-s01","geo-s06","geo-s07","geo-s11","geo-s12","geo-s13","geo-s14","geo-s15","geo-s17","geo-s18","geo-s19","geo-s20","geo-s21","geo-s22","geo-s23","geo-s24","geo-s25","geo-s27","geo-s28","geo-s29","geo-s30","geo-s31","geo-s34","geo-s38","geo-s39","geo-s41","geo-s42","geo-s43","geo-s44","geo-s45","geo-s46","geo-s47","geo-s50","geo-s52","geo-s61","geo-s68","geo-s69","geo-s71","geo-s72","geo-s76","geo-s78","geo-s80","geo-s81","geo-s82","geo-s83","bio-j05","bio-j06","bio-j07","bio-j10","bio-j14","bio-j21","bio-j22","bio-j23","bio-j26","bio-j30","bio-j31","bio-j32","bio-j34","bio-j37","bio-j39","bio-j40","bio-j42","bio-j44","bio-j47","bio-j49","bio-j50","bio-j52","bio-j57","bio-j59","bio-j60","bio-j66","bio-j69","bio-j70","bio-j75","bio-s05","bio-s08","bio-s09","bio-s11","bio-s12","bio-s13","bio-s14","bio-s16","bio-s19","bio-s21","bio-s22","bio-s31","bio-s35","bio-s36","bio-s38","bio-s42","bio-s43","bio-s46","bio-s47","bio-s54","bio-s55","bio-s57","bio-s60","bio-s61","bio-s64","bio-s65","bio-s66","bio-s67","bio-s68","bio-s70","bio-s71","bio-s72","bio-s73","bio-s78","bio-s79","bio-s82","bio-s86","bio-s89","bio-s90","bio-s91","bio-s93","bio-s94","bio-s95","bio-s99","bio-s103","bio-s105","bio-s106","bio-s107","bio-s115"];
  var TOUR_IDS = ["geo-j06","geo-j07","geo-j09","geo-j17","geo-j23","geo-j26","geo-j28","geo-j31","geo-j37","geo-j52","geo-j55","geo-s02","geo-s03","geo-s04","geo-s08","geo-s16","geo-s26","geo-s33","geo-s40","geo-s48","geo-s49","geo-s53","geo-s54","geo-s55","geo-s57","geo-s58","geo-s59","geo-s60","geo-s62","geo-s63","geo-s65","geo-s66","geo-s67","geo-s70","geo-s73","geo-s74","geo-s75","geo-s79","bio-j11","bio-j12","bio-j15","bio-j24","bio-j25","bio-j29","bio-j36","bio-j38","bio-j43","bio-j45","bio-j46","bio-j48","bio-j53","bio-j56","bio-j65","bio-j68","bio-j72","bio-j73","bio-s07","bio-s17","bio-s20","bio-s23","bio-s25","bio-s26","bio-s27","bio-s32","bio-s33","bio-s34","bio-s37","bio-s39","bio-s40","bio-s41","bio-s44","bio-s48","bio-s49","bio-s50","bio-s56","bio-s58","bio-s63","bio-s69","bio-s74","bio-s77","bio-s80","bio-s81","bio-s84","bio-s85","bio-s87","bio-s88","bio-s92","bio-s96","bio-s98","bio-s100","bio-s101","bio-s102","bio-s104","bio-s109","bio-s113"];

  function num(v, d) { return A.num(v, d); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- SVG 几何解析（构建期与运行时同一套规则） ---------- */
  function triArea(p) {
    var a = p[0], b = p[1], c = p[2];
    return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  }
  /* 低饱和灰系（坐标轴常用色）：通道极差 ≤ 40 */
  function isGray(c) {
    var m = /^#([0-9a-fA-F]{6})$/.exec(c || '');
    if (!m) return false;
    var h = m[1], r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return (Math.max(r, g, b) - Math.min(r, g, b)) <= 40;
  }
  /* 轴箭头：tip 贴画布边缘，或长直灰线（坐标轴长 ≥110px） */
  function isAxis(a) {
    var vert = Math.abs(a.x2 - a.x1) < 7 && a.y2 < a.y1;
    var horiz = Math.abs(a.y2 - a.y1) < 7 && a.x2 > a.x1;
    if (vert && a.y2 < 22) return true;
    if (horiz && a.x2 > 528) return true;
    if (isGray(a.color) && ((vert && a.len >= 110) || (horiz && a.len >= 110))) return true;
    return false;
  }
  /* 解析"line 线段 + 小三角箭头"配对出的完整箭头（v274 后箭头统一此画法） */
  function parseArrows(svg) {
    var tris = [], lines = [], arrows = [], used = {};
    var m;
    var reT = /<polygon[^>]*points="([^"]*)"[^>]*>/g;
    while ((m = reT.exec(svg))) {
      var at = m[0];
      var fl = (at.match(/fill="([^"]*)"/) || [])[1];
      var st = (at.match(/stroke="([^"]*)"/) || [])[1];
      var pts = m[1].trim().split(/\s+/).map(function (s) { return s.split(',').map(Number); });
      if (pts.length !== 3 || !pts.every(function (p) { return isFinite(p[0]) && isFinite(p[1]); })) continue;
      var area = triArea(pts);
      if (area <= 4 || area >= 260) continue;  /* 只收箭头尺寸的三角 */
      var cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      var tip = pts[0], dmax = -1;
      for (var i = 0; i < 3; i++) {
        var dd = Math.hypot(pts[i][0] - cx, pts[i][1] - cy);
        if (dd > dmax) { dmax = dd; tip = pts[i]; }
      }
      var base = pts.filter(function (p) { return p !== tip; });
      tris.push({ tip: tip, base: base, color: (fl && fl !== 'none') ? fl : (st || '#888') });
    }
    var reL = /<line\b([^>]*)\/?>/g;
    while ((m = reL.exec(svg))) {
      var at2 = m[1];
      if (/marker-end/.test(at2)) continue;
      var g = function (k) { var r = at2.match(new RegExp(k + '="([^"]*)"')); return r ? +r[1] : NaN; };
      var x1 = g('x1'), y1 = g('y1'), x2 = g('x2'), y2 = g('y2');
      if ([x1, y1, x2, y2].every(isFinite))
        lines.push({ x1: x1, y1: y1, x2: x2, y2: y2 });
    }
    for (var t = 0; t < tris.length; t++) {
      var tri = tris[t];
      var tcx = (tri.tip[0] + tri.base[0][0] + tri.base[1][0]) / 3;
      var tcy = (tri.tip[1] + tri.base[0][1] + tri.base[1][1]) / 3;
      var best = null, bd = 7;
      for (var l = 0; l < lines.length; l++) {
        if (used[l]) continue;
        var ln = lines[l], ll = Math.hypot(ln.x2 - ln.x1, ln.y2 - ln.y1) || 1;
        var d1 = Math.hypot(ln.x2 - tcx, ln.y2 - tcy), d2 = Math.hypot(ln.x1 - tcx, ln.y1 - tcy);
        if (d1 < bd && d1 < ll * 0.7) { bd = d1; best = { far: [ln.x1, ln.y1], i: l }; }
        else if (d2 < bd && d2 < ll * 0.7) { bd = d2; best = { far: [ln.x2, ln.y2], i: l }; }
      }
      if (best) {
        used[best.i] = 1;
        arrows.push({ x1: best.far[0], y1: best.far[1], x2: tri.tip[0], y2: tri.tip[1],
                      len: Math.hypot(tri.tip[0] - best.far[0], tri.tip[1] - best.far[1]), color: tri.color });
      }
    }
    return arrows;
  }
  /* 解析文本标签（导览高亮用） */
  function parseTexts(svg) {
    var out = [], m;
    var re = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
    while ((m = re.exec(svg))) {
      var at = m[1], g = function (k) { var r = at.match(new RegExp(k + '="([^"]*)"')); return r ? r[1] : null; };
      var x = +g('x'), y = +g('y');
      if (!isFinite(x) || !isFinite(y)) continue;
      var content = m[2].replace(/<tspan[^>]*>|<\/tspan>/g, '');
      out.push({ x: x, y: y, fs: +g('font-size') || 12, text: content, anchor: g('text-anchor') || 'start' });
    }
    return out;
  }
  function textW(t, fs) {
    var w = 0;
    for (var i = 0; i < t.length; i++) {
      var cc = t.charCodeAt(i);
      w += cc > 0x2e7f ? 1 : (cc > 0x1ef ? 0.55 : 0.5);
    }
    return w * (fs || 12);
  }

  /* 把叠加层插入 wrapSvgBody 的变换 g 内部（与模型图形同一坐标系，缩放/居中一致） */
  function injectLayer(s, layer) {
    s = String(s);
    var close = s.lastIndexOf('</svg>');
    if (close < 0) return s + layer;
    var head = s.slice(0, close);
    var gi = head.lastIndexOf('</g>');
    if (gi > 0 && /<g transform="translate\(/.test(head)) return head.slice(0, gi) + layer + head.slice(gi) + s.slice(close);
    return head + layer + s.slice(close);
  }

  /* ---------- 1) 流动动画引擎 ---------- */
  function flowDots(arr, t) {
    var s = '', SPEED = 34; /* 恒速 34 px/s，长短箭头速度一致 */
    for (var i = 0; i < arr.length && i < 14; i++) {
      var a = arr[i];
      var nd = clamp(Math.round(a.len / 74), 1, 3);
      var dx = a.x2 - a.x1, dy = a.y2 - a.y1;
      for (var k = 0; k < nd; k++) {
        var pos = ((t * SPEED / Math.max(a.len, 20)) + k / nd) % 1;
        var x = a.x1 + dx * pos, y = a.y1 + dy * pos;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3" fill="' + a.color + '" opacity="0.85"/>';
      }
    }
    return s;
  }
  function injectFlow(m) {
    if (!m || m.__v275f) return;
    m.__v275f = 1;
    var od = m.draw, cache = null;
    m.draw = function (v, cur) {
      var s = od.call(m, v, cur);
      try {
        if (!cache) cache = parseArrows(String(s)).filter(function (a) { return a.len >= 20 && !isAxis(a); }).slice(0, 14);
        if (cache.length) s = injectLayer(s, flowDots(cache, v.__v275t || 0));
      } catch (e) { }
      return s;
    };
    wrapTick(m);
  }

  /* ---------- 2) 自动导览引擎 ---------- */
  function tourBox(items, idx, total, t) {
    var it = items[idx];
    var w = clamp(textW(it.text, it.fs) + 14, 26, 500), h = it.fs + 10;
    var bx = it.anchor === 'middle' ? it.x - w / 2 : (it.anchor === 'end' ? it.x - w + 4 : it.x - 4);
    var x = clamp(bx, 6, 534 - w);
    var y = clamp(it.y - h + 2, 6, 322 - h);
    var fadeIn = clamp(((t % 2.4) / 0.3), 0, 1);
    var s = '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) +
      '" rx="6" fill="none" stroke="#e8a800" stroke-width="2" opacity="' + (0.55 + 0.4 * fadeIn).toFixed(2) + '"/>';
    s += '<rect x="416" y="6" width="118" height="18" rx="9" fill="#fff7e0" opacity="0.92"/>';
    s += '<text x="475" y="18.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b47700">自动导览 ' + (idx + 1) + '/' + total + '</text>';
    return s;
  }
  function injectTour(m) {
    if (!m || m.__v275f) return;
    m.__v275f = 1;
    var od = m.draw, cache = null;
    m.draw = function (v, cur) {
      var s = od.call(m, v, cur);
      try {
        if (!cache) {
          cache = parseTexts(String(s)).filter(function (it) {
            return it.x > 8 && it.x < 530 && it.y > 58 && it.y < 322 && it.text.trim().length >= 2 && it.text.length <= 40;
          }).slice(0, 14);
        }
        if (cache.length >= 2) {
          var t = v.__v275t || 0;
          s = injectLayer(s, tourBox(cache, Math.floor(t / 2.4) % cache.length, cache.length, t));
        }
      } catch (e) { }
      return s;
    };
    wrapTick(m);
  }

  /* tick 包装：推进时间并强制重绘（保留原 tick 语义） */
  function wrapTick(m) {
    var ot = m.tick;
    m.tick = function (v, dt) {
      v.__v275t = ((v.__v275t || 0) + (dt > 0 ? Math.min(dt, 0.05) : 0.016)) % 3600;
      var r = ot ? ot.call(m, v, dt) : undefined;
      return r === false ? true : (r === undefined ? true : r);
    };
  }

  /* ---------- 3) 死滑块处置 ---------- */
  /* 3a. showIf 条件显示：参数只在语义相关时出现 */
  function setModel(id) { var m = A.byId(id); if (!m) throw new Error('model not found: ' + id); return m; }
  function patchParam(id, key, fn) {
    var m = setModel(id);
    var p = null;
    for (var i = 0; i < (m.params || []).length; i++) if (m.params[i].key === key) { p = m.params[i]; break; }
    if (!p) return;
    p.showIf = fn;
  }
  /* math-conic：b 只在椭圆模式有意义（kind≠0） */
  patchParam('math-conic', 'b', function (v) { return Math.round(v.kind) !== 0; });
  /* m99-prob-geometric：pos 只在一维线段模式使用（mode=0） */
  patchParam('m99-prob-geometric', 'pos', function (v) { return !v.mode; });
  /* phy-j35：u（物距）只在成像法使用 */
  patchParam('phy-j35', 'u', function (v) { return Math.round(v.method) === 1; });
  /* phy-s31：m 只在有力 F 时影响运动（F=0 时 a=F/m 恒为 0） */
  patchParam('phy-s31', 'm', function (v) { return v.F > 0; });
  /* phy-s52：μ 只在"摩擦力提供向心力"时使用（src=1） */
  patchParam('phy-s52', 'mu', function (v) { return Math.round(v.src) === 1; });
  /* phy-s117：Ra 只在内接法使用（外接误差由 Rv 决定） */
  (function () {
    var m = setModel('phy-s117');
    patchParam('phy-s117', 'Ra', function (v) { try { return !!m.calc(v).inner; } catch (e) { return false; } });
  })();
  /* phy-s312：θ 只在偏振模式使用（mode=1） */
  patchParam('phy-s312', 'th', function (v) { return Math.round(v.mode) === 1; });
  /* chem-h1-cl2-bleach：光照只在湿润布条时参与（干燥布条永不褪色） */
  patchParam('chem-h1-cl2-bleach', 'light', function (v) { return !!v.wet; });
  /* phy-s122：m 只在合力>0 时影响加速度（net=0 时 a=0/m 恒为 0） */
  (function () {
    var m = setModel('phy-s122');
    patchParam('phy-s122', 'm', function (v) { try { return m.calc(v).net > 0.01; } catch (e) { return false; } });
  })();

  /* 3b. phy-s38：移除 m——传送带加速度 a=g(μcosθ−sinθ) 与质量无关，
         且 m 不进入任何输出（物理正确，保留只会"为滑动而设"） */
  (function () {
    var m = setModel('phy-s38');
    var kept = [];
    for (var i = 0; i < (m.params || []).length; i++) if (m.params[i].key !== 'm') kept.push(m.params[i]);
    m.params = kept;
    var oc = m.calc;
    m.calc = function (v) {
      var w = {}; for (var k in v) w[k] = v[k];
      if (w.m == null) w.m = 2;
      return oc.call(m, w);
    };
  })();

  /* 3c. phy-j71：Gd 接线——动滑轮分支公式文字动态化 F=(G+G动)/2=具体数值 */
  (function () {
    var m = setModel('phy-j71');
    var od = m.draw;
    m.draw = function (v, cur) {
      var s = od.call(m, v, cur);
      try {
        if (Math.round(v.type) === 1) {
          var F = m.calc(v).F;
          s = String(s).replace('省一半力：F=(G+G动)/2',
            'F=(G+G动)/2=(' + num(v.G, 1) + '+' + num(v.Gd, 1) + ')/2=' + num(F, 1) + ' N');
        }
      } catch (e) { }
      return s;
    };
  })();

  /* 3d. phy-s55：R 接线——最低点最小速度 √(4gR) 读数动态化 */
  (function () {
    var m = setModel('phy-s55');
    var od = m.draw;
    m.draw = function (v, cur) {
      var s = od.call(m, v, cur);
      try {
        var g = v.g || 10;
        s = String(s).replace('最低点最小 v=√(4gR)',
          '最低点最小 v=√(4×' + num(v.R, 1) + '×' + num(g, 0) + ')=' + num(Math.sqrt(4 * v.R * g), 2) + ' m/s');
      } catch (e) { }
      return s;
    };
  })();

  /* 3e. m99-solid-views-cubes：layers 接线——组合体只显示前 N 层，
         主视图/左视图/俯视图/块数统计全部联动 */
  (function () {
    var m = setModel('m99-solid-views-cubes');
    var SV = A.SV || {};
    var oc = m.calc;
    m.calc = function (v) {
      var c = oc.call(m, v);
      try {
        var lay = clamp(Math.round(v.layers == null ? 3 : v.layers), 1, 3);
        if (lay >= 3) return c;   /* 全显时不重算（与原行为一致） */
        var g = c.g.map(function (row) { return row.map(function (h) { return Math.min(h, lay); }); });
        var total = 0, top = 0;
        for (var x = 0; x < 3; x++) for (var y = 0; y < 3; y++) { total += g[y][x]; if (g[y][x] > 0) top++; }
        c.g = g;
        c.total = total; c.top = top;
        if (SV.colHeights) { c.front = SV.colHeights(g, true); c.left = SV.colHeights(g, false); }
        c.__layers = lay;
      } catch (e) { }
      return c;
    };
    var od = m.draw;
    m.draw = function (v, cur) {
      var s = od.call(m, v, cur);
      try {
        var lay = clamp(Math.round(v.layers == null ? 3 : v.layers), 1, 3);
        if (lay < 3) s = String(s).replace('立体图（等轴测）', '立体图（前 ' + lay + ' 层）');
      } catch (e) { }
      return s;
    };
  })();

  /* ---------- 4) 注入名单（构建期审计产物） ---------- */
  FLOW_IDS.forEach(function (id) { try { injectFlow(A.byId(id)); } catch (e) { } });
  TOUR_IDS.forEach(function (id) { try { injectTour(A.byId(id)); } catch (e) { } });

})();
