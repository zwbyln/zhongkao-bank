/* ===== 初高中地理 + 生物互动动画模型补全包（v2.70）
   依据用户给出的教材清单逐项实现：初中地理 55 + 高中地理 85 + 初中生物 75 + 高中生物 115 = 330 个。
   统一契约：540×330 画布；所有箭头只用 P.arrow（tip 在终点）；calc 无 NaN；
   滑块必须真实改变图形；图示、动画与读数取同一组 calc 数据；球面采用正交投影 /
   伪 3D 视角滑块（非 WebGL 自由拖拽），易错点标注在 hint 与 note 中。 */
(function () {
  var A = window.SCI_ANIM;
  if (!A) return;
  var P = A.P;
  if (!P) return;
  var BLUE = '#2f6fed', ORANGE = '#e8592a', GREEN = '#4a8f3c', PURPLE = '#7b61ff',
    RED = '#c0392b', GRAY = '#5a6478', LGRAY = '#8a94a6', CYAN = '#0e9aa7',
    GOLD = '#d98c00', BROWN = '#9a6b3f', NAVY = '#1d3b6f', TEAL = '#178f8a';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI, TAU = Math.PI * 2;
  function n(v, d) { return P.n(v, d); }
  function clamp(v, a, b) { return P.clamp(v, a, b); }
  function T(x, y, s, col, sz, wt, an) {
    /* SVG <text> 内不解析 HTML：去掉强调标签并把裸 < 转为全角，避免字面标签或吞图 */
    var safe = String(s).replace(/<\/?b>/gi, '').replace(/</g, '＜');
    return P.txt(clamp(x, 6, 534), clamp(y, 12, 324), safe, col || GRAY, sz || 11, wt == null ? 600 : wt, an || 'start');
  }
  function HEAD(t, sub) {
    return P.title(t) + (sub ? T(16, 46, sub, GRAY, 10.8, 600) : '');
  }
  function L(x1, y1, x2, y2, col, w, dash) {
    return P.seg(clamp(x1, 2, 538), clamp(y1, 2, 328), clamp(x2, 2, 538), clamp(y2, 2, 328),
      col || GRAY, w || 1.6, dash);
  }
  function AR(x1, y1, x2, y2, col, w, dash) {
    return P.arrow(clamp(x1, 4, 536), clamp(y1, 4, 326), clamp(x2, 4, 536), clamp(y2, 4, 326),
      col || BLUE, w || 2.2, dash);
  }
  function C(x, y, r, fill, stroke, w) {
    return '<circle cx="' + n(clamp(x, -60, 600), 1) + '" cy="' + n(clamp(y, -60, 390), 1) +
      '" r="' + n(Math.max(0.5, r), 1) + '" fill="' + (fill || 'none') +
      '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w || 1.5) + '"/>';
  }
  function EL(x, y, rx, ry, fill, stroke, w, dash) {
    return '<ellipse cx="' + n(x, 1) + '" cy="' + n(y, 1) + '" rx="' + n(Math.max(0.5, rx), 1) +
      '" ry="' + n(Math.max(0.5, ry), 1) + '" fill="' + (fill || 'none') +
      '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w || 1.5) + '"' +
      (dash ? ' stroke-dasharray="5 4"' : '') + '/>';
  }
  function B(x, y, w, h, fill, stroke, sw, r) {
    return P.rect(clamp(x, 0, 538), clamp(y, 0, 326), clamp(w, 1, 540), clamp(h, 1, 330),
      fill || '#f7f9fc', stroke || '#c3cad6', sw == null ? 1.3 : sw, r == null ? 7 : r);
  }
  function POLY(pts, fill, stroke, w) {
    if (!pts || !pts.length) return '';
    return '<polygon points="' + pts.map(function (p) { return n(p[0], 1) + ',' + n(p[1], 1); }).join(' ') +
      '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') +
      '" stroke-width="' + (w || 1.3) + '"/>';
  }
  function PATH(d, fill, stroke, w, dash) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') +
      '" stroke-width="' + (w || 1.4) + '"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>';
  }
  function SVG(s) { return P.svg(540, 330, s); }
  function KV(k, v) { return P.kv(k, v); }
  /* 按字宽估算文本像素宽（中文约 1em，ASCII 约 0.55em），用于自动折行 */
  function textW(s, sz) {
    s = String(s == null ? '' : s).replace(/<\/?b>/gi, '');
    var w = 0, c, i;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      w += c > 255 ? sz : (c >= 65 && c <= 90 ? sz * 0.64 : sz * 0.55);
    }
    return w;
  }
  function wrapText(s, maxW, sz) {
    s = String(s == null ? '' : s).replace(/<\/?b>/gi, '');
    var out = [], cur = '', cw = 0, i, ch, w;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i); w = textW(ch, sz);
      if (cw + w > maxW && cur) {
        /* 避头尾：闭标点、百分号不单独落到下一行开头 */
        if (/^[，。、；：）】」』！？%]/.test(ch)) { cur += ch; out.push(cur); cur = ''; cw = 0; continue; }
        out.push(cur); cur = ''; cw = 0;
      }
      cur += ch; cw += w;
    }
    if (cur) out.push(cur);
    return out;
  }
  /* 说明框：自动折行 + 高度自适应，杜绝长文案溢出画布被裁切 */
  function NOTE(x, y, w, h, lines) {
    /* 说明框整体限制在画布内，杜绝框与文字超出右边界被裁切 */
    x = clamp(x, 4, 532); w = clamp(w, 60, 536 - x);
    var pad = 11, maxW = w - pad * 2, maxSz = 10.6, rows = [];
    lines.forEach(function (ln) {
      var text, col, sz, wt, pair = null;
      /* [标签, 值, 颜色, 字号]：第三项是颜色而第二项不是 → 左标签右值，
         避免短值（如「90°」）被误当成颜色而丢失 */
      if (ln.length >= 3 && typeof ln[1] === 'string' && !/^#[0-9a-fA-F]{6}$/.test(ln[1]) &&
          typeof ln[2] === 'string' && /^#[0-9a-fA-F]{6}$/.test(ln[2])) {
        var a0 = String(ln[0]), b0 = String(ln[1]);
        if (textW(a0, maxSz) + textW(b0, maxSz) + 18 <= maxW && textW(b0, maxSz) <= w * 0.54 - pad) {
          pair = [{ t: a0, c: GRAY, x: pad, w: 700 }, { t: b0, c: ln[2], x: pad + w * 0.46, w: 800 }];
        } else {
          ln = [(a0 ? a0 + '：' : '') + b0, ln[2], ln[3] || 10.2, 700];
        }
      }
      if (pair) { rows.push({ cells: pair, sz: maxSz }); return; }
      if (ln.length === 2 && !/^#[0-9a-fA-F]{6}$/.test(ln[1])) {
        var a = String(ln[0]), b = String(ln[1]);
        if (textW(a, maxSz) + textW(b, maxSz) + 18 <= maxW && textW(b, maxSz) <= w * 0.54 - pad) {
          pair = [{ t: a, c: GRAY, x: pad, w: 700 }, { t: b, c: BLUE, x: pad + w * 0.46, w: 800 }];
        } else {
          ln = [(a ? a + '：' : '') + b, GRAY, 10.2, 700];
        }
      }
      if (pair) { rows.push({ cells: pair, sz: maxSz }); return; }
      if (ln.length === 2) {
        text = String(ln[0]); col = ln[1]; sz = maxSz; wt = 700;
      } else if (typeof ln[1] === 'string' && /^#[0-9a-fA-F]{6}$/.test(ln[1])) {
        text = String(ln[0]); col = ln[1]; sz = Math.min(ln[2] || maxSz, maxSz); wt = ln[3] || 700;
      } else if (typeof ln[1] === 'string' && ln[1].length > 8) {
        /* 兼容 [标签, 说明文本, 颜色, 字号] */
        text = (ln[0] ? ln[0] + '：' : '') + ln[1];
        col = ln[2] || GRAY; sz = Math.min(ln[3] || 10.2, maxSz); wt = 700;
      } else {
        text = String(ln[0]); col = ln[1] || GRAY; sz = Math.min(ln[2] || maxSz, maxSz); wt = ln[3] || 700;
      }
      wrapText(text, maxW, sz).forEach(function (part) {
        rows.push({ cells: [{ t: part, c: col, x: pad, w: wt }], sz: sz });
      });
    });
    var lh = 15.2, needH = rows.length * lh + 11, avail = Math.max(44, 326 - y), scale = 1;
    if (needH > avail) { scale = Math.max(0.7, avail / needH); lh *= scale; }
    var hh = Math.max(h, Math.min(needH, avail));
    var s = B(x, y, w, hh, '#f7f9fc', '#c3cad6', 1.2, 7);
    var yy = y + 13;
    rows.forEach(function (r) {
      r.cells.forEach(function (c) { s += T(x + c.x, yy, c.t, c.c, r.sz * scale, c.w); });
      yy += lh;
    });
    /* NOTE 内文字已按行宽折行、行距自适应，加 transform 标记让引擎的全局
       文字避让跳过它们，避免被挪动后反而互相重叠 */
    return s.replace(/<text /g, '<text transform="translate(0,0)" ');
  }
  function reg(sub, o) { o.subjects = [sub]; A.reg(o); }
  function GE(o) { reg('geography', o); }
  function BI(o) { reg('biology', o); }
  function kvs(arr) { return arr.map(function (p) { return KV(p[0], p[1]); }).join(''); }
  function sgn(v) { return v >= 0 ? '+' : '−'; }
  function pct(v) { return (v * 100).toFixed(0) + '%'; }

  /* ---------- 3D 球面正交投影（地理核心） ----------
     世界坐标：x 指向 (lon0°,lat0°)，y 指向 (lon90°,lat0°)，z 指向北极。
     视角由 rotLon、rotLat 决定；返回 [屏幕x, 屏幕y, 可见深度 z]（z>0 可见）。 */
  function sph(lon, lat, rotLon, rotLat, cx, cy, R) {
    var lo = (lon - rotLon) * RAD, la = lat * RAD, p = rotLat * RAD;
    var z3 = Math.sin(la);
    var x3 = Math.cos(la) * Math.cos(lo);
    var y3 = Math.cos(la) * Math.sin(lo);
    var vx = Math.cos(p) * x3 + Math.sin(p) * z3;
    var vy = y3;
    var vz = -Math.sin(p) * x3 + Math.cos(p) * z3;
    return [cx + R * vx, cy - R * vy, vz];
  }
  /* 世界方向向量转视角方向向量 */
  function rotDir(dx, dy, dz, rotLon, rotLat) {
    var lo = -rotLon * RAD, p = rotLat * RAD;
    var x1 = Math.cos(lo) * dx - Math.sin(lo) * dy;
    var y1 = Math.sin(lo) * dx + Math.cos(lo) * dy;
    var z1 = dz;
    return [Math.cos(p) * x1 + Math.sin(p) * z1, y1, -Math.sin(p) * x1 + Math.cos(p) * z1];
  }
  function sunVec(dec, subLon) {
    var d = dec * RAD, l = subLon * RAD;
    return [Math.cos(d) * Math.cos(l), Math.cos(d) * Math.sin(l), Math.sin(d)];
  }
  /* 球面大圆弧（晨昏圈）投影点集；side=1 昼侧、-1 夜侧 */
  function terminator(dec, subLon, rotLon, rotLat, cx, cy, R) {
    var s = sunVec(dec, subLon);
    var u = [-Math.sin(subLon * RAD), Math.cos(subLon * RAD), 0];
    var v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    var pts = [], k, th, p;
    for (k = 0; k <= 180; k++) {
      th = TAU * k / 180;
      p = [Math.cos(th) * u[0] + Math.sin(th) * v[0],
        Math.cos(th) * u[1] + Math.sin(th) * v[1],
        Math.cos(th) * u[2] + Math.sin(th) * v[2]];
      var q = rotDir(p[0], p[1], p[2], rotLon, rotLat);
      pts.push([cx + R * q[0], cy - R * q[1], q[2], Math.atan2(-q[1], q[0])]);
    }
    return pts;
  }
  /* 夜半球遮罩：晨昏线可见段 + 地球外缘夜侧弧闭环 */
  function nightMask(dec, subLon, rotLon, rotLat, cx, cy, R) {
    var pts = terminator(dec, subLon, rotLon, rotLat, cx, cy, R);
    var sv = rotDir.apply(null, sunVec(dec, subLon).concat([rotLon, rotLat]));
    var vis = [], k, p, runs = [], cur = [];
    for (k = 0; k < pts.length; k++) {
      p = pts[k];
      if (p[2] >= 0) cur.push(p);
      else if (cur.length) { runs.push(cur); cur = []; }
    }
    if (cur.length) runs.push(cur);
    if (!runs.length) return '';
    var seg = runs.sort(function (a, b) { return b.length - a.length; })[0];
    if (seg.length < 2) return '';
    var d = 'M ' + n(seg[0][0], 1) + ' ' + n(seg[0][1], 1);
    for (k = 1; k < seg.length; k++) d += ' L ' + n(seg[k][0], 1) + ' ' + n(seg[k][1], 1);
    /* 外圆夜侧弧：从 seg 末角到首角，沿 sv 的 x,y 反方向 */
    var a0 = seg[seg.length - 1][3], a1 = seg[0][3];
    var nx = -sv[0], ny = -sv[1];
    var nAng = Math.atan2(-ny, nx);
    var delta = ((a1 - a0 + TAU) % TAU);
    var inside = Math.cos(nAng - a0 - delta / 2) > 0;
    var sweep = inside ? 1 : 0;
    /* 若夜侧法向与弧中点同向，则走 a0→a1 的短/长弧由参数决定 */
    if (!inside) sweep = 0;
    var large = delta > Math.PI ? 1 : 0;
    d += ' A ' + n(R, 1) + ' ' + n(R, 1) + ' 0 ' + large + ' ' + sweep + ' ' +
      n(seg[0][0], 1) + ' ' + n(seg[0][1], 1) + ' Z';
    return PATH(d, 'rgba(15,32,66,.52)', 'none', 0);
  }
  /* 经纬网 + 球体 + 光照 */
  function globe(o) {
    if (window.SCI_ANIM_V272 && (o.R || 92) >= 36) return window.SCI_ANIM_V272.EARTH3(o);
    var cx = o.cx || 165, cy = o.cy || 162, R = o.R || 92;
    var rl = o.rotLon || 0, ra = o.rotLat == null ? 14 : o.rotLat;
    var s = C(cx, cy, R, '#d9ecff', '#5a8fd6', 1.5);
    /* 经线 */
    for (var lon = -180; lon < 180; lon += 30) {
      var d = '', started = false;
      for (var lat = -90; lat <= 90; lat += 5) {
        var p = sph(lon, lat, rl, ra, cx, cy, R);
        if (p[2] >= -0.02) { d += (started ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); started = true; }
        else if (started) { d += ' L ' + n(p[0], 1) + ' ' + n(p[1], 1); started = false; }
      }
      if (d) s += PATH(d, 'none', 'rgba(60,110,180,.35)', lon % 90 === 0 ? 1.1 : 0.7);
    }
    /* 纬线 */
    [-60, -30, 0, 30, 60].forEach(function (lat) {
      var d = '', started = false;
      for (var lo = -180; lo <= 180; lo += 5) {
        var p = sph(lo, lat, rl, ra, cx, cy, R);
        if (p[2] >= -0.02) { d += (started ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); started = true; }
        else if (started) { d += ' L ' + n(p[0], 1) + ' ' + n(p[1], 1); started = false; }
      }
      if (d) s += PATH(d, 'none', lat === 0 ? ORANGE : 'rgba(60,110,180,.38)', lat === 0 ? 1.5 : 0.8);
    });
    if (o.sun) {
      s += nightMask(o.sun[0], o.sun[1], rl, ra, cx, cy, R);
      var tp = terminator(o.sun[0], o.sun[1], rl, ra, cx, cy, R);
      var dd = '', on = false;
      for (var k = 0; k < tp.length; k++) {
        if (tp[k][2] >= 0) { dd += (on ? ' L ' : 'M ') + n(tp[k][0], 1) + ' ' + n(tp[k][1], 1); on = true; }
        else on = false;
      }
      s += PATH(dd, 'none', ORANGE, 2);
    }
    /* 大陆轮廓（简化 Blocks，用于定位与分带） */
    if (o.land) {
      o.land.forEach(function (poly) {
        var d = '', started = false;
        poly.forEach(function (ll) {
          var p = sph(ll[0], ll[1], rl, ra, cx, cy, R);
          if (p[2] >= -0.05) { d += (started ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); started = true; }
          else started = false;
        });
        if (d) s += PATH(d + ' Z', 'rgba(112,173,111,.55)', 'rgba(60,120,70,.65)', 1);
      });
    }
    /* 标注点 */
    if (o.pins) o.pins.forEach(function (q) {
      var p = sph(q[0], q[1], rl, ra, cx, cy, R);
      if (p[2] > 0) {
        s += C(p[0], p[1], q[3] || 4.5, q[2] || RED, '#fff', 1.2);
        if (q[4]) s += T(p[0] + 7, p[1] - 5, q[4], q[2] || RED, 10.5, 800);
      }
    });
    return s;
  }
  /* 简化大陆轮廓（经纬度近似点列，供地球定位） */
  var LAND = [
    [[-125,50],[-100,50],[-80,45],[-70,55],[-55,50],[-60,20],[-85,10],[-105,20],[-115,32],[-125,50]],
    [[-80,10],[-60,5],[-35,-8],[-40,-23],[-55,-35],[-70,-50],[-75,-20],[-80,10]],
    [[-10,36],[10,37],[30,32],[43,12],[50,10],[42,-10],[30,-30],[18,-35],[10,-5],[-6,5],[-10,36]],
    [[-17,15],[10,35],[35,32],[60,25],[80,8],[100,2],[110,-8],[135,-5],[120,-35],[95,-5],[75,8],[50,15],[35,28],[10,37],[-10,36],[-17,15]],
    [[110,20],[122,30],[122,42],[135,48],[145,40],[140,28],[120,22],[110,20]],
    [[113,-11],[130,-12],[145,-18],[152,-28],[140,-38],[125,-34],[115,-22],[113,-11]],
    [[-55,60],[-20,70],[20,70],[60,72],[110,74],[150,70],[170,65],[130,60],[80,55],[40,58],[0,58],[-55,60]]
  ];
  /* 中国轮廓（近似经纬度多边形，仅作示意定位） */
  var CHINA = [
    [73,39],[76,41],[80,44],[87,49],[96,43],[105,42],[115,45],[122,49],[130,47],[135,48],
    [131,43],[124,40],[122,37],[120,34],[122,30],[120,25],[114,22],[108,21],[102,22],[98,24],
    [95,28],[90,28],[85,28],[80,31],[78,34],[73,39]
  ];
  function chinaMap(o) {
    if (window.SCI_ANIM_V272) return window.SCI_ANIM_V272.CHINA3(o);
    var cx = o.cx || 175, cy = o.cy || 158, k = o.k || 3.15;
    var x0 = o.x0 || 104, y0 = o.y0 || 35;
    function pr(ll) { return [cx + (ll[0] - x0) * k, cy - (ll[1] - y0) * k]; }
    var d = CHINA.map(function (ll, i) { var p = pr(ll); return (i ? 'L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); }).join(' ') + ' Z';
    var s = PATH(d, '#eaf4e8', '#5a8f6b', 1.6);
    if (o.polygons) o.polygons.forEach(function (pg) {
      s += POLY(pg.pts.map(pr), pg.fill, pg.stroke || pg.fill, pg.w || 1);
    });
    if (o.lines) o.lines.forEach(function (ln) {
      var q = ln.pts.map(pr), dd = q.map(function (p, i) { return (i ? 'L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1); }).join(' ');
      s += PATH(dd, 'none', ln.col || BLUE, ln.w || 2, ln.dash);
    });
    if (o.pins) o.pins.forEach(function (q) {
      var p = pr([q[0], q[1]]);
      s += C(p[0], p[1], q[3] || 4, q[2] || RED, '#fff', 1.2);
      if (q[4]) s += T(p[0] + 6, p[1] - 5, q[4], q[2] || RED, 10, 800);
    });
    return s;
  }
  /* 通用坐标轴曲线 */
  function axes(x, y, w, h, xlab, ylab) {
    var s = L(x, y, x, y + h, GRAY, 1.6) + L(x, y + h, x + w, y + h, GRAY, 1.6) +
      AR(x, y + h, x + w + 8, y + h, GRAY, 1.6) + AR(x, y + h, x, y - 8, GRAY, 1.6) +
      T(x - 4, y - 12, ylab, GRAY, 10, 700);
    if (textW(xlab, 10) + x + w + 10 > 534) {
      /* 轴名过长时移到轴末下方右对齐，避免被画布右边界裁切 */
      s += T(x + w + 4, y + h + 14, xlab, GRAY, 10, 700, 'end');
    } else {
      s += T(x + w + 10, y + h + 4, xlab, GRAY, 10, 700);
    }
    return s;
  }
  function curve(pts, col, w, dash) {
    return P.polyline(pts, col || BLUE, w || 2.2, dash);
  }
  /* 通用细胞剖面（植物/动物/原核） */
  function cell(o) {
    if (window.SCI_ANIM_V272) return window.SCI_ANIM_V272.CELL3(o);
    var cx = o.cx || 170, cy = o.cy || 158, R = o.R || 86, plant = !!o.plant;
    var s = '';
    if (plant) s += EL(cx, cy, R + 12, R + 5, '#d8efd2', '#4a8f3c', 4) + EL(cx, cy, R + 2, R - 4, '#eef8ea', GREEN, 1.6);
    else s += C(cx, cy, R, '#eef4ff', BLUE, 2.4);
    s += C(cx, cy, R * 0.72, '#f7faff', '#8a94a6', 1.2);
    var orgs = o.orgs || [];
    orgs.forEach(function (g) {
      var px = cx + g[0] * R, py = cy + g[1] * R;
      var col = g[4] || ORANGE;
      if (g[3] === 'ring') s += EL(px, py, g[2], g[2] * 0.6, '#fdece2', col, 2);
      else if (g[3] === 'dot') s += C(px, py, g[2], col, '#fff', 1);
      else s += EL(px, py, g[2] * 1.4, g[2] * 0.8, '#fdece2', col, 1.8);
      s += T(px, py + 3, g[5] || '', col, 9.5, 800, 'middle');
    });
    if (o.nucleus !== false) {
      s += C(cx - R * 0.18, cy - R * 0.1, R * 0.27, '#f3e8ff', PURPLE, 2);
      s += C(cx - R * 0.18, cy - R * 0.1, R * 0.09, PURPLE, '#fff', 1);
    }
    if (o.vacuole) s += EL(cx + R * 0.22, cy + R * 0.16, R * 0.3, R * 0.22, '#dbeaff', BLUE, 1.6);
    return s;
  }
  /* 通用分子/原子示意 */
  function MOL(x, y, r, label, fill, stroke) {
    return C(x, y, r, fill || '#eef4ff', stroke || BLUE, 1.5) +
      (label ? T(x, y + 3.5, label, stroke || BLUE, Math.min(12, r * 0.85), 800, 'middle') : '');
  }
  function BOND(x1, y1, x2, y2, col, w, dash) { return L(x1, y1, x2, y2, col || GRAY, w || 2, dash); }

  /* ====================================================================
     统一 3D 原语（v2.71 精修）
     伪 3D = 正交投影 + 径向光照 + 深度排序 + 背面虚线 + 剖切高光。
     所有渐变 id 由全局计数器生成，保证同一画布内唯一；箭头仍只走 P.arrow。
     ==================================================================== */
  var GID = 0;
  function gid(p) { GID += 1; return (p || 'g3') + GID; }
  function radial(id, stops, fx, fy, r) {
    var s = '<radialGradient id="' + id + '" cx="50%" cy="50%" r="' + (r || 62) + '%"';
    if (fx != null) s += ' fx="' + n(fx, 1) + '%" fy="' + n(fy, 1) + '%"';
    s += '>';
    stops.forEach(function (q) {
      s += '<stop offset="' + q[0] + '%" stop-color="' + q[1] + '"' +
        (q[2] != null ? ' stop-opacity="' + q[2] + '"' : '') + '/>';
    });
    return s + '</radialGradient>';
  }
  function linear(id, x1, y1, x2, y2, stops) {
    var s = '<linearGradient id="' + id + '" x1="' + x1 + '%" y1="' + y1 + '%" x2="' + x2 + '%" y2="' + y2 + '%">';
    stops.forEach(function (q) {
      s += '<stop offset="' + q[0] + '%" stop-color="' + q[1] + '"' +
        (q[2] != null ? ' stop-opacity="' + q[2] + '"' : '') + '/>';
    });
    return s + '</linearGradient>';
  }
  function DEFS(s) { return '<defs>' + s + '</defs>'; }

  /* 椭球体（细胞器/液泡/核/卵）：径向光照 + 高光 + 边缘暗化，可选旋转 */
  function ellip3(x, y, rx, ry, fill, stroke, rot, hi) {
    var id = gid('el'), hid = gid('eh');
    var base = fill || '#eef4ff', edge = stroke || BLUE;
    var s = DEFS(
      radial(id, [[0, '#ffffff', 0.92], [38, base, 1], [100, edge, 0.55]], 34, 30, 72) +
      radial(hid, [[0, '#ffffff', 0.85], [100, '#ffffff', 0]], 50, 50, 50));
    var g = rot ? ' transform="rotate(' + n(rot, 1) + ' ' + n(x, 1) + ' ' + n(y, 1) + ')"' : '';
    s += '<g' + g + '>';
    s += '<ellipse cx="' + n(x, 1) + '" cy="' + n(y, 1) + '" rx="' + n(rx, 1) + '" ry="' + n(ry, 1) +
      '" fill="url(#' + id + ')" stroke="' + edge + '" stroke-width="1.6"/>';
    if (hi !== false) {
      s += '<ellipse cx="' + n(x - rx * 0.3, 1) + '" cy="' + n(y - ry * 0.34, 1) +
        '" rx="' + n(rx * 0.34, 1) + '" ry="' + n(ry * 0.26, 1) + '" fill="url(#' + hid + ')"/>';
    }
    s += '</g>';
    return s;
  }

  /* 球面折线：按可见深度分段，正面实线 / 背面虚线，避免跨背面错误连接 */
  function sphPath(pts, frontCol, backCol, fw, bw, dashBack) {
    var front = '', back = '', onF = false, onB = false, k, p;
    for (k = 0; k < pts.length; k++) {
      p = pts[k];
      var cmd = n(p[0], 1) + ' ' + n(p[1], 1);
      if (p[2] >= 0) {
        front += (onF ? ' L ' : ' M ') + cmd; onF = true;
        if (onB) { back += ' L ' + cmd; onB = false; }
      } else {
        back += (onB ? ' L ' : ' M ') + cmd; onB = true;
        if (onF) { front += ' L ' + cmd; onF = false; }
      }
    }
    var s = '';
    if (back && backCol) s += PATH(back, 'none', backCol, bw || 0.7, dashBack !== false);
    if (front && frontCol) s += PATH(front, 'none', frontCol, fw || 1.1);
    return s;
  }
  /* 球面多边形（大陆）：只闭合完全可见的多边形；部分可见时画可见折线不闭合，
     杜绝旧版「跨越背面直接 Z」产生的怪形。 */
  function sphPoly(lls, rl, ra, cx, cy, R, fill, stroke, w) {
    var pts = lls.map(function (ll) { return sph(ll[0], ll[1], rl, ra, cx, cy, R); });
    var allVis = pts.every(function (p) { return p[2] >= -0.02; });
    if (allVis) {
      return POLY(pts.map(function (p) { return [p[0], p[1]]; }), fill, stroke, w || 1);
    }
    var d = '', on = false;
    pts.forEach(function (p) {
      if (p[2] >= -0.02) { d += (on ? ' L ' : ' M ') + n(p[0], 1) + ' ' + n(p[1], 1); on = true; }
      else on = false;
    });
    /* 部分可见时只描边不填充：未闭合路径若填充会被 SVG 自动首尾相连成怪形 */
    return d ? PATH(d, 'none', stroke, w || 1) : '';
  }

  /* 光照球体：大气辉光 + 径向光照 + 背面虚线经纬网 + 大陆正确裁剪 +
     夜半球/晨昏线 + 地轴 + 标注点深度缩放。
     o = {cx,cy,R,rotLon,rotLat,sun:[dec,subLon],land,pins,grid,axis,bands,glow,edge} */
  function sphere3(o) {
    if (window.SCI_ANIM_V272 && (o.R || 92) >= 36) return window.SCI_ANIM_V272.EARTH3(o);
    var cx = o.cx || 165, cy = o.cy || 162, R = o.R || 92;
    var rl = o.rotLon || 0, ra = o.rotLat == null ? 14 : o.rotLat;
    var id = gid('sp'), aid = gid('at'), eid = gid('ed');
    var sv = o.sun ? rotDir.apply(null, sunVec(o.sun[0], o.sun[1]).concat([rl, ra])) : [0.5, 0.4, 0.7];
    var fx = 50 + 34 * clamp(sv[0], -1, 1), fy = 50 - 34 * clamp(sv[1], -1, 1);
    var s = DEFS(
      radial(id, [[0, '#eaf5ff', 1], [46, '#bcdcf7', 1], [82, '#7fb2e5', 1], [100, '#3f6fa8', 1]], fx, fy, 68) +
      radial(aid, [[62, '#9cc8f5', 0], [86, '#9cc8f5', 0.34], [100, '#9cc8f5', 0]], 50, 50, 50) +
      radial(eid, [[70, '#0b2a52', 0], [100, '#0b2a52', 0.3]], 50, 50, 50));
    if (o.glow !== false) s += C(cx, cy, R * 1.1, 'url(#' + aid + ')', 'none', 0);
    s += C(cx, cy, R, 'url(#' + id + ')', '#3f6fa8', 1.4);
    /* 五带/气候带着色：按经度步进拼小条带，背面自动剔除（在经纬网之下） */
    if (o.bands) o.bands.forEach(function (b) {
      var d = '', lo, p1, p2, p3, p4;
      for (lo = -180; lo < 180; lo += 6) {
        p1 = sph(lo, b[0], rl, ra, cx, cy, R); p2 = sph(lo + 6, b[0], rl, ra, cx, cy, R);
        p3 = sph(lo + 6, b[1], rl, ra, cx, cy, R); p4 = sph(lo, b[1], rl, ra, cx, cy, R);
        if (p1[2] >= 0 && p2[2] >= 0 && p3[2] >= 0 && p4[2] >= 0) {
          d += 'M ' + n(p1[0], 1) + ' ' + n(p1[1], 1) + ' L ' + n(p2[0], 1) + ' ' + n(p2[1], 1) +
            ' L ' + n(p3[0], 1) + ' ' + n(p3[1], 1) + ' L ' + n(p4[0], 1) + ' ' + n(p4[1], 1) + ' Z ';
        }
      }
      if (d) s += PATH(d, b[2], 'none', 0);
    });
    /* 经纬网：背面虚线先画，正面实线后画 */
    if (o.grid !== false) {
      var lon, lat, pts, k;
      for (lon = -180; lon < 180; lon += 30) {
        pts = [];
        for (lat = -90; lat <= 90; lat += 4) pts.push(sph(lon, lat, rl, ra, cx, cy, R));
        s += sphPath(pts, lon % 90 === 0 ? 'rgba(28,74,132,.62)' : 'rgba(40,92,158,.42)',
          'rgba(40,92,158,.2)', lon % 90 === 0 ? 1.15 : 0.8, 0.6);
      }
      (o.lats || [-66.5, -23.5, 0, 23.5, 66.5]).forEach(function (la) {
        pts = [];
        for (k = -180; k <= 180; k += 4) pts.push(sph(k, la, rl, ra, cx, cy, R));
        var col = la === 0 ? ORANGE : (Math.abs(Math.abs(la) - 23.5) < 0.01 ? GOLD : 'rgba(40,92,158,.5)');
        s += sphPath(pts, col, 'rgba(40,92,158,.18)', la === 0 ? 1.7 : 1.05, 0.6);
      });
    }
    /* 大陆 */
    if (o.land) {
      var lands = o.land === true ? LAND : o.land;
      lands.forEach(function (poly) {
        s += sphPoly(poly, rl, ra, cx, cy, R, 'rgba(104,168,104,.72)', 'rgba(46,104,58,.8)', 1);
      });
    }
    /* 夜半球与晨昏线 */
    if (o.sun) {
      s += nightMask(o.sun[0], o.sun[1], rl, ra, cx, cy, R);
      var tp = terminator(o.sun[0], o.sun[1], rl, ra, cx, cy, R);
      s += sphPath(tp, ORANGE, 'rgba(232,89,42,.28)', 2.1, 1, true);
    }
    /* 地轴：南极→北极，背面段虚线 */
    if (o.axis) {
      var pa = sph(0, -90, rl, ra, cx, cy, R * 1.16), pb = sph(0, 90, rl, ra, cx, cy, R * 1.16);
      s += L(pa[0], pa[1], pb[0], pb[1], NAVY, 1.8, true);
      s += C(pb[0], pb[1], 3, NAVY, '#fff', 1);
      if (o.axisLabel !== false) s += T(pb[0] + 6, pb[1] - 4, 'N', NAVY, 10.5, 800);
    }
    /* 边缘暗化，强化球体体积感 */
    s += C(cx, cy, R, 'url(#' + eid + ')', 'none', 0);
    /* 标注点：深度越大越靠前，半径与标签随深度缩放 */
    if (o.pins) o.pins.forEach(function (q) {
      var p = sph(q[0], q[1], rl, ra, cx, cy, R);
      if (p[2] > 0.02) {
        var r = (q[3] || 4.5) * (0.72 + 0.4 * p[2]);
        s += C(p[0], p[1], r + 1.6, 'rgba(255,255,255,.85)', 'none', 0);
        s += C(p[0], p[1], r, q[2] || RED, '#fff', 1.2);
        if (q[4]) s += T(p[0] + r + 3, p[1] - 4, q[4], q[2] || RED, 10.2, 800);
      }
    });
    return s;
  }

  /* 真双螺旋：两条骨架按深度 z 排序分段绘制，碱基对横档按深度调粗细/透明度，
     交叉处前面的链覆盖后面的链；可选碱基标签与骨架节点。
     o = {x,y,len,turns,amp,shift,bases,nodes,col1,col2,rung} */
  function helix3(o) {
    var x = o.x || 60, y = o.y || 150, len = o.len || 420, turns = o.turns || 3;
    var amp = o.amp || 34, shift = o.shift || 0, N = 96;
    var c1 = o.col1 || BLUE, c2 = o.col2 || RED;
    var segs1 = [], segs2 = [], rungs = [], k, t, a, z1, z2, px, y1, y2;
    for (k = 0; k <= N; k++) {
      t = k / N; a = t * turns * TAU + shift;
      px = x + t * len; y1 = y + Math.sin(a) * amp; y2 = y - Math.sin(a) * amp;
      z1 = Math.cos(a); z2 = -Math.cos(a);
      segs1.push([px, y1, z1]); segs2.push([px, y2, z2]);
      if (k % 4 === 0) rungs.push({ x: px, y1: y1, y2: y2, z: (z1 + z2) / 2, a: a, t: t, idx: k / 4 });
    }
    function chain(segs, col) {
      var back = '', front = '', onB = false, onF = false, i, p;
      for (i = 0; i < segs.length; i++) {
        p = segs[i];
        var cmd = n(p[0], 1) + ' ' + n(p[1], 1);
        if (p[2] >= 0) { front += (onF ? ' L ' : ' M ') + cmd; onF = true; if (onB) { back += ' L ' + cmd; onB = false; } }
        else { back += (onB ? ' L ' : ' M ') + cmd; onB = true; if (onF) { front += ' L ' + cmd; onF = false; } }
      }
      var s = '';
      if (back) s += PATH(back, 'none', col, 1.7, true);
      if (front) s += PATH(front, 'none', col, 3);
      return s;
    }
    var s = '', backR = '', frontR = '';
    rungs.forEach(function (r) {
      /* 交叉点附近两链几乎重合，横档长度趋零，不画，避免密集竖线 */
      if (Math.abs(Math.sin(r.a)) < 0.25) return;
      var depth = clamp((r.z + 1) / 2, 0, 1);
      var w = 1 + 1.5 * depth, op = 0.35 + 0.6 * depth;
      var line = '<line x1="' + n(r.x, 1) + '" y1="' + n(r.y1, 1) + '" x2="' + n(r.x, 1) +
        '" y2="' + n(r.y2, 1) + '" stroke="' + (o.rung || '#8a94a6') + '" stroke-width="' + n(w, 1) +
        '" stroke-opacity="' + n(op, 2) + '"/>';
      if (r.z >= 0) frontR += line; else backR += line;
      /* 碱基标签每对只标一次，按序列取，不在每个横档上重复 */
      if (o.bases && r.idx % 2 === 0 && Math.abs(Math.sin(r.a)) > 0.55) {
        var pair = o.bases[(r.idx / 2) % o.bases.length];
        var my = (r.y1 + r.y2) / 2;
        s += T(r.x, my + 3, pair, r.z >= 0 ? GRAY : LGRAY, r.z >= 0 ? 9.5 : 8, 800, 'middle');
      }
    });
    s += backR + chain(segs2, c2) + chain(segs1, c1) + frontR;
    if (o.nodes) {
      var nd = '';
      for (k = 0; k <= N; k += 6) {
        var p1 = segs1[k], p2 = segs2[k];
        nd += C(p1[0], p1[1], 2.2 + 1.2 * clamp(p1[2], 0, 1), c1, '#fff', 0.8);
        nd += C(p2[0], p2[1], 2.2 + 1.2 * clamp(p2[2], 0, 1), c2, '#fff', 0.8);
      }
      s += nd;
    }
    return s;
  }

  /* 剖切立体细胞：外膜/壁双层 + 细胞质光照 + 细胞器按深度排序遮挡 + 切口高光。
     o = {cx,cy,R,plant,orgs:[{x,y,rx,ry,z,fill,stroke,label,rot}],nucleus,vacuole,cut} */
  function cell3(o) {
    if (window.SCI_ANIM_V272) {
      var _hi = '';
      (o.orgs || []).forEach(function (_g) { if (_g.stroke === '#e8592a') _hi = _g.label || _hi; });
      var _o2 = { cx: o.cx, cy: o.cy, R: o.R, plant: o.plant, t: (A.vals() && A.vals()._t) || 0, highlight: _hi };
      return window.SCI_ANIM_V272.CELL3(_o2);
    }
    var cx = o.cx || 170, cy = o.cy || 158, R = o.R || 86, plant = !!o.plant;
    var qid = gid('cy'), mid = gid('cm'), wid = gid('cw');
    var s = DEFS(
      radial(qid, [[0, '#ffffff', 0.95], [55, plant ? '#eef8ea' : '#eef4ff', 1], [100, plant ? '#cfe6c8' : '#cfe0f7', 1]], 38, 32, 70) +
      linear(mid, 0, 0, 100, 100, [[0, '#ffffff', 0.5], [50, plant ? '#4a8f3c' : '#2f6fed', 0.16], [100, '#0b2a52', 0.22]]) +
      linear(wid, 0, 0, 0, 100, [[0, '#d8efd2', 1], [100, '#9dc79a', 1]]));
    if (plant) {
      s += '<ellipse cx="' + n(cx, 1) + '" cy="' + n(cy, 1) + '" rx="' + n(R + 13, 1) + '" ry="' + n(R + 6, 1) +
        '" fill="url(#' + wid + ')" stroke="#4a8f3c" stroke-width="2.2"/>';
      s += '<ellipse cx="' + n(cx, 1) + '" cy="' + n(cy, 1) + '" rx="' + n(R + 4, 1) + '" ry="' + n(R - 2, 1) +
        '" fill="url(#' + qid + ')" stroke="#4a8f3c" stroke-width="1.6"/>';
    } else {
      s += C(cx, cy, R + 4, 'url(#' + mid + ')', BLUE, 2.2);
      s += C(cx, cy, R - 1, 'url(#' + qid + ')', 'rgba(47,111,237,.5)', 1.2);
    }
    /* 剖切面：右上倾斜椭圆剖面，半透明 + 高光边，表示「切开露出内部」，
       不遮挡其下的细胞器（先画面，后画细胞器） */
    if (o.cut !== false) {
      var cutId = gid('ct');
      s += DEFS(linear(cutId, 0, 0, 100, 100, [[0, '#ffffff', 0.55], [100, '#ffffff', 0.08]]));
      s += '<ellipse cx="' + n(cx + R * 0.42, 1) + '" cy="' + n(cy - R * 0.46, 1) +
        '" rx="' + n(R * 0.5, 1) + '" ry="' + n(R * 0.2, 1) +
        '" transform="rotate(-26 ' + n(cx + R * 0.42, 1) + ' ' + n(cy - R * 0.46, 1) + ')"' +
        ' fill="url(#' + cutId + ')" stroke="rgba(255,255,255,.85)" stroke-width="1.3"/>';
    }
    /* 细胞器：远的先画，近的覆盖远的 */
    var orgs = (o.orgs || []).slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    orgs.forEach(function (g) {
      var px = cx + g.x * R, py = cy + g.y * R, depth = clamp((g.z || 0) + 1, 0.4, 2) / 2;
      var rx = (g.rx || 12) * (0.8 + 0.35 * depth), ry = (g.ry || 8) * (0.8 + 0.35 * depth);
      s += ellip3(px, py, rx, ry, g.fill || '#fdece2', g.stroke || ORANGE, g.rot || 0);
      if (g.label) s += T(px, py + 3, g.label, g.stroke || ORANGE, 8.6 + 1.4 * depth, 800, 'middle');
    });
    if (o.nucleus !== false) {
      var nx = cx - R * 0.2, ny = cy - R * 0.08;
      s += ellip3(nx, ny, R * 0.3, R * 0.26, '#f3e8ff', PURPLE, 0);
      s += C(nx, ny, R * 0.09, PURPLE, '#fff', 1);
      s += PATH('M ' + n(nx - R * 0.18, 1) + ' ' + n(ny + R * 0.06, 1) +
        ' Q ' + n(nx, 1) + ' ' + n(ny - R * 0.14, 1) + ' ' + n(nx + R * 0.18, 1) + ' ' + n(ny + R * 0.08, 1),
        'none', 'rgba(123,97,255,.55)', 1.2);
    }
    if (o.vacuole) s += ellip3(cx + R * 0.24, cy + R * 0.2, R * 0.32, R * 0.24, '#dbeaff', BLUE, 0);
    return s;
  }

  /* 公转轨道（斜二测椭圆）+ 太阳 + 地球位置 + 地轴倾斜 + 二分二至点 */
  function orbit3(o) {
    var cx = o.cx || 270, cy = o.cy || 168, rx = o.rx || 190, ry = o.ry || 62;
    var ang = o.ang || 0, tilt = o.tilt == null ? 23.5 : o.tilt;
    var s = EL(cx, cy, rx, ry, 'none', '#c3cad6', 1.4, true);
    var sid = gid('su');
    s += DEFS(radial(sid, [[0, '#fff7d6', 1], [45, '#ffd34d', 1], [100, '#e8592a', 0.9]], 42, 38, 60));
    s += C(cx, cy, 17, 'url(#' + sid + ')', ORANGE, 1.4);
    s += T(cx, cy + 30, '太阳', ORANGE, 10, 800, 'middle');
    var ex = cx + rx * Math.cos(ang), ey = cy + ry * Math.sin(ang);
    var behind = Math.sin(ang) < 0;
    var earth = sphere3({ cx: ex, cy: ey, R: o.R || 22, rotLon: o.rotLon || 0, rotLat: 12,
      grid: false, glow: false, axis: false, land: false });
    if (behind) s += earth;
    /* 地轴：始终指向同一方向（空间平行），与轨道面法线成 tilt 角 */
    var ax = Math.sin(tilt * RAD) * (o.R || 22) * 1.5, ay = -Math.cos(tilt * RAD) * (o.R || 22) * 1.5;
    s += L(ex - ax, ey - ay, ex + ax, ey + ay, NAVY, 1.6, true);
    if (!behind) s += earth;
    if (o.marks) o.marks.forEach(function (m) {
      var mx = cx + rx * Math.cos(m[0]), my = cy + ry * Math.sin(m[0]);
      s += C(mx, my, 3, m[2] || GRAY, '#fff', 1);
      s += T(mx, my + (Math.sin(m[0]) < 0 ? -8 : 16), m[1], m[2] || GRAY, 9.5, 700, 'middle');
    });
    return s;
  }

  /* ====================================================================
     一、初中地理（55 个）
     ==================================================================== */

  /* 1 地球自转昼夜交替 */
  GE({
    id: 'geo-j01', title: '地球自转昼夜交替',
    match: ['地球自转', '昼夜交替', '晨昏线', '自转方向'],
    formula: '自西向东自转，周期约 24 h；晨昏圈与太阳光线垂直，不总与经线重合',
    hint: '拖「自转时刻」看昼夜推移；易错：晨昏线只有春/秋分才与经线重合，其余日期与经线有夹角。',
    params: [
      { key: 't', label: '自转时刻 (h)', min: 0, max: 24, step: 1, def: 8 },
      { key: 'dec', label: '太阳直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 0 }
    ],
    calc: function (v) {
      var subLon = (12 - v.t) * 15;       /* 时刻 t 时，正午经线为 15(12−t) */
      return { subLon: subLon, dec: v.dec, t: v.t, day: v.t >= 6 && v.t <= 18 ? '白昼' : '黑夜' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地球自转与昼夜交替', '视角：东经 110°；橙色曲线为晨昏圈，深蓝为夜半球');
      s += sphere3({ cx: 165, cy: 162, R: 92, rotLon: 110, rotLat: 16, sun: [c.dec, c.subLon], land: true,
        pins: [[116, 40, RED, 4.5, '北京']] });
      s += AR(280, 92, 280, 148, BLUE, 2.2) + T(288, 112, '自西向东', BLUE, 10.5, 800);
      s += AR(60, 66, 130, 66, ORANGE, 2.2) + T(60, 58, '太阳光线 →', ORANGE, 10.5, 800);
      s += NOTE(300, 86, 226, 176, [
        ['当前时刻', c.t + ':00（北京地方时）', ORANGE, 12],
        ['昼半球中央经线', n(c.subLon, 0) + '°（地方时 12:00）', BLUE],
        ['直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', GREEN],
        ['晨昏线特点', '与太阳光线垂直', GRAY],
        ['易错提醒', '仅春/秋分与经线重合', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['昼夜成因', '地球是不透明球体 + 自西向东自转，周期约 24 h'],
        ['晨昏圈', '与太阳光线垂直；仅春秋分与经线重合，其余日期斜交'],
        ['正午经线', '太阳直射经线地方时 12:00，当前为 ' + n(c.subLon, 0) + '°'],
        ['北京状态', '时刻 ' + c.t + ':00，' + (c.t > 6 && c.t < 18 ? '处于昼半球' : '处于夜半球')]]);
    },
    note: function () { return '易错：晨昏线永远平分赤道、与太阳光线垂直，但并不总与经线重合；只有春分、秋分太阳直射赤道时才与经线重合。'; }
  });

  /* 2 地球公转四季形成 */
  GE({
    id: 'geo-j02', title: '地球公转四季形成',
    match: ['地球公转', '四季形成', '地轴倾斜', '二分二至'],
    formula: '地轴与公转轨道面成 66.5°，黄赤交角 23.5°；公转使太阳直射点在南北回归线间往返',
    hint: '拖「公转位置」，看直射点纬度与北半球受热变化；四季成因是地轴倾斜＋公转，不是日地距离。',
    params: [
      { key: 'ang', label: '公转位置 (°)', min: 0, max: 360, step: 5, def: 90 },
      { key: 'tilt', label: '地轴倾角 (°)', min: 0, max: 40, step: 1, def: 23.5 }
    ],
    calc: function (v) {
      var dec = v.tilt * Math.sin(v.ang * RAD);
      var season = dec > 4 ? '北半球夏半年' : dec < -4 ? '北半球冬半年' : '春分/秋分附近';
      return { dec: dec, ang: v.ang, tilt: v.tilt, season: season };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地球公转与四季形成', '地轴始终指向北极星方向；黄赤交角 = 90° − 地轴与轨道面夹角');
      /* 公转轨道 + 光照地球 + 空间平行的地轴 + 按真实公转角标注二分二至 */
      s += orbit3({ cx: 158, cy: 160, rx: 126, ry: 52, ang: c.ang * RAD, tilt: c.tilt, R: 22,
        marks: [[0, '春分', GREEN], [Math.PI / 2, '夏至', ORANGE], [Math.PI, '秋分', GREEN], [Math.PI * 1.5, '冬至', BLUE]] });
      s += AR(196, 116, 252, 88, ORANGE, 2);
      s += T(256, 84, '太阳光线', ORANGE, 10, 800);
      s += NOTE(300, 86, 226, 176, [
        ['公转位置角', n(c.ang, 0) + '°', ORANGE, 12],
        ['太阳直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', BLUE],
        ['当前季节', c.season, GREEN],
        ['地轴与轨道面', n(90 - c.tilt, 1) + '°', PURPLE],
        ['易错', '四季非日地距离造成', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['直射纬度', 'δ = 倾角 × sin(公转角) = ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°'],
        ['黄赤交角', '当前 ' + n(c.tilt, 1) + '°（默认 23.5°）；地轴与轨道面夹角 = ' + n(90 - c.tilt, 1) + '°'],
        ['季节判断', c.season + '；决定因素是地轴倾斜＋公转导致直射点与昼长变化'],
        ['易错', '北半球冬至时日地距离反而较近，四季不是远近造成的']]);
    }
  });

  /* 3 五带划分 */
  GE({
    id: 'geo-j03', title: '五带划分',
    match: ['五带', '热带', '温带', '寒带', '回归线', '极圈'],
    formula: '南/北回归线 23.5° 之间为热带；回归线与极圈 66.5° 间为温带；极圈以内为寒带',
    hint: '调「黄赤交角」观察回归线与极圈位置如何联动；有太阳直射的是热带，有极昼夜的是寒带。',
    params: [
      { key: 'tilt', label: '黄赤交角 (°)', min: 10, max: 35, step: 0.5, def: 23.5 },
      { key: 'spin', label: '地球视角 (°)', min: -60, max: 60, step: 10, def: 0 }
    ],
    calc: function (v) { return { tilt: v.tilt, polar: 90 - v.tilt, spin: v.spin }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('五带划分与太阳直射范围', '回归线纬度 = 黄赤交角；极圈纬度 = 90° − 黄赤交角');
      var cx = 145, cy = 160, R = 92, bands = [
        [c.polar, 90, '#dbeaff', '北寒带'],
        [-c.tilt, c.polar, '#d8efd2', '北温带'],
        [-c.tilt, c.tilt, '#ffe6a8', '热带'],
        [-c.polar, -c.tilt, '#d8efd2', '南温带'],
        [-90, -c.polar, '#dbeaff', '南寒带']
      ];
      /* 五带着色走球面正确裁剪（sphere3.bands），纬线随黄赤交角联动 */
      s += sphere3({ cx: cx, cy: cy, R: R, rotLon: c.spin, rotLat: 12, land: true,
        bands: bands.map(function (b) { return [b[0], b[1], b[2]]; }),
        lats: [-c.polar, -c.tilt, 0, c.tilt, c.polar] });
      bands.forEach(function (b) {
        var ym = cy - R * Math.sin((b[0] + b[1]) / 2 * RAD) * Math.cos(12 * RAD);
        if (ym > 52 && ym < 268) s += T(cx - 58, ym + 3, b[3], GRAY, 10, 700);
      });
      [-c.polar, -c.tilt, c.tilt, c.polar].forEach(function (lat) {
        var yy = cy - R * Math.sin(lat * RAD) * Math.cos(12 * RAD);
        s += T(cx + R + 6, yy + 3, sgn(lat) + n(Math.abs(lat), 1) + '°', GRAY, 9.5, 700);
      });
      s += NOTE(300, 86, 226, 176, [
        ['黄赤交角', n(c.tilt, 1) + '°', ORANGE, 12],
        ['回归线', '±' + n(c.tilt, 1) + '°（有太阳直射）', RED],
        ['极圈', '±' + n(c.polar, 1) + '°（有极昼夜）', BLUE],
        ['热带范围', '南北纬 ' + n(c.tilt, 1) + '° 之间', GOLD],
        ['温带范围', n(c.tilt, 1) + '° ~ ' + n(c.polar, 1) + '°', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['回归线', '纬度 = 黄赤交角 = ±' + n(c.tilt, 1) + '°，是太阳直射的最南/最北界'],
        ['极圈', '纬度 = 90° − 黄赤交角 = ±' + n(c.polar, 1) + '°，是极昼极夜出现的最低纬度'],
        ['五带判据', '热带有直射、寒带有极昼夜、温带两者皆无'],
        ['联动规律', '黄赤交角变大 → 热带、寒带扩大，温带缩小']]);
    }
  });

  /* 4 经纬网定位 */
  GE({
    id: 'geo-j04', title: '经纬网定位',
    match: ['经纬网', '经纬度', '定位', '东经西经', '南纬北纬'],
    formula: '纬度向北增大为北纬 N、向南增大为南纬 S；经度向东增大为东经 E、向西增大为西经 W',
    hint: '调经度和纬度，看定位点沿经纬网移动，并读出南北半球与东西半球。',
    params: [
      { key: 'lon', label: '经度 (°E 为正)', min: -180, max: 180, step: 5, def: 116 },
      { key: 'lat', label: '纬度 (°N 为正)', min: -90, max: 90, step: 5, def: 40 }
    ],
    calc: function (v) {
      return { lon: v.lon, lat: v.lat,
        ew: v.lon >= 0 ? '东经 E' : '西经 W', ns: v.lat >= 0 ? '北纬 N' : '南纬 S',
        hemi: (v.lat >= 0 ? '北' : '南') + '半球、' + ((v.lon > 20 && v.lon < 160) ? '东' : '西') + '半球' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('经纬网定位', '经线指示南北，纬线指示东西；东西半球分界 20°W / 160°E');
      /* 主图：3D 地球网格 + 定位点（视角随定位点转动，点始终在正面） */
      s += sphere3({ cx: 150, cy: 138, R: 80, rotLon: c.lon, rotLat: clamp(c.lat * 0.5, -32, 32),
        land: true, axis: true, pins: [[c.lon, c.lat, RED, 6, '定位点']] });
      /* 辅助：平面展开网（判读口诀用），定位点与球上同步 */
      var x = 40, y = 238, w = 240, h = 62;
      s += B(x - 8, y - 10, w + 16, h + 26, '#f7f9fc', '#c3cad6', 1.1, 5);
      for (var lo = -180; lo <= 180; lo += 60) {
        var xx = x + (lo + 180) / 360 * w;
        s += L(xx, y, xx, y + h, lo === 0 ? ORANGE : '#c3cad6', lo === 0 ? 1.5 : 0.8);
        s += T(xx, y + h + 12, lo + '°', GRAY, 8.5, 600, 'middle');
      }
      for (var la = -60; la <= 60; la += 30) {
        var yy = y + (90 - la) / 180 * h;
        s += L(x, yy, x + w, yy, la === 0 ? ORANGE : '#c3cad6', la === 0 ? 1.5 : 0.8);
      }
      var px = x + (c.lon + 180) / 360 * w, py = y + (90 - c.lat) / 180 * h;
      s += C(px, py, 5, RED, '#fff', 1.4);
      s += T(x - 6, y - 14, '平面展开网', GRAY, 9, 700);
      s += NOTE(310, 66, 216, 186, [
        ['纬度', sgn(c.lat) + n(Math.abs(c.lat), 0) + '° ' + c.ns, BLUE, 12],
        ['经度', sgn(c.lon) + n(Math.abs(c.lon), 0) + '° ' + c.ew, BLUE, 12],
        ['南北半球', c.lat >= 0 ? '北半球' : '南半球', GREEN],
        ['东西半球', (c.lon > 20 && c.lon < 160) ? '东半球' : '西半球', GREEN],
        ['易错', '20°W~160°E 为东半球', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['坐标', '' + c.ns + ' ' + n(Math.abs(c.lat), 0) + '°，' + c.ew + ' ' + n(Math.abs(c.lon), 0) + '°'],
        ['半球', c.hemi], ['判读口诀', '横纬竖经：向北增大为北纬，向东增大为东经'],
        ['易错', '东西半球不是以 0°/180° 分界，而是 20°W 与 160°E']]);
    }
  });

  /* 5 时区与时差 */
  GE({
    id: 'geo-j05', title: '时区与时差',
    match: ['时区', '时差', '区时', '东加西减', '国际日期变更线'],
    formula: '全球 24 时区，每区 15°；区时 = 已知区时 ± 时区差（东加西减）',
    hint: '选两地时区并调北京时间，看区时与日期如何联动；越过 180° 日界线日期要变更。',
    params: [
      { key: 'bj', label: '北京时间 (时)', min: 0, max: 23, step: 1, def: 12 },
      { key: 'tz', label: '目标时区 (UTC±)', min: -12, max: 12, step: 1, def: -5 }
    ],
    calc: function (v) {
      var diff = v.tz - 8;
      var raw = v.bj + diff, day = 0;
      while (raw < 0) { raw += 24; day--; }
      while (raw >= 24) { raw -= 24; day++; }
      return { bj: v.bj, tz: v.tz, diff: diff, local: raw, day: day };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('时区与时差：东加西减', '以本初子午线为中央经线，向东每 15° 加 1 小时');
      /* 3D 地球：北京与目标时区中央经线同球显示，晨昏线随北京时间推移 */
      var subLon = 120 - (c.bj - 12) * 15;
      s += sphere3({ cx: 118, cy: 126, R: 68, rotLon: 60, rotLat: 14, sun: [0, subLon], land: true,
        pins: [[120, 40, ORANGE, 5, '北京'], [c.tz * 15, 20, BLUE, 5, '目标']] });
      /* 时区时间轴（右侧） */
      var x = 212, y = 122, w = 300;
      s += L(x, y, x + w, y, GRAY, 1.8);
      for (var t = -12; t <= 12; t++) {
        var xx = x + (t + 12) / 24 * w;
        s += L(xx, y - 5, xx, y + 5, t === 8 ? ORANGE : (t === c.tz ? BLUE : '#c3cad6'), t === 8 || t === c.tz ? 2 : 1);
        if (t % 3 === 0) s += T(xx, y + 18, (t > 0 ? '+' : '') + t, GRAY, 8.5, 600, 'middle');
      }
      var x8 = x + 20 / 24 * w, xt = x + (c.tz + 12) / 24 * w;
      s += C(x8, y, 6, ORANGE, '#fff', 1.4) + T(x8, y - 12, '北京 ' + c.bj + ':00', ORANGE, 9.5, 800, 'middle');
      s += C(xt, y, 6, BLUE, '#fff', 1.4) + T(xt, y - 26, '目标 ' + c.local + ':00', BLUE, 9.5, 800, 'middle');
      s += AR(x8, y - 40, xt, y - 40, c.diff >= 0 ? GREEN : RED, 2.2);
      s += T((x8 + xt) / 2, y - 48, c.diff >= 0 ? '向东 +' + c.diff + ' h' : '向西 ' + c.diff + ' h', c.diff >= 0 ? GREEN : RED, 10, 800, 'middle');
      s += NOTE(36, 212, 468, 100, [
        ['时区差', 'Δt = ' + (c.tz > 0 ? '+' : '') + c.tz + ' − (+8) = ' + sgn(c.diff) + n(Math.abs(c.diff), 0) + ' 小时', ORANGE, 12],
        ['目标区时', c.bj + ':00 ' + sgn(c.diff) + n(Math.abs(c.diff), 0) + ' h = ' + c.local + ':00' + (c.day ? '（' + (c.day > 0 ? '次日' : '前一日') + '）' : '（同日）'), BLUE, 11.5],
        ['易错', '跨 180° 国际日期变更线：向东减一天、向西加一天；东 12 区与西 12 区钟点相同日期不同', RED, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['时区差', 'UTC' + (c.tz > 0 ? '+' : '') + c.tz + ' 与东八区相差 ' + n(Math.abs(c.diff), 0) + ' 小时'],
        ['区时', '北京 ' + c.bj + ':00 → 目标 ' + c.local + ':00' + (c.day ? '（' + (c.day > 0 ? '次日' : '前一日') + '）' : '（同日）')],
        ['计算规则', '所求地在已知地以东用加、以西用减'],
        ['日期变更线', '大致沿 180° 经线，向东跨过减一天、向西跨过加一天']]);
    }
  });

  /* 6 地图三要素 */
  GE({
    id: 'geo-j06', title: '地图三要素',
    match: ['地图三要素', '比例尺', '方向', '图例', '比例尺缩放'],
    formula: '比例尺 = 图上距离 / 实地距离；比例尺越大，表示范围越小、内容越详细',
    hint: '调「比例尺分母」看同一图幅覆盖的实地范围与标注变化；分母越小比例尺越大。',
    params: [
      { key: 'den', label: '比例尺分母 (万)', min: 1, max: 100, step: 1, def: 10 },
      { key: 'dir', label: '指向方式', type: 'toggle', def: 0, options: ['一般定向', '指向标'] }
    ],
    calc: function (v) { return { den: v.den * 10000, km: v.den * 0.1, detail: v.den <= 10 ? '详细' : (v.den >= 60 ? '简略' : '中等'), dir: v.dir }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地图三要素：比例尺 · 方向 · 图例', '同一图幅：分母越大 → 比例尺越小 → 实地范围越大、内容越简略');
      var x = 44, y = 66, w = 260, h = 168;
      s += B(x, y, w, h, '#f3f9f2', '#8a94a6', 1.4, 4);
      var scale = clamp(30 / Math.sqrt(c.den / 10), 8, 34);
      s += L(x + 30, y + 110, x + 30 + scale, y + 110, BLUE, 3) + L(x + 30, y + 104, x + 30, y + 116, BLUE, 1.5) + L(x + 30 + scale, y + 104, x + 30 + scale, y + 116, BLUE, 1.5);
      s += T(x + 30 + scale / 2, y + 100, '学校', BLUE, 9.5, 800, 'middle');
      s += C(x + 150, y + 70, 5, RED, '#fff', 1) + T(x + 160, y + 74, '医院', RED, 9.5, 700);
      s += B(x + 150, y + 125, 16, 12, '#d8efd2', GREEN, 1, 2) + T(x + 170, y + 135, '公园', GREEN, 9.5, 700);
      if (c.dir === 0) s += T(x + w - 40, y + 20, '上北下南', GRAY, 10, 700) + T(x + w - 40, y + 34, '左西右东', GRAY, 10, 700);
      else s += AR(x + w - 36, y + 60, x + w - 36, y + 20, RED, 2.2) + T(x + w - 30, y + 28, 'N', RED, 11, 800);
      s += NOTE(320, 66, 206, 168, [
        ['数字比例尺', '1 : ' + n(c.den, 0), ORANGE, 12],
        ['图上 1 cm 代表', n(c.km, 1) + ' km', BLUE],
        ['内容详略', c.detail, GREEN],
        ['方向', c.dir ? '指向标定向' : '一般定向（上北）', GRAY],
        ['图例', '医院● / 公园■ / 学校━', GRAY]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['比例尺', '1 : ' + n(c.den, 0) + '（图上 1 cm = 实地 ' + n(c.km, 1) + ' km）'],
        ['详略程度', '比例尺越大（分母越小）→ 范围越小、内容越详细；当前内容' + c.detail],
        ['方向', '一般地图「上北下南、左西右东」；有指向标看箭头 N；经纬网地图经线指南北'],
        ['三要素', '比例尺、方向、图例和注记']]);
    }
  });

  /* 7 等高线地形图判读 */
  GE({
    id: 'geo-j07', title: '等高线地形图判读',
    match: ['等高线', '等高距', '坡度', '山顶', '鞍部', '陡崖'],
    formula: '等高距相邻相等；等高线越密坡越陡；山峰闭合内高外低，盆地内低外高',
    hint: '调「等高距」观察线条疏密与高度读数；易错：等高线不能相交（陡崖处重合）。',
    params: [
      { key: 'step', label: '等高距 (m)', min: 50, max: 200, step: 50, def: 100 },
      { key: 'peak', label: '山顶高度 (m)', min: 300, max: 700, step: 50, def: 550 }
    ],
    calc: function (v) {
      var cnt = Math.floor(v.peak / v.step);
      return { step: v.step, peak: v.peak, cnt: cnt, slope: v.step >= 150 ? '较陡' : '较缓' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('等高线地形图判读', '等高线越密坡度越陡；山顶内高外低，盆地内低外高');
      var cx = 160, cy = 158;
      for (var k = 1; k <= c.cnt; k++) {
        var r = 16 + k * 17;
        s += EL(cx, cy, r * 1.15, r * 0.78, 'none', k % 2 ? BROWN : ORANGE, k % 2 ? 1.3 : 1.7);
        if (k % 2 === 0) s += T(cx + r * 0.78 + 4, cy - r * 0.42, k * c.step + 'm', BROWN, 9, 700);
      }
      s += C(cx, cy, 4, RED, '#fff', 1) + T(cx, cy - 8, '▲' + c.peak + 'm', RED, 10, 800, 'middle');
      /* 陡崖处等高线重合示意 */
      s += L(46, 108, 62, 108, RED, 2) + L(46, 118, 62, 118, RED, 2) + L(46, 128, 62, 128, RED, 2);
      s += T(40, 100, '陡崖（重合）', RED, 9.5, 700);
      s += NOTE(300, 70, 226, 176, [
        ['等高距', c.step + ' m', ORANGE, 12],
        ['最高闭合', c.cnt * c.step + ' m（山峰 ' + c.peak + ' m）', BLUE],
        ['坡度判断', '线密→陡，线疏→缓（当前' + c.slope + '）', GREEN],
        ['地形部位', '山顶/山脊/山谷/鞍部/陡崖', GRAY],
        ['易错', '等高线一般不相交，陡崖可重合', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['等高距', '' + c.step + ' m（相邻两条等高线的高度差，全图相等）'],
        ['山峰读数', '最内圈闭合等高线 ' + c.cnt * c.step + ' m，山顶 ' + c.peak + ' m（大于最内圈、小于再加一个等高距）'],
        ['坡度', '等高线越密坡越陡，越疏坡越缓；当前等高距下判定为「' + c.slope + '」'],
        ['易错', '等高线不能相交；陡崖处多条等高线重合']]);
    }
  });

  /* 8 山脊山谷识别 */
  GE({
    id: 'geo-j08', title: '山脊山谷识别',
    match: ['山脊', '山谷', '等高线弯曲', '凸高为谷', '凸低为脊'],
    formula: '等高线向低处凸出为山脊（分水岭）；向高处凸出为山谷（集水线，可能发育河流）',
    hint: '切换「地形部位」，看等高线凸出方向与数值高低；口诀：凸低为脊、凸高为谷。',
    params: [
      { key: 'kind', label: '地形部位', type: 'toggle', def: 0, options: ['山脊', '山谷'] },
      { key: 'protrude', label: '弯曲程度', min: 10, max: 50, step: 5, def: 30 }
    ],
    calc: function (v) {
      return { kind: v.kind ? '山谷' : '山脊', ridge: !v.kind, p: v.protrude,
        rule: v.kind ? '等高线向高处凸（凸高为谷）' : '等高线向低处凸（凸低为脊）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('山脊与山谷识别', '口诀：凸低为脊（分水岭）、凸高为谷（集水线）');
      var sgnDir = c.ridge ? -1 : 1;  /* 山脊向北(低处)凸，山谷向南(高处)凸 */
      var highs = c.ridge ? [100, 200, 300, 400] : [400, 300, 200, 100];
      for (var k = 0; k < 4; k++) {
        var y0 = 80 + k * 42, col = k % 2 ? BROWN : ORANGE;
        var d = 'M 36 ' + y0 + ' Q 145 ' + (y0 + sgnDir * c.p * 1.6) + ' 255 ' + y0;
        s += PATH(d, 'none', col, 1.8);
        s += T(262, y0 + 3, highs[k] + 'm', col, 9.5, 700);
      }
      var ax = 145, ay = 158 + sgnDir * c.p * 0.5;
      s += AR(ax, c.ridge ? ay - 10 : ay + 42, ax, c.ridge ? ay + 42 : ay - 10, c.ridge ? GREEN : BLUE, 2.4);
      s += T(150, 66, c.ridge ? '低处 ↑（凸向低处）' : '高处 ↓（凸向高处）', c.ridge ? GREEN : BLUE, 10.5, 800);
      s += NOTE(310, 72, 216, 174, [
        ['当前部位', c.kind, c.ridge ? GREEN : BLUE, 12],
        ['判读规律', c.rule, ORANGE],
        ['水文特征', c.ridge ? '分水岭，不易发育河流' : '集水线，常发育河流', GRAY],
        ['易错', '看「凸出方向」而非线条高低', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前部位', '' + c.kind + '：' + c.rule],
        ['山脊', '等高线由高向低处凸出，是分水岭，不能形成河流'],
        ['山谷', '等高线由低向高处凸出，是集水线，常发育河流'],
        ['易错', '不能只看等高线数值大小，必须比较凸出方向与两侧数值的高低']]);
    }
  });

  /* 9 地形剖面图绘制 */
  GE({
    id: 'geo-j09', title: '地形剖面图绘制',
    match: ['地形剖面图', '剖面线', '海拔', '相对高度'],
    formula: '沿剖面线取各交点海拔，按水平距离与垂直比例尺投影成剖面曲线',
    hint: '拖「剖面线位置」看 3D 地形上的切线与右侧剖面曲线同步变化。',
    params: [
      { key: 'pos', label: '剖面线南北位置', min: 0, max: 100, step: 5, def: 50 },
      { key: 'exag', label: '垂直夸张倍数', min: 1, max: 4, step: 0.5, def: 2 }
    ],
    calc: function (v) {
      var z = v.pos / 100, pts = [], mx = -1e9, mn = 1e9, k;
      for (k = 0; k <= 40; k++) {
        var x = k / 40;
        var h = 320 * Math.exp(-((x - 0.3) * (x - 0.3) / 0.025 + (z - 0.35) * (z - 0.35) / 0.05)) +
          220 * Math.exp(-((x - 0.72) * (x - 0.72) / 0.02 + (z - 0.7) * (z - 0.7) / 0.04));
        h += 30 * Math.sin(x * 9 + z * 3);
        pts.push([x, Math.max(0, h)]);
        mx = Math.max(mx, h); mn = Math.min(mn, h);
      }
      return { pts: pts, max: mx, min: mn, rel: mx - mn, pos: v.pos, exag: v.exag };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地形剖面图绘制', '剖面图直观显示沿线的起伏、坡度与相对高度');
      var x = 34, y = 72, w = 216, h = 160;
      /* 左侧等高线俯视 + 剖面线 */
      s += B(x, y, w, h, '#f3f9f2', '#c3cad6', 1.3, 4);
      [[0.3, 0.35], [0.72, 0.7]].forEach(function (p) {
        for (var r = 12; r <= 60; r += 12) s += EL(x + p[0] * w, y + p[1] * h, r * 1.2, r * 0.8, 'none', BROWN, 1);
      });
      var ly = y + c.pos / 100 * h;
      s += L(x, ly, x + w, ly, RED, 2.2, true) + T(x + 4, ly - 5, '剖面线 A—B', RED, 9.5, 800);
      /* 右侧剖面 */
      var px = 290, py = 76, pw = 220, ph = 150;
      s += axes(px, py, pw, ph, '水平距离', '海拔');
      var pts = c.pts.map(function (p) { return [px + p[0] * pw, py + ph - clamp(p[1] * 0.34 * c.exag, 0, ph)]; });
      s += POLY([[px, py + ph]].concat(pts, [[px + pw, py + ph]]), '#e6f2df', 'none', 0);
      s += curve(pts, GREEN, 2.4);
      s += T(px + pw * 0.7, py + 14, '最高 ' + n(c.max, 0) + 'm', GREEN, 10, 800);
      s += NOTE(36, 254, 470, 54, [
        ['最高海拔', n(c.max, 0) + ' m', GREEN, 11.5],
        ['相对高度', n(c.rel, 0) + ' m（最高−最低）', ORANGE, 11.5],
        ['剖面线位置', '南北 ' + c.pos + '% · 垂直夸张 ' + n(c.exag, 1) + '×', BLUE, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['沿线最高', '' + n(c.max, 0) + ' m，最低 ' + n(c.min, 0) + ' m'],
        ['相对高度', 'ΔH = 最高 − 最低 = ' + n(c.rel, 0) + ' m'],
        ['绘制步骤', '① 画剖面线 ② 读交点海拔 ③ 按水平距离定点 ④ 平滑连线'],
        ['易错', '剖面图横向是水平距离而非直线距离；纵向按垂直比例尺']]);
    }
  });

  /* 10 地球仪上的经纬线 */
  GE({
    id: 'geo-j10', title: '地球仪上的经纬线',
    match: ['地球仪', '经线', '纬线', '赤道', '本初子午线'],
    formula: '经线是连接南北两极的半圆（等长，指示南北）；纬线与赤道平行（圆圈，指示东西）',
    hint: '调「旋转角度」和「显现条数」，观察经纬线逐条出现及形状差异。',
    params: [
      { key: 'spin', label: '地球仪旋转 (°)', min: -90, max: 90, step: 10, def: 20 },
      { key: 'show', label: '显现比例 (%)', min: 20, max: 100, step: 10, def: 80 }
    ],
    calc: function (v) { return { spin: v.spin, show: v.show, cnt: Math.round(v.show / 100 * 12) }; },
    draw: function (v) {
      var c = this.calc(v), cx = 160, cy = 160, R = 92;
      var s = HEAD('地球仪上的经纬线', '地轴与地球仪底座倾斜 66.5°，北极朝上');
      s += sphere3({ cx: cx, cy: cy, R: R, rotLon: c.spin, rotLat: 14, land: true });
      s += AR(cx - 30, cy - 126, cx + 30, cy - 126, PURPLE, 2);
      s += T(cx + 38, cy - 122, '自西向东自转', PURPLE, 10, 700);
      s += NOTE(300, 72, 226, 170, [
        ['经线', '半圆、等长、交于两极、指南北', BLUE, 11],
        ['纬线', '圆圈、不等长、相互平行、指东西', GREEN, 11],
        ['赤道', '最长纬线，0° 纬线，平分南北半球', ORANGE, 11],
        ['本初子午线', '0° 经线，经度的起点', PURPLE, 11],
        ['已显现网格', '约 ' + c.cnt + ' 条 / 共 12 条', GRAY, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['经线', '半圆，所有经线等长，相交于南北两极，指示南北方向'],
        ['纬线', '完整圆圈（除极点），赤道最长、向两极缩短，相互平行，指示东西方向'],
        ['特殊线', '0° 纬线＝赤道；0° 经线＝本初子午线；180° 经线大致为日界线'],
        ['当前视角', '旋转 ' + c.spin + '°，网格显现 ' + c.show + '%']]);
    }
  });

  /* 11 昼夜长短变化 */
  GE({
    id: 'geo-j11', title: '昼夜长短变化',
    match: ['昼夜长短', '昼弧', '夜弧', '夏至', '冬至'],
    formula: '昼长 = 昼弧 / 15°；太阳直射北半球时北半球昼长夜短，纬度越高昼越长',
    hint: '调「日期（直射纬度）」和「观测纬度」，看昼弧/夜弧比例与昼长数值同步变化。',
    params: [
      { key: 'dec', label: '太阳直射纬度 (°)', min: -23.5, max: 23.5, step: 1, def: 23.5 },
      { key: 'lat', label: '观测地纬度 (°N)', min: -66, max: 66, step: 3, def: 40 }
    ],
    calc: function (v) {
      var t = Math.tan(v.dec * RAD) * Math.tan(v.lat * RAD);
      var h0 = clamp(t, -1, 1);
      var dayH = 24 * Math.acos(-h0) / Math.PI;
      return { dec: v.dec, lat: v.lat, day: dayH, night: 24 - dayH, polar: Math.abs(t) > 1 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('昼夜长短变化：昼弧与夜弧', '昼长 = 昼弧度数 ÷ 15°/h；直射北半球 → 北半球昼长夜短');
      var cx = 150, cy = 158, R = 90;
      s += sphere3({ cx: cx, cy: cy, R: R, rotLon: 0, rotLat: 12, sun: [c.dec, 0], land: true,
        pins: [[0, c.lat, RED, 5, '观测地']] });
      /* 纬线圈昼弧/夜弧比例条 */
      var bx = 300, by = 118, bw = 210;
      var frac = c.day / 24;
      s += B(bx, by, bw, 28, '#1d3b6f', '#5a6478', 1, 5);
      s += B(bx, by, bw * frac, 28, '#ffe08a', ORANGE, 1.4, 5);
      s += T(bx + bw * frac / 2, by + 18, '昼弧 ' + n(c.day, 1) + 'h', ORANGE, 10.5, 800, 'middle');
      s += T(bx + bw * (1 + frac) / 2, by + 18, '夜弧 ' + n(c.night, 1) + 'h', '#dbeaff', 10.5, 800, 'middle');
      s += NOTE(300, 66, 226, 42, [['直射 ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '° · 纬度 ' + sgn(c.lat) + n(Math.abs(c.lat), 0) + '°', BLUE, 11]]);
      s += NOTE(300, 164, 226, 88, [
        ['昼长', n(c.day, 2) + ' h', ORANGE, 12],
        ['夜长', n(c.night, 2) + ' h', BLUE],
        ['极昼/极夜', c.polar ? (c.dec * c.lat > 0 ? '出现极昼' : '出现极夜') : '无', RED]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['昼长', '' + n(c.day, 2) + ' h；夜长 ' + n(c.night, 2) + ' h（昼弧 ' + n(c.day * 15, 1) + '°）'],
        ['计算', 'cos H₀ = −tan(直射纬度)·tan(当地纬度)，昼长 = 2H₀/15°'],
        ['规律', '直射点在北半球 → 北半球昼长夜短，纬度越高昼越长；南半球相反'],
        ['极昼极夜', c.polar ? (c.dec * c.lat > 0 ? '当前纬度出现极昼' : '当前纬度出现极夜') : '当前纬度无极昼极夜']]);
    }
  });

  /* 12 太阳直射点移动 */
  GE({
    id: 'geo-j12', title: '太阳直射点移动',
    match: ['太阳直射点', '回归运动', '北回归线', '南回归线', '春分', '秋分'],
    formula: 'δ ≈ 23.5°·sin(360°·(日期序号−80)/365)，直射点在南北回归线间一年往返一次',
    hint: '拖「日期序号」，看直射点沿经线往返及四个关键节气位置。',
    params: [
      { key: 'doy', label: '日期序号 (1=1月1日)', min: 1, max: 365, step: 5, def: 172 },
      { key: 'spin', label: '地球视角 (°)', min: -40, max: 40, step: 10, def: 0 }
    ],
    calc: function (v) {
      var dec = 23.5 * Math.sin(TAU * (v.doy - 80) / 365);
      var term = v.doy < 80 ? '冬至→春分' : v.doy < 172 ? '春分→夏至' : v.doy < 265 ? '夏至→秋分' : v.doy < 355 ? '秋分→冬至' : '冬至前后';
      return { dec: dec, doy: v.doy, term: term, spin: v.spin };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('太阳直射点的周年回归运动', '春分赤道 → 夏至北回归线 → 秋分赤道 → 冬至南回归线');
      var cx = 145, cy = 158, R = 88;
      s += sphere3({ cx: cx, cy: cy, R: R, rotLon: c.spin, rotLat: 0, sun: [c.dec, 0], land: true,
        pins: [[0, c.dec, RED, 5.5, '直射点']] });
      [-23.5, 0, 23.5].forEach(function (la) {
        var yy = cy - R * Math.sin(la * RAD);
        s += L(cx - R, yy, cx + R, yy, la === 0 ? ORANGE : BLUE, 1, true);
      });
      /* 右侧年变化曲线 */
      var px = 300, py = 82, pw = 210, ph = 150;
      s += axes(px, py, pw, ph, '日期', '直射纬度');
      var pts = [];
      for (var k = 0; k <= 72; k++) {
        var dd = 1 + 364 * k / 72;
        pts.push([px + (dd - 1) / 364 * pw, py + ph / 2 - 23.5 * Math.sin(TAU * (dd - 80) / 365) / 30 * ph * 0.72]);
      }
      s += L(px, py + ph / 2, px + pw, py + ph / 2, '#c3cad6', 1, true);
      s += curve(pts, ORANGE, 2.2);
      var qx = px + (c.doy - 1) / 364 * pw, qy = py + ph / 2 - c.dec / 30 * ph * 0.72;
      s += C(qx, qy, 5, RED, '#fff', 1.4) + T(clamp(qx + 7, px, px + pw - 70), qy - 8, sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', RED, 9.5, 800);
      s += NOTE(36, 260, 470, 50, [
        ['日期序号', '第 ' + c.doy + ' 天（' + c.term + '）', ORANGE, 11.5],
        ['直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°（最大 ±23.5°）', RED, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['直射纬度', 'δ = 23.5°·sin[360°(d−80)/365] = ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°'],
        ['所处时段', c.term],
        ['四个节点', '3/21 前后赤道 → 6/22 北回归线 → 9/23 赤道 → 12/22 南回归线'],
        ['移动速度', '约每月 8°，回归线处折返（并非匀速）']]);
    }
  });

  /* 13 七大洲四大洋分布 */
  GE({
    id: 'geo-j13', title: '七大洲四大洋分布',
    match: ['七大洲', '四大洋', '大洲大洋', '世界海陆分布'],
    formula: '地球表面约 71% 是海洋、29% 是陆地；七大洲、四大洋',
    hint: '拖「观察经度」，转动地球查看各大洲与四大洋；陆地面积小于海洋。',
    params: [
      { key: 'lon', label: '观察中心经度 (°)', min: -180, max: 180, step: 15, def: 60 },
      { key: 'lat', label: '观察纬度 (°)', min: -45, max: 45, step: 15, def: 15 }
    ],
    calc: function (v) { return { lon: v.lon, lat: v.lat, land: 29, sea: 71 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('七大洲与四大洋分布', '海洋约 71%，陆地约 29%：「七分海洋，三分陆地」');
      s += sphere3({ cx: 160, cy: 160, R: 94, rotLon: c.lon, rotLat: c.lat, land: true });
      var pins = [[105, 35, RED, 4, '亚洲'], [20, 5, GREEN, 4, '非洲'], [10, 50, BLUE, 4, '欧洲'],
        [-60, -15, ORANGE, 4, '南美洲'], [-100, 40, PURPLE, 4, '北美洲'], [135, -25, TEAL, 4, '大洋洲'],
        [40, -80, GRAY, 4, '南极洲']];
      pins.forEach(function (q) {
        var p = sph(q[0], q[1], c.lon, c.lat, 160, 160, 94);
        if (p[2] > 0.12) s += C(p[0], p[1], q[3], q[2], '#fff', 1) + T(p[0] + 7, p[1] - 4, q[4], q[2], 9.8, 800);
      });
      s += NOTE(300, 70, 226, 178, [
        ['四大洋', '太平洋 · 大西洋', BLUE, 11.5],
        ['', '印度洋 · 北冰洋', BLUE, 11.5],
        ['面积最大/最小', '太平洋最大，北冰洋最小', GREEN, 11],
        ['海陆比例', '海洋 71% : 陆地 29%', ORANGE, 11],
        ['视角中心', n(c.lon, 0) + '°, ' + n(c.lat, 0) + '°', GRAY, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['海陆比例', '海洋 约 71%、陆地 约 29%'],
        ['七大洲', '亚洲、欧洲、非洲、北美洲、南美洲、大洋洲、南极洲'],
        ['四大洋', '太平洋（最大最深）、大西洋、印度洋、北冰洋（最小最浅）'],
        ['当前视角', '中心 ' + n(c.lon, 0) + '° 经线，纬度 ' + n(c.lat, 0) + '°']]);
    }
  });

  /* 14 大陆漂移假说 */
  GE({
    id: 'geo-j14', title: '大陆漂移假说',
    match: ['大陆漂移', '泛大陆', '魏格纳', '大西洋扩张'],
    formula: '约 2 亿年前泛大陆分裂漂移，大西洋逐渐扩张，两岸轮廓与地层古生物可拼合',
    hint: '拖「地质年代」，看泛大陆分离和各大洲漂移到今天位置；证据包括轮廓、地层、古生物。',
    params: [
      { key: 'mya', label: '距今 (百万年)', min: 0, max: 200, step: 10, def: 100 }
    ],
    calc: function (v) {
      var p = clamp(1 - v.mya / 200, 0, 1);
      return { mya: v.mya, p: p, atlantic: n(0 + p * 5000, 0) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('大陆漂移假说：从泛大陆到现代海陆', '魏格纳依据大西洋两岸轮廓、地层与古生物化石提出');
      var cx = 175, cy = 160, k = 0.62;
      var blocks = [
        { name: '南美', dx: -96, dy: 34, ax: -60, ay: -20, fill: '#d8efd2' },
        { name: '非洲', dx: -10, dy: 22, ax: 20, ay: 5, fill: '#ffe6a8' },
        { name: '北美', dx: -112, dy: -44, ax: -100, ay: 42, fill: '#dbeaff' },
        { name: '欧亚', dx: 30, dy: -46, ax: 85, ay: 48, fill: '#fdeaea' },
        { name: '印度', dx: 52, dy: 46, ax: 78, ay: 20, fill: '#f3e8ff' },
        { name: '澳洲', dx: 116, dy: 74, ax: 135, ay: -25, fill: '#e6f2df' },
        { name: '南极', dx: 8, dy: 98, ax: 0, ay: -78, fill: '#eef2f8' }
      ];
      s += B(30, 62, 290, 190, '#cfe6fc', '#8a94a6', 1.2, 6);
      blocks.forEach(function (b) {
        var lon = b.dx * c.p + b.ax * (1 - c.p);
        var lat = b.dy * c.p + b.ay * (1 - c.p);
        var x = clamp(cx + lon * k, 45, 300), y = clamp(cy - lat * 1.25, 80, 238);
        s += EL(x, y, 26, 19, b.fill, GRAY, 1.3) + T(x, y + 3, b.name, GRAY, 9, 800, 'middle');
      });
      if (c.mya < 200) s += AR(cx - 44, cy + 4, cx - 8, cy + 4, ORANGE, 2.2);
      s += NOTE(330, 68, 196, 184, [
        ['距今', n(c.mya, 0) + ' 百万年', ORANGE, 12],
        ['拼合程度', n(c.p * 100, 0) + '%（现代位置）', BLUE],
        ['大西洋宽度', '约 ' + c.atlantic + ' km', GREEN],
        ['主要证据', '海岸线吻合、地层相似、古生物化石相同、古冰川痕迹', GRAY, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['地质年代', '距今 ' + n(c.mya, 0) + ' 百万年；约 200 Ma 为泛大陆，之后逐渐分裂'],
        ['漂移进度', '达到现代位置的约 ' + n(c.p * 100, 0) + '%'],
        ['证据', '大西洋两岸轮廓吻合、地层与化石（中龙、舌羊齿）相似、古冰川遗迹'],
        ['动力', '现代板块构造学说认为漂移由地幔物质对流驱动']]);
    }
  });

  /* 15 板块运动与火山地震 */
  GE({
    id: 'geo-j15', title: '板块运动与火山地震',
    match: ['板块', '火山', '地震', '板块边界', '环太平洋'],
    formula: '板块内部较稳定，交界处地壳活跃；碰撞挤压形成山脉与地震，张裂形成裂谷与岩浆活动',
    hint: '切换「边界类型」，看挤压/张裂的岩层变形与火山地震分布；易错：地震并非只发生在板块内部。',
    params: [
      { key: 'kind', label: '边界类型', type: 'toggle', def: 0, options: ['碰撞挤压', '张裂分离'] },
      { key: 'amp', label: '运动强度', min: 10, max: 100, step: 10, def: 60 }
    ],
    calc: function (v) {
      return { kind: v.kind ? '张裂分离' : '碰撞挤压', amp: v.amp,
        landform: v.kind ? '裂谷 / 海岭（海洋）' : '山脉 / 海沟（陆陆/陆洋）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('板块运动与火山地震', '板块交界处地壳活跃，多火山、地震）；内部相对稳定');
      var d = c.amp * 0.45, x = 60, y = 210;
      if (c.kind) {
        s += POLY([[x, y], [220 - d, y], [220, y + 42], [x, y + 42]], '#d8efd2', GREEN, 1.5);
        s += POLY([[320 + d, y], [480, y], [480, y + 42], [320, y + 42]], '#d8efd2', GREEN, 1.5);
        s += POLY([[220 - d, y], [220, y + 42], [320, y + 42], [320 + d, y]], '#ffe0a8', ORANGE, 1.5);
        s += AR(180, 170, 220 - d, 170, BLUE, 2.4) + AR(360, 170, 320 + d, 170, BLUE, 2.4);
        s += AR(270, 240, 270, 195, ORANGE, 2.4);
        s += T(270, 112, '岩浆上涌 → 海岭 / 裂谷', ORANGE, 11, 800, 'middle');
      } else {
        s += POLY([[x, y], [230 - d * 0.5, y], [250, y - d * 0.9], [270 + d * 0.5, y], [480, y], [480, y + 42], [x, y + 42]], '#d8efd2', GREEN, 1.5);
        s += AR(170, 168, 225 - d * 0.5, 168, BLUE, 2.4) + AR(370, 168, 315 + d * 0.5, 168, BLUE, 2.4);
        s += C(270, y - d * 0.9 - 10, 9, RED, '#fff', 1.4) + T(270, y - d * 0.9 - 22, '火山', RED, 10, 800, 'middle');
        s += T(270, 106, '碰撞隆起 → 高大山脉', ORANGE, 11, 800, 'middle');
      }
      s += NOTE(36, 258, 468, 52, [
        ['边界类型', c.kind, BLUE, 11.5],
        ['典型地貌', c.landform, GREEN, 11.5],
        ['易错', '板块「内部」较稳定，火山地震集中在「交界地带」', RED, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['边界类型', '' + c.kind + '，运动强度 ' + c.amp],
        ['形成地貌', c.landform],
        ['分布规律', '环太平洋、地中海—喜马拉雅两大火山地震带位于板块交界处'],
        ['易错', '张裂在陆地上形成裂谷（如东非大裂谷），在海洋中形成海岭（如大西洋中脊）']]);
    }
  });

  /* 16 海陆变迁 */
  GE({
    id: 'geo-j16', title: '海陆变迁',
    match: ['海陆变迁', '沧海桑田', '地壳变动', '海平面升降'],
    formula: '地壳上升/下降、海平面升降与人类活动使海陆不断变迁；喜马拉雅山发现海洋化石为证据',
    hint: '调「地壳抬升量」看海底沉积岩层抬升成山地；负值为地壳下沉、海水入侵。',
    params: [{ key: 'uplift', label: '地壳抬升 (km)', min: -3, max: 6, step: 0.5, def: 4 }],
    calc: function (v) { return { u: v.uplift, sea: v.uplift > 0 ? '退去成陆地' : '入侵成海洋', h: 160 - v.uplift * 18 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('海陆变迁：地壳升降与海平面变化', '喜马拉雅山岩层中的海洋生物化石是「沧海桑田」的直接证据');
      var y = clamp(c.h, 68, 232);
      s += B(34, 66, 280, 176, '#eef6ff', '#c3cad6', 1.2, 5);
      s += B(34, y, 280, 242 - y, '#e9dfc9', BROWN, 1.5, 0);
      for (var k = 0; k < 3; k++) s += L(38, y + 16 + k * 16, 310, y + 16 + k * 16, '#b8a27a', 1, true);
      s += C(130, y + 12, 5, RED, '#fff', 1) + T(140, y + 15, '海洋生物化石', RED, 9.5, 700);
      s += AR(300, 200, 300, clamp(y - 6, 70, 220), c.u >= 0 ? ORANGE : BLUE, 2.4);
      s += T(260, 82, c.u >= 0 ? '地壳抬升 ↑' : '地壳下沉 ↓', c.u >= 0 ? ORANGE : BLUE, 10.5, 800);
      s += NOTE(330, 68, 196, 174, [
        ['抬升量', sgn(c.u) + n(Math.abs(c.u), 1) + ' km', ORANGE, 12],
        ['海陆变化', c.sea, BLUE],
        ['主要成因', '地壳运动、海平面升降', GRAY],
        ['证据', '高山海洋化石、海底古河道', GREEN]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['地壳抬升', '' + sgn(c.u) + n(Math.abs(c.u), 1) + ' km → ' + c.sea],
        ['三大成因', '① 地壳变动 ② 海平面升降 ③ 人类活动（填海造陆）'],
        ['证据', '喜马拉雅山海洋生物化石、台湾海峡海底古森林遗迹'],
        ['易错', '「沧海桑田」主要是地壳运动和海平面变化，不是大陆漂移单独造成']]);
    }
  });

  /* 17 海底地形 */
  GE({
    id: 'geo-j17', title: '海底地形',
    match: ['海底地形', '大陆架', '大陆坡', '海沟', '洋盆', '海岭'],
    formula: '由近岸向深海依次为：大陆架 → 大陆坡 → 洋盆（海岭、海沟）',
    hint: '调「离岸距离」沿剖面移动标记，读出所处海底地形及深度。',
    params: [{ key: 'dist', label: '离岸距离 (km)', min: 0, max: 4000, step: 100, def: 800 }],
    calc: function (v) {
      var d = v.dist, depth;
      if (d < 200) depth = 0.05 * d;
      else if (d < 600) depth = 10 + (d - 200) * 0.85;
      else if (d < 1700 && d > 1400) depth = 350 - Math.sin((d - 1400) / 300 * Math.PI) * 400;
      else depth = 350 + 30 * Math.sin((d - 600) / 500);
      var zone = d < 200 ? '大陆架（浅，<200m）' : d < 600 ? '大陆坡（陡）' :
        (d >= 1400 && d <= 1700) ? '海沟（最深）' : d >= 2500 && d <= 2800 ? '海岭（岩浆上涌）' : '洋盆（深海平原）';
      return { d: d, depth: Math.max(3, depth), zone: zone };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('海底地形剖面', '大陆架浅且富含资源；海沟是最深处，海岭位于大洋中部');
      var x = 36, y0 = 92, w = 470, pts = [];
      for (var k = 0; k <= 80; k++) {
        var d = k / 80 * 4000, q = this.calc({ dist: d });
        var yy = y0 + clamp(q.depth / 700 * 165, 0, 165);
        if (d >= 2500 && d <= 2800) yy -= 34 * Math.sin((d - 2500) / 300 * Math.PI);
        pts.push([x + k / 80 * w, yy]);
      }
      s += POLY([[x, y0]].concat(pts, [[x + w, y0]]), '#d9ecff', 'none', 0);
      s += POLY(pts.concat([[x + w, 258], [x, 258]]), '#e9dfc9', BROWN, 1.4);
      s += curve(pts, BROWN, 2);
      s += T(x + 48, y0 + 16, '大陆架', BLUE, 9.5, 800) + T(x + 138, y0 + 16, '大陆坡', BLUE, 9.5, 800);
      s += T(x + 265, y0 + 16, '洋盆', BLUE, 9.5, 800) + T(x + 360, y0 + 16, '海岭', BLUE, 9.5, 800);
      var px = x + c.d / 4000 * w, py = y0 + clamp(c.depth / 700 * 165, 0, 165);
      s += C(px, py, 5, RED, '#fff', 1.4) + T(clamp(px - 60, 40, 400), py - 12, c.zone, RED, 10, 800);
      s += NOTE(36, 264, 470, 46, [['离岸 ' + n(c.d, 0) + ' km · 深度约 ' + n(c.depth, 0) + ' m · ' + c.zone, ORANGE, 11.5]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前位置', '' + c.zone + '，离岸 ' + n(c.d, 0) + ' km，深度约 ' + n(c.depth, 0) + ' m'],
        ['大陆架', '大陆向海洋自然延伸的浅海部分，水深一般 不超过 200 m，渔业与油气资源丰富'],
        ['海沟', '海洋最深处（马里亚纳海沟 > 11000 m），位于大陆板块与大洋板块碰撞边界'],
        ['海岭', '大洋中部岩浆上涌冷凝形成新地壳，是板块张裂边界']]);
    }
  });

  /* 18 大洲分界线 */
  GE({
    id: 'geo-j18', title: '大洲分界线',
    match: ['大洲分界线', '苏伊士运河', '巴拿马运河', '白令海峡', '乌拉尔山'],
    formula: '亚欧：乌拉尔山—乌拉尔河—里海—大高加索—黑海—土耳其海峡；亚非：苏伊士运河；南北美：巴拿马运河',
    hint: '点选分界线，地球高亮其位置并显示分隔的两个大洲；易错：格陵兰岛属北美洲。',
    params: [{ key: 'line', label: '分界线', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['亚/欧', '亚/非', '南/北美', '亚/北美', '南美/南极'][Math.round(v)]; } }],
    calc: function (v) {
      var L = [
        { name: '亚欧分界', detail: '乌拉尔山—乌拉尔河—里海—大高加索山—黑海—土耳其海峡', lon: 55, lat: 48 },
        { name: '亚非分界', detail: '苏伊士运河—红海—曼德海峡', lon: 33, lat: 28 },
        { name: '南北美洲分界', detail: '巴拿马运河', lon: -80, lat: 9 },
        { name: '亚北美洲分界', detail: '白令海峡', lon: -169, lat: 66 },
        { name: '南美洲与南极洲分界', detail: '德雷克海峡', lon: -65, lat: -60 }
      ];
      return L[Math.round(clamp(v.line, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('大洲分界线', '常考：苏伊士运河（亚非）、巴拿马运河（南北美）、白令海峡（亚北美）');
      s += sphere3({ cx: 155, cy: 158, R: 92, rotLon: c.lon, rotLat: clamp(c.lat * 0.5, -30, 30), land: true,
        pins: [[c.lon, c.lat, RED, 5.5, c.name]] });
      s += NOTE(300, 72, 226, 172, [
        ['当前分界', c.name, RED, 12],
        ['具体界线', c.detail, BLUE, 10.2],
        ['易错 1', '格陵兰岛属北美洲，不属欧洲', ORANGE, 10],
        ['易错 2', '土耳其海峡沟通黑海与地中海', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前分界线', '' + c.name + '：' + c.detail],
        ['亚欧', '乌拉尔山—乌拉尔河—里海—大高加索山—黑海—土耳其海峡'],
        ['亚非', '苏伊士运河（沟通地中海与红海，缩短亚欧航程）'],
        ['易错', '格陵兰岛属北美洲；阿拉伯半岛属亚洲；澳大利亚大陆属大洋洲']]);
    }
  });

  /* 19 板块碰撞与张裂 */
  GE({
    id: 'geo-j19', title: '板块碰撞与张裂',
    match: ['板块碰撞', '板块张裂', '陆陆碰撞', '陆洋碰撞', '海沟', '造山带'],
    formula: '陆陆碰撞→高大山脉；陆洋碰撞→海沟＋岛弧/海岸山脉；张裂→裂谷或海岭',
    hint: '切换「碰撞类型」观察岩层俯冲与隆起方向；易错：大洋板块密度大，俯冲到大陆板块之下。',
    params: [
      { key: 'kind', label: '运动类型', type: 'toggle', def: 0, options: ['碰撞挤压', '张裂分离'] },
      { key: 'subd', label: '陆洋俯冲', type: 'toggle', def: 0, options: ['陆陆碰撞', '陆洋碰撞'] }
    ],
    calc: function (v) {
      return { kind: v.kind ? '张裂' : '碰撞', subd: v.subd,
        result: v.kind ? '裂谷/海岭' : (v.subd ? '海沟＋海岸山脉/岛弧' : '高大褶皱山脉（如喜马拉雅山）') };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('板块碰撞与张裂剖面', '大洋板块密度大、位置低，碰撞时俯冲到大陆板块之下形成海沟');
      if (c.kind === '张裂') {
        s += POLY([[36, 170], [210, 170], [270, 212], [330, 170], [504, 170], [504, 232], [36, 232]], '#d8efd2', GREEN, 1.5);
        s += POLY([[210, 170], [270, 212], [330, 170], [270, 150]], '#ffe0a8', ORANGE, 1.5);
        s += AR(140, 145, 205, 145, BLUE, 2.4) + AR(400, 145, 335, 145, BLUE, 2.4);
        s += AR(270, 228, 270, 164, ORANGE, 2.4) + T(270, 108, '岩浆上涌 → 裂谷 / 海岭', ORANGE, 11, 800, 'middle');
      } else if (c.subd) {
        s += POLY([[36, 166], [280, 166], [280, 232], [36, 232]], '#d8efd2', GREEN, 1.5);
        s += POLY([[280, 198], [504, 198], [504, 232], [280, 232]], '#dbeaff', BLUE, 1.5);
        s += POLY([[280, 166], [330, 152], [360, 166], [504, 198], [504, 232], [280, 232]], '#e9dfc9', BROWN, 1.4);
        s += AR(180, 140, 260, 140, BLUE, 2.4) + AR(460, 172, 330, 172, BLUE, 2.4);
        s += AR(330, 178, 270, 216, ORANGE, 2.4);
        s += T(250, 244, '海沟', RED, 10.5, 800, 'middle') + T(325, 132, '海岸山脉 / 岛弧', ORANGE, 10.5, 800, 'middle');
      } else {
        s += POLY([[36, 182], [190, 182], [270, 112], [350, 182], [504, 182], [504, 232], [36, 232]], '#d8efd2', GREEN, 1.5);
        s += AR(140, 156, 205, 156, BLUE, 2.4) + AR(400, 156, 335, 156, BLUE, 2.4);
        s += T(270, 96, '褶皱隆起 → 喜马拉雅山式山脉', ORANGE, 11, 800, 'middle');
      }
      s += NOTE(36, 262, 470, 48, [
        ['当前类型', c.kind + (c.kind === '碰撞' ? (c.subd ? '（陆洋）' : '（陆陆）') : ''), BLUE, 11.5],
        ['形成地貌', c.result, GREEN, 11.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['运动类型', '' + c.kind + ' → ' + c.result],
        ['陆陆碰撞', '印度洋板块与亚欧板块碰撞隆起喜马拉雅山脉'],
        ['陆洋碰撞', '大洋板块俯冲到大陆板块之下，形成海沟（马里亚纳海沟）与岛弧'],
        ['张裂', '陆地形成东非大裂谷，海洋形成大西洋中脊']]);
    }
  });

  /* 20 世界主要地震带 */
  GE({
    id: 'geo-j20', title: '世界主要地震带',
    match: ['地震带', '环太平洋', '地中海喜马拉雅', '震源', '震中'],
    formula: '两大地震带：环太平洋地震带、地中海—喜马拉雅地震带，均与板块交界重合',
    hint: '切换「地震带」看全球震点闪烁分布；易错：震中是地表投影点，震源在地下。',
    params: [
      { key: 'belt', label: '地震带', type: 'toggle', def: 0, options: ['环太平洋', '地中海—喜马拉雅'] },
      { key: 't', label: '时间相位', min: 0, max: 10, step: 1, def: 4 }
    ],
    calc: function (v) { return { belt: v.belt ? '地中海—喜马拉雅' : '环太平洋', t: v.t }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('世界主要地震带', '地震带与板块边界高度一致：环太平洋、地中海—喜马拉雅');
      var pts = c.belt === '环太平洋' ?
        [[-150, 60], [-125, 45], [-105, 20], [-80, 0], [-72, -30], [-75, -50],
          [160, -45], [150, -20], [145, 10], [140, 35], [160, 55], [-170, 52]] :
        [[-10, 36], [15, 38], [35, 38], [50, 32], [70, 30], [90, 28], [105, 25], [125, 24]];
      s += sphere3({ cx: 160, cy: 158, R: 92, rotLon: c.belt === '环太平洋' ? -140 : 55, rotLat: 12, land: true,
        pins: pts.map(function (p, i) { return [p[0], p[1], (i + c.t) % 3 === 0 ? RED : ORANGE, 3.5]; }) });
      s += NOTE(300, 70, 226, 176, [
        ['当前地震带', c.belt, RED, 11.5],
        ['环太平洋', '约占全球地震 80%，最活跃', ORANGE, 10.5],
        ['地中海—喜马拉雅', '横贯亚欧大陆南部', ORANGE, 10.5],
        ['易错', '震源在地下，震中是其正上方地表点', BLUE, 10],
        ['震级 vs 烈度', '一次地震只有一个震级，烈度随地点而变', BLUE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前地震带', '' + c.belt + ''],
        ['两大地震带', '环太平洋地震带、地中海—喜马拉雅地震带'],
        ['概念辨析', '震源＝地下断裂起始点；震中＝震源正上方地表点；震中距＝地表到震中的距离'],
        ['易错', '一次地震只有一个震级，但不同地点烈度不同；震源越浅、震中距越小，烈度通常越大']]);
    }
  });

  /* 21 锋面过境天气变化 */
  GE({
    id: 'geo-j21', title: '锋面过境天气变化',
    match: ['冷锋', '暖锋', '准静止锋', '锋面', '过境天气'],
    formula: '冷锋：冷气团主动插入暖气团下方，锋后降水、过境后降温升压转晴；暖锋：锋前降水、过境后升温降压',
    hint: '切「锋面类型」并调「推进距离」，看雨区位置与气压/气温曲线；易错：冷锋雨区主要在锋后。',
    params: [
      { key: 'kind', label: '锋面类型', type: 'toggle', def: 0, options: ['冷锋', '暖锋'] },
      { key: 'x', label: '锋面推进位置', min: 0, max: 100, step: 5, def: 50 }
    ],
    calc: function (v) {
      var cold = !v.kind;
      return { cold: cold, name: cold ? '冷锋' : '暖锋', x: v.x,
        rain: cold ? '锋后（冷气团一侧）' : '锋前（冷气团一侧）',
        after: cold ? '气温↓ 气压↑ 转晴' : '气温↑ 气压↓ 转晴' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('锋面过境天气变化', '无论冷暖锋，降水总是落在「冷气团」一侧：冷锋锋后、暖锋锋前');
      var fx = 70 + c.x / 100 * 290;
      s += B(36, 68, 468, 158, '#f7f9fc', '#c3cad6', 1.2, 5);
      if (c.cold) {
        s += POLY([[36, 118], [fx, 118], [fx + 56, 226], [36, 226]], '#dbeaff', BLUE, 1.2);
        s += AR(60, 196, fx - 8, 196, BLUE, 2.6) + T(64, 186, '冷气团（主动推进）', BLUE, 10, 800);
        s += T(fx + 70, 100, '暖气团（被迫抬升）', ORANGE, 10, 800);
        s += POLY([[fx, 118], [fx - 70, 118], [fx - 110, 226], [fx + 56, 226]], 'rgba(47,111,237,.16)', 'none', 0);
        s += AR(fx + 20, 160, fx - 36, 100, ORANGE, 2.2);
        s += T(fx - 60, 142, '雨区', BLUE, 10.5, 800, 'middle');
      } else {
        s += POLY([[fx, 118], [504, 118], [504, 226], [fx - 60, 226]], '#dbeaff', BLUE, 1.2);
        s += AR(480, 196, fx + 12, 196, BLUE, 2.2) + T(360, 186, '冷气团（被动后退）', BLUE, 10, 800);
        s += AR(60, 170, fx - 30, 140, ORANGE, 2.6) + T(58, 152, '暖气团主动爬升', ORANGE, 10, 800);
        s += POLY([[fx, 118], [fx + 80, 118], [fx + 120, 226], [fx - 60, 226]], 'rgba(47,111,237,.16)', 'none', 0);
        s += T(fx + 66, 142, '雨区', BLUE, 10.5, 800, 'middle');
      }
      s += NOTE(36, 236, 468, 74, [
        ['锋面', c.name + ' · 推进 ' + c.x + '%', ORANGE, 11.5],
        ['降水位置', c.rain, BLUE, 11],
        ['过境后天气', c.after, GREEN, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['锋面类型', '' + c.name + '，推进至 ' + c.x + '%'],
        ['降水位置', '' + c.rain + '（锋面总向冷气团一侧倾斜，降水也在冷气团一侧）'],
        ['过境前后', '过境时阴雨/大风/降温；过境后 ' + c.after],
        ['易错', '冷锋降水在锋后、暖锋降水在锋前；准静止锋（如江淮梅雨）降水持续时间最长']]);
    }
  });

  /* 22 气旋反气旋 */
  GE({
    id: 'geo-j22', title: '气旋与反气旋',
    match: ['气旋', '反气旋', '低压', '高压', '气旋风向'],
    formula: '北半球气旋逆时针辐合上升（阴雨），反气旋顺时针辐散下沉（晴朗）；南半球相反',
    hint: '切换「气压系统」与「半球」，看水平气流箭头方向与垂直气流；易错：南半球方向相反。',
    params: [
      { key: 'kind', label: '气压系统', type: 'toggle', def: 0, options: ['气旋（低压）', '反气旋（高压）'] },
      { key: 'hemi', label: '半球', type: 'toggle', def: 0, options: ['北半球', '南半球'] }
    ],
    calc: function (v) {
      var low = !v.kind, north = !v.hemi;
      var spin = north ? (low ? '逆时针' : '顺时针') : (low ? '顺时针' : '逆时针');
      return { low: low, north: north, name: low ? '气旋（低压）' : '反气旋（高压）', spin: spin,
        vert: low ? '中心气流上升 → 多阴雨' : '中心气流下沉 → 多晴朗' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('气旋与反气旋：水平与垂直气流', '北半球：低逆高顺；南半球：低顺高逆（北逆南顺只适用于气旋）');
      var cx = 155, cy = 164, R = 78;
      var dir = (c.spin === '顺时针') ? 1 : -1;
      for (var k = 0; k < 8; k++) {
        var a = k * TAU / 8;
        var r0 = R, r1 = R * 0.34;
        var a1 = a + dir * 0.7;
        var x1 = cx + r0 * Math.cos(a), y1 = cy + r0 * Math.sin(a);
        var x2 = cx + r1 * Math.cos(a1), y2 = cy + r1 * Math.sin(a1);
        if (c.low) s += AR(x1, y1, x2, y2, BLUE, 2.2);
        else s += AR(x2, y2, x1, y1, ORANGE, 2.2);
      }
      s += C(cx, cy, 26, c.low ? '#dbeaff' : '#ffe6c8', c.low ? BLUE : ORANGE, 1.8);
      s += T(cx, cy + 4, c.low ? '低' : '高', c.low ? BLUE : ORANGE, 15, 800, 'middle');
      /* 侧视垂直气流 */
      s += L(310, 224, 500, 224, GRAY, 2);
      if (c.low) {
        s += AR(370, 218, 370, 104, BLUE, 2.4) + AR(440, 218, 370, 104, BLUE, 2, true);
        s += C(370, 96, 20, 'rgba(90,130,200,.28)', BLUE, 1) + T(370, 82, '上升→云雨', BLUE, 10, 800, 'middle');
      } else {
        s += AR(370, 104, 370, 218, ORANGE, 2.4) + AR(370, 104, 440, 218, ORANGE, 2, true);
        s += T(370, 86, '下沉→晴朗', ORANGE, 10, 800, 'middle');
      }
      s += NOTE(300, 242, 226, 68, [
        ['系统 / 半球', c.name + ' · ' + (c.north ? '北' : '南') + '半球', ORANGE, 11],
        ['水平气流', c.spin + (c.low ? '辐合' : '辐散'), BLUE, 11],
        ['天气', c.vert, GREEN, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['气压系统', '' + c.name + '（' + (c.north ? '北' : '南') + '半球）'],
        ['水平气流', c.spin + (c.low ? '辐合' : '辐散')],
        ['垂直气流与天气', c.vert],
        ['记忆口诀', '北半球：气旋逆时针、反气旋顺时针；南半球全部反向；台风是强烈发展的热带气旋']]);
    }
  });

  /* 23 气温日变化与年变化 */
  GE({
    id: 'geo-j23', title: '气温日变化与年变化',
    match: ['气温日较差', '气温年较差', '最高气温', '最低气温'],
    formula: '日最高约 14 时、最低约日出前后；北半球陆地上 7 月最高、1 月最低，海洋滞后 1 个月',
    hint: '切换「日变化/年变化」并调「幅度」，读极值时刻与较差；易错：最高气温不是正午 12 时。',
    params: [
      { key: 'mode', label: '变化周期', type: 'toggle', def: 0, options: ['日变化', '年变化'] },
      { key: 'amp', label: '变化幅度 (°C)', min: 4, max: 20, step: 2, def: 10 }
    ],
    calc: function (v) {
      var daily = !v.mode;
      return { daily: daily, amp: v.amp, maxT: daily ? '约 14:00' : '7 月（陆）/ 8 月（海）',
        minT: daily ? '日出前后' : '1 月（陆）/ 2 月（海）', range: 2 * v.amp };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('气温的日变化与年变化', '日较差 = 日最高 − 日最低；年较差 = 最热月均温 − 最冷月均温');
      var x = 52, y = 76, w = 420, h = 152;
      s += axes(x, y, w, h, c.daily ? '时刻/h' : '月份', '气温/℃');
      var pts = [], k, val, yy;
      for (k = 0; k <= 48; k++) {
        var t = k / 48;
        val = c.daily ? -Math.cos(TAU * (t - 0.25)) * c.amp : -Math.cos(TAU * (t - 0.5)) * c.amp;
        pts.push([x + t * w, y + h / 2 - val / 22 * h * 0.42]);
      }
      s += L(x, y + h / 2, x + w, y + h / 2, '#c3cad6', 1, true);
      s += curve(pts, ORANGE, 2.6);
      var xm = x + (c.daily ? 14 / 24 : 6.5 / 12) * w, xn = x + (c.daily ? 5.5 / 24 : 0.5 / 12) * w;
      s += C(xm, y + h / 2 - c.amp / 22 * h * 0.42, 4.5, RED, '#fff', 1.2) + T(xm, y + 22, '最高：' + c.maxT, RED, 10, 800, 'middle');
      s += C(xn, y + h / 2 + c.amp / 22 * h * 0.42, 4.5, BLUE, '#fff', 1.2) + T(xn + 30, y + h - 10, '最低：' + c.minT, BLUE, 10, 800);
      s += NOTE(36, 248, 470, 60, [
        ['周期', c.daily ? '日变化' : '年变化', ORANGE, 11.5],
        ['较差', c.range + ' ℃（2 × 振幅 ' + c.amp + ' ℃）', BLUE, 11.5],
        ['易错', '日最高在约 14 时（地面辐射滞后于太阳辐射），并非正午 12 时', RED, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['周期与较差', (c.daily ? '日' : '年') + '较差 = ' + c.range + ' ℃'],
        ['最高值', c.maxT + '；最低值：' + c.minT],
        ['成因', '太阳辐射先加热地面，地面再以长波辐射加热大气，因此气温极值滞后'],
        ['海陆差异', '陆地比热容小 → 升温降温快、较差大；海洋相反，最高/最低月比陆地晚 1 个月']]);
    }
  });

  /* 24 降水类型形成 */
  GE({
    id: 'geo-j24', title: '降水类型形成',
    match: ['对流雨', '地形雨', '锋面雨', '台风雨', '降水类型'],
    formula: '空气上升冷却凝结致雨：对流雨、地形雨、锋面雨、台风雨',
    hint: '切换「降水类型」，看气流抬升方式、雨区位置与典型分布。',
    params: [{ key: 'kind', label: '降水类型', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['对流雨', '地形雨', '锋面雨', '台风雨'][Math.round(v)]; } }],
    calc: function (v) {
      var t = [
        { name: '对流雨', how: '近地面受热强烈上升', where: '赤道地区、夏季午后' },
        { name: '地形雨', how: '湿润气流遇山地迎风坡抬升', where: '山地迎风坡多雨、背风坡少雨' },
        { name: '锋面雨', how: '冷暖气流相遇，暖空气被抬升', where: '我国东部季风区主要降水类型' },
        { name: '台风雨', how: '台风中心气流强烈旋转上升', where: '东南沿海夏秋季节' }
      ];
      return t[Math.round(clamp(v.kind, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.kind, 0, 3)), s = HEAD('降水类型：气流如何被抬升', c.name + ' — ' + c.how);
      s += L(36, 226, 504, 226, GRAY, 2);
      if (k === 0) {
        s += B(36, 66, 468, 158, '#fff7ec', '#f4d6b0', 1, 5);
        s += AR(180, 216, 180, 108, ORANGE, 2.6) + AR(360, 216, 360, 108, ORANGE, 2.6);
        s += C(180, 92, 24, '#e6edf8', BLUE, 1.2) + C(360, 92, 24, '#e6edf8', BLUE, 1.2);
        [[180, 122], [360, 122], [150, 150], [330, 150], [210, 155], [390, 155]].forEach(function (p) {
          s += L(p[0], p[1], p[0] - 4, p[1] + 12, BLUE, 1.5);
        });
        s += T(270, 204, '强烈受热 → 上升冷却凝结', ORANGE, 10.5, 800, 'middle');
      } else if (k === 1) {
        s += POLY([[36, 226], [180, 226], [270, 112], [330, 112], [420, 226], [504, 226]], '#d8efd2', GREEN, 1.5);
        s += AR(70, 176, 210, 130, BLUE, 2.6) + T(70, 164, '湿润气流', BLUE, 10, 800);
        for (var d = 0; d < 6; d++) s += L(205 + d * 12, 140 + d * 5, 200 + d * 12, 154 + d * 5, BLUE, 1.5);
        s += AR(330, 140, 460, 185, ORANGE, 2.2) + T(370, 160, '背风坡下沉增温（雨影）', ORANGE, 10, 800);
        s += T(220, 100, '迎风坡多雨', BLUE, 10.5, 800);
      } else if (k === 2) {
        s += POLY([[36, 120], [250, 120], [300, 226], [36, 226]], '#dbeaff', BLUE, 1.2);
        s += AR(70, 196, 236, 196, BLUE, 2.4) + AR(90, 140, 250, 158, ORANGE, 2.4);
        s += T(60, 180, '冷气团', BLUE, 10, 800) + T(330, 112, '暖气团被迫爬升', ORANGE, 10, 800);
        for (var f = 0; f < 5; f++) s += L(200 + f * 14, 146 + f * 6, 195 + f * 14, 160 + f * 6, BLUE, 1.5);
      } else {
        s += EL(270, 168, 110, 34, 'none', BLUE, 1.4);
        s += EL(270, 168, 66, 22, 'none', BLUE, 1.4);
        s += AR(160, 130, 245, 100, BLUE, 2.2) + AR(380, 205, 295, 232, BLUE, 2.2);
        s += C(270, 168, 15, '#dbeaff', BLUE, 1.4) + T(270, 172, '台风眼', BLUE, 9, 800, 'middle');
        s += T(270, 88, '螺旋上升 → 狂风暴雨', ORANGE, 10.5, 800, 'middle');
      }
      s += NOTE(36, 246, 470, 64, [
        ['类型与抬升', c.name + '：' + c.how, ORANGE, 11],
        ['典型分布', c.where, GREEN, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['降水类型', '' + c.name + '：' + c.how],
        ['典型分布', c.where],
        ['共同条件', '充足水汽 + 空气上升冷却凝结 + 凝结核'],
        ['易错', '地形雨在迎风坡多、背风坡少（焚风效应）；我国东部主要是锋面雨']]);
    }
  });

  /* 25 世界气候类型分布 */
  GE({
    id: 'geo-j25', title: '世界气候类型分布',
    match: ['世界气候类型', '气候分布', '热带雨林', '地中海气候', '温带海洋性'],
    formula: '气候分布受纬度、海陆位置、地形与洋流共同影响；大陆西岸与东岸气候类型不同',
    hint: '选「气候类型」，地球高亮其典型分布区并弹出特征卡；易错：地中海气候在南北纬 30°~40° 大陆西岸。',
    params: [{ key: 'cl', label: '气候类型', min: 0, max: 5, step: 1, def: 0,
      display: function (v) { return ['热带雨林', '热带草原', '热带沙漠', '地中海', '温带海洋性', '温带季风'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '热带雨林气候', loc: '赤道附近（亚马孙、刚果、马来群岛）', feat: '全年高温多雨', lon: -60, lat: -3 },
        { name: '热带草原气候', loc: '雨林南北两侧（非洲最广）', feat: '全年高温，干湿两季', lon: 25, lat: -12 },
        { name: '热带沙漠气候', loc: '回归线附近大陆内部与西岸', feat: '全年炎热干燥', lon: 20, lat: 23 },
        { name: '地中海气候', loc: '南北纬 30°~40° 大陆西岸', feat: '夏季炎热干燥、冬季温和多雨', lon: 12, lat: 38 },
        { name: '温带海洋性气候', loc: '南北纬 40°~60° 大陆西岸', feat: '全年温和湿润', lon: 0, lat: 52 },
        { name: '温带季风气候', loc: '北纬 35°~55° 亚欧大陆东岸', feat: '夏季高温多雨、冬季寒冷干燥', lon: 118, lat: 40 }
      ][Math.round(clamp(v.cl, 0, 5))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('世界气候类型分布', '纬度位置定热量带，海陆位置定降水格局');
      s += sphere3({ cx: 155, cy: 158, R: 92, rotLon: c.lon, rotLat: c.lat * 0.5, land: true,
        pins: [[c.lon, c.lat, RED, 6, c.name.replace('气候', '')]] });
      s += NOTE(300, 68, 226, 180, [
        ['气候类型', c.name, RED, 11.5],
        ['典型分布', c.loc, BLUE, 10],
        ['气候特征', c.feat, GREEN, 10.5],
        ['易错', '地中海气候在大陆西岸，雨热不同期', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前气候', '' + c.name + '：' + c.feat],
        ['典型分布', c.loc],
        ['影响因素', '纬度位置、海陆位置、地形、洋流（及人类活动）'],
        ['易错', '地中海气候夏季干燥、冬季多雨（雨热不同期）；温带海洋性气候全年温和湿润，最冷月 > 0 ℃']]);
    }
  });

  /* 26 气候直方图判读 */
  GE({
    id: 'geo-j26', title: '气候直方图判读',
    match: ['气候直方图', '气温曲线', '降水量柱状图', '以温定带', '以水定型'],
    formula: '以温定带（最冷月均温）、以水定型（降水季节分配）',
    hint: '调「最冷月均温」与「降水 concentrate」，读气候类型判读结果；易错：先定温度带再看降水。',
    params: [
      { key: 't1', label: '最冷月均温 (°C)', min: -25, max: 25, step: 5, def: 5 },
      { key: 'dry', label: '雨热配合', type: 'toggle', def: 0, options: ['雨热同期（夏雨）', '冬雨或全年均匀'] }
    ],
    calc: function (v) {
      var winter = v.t1 < 0, hot = v.t1 >= 15, mild = v.t1 >= 0 && v.t1 < 15;
      var summerRain = !v.dry;
      var type = hot ? (summerRain ? '热带季风/草原气候' : '热带沙漠气候（若极少雨）') :
        winter ? (summerRain ? '温带季风气候' : '温带大陆性气候') :
          mild ? (summerRain ? '亚热带季风气候' : '地中海气候（冬雨）或温带海洋性（均匀）') : '寒带气候';
      return { t1: v.t1, summerRain: summerRain, type: type,
        t7: clamp(v.t1 + (winter ? 28 : hot ? 6 : 20), -10, 33) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('气候直方图判读：以温定带，以水定型', '柱状＝月降水量，曲线＝月均温；先读最冷月均温定带，再看雨热配合');
      var x = 48, y = 70, w = 420, h = 150;
      s += axes(x, y, w, h, '月份', '气温/降水');
      var bars = [], line = [], k;
      for (k = 0; k < 12; k++) {
        var rain = c.summerRain ? 20 + 120 * Math.max(0, Math.sin((k - 2) / 12 * TAU)) :
          (c.t1 > 0 && c.t1 < 15 ? 70 + 20 * Math.sin(k / 12 * TAU) : 15 + 15 * Math.sin(k / 12 * TAU));
        var bw = w / 12 * 0.55, bx = x + (k + 0.22) * w / 12;
        s += B(bx, y + h - rain / 160 * h, bw, rain / 160 * h, '#9cc7f5', BLUE, 0.6, 0);
        var temp = c.t1 + (c.t7 - c.t1) * (1 - Math.cos(k / 11 * Math.PI)) / 2;
        line.push([x + (k + 0.5) * w / 12, y + h - (temp + 25) / 60 * h]);
      }
      s += curve(line, ORANGE, 2.6);
      s += NOTE(36, 244, 470, 66, [
        ['最冷月均温', c.t1 + ' ℃ → ' + (c.t1 >= 15 ? '热带' : c.t1 >= 0 ? '亚热带/温带海洋性' : '温带/寒带'), ORANGE, 11],
        ['判读结果', c.type, GREEN, 11.5],
        ['易错', '最冷月 0~15 ℃ 时，夏雨为亚热带季风、冬雨为地中海、均匀为温带海洋性', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['最冷月均温', '' + c.t1 + ' ℃，最热月约 ' + n(c.t7, 0) + ' ℃'],
        ['判读结果', '' + c.type + ''],
        ['判读步骤', '① 最冷月 >15℃ 为热带；0~15℃ 为亚热带（或温带海洋性）；<0℃ 为温带/寒带 ② 看降水季节分配定型'],
        ['易错', '不能先看降水柱高低，必须先以温定带；地中海气候雨热不同期']]);
    }
  });

  /* 27 季风环流 */
  GE({
    id: 'geo-j27', title: '季风环流',
    match: ['季风环流', '夏季风', '冬季风', '海陆热力性质差异', '气压带风带季节移动'],
    formula: '海陆热力性质差异使冬夏海陆气压反转；东亚季风最典型，南亚夏季风还受气压带风带北移影响',
    hint: '切「冬/夏季」，看海陆气压与风向反转；易错：东亚冬季风西北、夏季风东南；南亚夏季风西南。',
    params: [{ key: 'season', label: '季节', type: 'toggle', def: 0, options: ['冬季', '夏季'] }],
    calc: function (v) {
      var su = !!v.season;
      return { summer: su, landP: su ? '低压（热）' : '高压（冷）', seaP: su ? '高压（凉）' : '低压（暖）',
        eastAsia: su ? '东南季风（来自太平洋，湿热）' : '西北季风（来自蒙古—西伯利亚，干冷）',
        southAsia: su ? '西南季风（来自印度洋，湿热）' : '东北季风（干冷）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('季风环流：冬夏风向反转', '根本原因：海陆热力性质差异；东亚季风最强盛，南亚夏季风还受气压带风带移动影响');
      s += B(36, 68, 210, 152, '#e9dfc9', BROWN, 1.3, 5) + T(140, 86, '亚欧大陆', BROWN, 11, 800, 'middle');
      s += B(294, 68, 210, 152, '#d9ecff', BLUE, 1.3, 5) + T(400, 86, '海洋（太平洋/印度洋）', BLUE, 11, 800, 'middle');
      s += T(140, 122, '陆：' + c.landP, c.summer ? ORANGE : BLUE, 11, 800, 'middle');
      s += T(400, 122, '海：' + c.seaP, c.summer ? BLUE : ORANGE, 11, 800, 'middle');
      if (c.summer) {
        for (var k = 0; k < 3; k++) s += AR(440, 152 + k * 18, 250, 140 + k * 18, GREEN, 2.4);
        s += T(270, 130, '海 → 陆（夏季风）', GREEN, 10.5, 800, 'middle');
      } else {
        for (var j = 0; j < 3; j++) s += AR(250, 150 + j * 18, 440, 162 + j * 18, BLUE, 2.4);
        s += T(270, 130, '陆 → 海（冬季风）', BLUE, 10.5, 800, 'middle');
      }
      s += NOTE(36, 234, 468, 76, [
        ['季节', c.summer ? '夏季' : '冬季', ORANGE, 11.5],
        ['东亚风向', c.eastAsia, GREEN, 11],
        ['南亚风向', c.southAsia, BLUE, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['季节', c.summer ? '夏季：陆地低压、海洋高压，风由海吹向陆' : '冬季：陆地高压、海洋低压，风由陆吹向海'],
        ['东亚季风', c.eastAsia], ['南亚季风', c.southAsia],
        ['易错', '东亚夏季风东南、冬季风西北；南亚夏季风西南（气压带风带北移＋海陆差异）']]);
    }
  });

  /* 28 等温线判读 */
  GE({
    id: 'geo-j28', title: '等温线判读',
    match: ['等温线', '等温线弯曲', '海陆等温线', '洋流等温线'],
    formula: '等温线向低温方向凸出表示当地偏暖（暖流/夏季陆地）；向高温方向凸出表示偏冷',
    hint: '切换「弯曲成因」，看等温线凸向与高低温侧；易错：「凸高为低、凸低为高」。',
    params: [
      { key: 'cause', label: '弯曲成因', min: 0, max: 3, step: 1, def: 0,
        display: function (v) { return ['暖流经过', '寒流经过', '夏季陆地', '冬季陆地'][Math.round(v)]; } },
      { key: 'bend', label: '弯曲幅度', min: 10, max: 45, step: 5, def: 25 }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.cause, 0, 3)), warm = k === 0 || k === 2;
      return { k: k, warm: warm, bend: v.bend,
        rule: warm ? '向低温（高纬）方向凸出 → 当地偏暖' : '向高温（低纬）方向凸出 → 当地偏冷' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('等温线弯曲判读', '口诀：凸高为低（偏冷）、凸低为高（偏暖）；数值北低南高（北半球）');
      var x = 40, y = 70, w = 270, h = 170;
      var dir = c.warm ? -1 : 1;
      for (var k = 0; k < 5; k++) {
        var y0 = y + 24 + k * 32;
        var d = 'M ' + x + ' ' + y0 + ' Q ' + (x + w / 2) + ' ' + (y0 + dir * c.bend * 1.6) + ' ' + (x + w) + ' ' + y0;
        s += PATH(d, 'none', k % 2 ? ORANGE : BLUE, 1.7);
        s += T(x + w + 6, y0, (20 - k * 4) + '℃', GRAY, 9.5, 700);
      }
      s += AR(x + w / 2, y + 168, x + w / 2, y + 24, GRAY, 1.4);
      s += T(x + w / 2 + 8, y + 184, '北（低温）↑', GRAY, 9.5, 700, 'middle');
      s += NOTE(330, 70, 196, 170, [
        ['成因', ['暖流经过', '寒流经过', '夏季陆地', '冬季陆地'][c.k], ORANGE, 11.5],
        ['凸向规律', c.rule, c.warm ? RED : BLUE, 10.5],
        ['北半球海陆', '夏季陆地向北凸、海洋向南凸；冬季反之', GRAY, 10],
        ['易错', '1 月等温线陆地向南凸（偏冷）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['弯曲成因', '' + ['暖流经过', '寒流经过', '夏季陆地', '冬季陆地'][c.k] + ''],
        ['判读规律', c.rule],
        ['通用口诀', '凸高为低、凸低为高：等温线凸向高温值区说明该处偏低，凸向低温值区说明该处偏高'],
        ['易错', '南半球等温线数值北高南低，判读凸向时先确认哪侧温度高']]);
    }
  });

  /* 29 大气受热过程 */
  GE({
    id: 'geo-j29', title: '大气受热过程',
    match: ['大气受热过程', '太阳辐射', '地面辐射', '大气逆辐射', '保温作用'],
    formula: '太阳短波辐射→地面吸收增温→地面长波辐射→大气吸收→大气逆辐射补偿地面热量',
    hint: '调「云量/温室气体」，看大气逆辐射与昼夜温差；易错：大气直接吸收太阳辐射很少，主要吸收地面长波。',
    params: [
      { key: 'cloud', label: '云量与温室效应 (%)', min: 0, max: 100, step: 10, def: 40 },
      { key: 'day', label: '时刻', type: 'toggle', def: 0, options: ['白天', '夜晚'] }
    ],
    calc: function (v) {
      var f = v.cloud / 100;
      return { f: f, back: 30 + 60 * f, solar: v.day ? 100 : 0,
        nightDrop: (1 - f) * 12, bottom: v.day ? 15 + 10 * (1 - f) : -5 + 12 * f };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('大气受热过程与保温作用', '太阳暖大地 → 大地暖大气 → 大气还大地（大气逆辐射）');
      s += B(36, 66, 468, 160, '#eaf4ff', '#c3cad6', 1.2, 5);
      s += C(88, 96, 16, '#ffe9a8', ORANGE, 1.5) + T(88, 100, '太阳', ORANGE, 9, 800, 'middle');
      s += AR(108, 98, 230, 138, GOLD, 2.6) + T(150, 100, '短波辐射', GOLD, 10, 800);
      s += L(36, 200, 504, 200, BROWN, 3) + T(46, 216, '地面（吸收太阳辐射增温）', BROWN, 10, 800);
      s += AR(230, 192, 350, 152, RED, 2.6) + T(258, 182, '地面长波辐射', RED, 10, 800);
      s += AR(360, 156, 210, 192, BLUE, 2.4, true) + T(282, 136, '大气逆辐射 ' + n(c.back, 0) + '%', BLUE, 10, 800);
      s += B(340, 114, 130, 34, c.f > 0.5 ? '#e1e8f2' : '#f7f9fc', '#8a94a6', 1, 5) + T(405, 135, '云层 ' + n(c.f * 100, 0) + '%', GRAY, 10, 700, 'middle');
      s += NOTE(36, 238, 468, 72, [
        ['保温作用', '云量/温室气体 ' + n(c.f * 100, 0) + '% → 大气逆辐射 ' + n(c.back, 0) + '%', BLUE, 11.5],
        ['夜间降温', '约 ' + n(c.nightDrop, 1) + ' ℃（云越多、逆辐射越强、夜间降温越小）', GREEN, 11],
        ['易错', '大气主要吸收地面长波辐射而增温，直接吸收的太阳短波很少', RED, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['三段链条', '太阳短波暖地面 → 地面长波暖大气 → 大气逆辐射还大地'],
        ['当前保温强度', '云量 ' + n(c.f * 100, 0) + '% → 大气逆辐射约 ' + n(c.back, 0) + '%，夜间降温约 ' + n(c.nightDrop, 1) + ' ℃'],
        ['晴天昼夜温差大', '白天云少削弱作用弱→更热；夜间云少逆辐射弱→更冷'],
        ['易错', '近地面大气的直接热源是地面，不是太阳']]);
    }
  });

  /* 30 热力环流 */
  GE({
    id: 'geo-j30', title: '热力环流',
    match: ['热力环流', '冷热不均', '热低压', '冷高压', '海陆风'],
    formula: '受热处气流上升形成低压，冷却处下沉形成高压；水平方向由高压流向低压',
    hint: '调「左右温差」，看等压面弯曲与环流箭头；易错：近地面热处低压、高空热处高压。',
    params: [{ key: 'diff', label: '左右温差 (°C)', min: 2, max: 20, step: 2, def: 10 }],
    calc: function (v) { return { d: v.diff, flow: v.diff, hotP: '近地面低压/高空高压', coldP: '近地面高压/高空低压' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('热力环流：冷热不均引起的大气运动', '垂直：热升冷沉；水平：同高度由高压流向低压（高压→低压）');
      s += B(36, 66, 468, 174, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += B(36, 210, 190, 30, '#ffe6c8', ORANGE, 1, 0) + T(130, 230, '热（+' + c.d + '℃）', ORANGE, 11, 800, 'middle');
      s += B(314, 210, 190, 30, '#dbeaff', BLUE, 1, 0) + T(410, 230, '冷（0℃）', BLUE, 11, 800, 'middle');
      s += AR(130, 202, 130, 108, ORANGE, 2.6) + T(142, 148, '上升', ORANGE, 10, 800);
      s += AR(410, 108, 410, 202, BLUE, 2.6) + T(422, 148, '下沉', BLUE, 10, 800);
      s += AR(146, 100, 394, 100, BLUE, 2.4) + T(270, 92, '高空：热侧高压 → 冷侧低压', BLUE, 10, 800, 'middle');
      s += AR(394, 188, 146, 188, ORANGE, 2.4) + T(270, 180, '近地面：冷侧高压 → 热侧低压', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 250, 468, 60, [
        ['环流强度', '温差 ' + c.d + ' ℃，温差越大环流越强', ORANGE, 11],
        ['易错', '近地面热处低压、冷处高压；同一地点气压随高度升高而降低，但高低压是「同高度比较」', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['形成原因', '地面冷热不均（温差 ' + c.d + ' ℃）→ 垂直运动 → 同一水平面气压差 → 水平运动'],
        ['热处', '气流上升，' + c.hotP], ['冷处', '气流下沉，' + c.coldP],
        ['易错', '气压高低必须在同一高度比较；热处近地面低压、其正上方高空反而是高压']]);
    }
  });

  /* 31 人口增长曲线 */
  GE({
    id: 'geo-j31', title: '人口增长曲线',
    match: ['人口增长', '人口自然增长率', '出生率', '死亡率', '人口增长模式'],
    formula: '自然增长率 = 出生率 − 死亡率；经历原始型→传统型→过渡型→现代型',
    hint: '调「出生率」「死亡率」，看自然增长率与增长曲线斜率；负增长表示人口减少。',
    params: [
      { key: 'b', label: '出生率 (‰)', min: 5, max: 45, step: 1, def: 12 },
      { key: 'd', label: '死亡率 (‰)', min: 3, max: 30, step: 1, def: 7 }
    ],
    calc: function (v) { return { b: v.b, d: v.d, r: v.b - v.d, mode: (v.b - v.d) < 0 ? '负增长（现代型）' : (v.b - v.d) < 10 ? '低速增长（现代型）' : '较快增长（传统/过渡型）' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人口增长与自然增长率', '自然增长率 = 出生率 − 死亡率；负值表示人口总量下降');
      var x = 48, y = 74, w = 250, h = 150;
      s += axes(x, y, w, h, '时间', '人口数');
      var pts = [], k, t, rate = c.r / 1000;
      for (k = 0; k <= 40; k++) {
        t = k / 40 * 6;
        pts.push([x + k / 40 * w, y + h - 12 - (Math.exp(rate * t * 4) - 1) / (Math.exp(0.18 * 4) - 1 + 0.001) * (h - 30)]);
      }
      s += curve(pts, c.r < 0 ? RED : GREEN, 2.6);
      s += B(326, 74, 180, 150, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += L(360, 196, 360, 112, BLUE, 16) + T(360, 104, '出生 ' + c.b + '‰', BLUE, 10, 800, 'middle');
      s += L(410, 196, 410, 112 + (30 - c.d) * 2.2, ORANGE, 16) + T(410, 104, '死亡 ' + c.d + '‰', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 244, 470, 66, [
        ['自然增长率', sgn(c.r) + n(Math.abs(c.r), 0) + '‰ = ' + c.b + '‰ − ' + c.d + '‰', c.r < 0 ? RED : GREEN, 12],
        ['增长模式', c.mode, BLUE, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['自然增长率', '' + sgn(c.r) + n(Math.abs(c.r), 0) + '‰（出生率 ' + c.b + '‰ − 死亡率 ' + c.d + '‰）'],
        ['人口变化', c.r > 0 ? '人口总量增长' : c.r < 0 ? '人口总量减少（负增长）' : '人口总量持平'],
        ['增长模式', c.mode],
        ['易错', '人口增长不只看出生率，还要看死亡率；机械增长（迁移）也会影响总人口']]);
    }
  });

  /* 32 人口迁移流向 */
  GE({
    id: 'geo-j32', title: '人口迁移流向',
    match: ['人口迁移', '推拉因素', '人口流动', '劳务输出'],
    formula: '人口迁移由迁出地「推力」与迁入地「拉力」共同作用，经济因素常为主导',
    hint: '调「迁移规模」，看流线粗细与迁出/迁入地变化；易错：人口迁移需变更常住地，旅游不算迁移。',
    params: [
      { key: 'scale', label: '迁移规模 (万人)', min: 10, max: 500, step: 20, def: 200 },
      { key: 'dir', label: '迁移方向', type: 'toggle', def: 0, options: ['乡村→城市', '城市→乡村'] }
    ],
    calc: function (v) { return { s: v.scale, urban: !v.dir, w: clamp(v.scale / 60, 1.5, 8), from: v.dir ? '城市' : '乡村', to: v.dir ? '乡村' : '城市' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人口迁移流向与推拉因素', '推力：迁出地不利因素；拉力：迁入地有利因素；经济因素常起主导作用');
      s += B(42, 86, 140, 118, '#e6f2df', GREEN, 1.5, 8) + T(112, 112, c.from, GREEN, 13, 800, 'middle');
      s += B(358, 86, 140, 118, '#dbeaff', BLUE, 1.5, 8) + T(428, 112, c.to, BLUE, 13, 800, 'middle');
      s += T(112, 146, c.urban ? '推力：就业少' : '推力：房价高', RED, 10, 700, 'middle') +
        T(112, 162, c.urban ? '收入低' : '交通拥堵', RED, 10, 700, 'middle');
      s += T(428, 146, c.urban ? '拉力：就业多' : '拉力：环境好', GREEN, 10, 700, 'middle') +
        T(428, 162, c.urban ? '服务好' : '成本低', GREEN, 10, 700, 'middle');
      s += AR(190, 146, 350, 146, ORANGE, c.w);
      s += T(270, 128, c.s + ' 万人', ORANGE, 11.5, 800, 'middle');
      s += NOTE(36, 232, 468, 78, [
        ['迁移方向', c.from + ' → ' + c.to + '（规模 ' + c.s + ' 万人）', ORANGE, 11.5],
        ['推拉因素', '经济、政治、社会文化、生态环境、交通等', GRAY, 10.5],
        ['易错', '人口迁移须变更常住地（通常一年以上）；通勤、旅游、求学短期往来不算迁移', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['迁移流向', '' + c.from + ' → ' + c.to + '，规模 ' + c.s + ' 万人'],
        ['推拉机制', '迁出地推力 + 迁入地拉力共同作用，经济因素常为主导'],
        ['国际迁移', '由发展中国家流向发达国家；我国改革开放后主要由中西部流向东部沿海'],
        ['易错', '人口迁移必须改变常住地；旅游、出差、短期流动不属于人口迁移']]);
    }
  });

  /* 33 城市聚落形成 */
  GE({
    id: 'geo-j33', title: '城市聚落形成',
    match: ['聚落', '城市形成', '乡村聚落', '聚落形态'],
    formula: '聚落多形成于地形平坦、水源充足、交通便利、土壤肥沃、自然资源丰富的地区',
    hint: '调「发展时间」，看聚落由零散民居扩张为带状/团块状城市；河流交汇处易形成城市。',
    params: [{ key: 't', label: '发展水平 (%)', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { t: v.t, b: Math.round(v.t / 12) + 2, area: Math.round(v.t * 4.2 + 10) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('聚落由点到面：城市形成过程', '地形平坦、水源充足、交通便利处聚落易发展');
      s += B(36, 66, 468, 174, '#f3f9f2', '#c3cad6', 1.2, 5);
      s += PATH('M 36 168 Q 180 140 280 165 T 504 155', 'none', BLUE, 5);
      s += T(44, 158, '河流（提供水源与运输）', BLUE, 9.5, 700);
      var cnt = c.b;
      for (var k = 0; k < cnt; k++) {
        var bx = 120 + (k % 4) * 62 + (c.t > 40 ? 18 : 0), by = 104 + Math.floor(k / 4) * 40;
        s += B(bx, by, 26, 18, '#fde8cf', ORANGE, 1.2, 2) + POLY([[bx - 3, by], [bx + 13, by - 12], [bx + 29, by]], '#e8592a', 'none', 0);
      }
      if (c.t >= 50) {
        for (var j = 0; j < Math.floor((c.t - 40) / 10); j++) {
          s += B(390 + (j % 3) * 28, 90 + Math.floor(j / 3) * 34, 22, 26, '#dbeaff', BLUE, 1, 2);
        }
        s += L(350, 152, 470, 152, GRAY, 2.2);
      }
      s += NOTE(36, 250, 468, 60, [
        ['发展水平', c.t + '% · 建筑约 ' + cnt + ' 处', ORANGE, 11.5],
        ['有利条件', '平坦地形、充足水源、便利交通、肥沃土壤', GREEN, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['聚落规模', '发展水平 ' + c.t + '%，约 ' + c.b + ' 处建筑'],
        ['形成条件', '地形平坦、气候适宜、水源充足、交通便利、土壤肥沃、资源丰富'],
        ['形态', '平原多为团块状，河谷/交通线沿线多为带状'],
        ['易错', '聚落先有乡村后发展出城市；河流交汇处、河口、交通干线交会处易形成大城市']]);
    }
  });

  /* 34 世界人种分布 */
  GE({
    id: 'geo-j34', title: '世界人种分布',
    match: ['人种', '白种人', '黄种人', '黑种人', '人种分布'],
    formula: '人种依据体质特征划分，与自然环境有关；各人种一律平等，无优劣之分',
    hint: '选「人种」，地球高亮主要分布区；易错：人种不是国籍，也不是优劣之分。',
    params: [{ key: 'r', label: '人种', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['白色人种', '黄色人种', '黑色人种'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '白色人种', loc: '欧洲、北美洲、大洋洲、西亚与北非', lon: 10, lat: 48, col: '#f3d5c0' },
        { name: '黄色人种', loc: '亚洲东部与东南部、美洲原住民（印第安人）', lon: 110, lat: 35, col: '#f0d7a8' },
        { name: '黑色人种', loc: '撒哈拉以南非洲、大洋洲部分岛屿', lon: 22, lat: -8, col: '#c99b72' }
      ][Math.round(clamp(v.r, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('世界人种分布', '人种按体质特征划分，与环境相适应；所有人种一律平等');
      s += sphere3({ cx: 155, cy: 158, R: 92, rotLon: c.lon, rotLat: c.lat * 0.5, land: true,
        pins: [[c.lon, c.lat, RED, 6, c.name.replace('人种', '')]] });
      s += NOTE(300, 72, 226, 170, [
        ['当前人种', c.name, RED, 12],
        ['主要分布', c.loc, BLUE, 10.5],
        ['划分依据', '肤色、眼色、发色、发型、脸型等体质特征', GRAY, 10],
        ['易错', '人种≠民族≠国籍；所有人种平等，无优劣之分', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前人种', '' + c.name + '：' + c.loc],
        ['三大人种', '白色、黄色、黑色人种（体质特征的形成与地理环境长期适应有关）'],
        ['易错', '印度北部多白种人、撒哈拉以北多白种人；美洲印第安人属黄色人种'],
        ['价值观', '人种无优劣之分，各种族一律平等']]);
    }
  });

  /* 35 语言宗教分布 */
  GE({
    id: 'geo-j35', title: '语言与宗教分布',
    match: ['语言分布', '宗教分布', '基督教', '伊斯兰教', '佛教', '汉语', '英语'],
    formula: '汉语使用人数最多，英语分布最广；三大宗教为基督教、伊斯兰教、佛教',
    hint: '切换「语言/宗教」与具体条目，查看分布中心；易错：使用人数最多≠分布最广。',
    params: [
      { key: 'cat', label: '类别', type: 'toggle', def: 0, options: ['语言', '宗教'] },
      { key: 'idx', label: '具体条目', min: 0, max: 2, step: 1, def: 0 }
    ],
    calc: function (v) {
      var lang = [
        { name: '汉语', loc: '中国及东南亚华人区（使用人数最多）', lon: 110, lat: 32 },
        { name: '英语', loc: '英国、美国、加拿大、澳大利亚、印度等（分布最广）', lon: -10, lat: 50 },
        { name: '阿拉伯语', loc: '西亚、北非（阿拉伯国家）', lon: 40, lat: 25 }
      ];
      var rel = [
        { name: '基督教', loc: '欧洲、美洲、大洋洲（信徒最多）', lon: 10, lat: 48 },
        { name: '伊斯兰教', loc: '西亚、北非、东南亚（清真寺）', lon: 42, lat: 27 },
        { name: '佛教', loc: '东亚、东南亚、南亚（寺庙/佛塔）', lon: 105, lat: 25 }
      ];
      return (v.cat ? rel : lang)[Math.round(clamp(v.idx, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('世界语言与宗教分布', '汉语使用人数最多，英语流传最广；基督教信徒最多');
      s += sphere3({ cx: 155, cy: 158, R: 92, rotLon: c.lon, rotLat: c.lat * 0.5, land: true,
        pins: [[c.lon, c.lat, RED, 6, c.name]] });
      s += NOTE(300, 72, 226, 170, [
        ['当前条目', c.name, RED, 12],
        ['主要分布', c.loc, BLUE, 10.5],
        ['易错 1', '汉语使用人数最多，英语分布范围最广', ORANGE, 10],
        ['易错 2', '伊斯兰教建筑为清真寺，佛教为寺庙/佛塔', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前条目', '' + c.name + '：' + c.loc],
        ['联合国工作语言', '汉语、英语、法语、俄语、西班牙语、阿拉伯语'],
        ['世界三大宗教', '基督教（信徒最多）、伊斯兰教、佛教'],
        ['易错', '使用人数最多是汉语，分布最广是英语；阿拉伯人大多信仰伊斯兰教、使用阿拉伯语']]);
    }
  });

  /* 36 中国地势三级阶梯 */
  GE({
    id: 'geo-j36', title: '中国地势三级阶梯',
    match: ['三级阶梯', '中国地势', '西高东低', '青藏高原', '大兴安岭'],
    formula: '地势西高东低，呈三级阶梯状分布；一、二阶梯界：昆仑—祁连—横断；二、三阶梯界：大兴安岭—太行—巫山—雪峰山',
    hint: '调「剖面方向」或「阶梯高亮」，看青藏高原逐级下降到东部平原；易错：阶梯分界山脉常考混。',
    params: [
      { key: 'step', label: '高亮阶梯', min: 0, max: 3, step: 1, def: 0,
        display: function (v) { return ['全部', '第一阶梯', '第二阶梯', '第三阶梯'][Math.round(v)]; } },
      { key: 'show', label: '剖面高度 exaggeration', min: 1, max: 2, step: 0.2, def: 1.2 }
    ],
    calc: function (v) {
      return { step: Math.round(clamp(v.step, 0, 3)), exag: v.show,
        hs: ['4000 m 以上', '1000~2000 m', '500 m 以下'],
        names: ['青藏高原、柴达木盆地', '内蒙古、黄土、云贵高原；塔里木、准噶尔、四川盆地', '东北、华北、长江中下游平原；东南丘陵'] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国地势三级阶梯（西高东低）', '一/二级界：昆仑山—祁连山—横断山；二/三级界：大兴安岭—太行山—巫山—雪峰山');
      var y = 100, hc = [50, 100, 150, 190];
      var cols = ['#d8efd2', '#ffe6c8', '#dbeaff'];
      var segs = [[36, 118], [118, 200], [200, 290]];
      segs.forEach(function (q, i) {
        var y0 = y + hc[i] / 2.2 * c.exag * 0.55;
        s += B(q[0], y0, q[1] - q[0], 232 - y0, cols[i], GRAY, 1.2, 0);
        s += T((q[0] + q[1]) / 2, y0 + 20, '第' + ['一', '二', '三'][i] + '阶梯', GRAY, 11, 800, 'middle');
        s += T((q[0] + q[1]) / 2, y0 + 38, c.hs[i], GRAY, 9.5, 700, 'middle');
        if (c.step === i + 1) s += B(q[0] + 2, y0 + 2, q[1] - q[0] - 4, 226 - y0, 'none', ORANGE, 3, 0);
      });
      s += AR(36, 254, 286, 254, BLUE, 2.4) + T(160, 268, '西 → 东（大河多自西向东流，沟通东西交通）', BLUE, 10, 800, 'middle');
      s += NOTE(306, 68, 216, 190, [
        ['第一阶梯', c.names[0], GREEN, 10],
        ['第二阶梯', c.names[1], ORANGE, 10],
        ['第三阶梯', c.names[2], BLUE, 10],
        ['一/二界山', '昆仑—祁连—横断', RED, 10],
        ['二/三界山', '大兴安岭—太行—巫山—雪峰山', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['总体特征', '西高东低，呈三级阶梯状分布；高亮：' + ['全部', '第一阶梯', '第二阶梯', '第三阶梯'][c.step]],
        ['第一阶梯', '平均 >4000 m：' + c.names[0]],
        ['第二阶梯', '1000~2000 m：' + c.names[1]],
        ['第三阶梯', '&lt;500 m：' + c.names[2]],
        ['分界', '一/二：昆仑—祁连—横断；二/三：大兴安岭—太行—巫山—雪峰山']]);
    }
  });

  /* 37 中国地形剖面 */
  GE({
    id: 'geo-j37', title: '中国地形剖面（沿北纬 36°）',
    match: ['中国地形剖面', '北纬36度剖面', '三级阶梯剖面'],
    formula: '沿北纬 36° 自西向东依次经过青藏高原、黄土高原、华北平原，地势逐级下降',
    hint: '调「剖面纬度」，看经过的地形区与三级阶梯起伏同步变化。',
    params: [{ key: 'lat', label: '剖面纬度 (°N)', min: 30, max: 42, step: 2, def: 36 }],
    calc: function (v) {
      var lo = v.lat >= 38 ? '内蒙古高原—黄土高原—华北平原' :
        v.lat <= 32 ? '青藏高原—四川盆地—长江中下游平原' : '青藏高原—黄土高原—华北平原';
      return { lat: v.lat, route: lo, h: v.lat >= 38 ? [1200, 1500, 60] : v.lat <= 32 ? [4500, 500, 40] : [4500, 1500, 60] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国地形剖面（沿 ' + c.lat + '°N）', '自西向东呈三级阶梯下降');
      var x = 36, y = 74, w = 440, h = 160;
      s += axes(x, y, w, h, '自西向东', '海拔/m');
      var pts = [], k, t, hz = c.h[0] * Math.exp(-Math.pow((0.14 - t) / 0.13, 2)) +
        c.h[1] * Math.exp(-Math.pow((0.52 - t) / 0.2, 2)) + c.h[2] * Math.exp(-Math.pow((0.86 - t) / 0.15, 2));
      for (k = 0; k <= 60; k++) {
        t = k / 60;
        hz = c.h[0] * Math.exp(-Math.pow((t - 0.16) / 0.14, 2)) +
          c.h[1] * Math.exp(-Math.pow((t - 0.52) / 0.16, 2)) + c.h[2] * Math.exp(-Math.pow((t - 0.86) / 0.13, 2));
        pts.push([x + t * w, y + h - clamp(hz / 5000 * h * 0.9, 0, h)]);
      }
      s += POLY(pts.concat([[x + w, y + h], [x, y + h]]), '#e6f2df', 'none', 0);
      s += curve(pts, GREEN, 2.4);
      s += NOTE(36, 250, 470, 60, [
        ['剖面路线', c.lat + '°N：' + c.route, ORANGE, 11.5],
        ['规律', '地势西高东低，三级阶梯平均海拔约 4000 / 1500 / 500 m 以下', BLUE, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['剖面纬度', '' + c.lat + '°N，自西向东：' + c.route],
        ['地势特征', '西高东低、三级阶梯；第一阶梯平均 >4000 m，第二 1000~2000 m，第三 <500 m'],
        ['地理意义', '利于海洋水汽深入内陆；大河东流入海，沟通东西交通；阶梯交界落差大、水能丰富'],
        ['易错', '阶梯交界处水能丰富是因为落差大，不是因为水量最大']]);
    }
  });

  /* 38 中国气候类型分布 */
  GE({
    id: 'geo-j38', title: '中国气候类型分布',
    match: ['中国气候', '季风气候', '温带大陆性气候', '高原山地气候'],
    formula: '东部季风区自南向北：热带季风→亚热带季风→温带季风；西北为温带大陆性，青藏高原为高原山地气候',
    hint: '点选气候区，中国地图高亮并给出特征；易错：青藏高原是高原山地气候而非温带大陆性。',
    params: [{ key: 'cl', label: '气候类型', min: 0, max: 4, step: 1, def: 1,
      display: function (v) { return ['热带季风', '亚热带季风', '温带季风', '温带大陆性', '高原山地'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '热带季风气候', feat: '全年高温，分旱雨两季', region: '海南、台湾南部、云南南部、雷州半岛', fill: '#ffe0a8', cx: 112, cy: 22 },
        { name: '亚热带季风气候', feat: '夏季高温多雨，冬季温和少雨', region: '秦岭—淮河以南、青藏高原以东', fill: '#d8efd2', cx: 115, cy: 28 },
        { name: '温带季风气候', feat: '夏季高温多雨，冬季寒冷干燥', region: '秦岭—淮河以北、大兴安岭以东', fill: '#dbeaff', cx: 118, cy: 39 },
        { name: '温带大陆性气候', feat: '冬冷夏热，年温差大，降水少且集中夏季', region: '西北内陆（大兴安岭以西）', fill: '#f5e4c8', cx: 88, cy: 41 },
        { name: '高原山地气候', feat: '气温低，垂直差异显著', region: '青藏高原', fill: '#e4dcff', cx: 88, cy: 31 }
      ][Math.round(clamp(v.cl, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国气候类型分布', '气候复杂多样，季风气候显著，大陆性气候分布广');
      var k = 3.15, x0 = 104, y0 = 35, cx = 175, cy = 158;
      function pr(ll) { return [cx + (ll[0] - x0) * k, cy - (ll[1] - y0) * k]; }
      s += chinaMap({});
      var zone = [
        { p: [[108, 22], [118, 22], [117, 18], [109, 18]], col: '#ffe0a8' },
        { p: [[100, 32], [122, 32], [121, 22], [100, 22]], col: '#d8efd2' },
        { p: [[112, 42], [132, 44], [122, 32], [108, 32]], col: '#dbeaff' },
        { p: [[75, 45], [112, 45], [108, 32], [78, 34]], col: '#f5e4c8' },
        { p: [[78, 36], [102, 36], [103, 28], [80, 28]], col: '#e4dcff' }
      ];
      zone.forEach(function (z, i) { s += POLY(z.p.map(pr), i === Math.round(clamp(v.cl, 0, 4)) ? z.col : 'rgba(255,255,255,.05)', i === Math.round(clamp(v.cl, 0, 4)) ? ORANGE : 'rgba(120,130,150,.35)', i === Math.round(clamp(v.cl, 0, 4)) ? 2 : 0.8); });
      var p = pr([c.cx, c.cy]);
      s += C(p[0], p[1], 5, RED, '#fff', 1.4);
      s += NOTE(312, 68, 214, 190, [
        ['气候类型', c.name, RED, 11.5],
        ['特征', c.feat, BLUE, 10],
        ['分布范围', c.region, GREEN, 10],
        ['易错', '青藏高原属高原山地气候，不是温带大陆性', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前气候', '' + c.name + '：' + c.feat + '；分布于' + c.region],
        ['总体特征', '气候复杂多样、季风气候显著、大陆性气候分布广'],
        ['重要界线', '秦岭—淮河：亚热带季风与温带季风分界，约 800 mm 等降水量线、1 月 0 ℃ 等温线'],
        ['易错', '青藏高原是高原山地气候（海拔高）；西北内陆是温带大陆性气候']]);
    }
  });

  /* 39 季风区与非季风区 */
  GE({
    id: 'geo-j39', title: '季风区与非季风区',
    match: ['季风区', '非季风区', '400毫米等降水量线', '夏季风'],
    formula: '季风区/非季风区分界：大兴安岭—阴山—贺兰山—巴颜喀拉山—冈底斯山一线',
    hint: '调「季风雨带推进」，看夏季风能到达的范围；易错：分界线不是秦岭—淮河。',
    params: [{ key: 'push', label: '夏季风推进 (%)', min: 0, max: 100, step: 10, def: 70 }],
    calc: function (v) {
      return { push: v.push, reach: v.push >= 70 ? '可到达季风区边界' : '尚未到达北部/西北内陆',
        line: '大兴安岭—阴山—贺兰山—巴颜喀拉山—冈底斯山' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('季风区与非季风区', '受夏季风影响明显为季风区；界线：大兴安岭—阴山—贺兰山—巴颜喀拉山—冈底斯山');
      var k = 3.15, x0 = 104, y0 = 35, cx = 175, cy = 158;
      function pr(ll) { return [cx + (ll[0] - x0) * k, cy - (ll[1] - y0) * k]; }
      s += chinaMap({});
      var bd = [[120, 50], [110, 41], [106, 38], [100, 35], [86, 30]];
      s += PATH(bd.map(function (p, i) { var q = pr(p); return (i ? 'L ' : 'M ') + n(q[0], 1) + ' ' + n(q[1], 1); }).join(' '),
        'none', RED, 2.2, true);
      var yy = 220 - c.push * 0.9;
      s += AR(280, yy, 130, yy - 26, BLUE, 2.4) + T(230, yy - 36, '夏季风（来自海洋）', BLUE, 10, 800, 'middle');
      s += T(96, 138, '非季风区', ORANGE, 10.5, 800) + T(212, 190, '季风区', GREEN, 10.5, 800);
      s += NOTE(312, 68, 214, 190, [
        ['夏季风推进', c.push + '%（' + c.reach + '）', BLUE, 11],
        ['分界线', c.line, RED, 10],
        ['降水', '季风区降水多且集中夏季；非季风区降水稀少', GRAY, 10],
        ['易错', '与 400 mm 等降水量线大致一致，不是秦岭—淮河', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['夏季风推进', '' + c.push + '%，' + c.reach],
        ['分界线', '' + c.line + '一线（与 400 mm 年等降水量线大致重合）'],
        ['成因', '夏季风（东南、西南季风）受海陆位置和地形阻挡，难以深入西北内陆'],
        ['易错', '季风区/非季风区分界不是秦岭—淮河；秦岭—淮河是 800 mm 等降水量线']]);
    }
  });

  /* 40 长江黄河水系 */
  GE({
    id: 'geo-j40', title: '长江与黄河水系',
    match: ['长江', '黄河', '长江水系', '黄河水系', '上游中游下游'],
    formula: '长江发源于唐古拉山，注入东海（6300 km，第一长河）；黄河发源于巴颜喀拉山，注入渤海（5464 km）',
    hint: '调「河流」与「显现长度」，看流向与分段；易错：黄河「地上河」在下游，治理关键在中游黄土高原水土保持。',
    params: [
      { key: 'river', label: '河流', type: 'toggle', def: 0, options: ['长江', '黄河'] },
      { key: 'prog', label: '河流显现 (%)', min: 20, max: 100, step: 10, def: 100 }
    ],
    calc: function (v) {
      var yangtze = !v.river;
      return { yangtze: yangtze, prog: v.prog,
        src: yangtze ? '唐古拉山脉（青藏高原）' : '巴颜喀拉山脉（青藏高原）',
        mouth: yangtze ? '东海（上海）' : '渤海（山东）',
        len: yangtze ? 6300 : 5464,
        upper: yangtze ? '宜昌以上：落差大、水能丰富（三峡）' : '河口以上：水能丰富、宁夏平原/河套平原灌溉',
        mid: yangtze ? '宜昌—湖口：荆江曲流、支流湖泊众多' : '河口—桃花峪：流经黄土高原，含沙量剧增',
        low: yangtze ? '湖口以下：江阔水深、航运价值高（「黄金水道」）' : '桃花峪以下：泥沙淤积形成「地上河」' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD(c.yangtze ? '长江水系' : '黄河水系', '自西向东注入海洋；上游水能、中游治理、下游航运/防洪');
      var k = 3.15, x0 = 104, y0 = 35, cx = 175, cy = 158;
      function pr(ll) { return [cx + (ll[0] - x0) * k, cy - (ll[1] - y0) * k]; }
      s += chinaMap({});
      var pts = c.yangtze ?
        [[91, 33], [97, 31], [99, 27], [104, 28], [107, 30], [111, 30], [114, 30], [118, 32], [121, 31]] :
        [[96, 35], [101, 35], [103, 36], [106, 39], [110, 40], [110, 35], [113, 35], [117, 37], [119, 38]];
      var cnt = Math.max(2, Math.round(pts.length * c.prog / 100));
      var sub = pts.slice(0, cnt).map(pr);
      s += curve(sub, c.yangtze ? BLUE : ORANGE, 3.2);
      if (sub.length > 1) s += AR(sub[sub.length - 2][0], sub[sub.length - 2][1],
        sub[sub.length - 1][0], sub[sub.length - 1][1], c.yangtze ? BLUE : ORANGE, 3);
      var q = pr(pts[0]);
      s += C(q[0], q[1], 4.5, RED, '#fff', 1.2) + T(q[0] - 6, q[1] - 8, '源头', RED, 9.5, 800);
      s += NOTE(312, 68, 214, 190, [
        ['全长', c.len + ' km → ' + c.mouth, c.yangtze ? BLUE : ORANGE, 11],
        ['上游', c.upper, GRAY, 9.4],
        ['中游', c.mid, GRAY, 9.4],
        ['下游', c.low, GRAY, 9.4],
        ['易错', c.yangtze ? '长江水能集中上游、航运看中下游' : '黄河「地上河」在下游，治黄关键在中游水土保持', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['河流', '' + (c.yangtze ? '长江' : '黄河') + '，长 ' + c.len + ' km，注入' + c.mouth],
        ['上游', c.upper], ['中游', c.mid], ['下游', c.low],
        ['易错', c.yangtze ? '长江有「水能宝库」「黄金水道」之称，三峡位于上游' :
          '黄河含沙量大源于中游黄土高原，下游泥沙淤积抬高河床成「地上河」']]);
    }
  });

  /* 41 中国人口分布线 */
  GE({
    id: 'geo-j41', title: '中国人口分布线（胡焕庸线）',
    match: ['胡焕庸线', '黑河腾冲线', '中国人口分布', '人口密度'],
    formula: '黑河（黑龙江）—腾冲（云南）一线：东南侧面积约 43%，人口约 94%；西北侧地广人稀',
    hint: '调「密度显示」，看东南密集与西北稀疏对比；易错：分界两端是黑河与腾冲，不是漠河。',
    params: [{ key: 'heat', label: '人口密度显示 (%)', min: 0, max: 100, step: 10, def: 80 }],
    calc: function (v) { return { heat: v.heat, se: 94, nw: 6, seArea: 43, nwArea: 57 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国人口地理分界线：黑河—腾冲', '东南半壁约 43% 国土承载约 94% 人口；西北半壁地广人稀');
      var k = 3.15, x0 = 104, y0 = 35, cx = 175, cy = 158;
      function pr(ll) { return [cx + (ll[0] - x0) * k, cy - (ll[1] - y0) * k]; }
      s += chinaMap({});
      var a = pr([127.5, 50.2]), b = pr([98.5, 25.0]);
      s += L(a[0], a[1], b[0], b[1], RED, 2.4, true);
      s += C(a[0], a[1], 4.5, RED, '#fff', 1.2) + T(a[0] + 6, a[1] - 5, '黑河', RED, 10, 800);
      s += C(b[0], b[1], 4.5, RED, '#fff', 1.2) + T(b[0] - 8, b[1] + 14, '腾冲', RED, 10, 800);
      var dots = [[118, 39], [120, 31], [116, 25], [113, 34], [123, 42], [104, 30], [121, 30], [117, 23], [126, 45], [110, 20]];
      dots.forEach(function (q, i) {
        if (i < Math.round(dots.length * c.heat / 100)) {
          var p = pr(q); s += C(p[0], p[1], 4, ORANGE, '#fff', 0.8);
        }
      });
      s += T(228, 178, '东南：人口稠密', GREEN, 10.5, 800) + T(100, 150, '西北：稀疏', ORANGE, 10, 800);
      s += NOTE(312, 68, 214, 190, [
        ['分界线', '黑河 — 腾冲（胡焕庸线）', RED, 11.5],
        ['东南半壁', '面积约 ' + c.seArea + '%，人口约 ' + c.se + '%', GREEN, 10.5],
        ['西北半壁', '面积约 ' + c.nwArea + '%，人口约 ' + c.nw + '%', ORANGE, 10.5],
        ['成因', '东南地形平坦、气候湿润、经济发达、交通便利', GRAY, 10],
        ['易错', '是黑河不是漠河，是腾冲不是昆明', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['人口分界线', '黑河（黑龙江）—腾冲（云南），即胡焕庸线'],
        ['分布对比', '东南 ' + c.seArea + '% 国土约占 ' + c.se + '% 人口；西北 ' + c.nwArea + '% 国土约占 ' + c.nw + '% 人口'],
        ['自然原因', '东南地势较平、降水丰富、耕地多；西北多高原荒漠、干旱少雨'],
        ['易错', '两端点是黑河与腾冲（常误写成漠河、昆明）']]);
    }
  });

  /* 42 中国土地资源分布 */
  GE({
    id: 'geo-j42', title: '中国土地资源分布',
    match: ['土地资源', '耕地', '林地', '草地', '难利用土地'],
    formula: '耕地主要在东部平原盆地；林地在东北、西南、东南山区；草地在西部内陆；难利用土地在西北',
    hint: '切换「土地类型高亮」，看利用类型与地形气候的对应；易错：西部土地利用以草地和难利用土地为主。',
    params: [{ key: 'type', label: '土地类型', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['耕地', '林地', '草地', '难利用土地'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '耕地', where: '东部季风区平原、盆地及低缓丘陵（东北平原、华北平原、长江中下游平原）', col: '#ffe6a8' },
        { name: '林地', where: '东北大小兴安岭/长白山、西南横断山区、东南丘陵（人工林）', col: '#d8efd2' },
        { name: '草地', where: '北部、西部内陆（内蒙古高原、青藏高原），发展畜牧业', col: '#d9ead0' },
        { name: '难利用土地', where: '西北沙漠、戈壁、石山、高寒荒漠、永久积雪冰川', col: '#ebe2d5' }
      ][Math.round(clamp(v.type, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.type, 0, 3));
      var s = HEAD('中国主要土地利用类型分布', '土地利用类型与地形、气候（降水）密切相关；因地制宜');
      var kk = 3.15, x0 = 104, y0 = 35, cx = 175, cy = 158;
      function pr(ll) { return [cx + (ll[0] - x0) * kk, cy - (ll[1] - y0) * kk]; }
      var zones = [
        { p: [[112, 45], [134, 47], [121, 30], [110, 31]], col: '#ffe6a8' },
        { p: [[118, 50], [134, 48], [126, 40], [119, 41]], col: '#d8efd2' },
        { p: [[75, 42], [116, 44], [102, 28], [80, 29]], col: '#d9ead0' },
        { p: [[74, 42], [100, 42], [96, 34], [78, 36]], col: '#ebe2d5' }
      ];
      s += chinaMap({ polygons: zones.map(function (z, i) { return { pts: z.p, fill: i === k ? z.col : 'rgba(255,255,255,.04)', stroke: i === k ? ORANGE : 'rgba(130,140,155,.3)', w: i === k ? 2 : 0.7 }; }) });
      s += NOTE(312, 68, 214, 190, [
        ['高亮类型', c.name, ORANGE, 12],
        ['主要分布', c.where, BLUE, 10],
        ['基本国策', '十分珍惜、合理利用土地和切实保护耕地', GREEN, 10],
        ['易错', '耕地集中在东部季风区；西部以草地、难利用土地为主', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前类型', '' + c.name + '：' + c.where],
        ['总体特点', '土地类型齐全，耕地比重小、难利用土地比重大，地区分布不均'],
        ['基本国策', '十分珍惜、合理利用土地和切实保护耕地（18 亿亩耕地红线）'],
        ['易错', '林地三大区：东北、西南、东南；草地主要在西部内陆']]);
    }
  });

  /* 43 水资源时空分布 */
  GE({
    id: 'geo-j43', title: '水资源时空分布',
    match: ['水资源', '南多北少', '夏秋多冬春少', '跨流域调水', '水库'],
    formula: '空间：南多北少、东多西少；时间：夏秋多、冬春少，年际变化大',
    hint: '调「季节」与「区域」，看降水径流对比；解决空间不均靠跨流域调水，时间不均靠水库。',
    params: [
      { key: 'season', label: '季节', type: 'toggle', def: 0, options: ['夏秋季', '冬春季'] },
      { key: 'region', label: '区域', type: 'toggle', def: 0, options: ['南方', '北方'] }
    ],
    calc: function (v) {
      var wet = !v.season, south = !v.region;
      return { wet: wet, south: south, pct: (south ? 80 : 20) * (wet ? 0.75 : 0.25),
        solve: south ? '水资源相对丰富，仍需注意季节调配' : (wet ? '降水集中，注意防洪蓄水' : '缺水严重，需跨流域调水＋节约用水') };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国水资源时空分布', '空间：南多北少、东多西少；时间：夏秋多、冬春少');
      var bx = 46, by = 82, bw = 200, bh = 130;
      s += B(bx, by, bw, bh, '#f7f9fc', '#c3cad6', 1.2, 6) + T(bx + bw / 2, by + 18, '南北方水资源对比', GRAY, 10.5, 800, 'middle');
      s += B(bx + 30, by + bh - 90, 48, 90, '#9cc7f5', BLUE, 1, 0) + T(bx + 54, by + bh - 96, '南 80%', BLUE, 10, 800, 'middle');
      s += B(bx + 120, by + bh - 24, 48, 24, '#f5cfa8', ORANGE, 1, 0) + T(bx + 144, by + bh - 30, '北 20%', ORANGE, 10, 800, 'middle');
      s += B(290, 82, 214, 130, '#f7f9fc', '#c3cad6', 1.2, 6) + T(397, 100, '季节分配（年内）', GRAY, 10.5, 800, 'middle');
      var months = [8, 12, 22, 45, 70, 95, 120, 110, 70, 32, 15, 8];
      months.forEach(function (h, i) {
        var hi = (i >= 5 && i <= 8) === c.wet;
        s += B(302 + i * 16, 196 - h, 11, h, hi ? BLUE : '#dbe5f2', hi ? BLUE : '#c3cad6', 0.6, 0);
      });
      s += T(302, 208, '1月', GRAY, 9) + T(480, 208, '12月', GRAY, 9);
      s += NOTE(36, 232, 468, 78, [
        ['当前', (c.south ? '南方' : '北方') + ' · ' + (c.wet ? '夏秋' : '冬春') + '：约占全国水量 ' + n(c.pct, 0) + '%', ORANGE, 11.5],
        ['对策', '空间不均→跨流域调水（南水北调）；时间不均→兴修水库；根本→节约用水、防治污染', GREEN, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前组合', (c.south ? '南方' : '北方') + '、' + (c.wet ? '夏秋季' : '冬春季') + '，约占全国水资源 ' + n(c.pct, 0) + '%'],
        ['空间分布', '南多北少、东多西少（南方约占 80%，北方约占 20%）'],
        ['时间分布', '夏秋多、冬春少，年际变化大'],
        ['解决措施', '空间不均→跨流域调水；时间不均→修建水库；同时节约用水、防治水污染']]);
    }
  });

  /* 44 南水北调路线 */
  GE({
    id: 'geo-j44', title: '南水北调路线',
    match: ['南水北调', '东线', '中线', '西线', '跨流域调水'],
    formula: '把长江流域富余水资源调往缺水的华北、西北；东线沿京杭运河，中线自丹江口水库，西线通长江上游至黄河上游',
    hint: '切「东/中/西线」，看调水线路逐段点亮；易错：东线黄河以南需逐级提水，中线可自流引水。',
    params: [
      { key: 'line', label: '调水线路', min: 0, max: 2, step: 1, def: 1,
        display: function (v) { return ['东线', '中线', '西线'][Math.round(v)]; } },
      { key: 'prog', label: '线路点亮 (%)', min: 20, max: 100, step: 10, def: 100 }
    ],
    calc: function (v) {
      return [
        { name: '东线', from: '长江下游（扬州）', to: '山东、华北', feat: '利用京杭大运河，黄河以南需逐级提水', col: BLUE,
          pts: [[119, 32], [118, 35], [117, 38], [116, 40]] },
        { name: '中线', from: '丹江口水库（汉江）', to: '北京、天津', feat: '地势南高北低，可全线自流引水，水质较好', col: GREEN,
          pts: [[111, 32], [113, 35], [115, 38], [116, 40]] },
        { name: '西线', from: '长江上游（金沙江/雅砻江/大渡河）', to: '黄河上游（西北）', feat: '穿越巴颜喀拉山，工程难度最大（规划中）', col: ORANGE,
          pts: [[98, 30], [99, 33], [100, 35], [101, 36]] }
      ][Math.round(clamp(v.line, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.line, 0, 2));
      var s = HEAD('南水北调三线工程', '缓解华北、西北水资源短缺；东线借运河、中线可自流、西线难度最大');
      var kk = 3.15, x0 = 104, y0 = 35, cx = 175, cy = 158;
      function pr(ll) { return [cx + (ll[0] - x0) * kk, cy - (ll[1] - y0) * kk]; }
      var all = [
        { pts: [[119, 32], [118, 35], [117, 38], [116, 40]], col: BLUE },
        { pts: [[111, 32], [113, 35], [115, 38], [116, 40]], col: GREEN },
        { pts: [[98, 30], [99, 33], [100, 35], [101, 36]], col: ORANGE }
      ];
      s += chinaMap({});
      all.forEach(function (ln, i) {
        var cnt = Math.max(2, Math.round(ln.pts.length * (i === k ? v.prog / 100 : 0.5)));
        var q = ln.pts.slice(0, cnt).map(pr);
        if (q.length > 1) {
          s += curve(q, i === k ? ln.col : '#c3cad6', i === k ? 3.6 : 1.4);
          if (i === k) s += AR(q[q.length - 2][0], q[q.length - 2][1], q[q.length - 1][0], q[q.length - 1][1], ln.col, 3.2);
        }
      });
      s += NOTE(312, 68, 214, 190, [
        ['当前线路', c.name + '（点亮 ' + v.prog + '%）', c.col, 11.5],
        ['起点', c.from, BLUE, 10],
        ['终点', c.to, GREEN, 10],
        ['特点', c.feat, GRAY, 10],
        ['易错', '东线黄河以南需提水，中线可自流', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前线路', '南水北调' + c.name + '：' + c.from + ' → ' + c.to],
        ['工程特点', c.feat],
        ['三线对比', '东线利用京杭大运河、工程量小但需提水；中线水质好、可自流；西线工程最艰巨'],
        ['易错', '南水北调解决的是水资源空间分布不均，修建水库解决时间分布不均']]);
    }
  });

  /* 45 中国温度带 */
  GE({
    id: 'geo-j45', title: '中国温度带',
    match: ['温度带', '积温', '热带', '亚热带', '暖温带', '中温带', '寒温带', '青藏高原区'],
    formula: '依据 ≥10 ℃ 积温划分：热带 >8000 ℃、亚热带 4500~8000 ℃、暖温带 3400~4500 ℃、中温带 1600~3400 ℃、寒温带 <1600 ℃',
    hint: '调「温度带」，看分布与代表作物；易错：青藏高原因海拔高单独划为青藏高原区。',
    params: [{ key: 'z', label: '温度带', min: 0, max: 5, step: 1, def: 1,
      display: function (v) { return ['热带', '亚热带', '暖温带', '中温带', '寒温带', '青藏高原区'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '热带', 积: '>8000℃', crop: '水稻、热带水果（香蕉、菠萝）、一年三熟', reg: '海南、雷州半岛、中国台湾南部、云南南部' },
        { name: '亚热带', 积: '4500~8000℃', crop: '水稻、油菜、甘蔗、柑橘，一年两熟到三熟', reg: '秦岭—淮河以南' },
        { name: '暖温带', 积: '3400~4500℃', crop: '冬小麦、玉米、苹果、梨，两年三熟或一年两熟', reg: '华北平原、黄土高原、新疆南部' },
        { name: '中温带', 积: '1600~3400℃', crop: '春小麦、大豆、甜菜，一年一熟', reg: '东北平原、内蒙古高原、准噶尔盆地' },
        { name: '寒温带', 积: '&lt;1600℃', crop: '早熟春小麦、马铃薯，一年一熟', reg: '大兴安岭北段' },
        { name: '青藏高原区', 积: '高寒（积温低）', crop: '青稞、豌豆、牦牛（河谷农业）', reg: '青藏高原（海拔高）' }
      ][Math.round(clamp(v.z, 0, 5))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.z, 0, 5)), s = HEAD('中国温度带与作物熟制', '划分指标：≥10 ℃ 持续期积温；青藏高原因海拔高单独成区');
      var bars = ['#ffe0a8', '#d8efd2', '#f5e4c8', '#dbeaff', '#e4ecf8', '#e4dcff'];
      var x = 40, y = 84;
      for (var i = 0; i < 6; i++) {
        var yy = y + i * 28;
        s += B(x, yy, 250, 24, i === k ? bars[i] : '#f7f9fc', i === k ? ORANGE : '#c3cad6', i === k ? 2 : 1, 4);
        s += T(x + 10, yy + 16, ['热带', '亚热带', '暖温带', '中温带', '寒温带', '青藏高原区'][i], i === k ? ORANGE : GRAY, 10.5, 800);
        s += T(x + 236, yy + 16, ['>8000', '4500~8000', '3400~4500', '1600~3400', '&lt;1600', '高寒'][i], GRAY, 9.5, 700, 'end');
      }
      s += NOTE(310, 76, 216, 186, [
        ['当前温度带', c.name, ORANGE, 12],
        ['≥10℃积温', c.积, BLUE, 11],
        ['主要作物/熟制', c.crop, GREEN, 10],
        ['分布', c.reg, GRAY, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前温度带', '' + c.name + '（≥10 ℃ 积温 ' + c.积 + '）'],
        ['作物与熟制', c.crop], ['主要分布', c.reg],
        ['易错', '青藏高原不是寒温带，而是单独的「青藏高原区」（海拔高、气温低）；热带作物一年三熟，中温带一年一熟']]);
    }
  });

  /* 46 中国干湿地区 */
  GE({
    id: 'geo-j46', title: '中国干湿地区',
    match: ['干湿地区', '湿润区', '半湿润区', '半干旱区', '干旱区', '降水量与蒸发量'],
    formula: '按降水量与蒸发量的对比划分：湿润 >800mm、半湿润 400~800mm、半干旱 200~400mm、干旱 <200mm',
    hint: '调「年降水量」，看降水量与蒸发量对比和干湿区判定；易错：干湿看「降水−蒸发」，不只是降水量。',
    params: [{ key: 'rain', label: '年降水量 (mm)', min: 50, max: 1600, step: 50, def: 650 }],
    calc: function (v) {
      var zone = v.rain >= 800 ? '湿润区' : v.rain >= 400 ? '半湿润区' : v.rain >= 200 ? '半干旱区' : '干旱区';
      var veg = v.rain >= 800 ? '森林' : v.rain >= 400 ? '森林草原' : v.rain >= 200 ? '草原' : '荒漠草原、荒漠';
      return { rain: v.rain, zone: zone, veg: veg, evap: clamp(v.rain * 0.75 + 250, 300, 1000) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国干湿地区划分', '依据「降水量与蒸发量的对比关系」；湿润区降水>蒸发，干旱区蒸发远大于降水');
      var x = 46, y = 90, w = 300, h = 128;
      s += B(x, y, w, h, '#f7f9fc', '#c3cad6', 1.2, 6);
      var bars = [['湿润', 800, '#4a8f3c'], ['半湿润', 400, '#9cc76b'], ['半干旱', 200, '#e7c36a'], ['干旱', 0, '#e0a878']];
      bars.forEach(function (b, i) {
        var bx = x + i * 74;
        s += B(bx + 6, y + 24, 60, 84, b[2], 'none', 0, 3);
        s += T(bx + 36, y + 18, b[0], GRAY, 9.5, 800, 'middle');
        s += T(bx + 36, y + 122, '≥' + b[1] + 'mm', GRAY, 8.8, 700, 'middle');
      });
      var px = x + 6 + clamp(c.rain / 1600, 0, 1) * (w - 20);
      s += AR(px, y + 4, px, y + 112, RED, 2.4) + T(clamp(px, x + 45, x + w - 45), y - 6, c.rain + ' mm → ' + c.zone, RED, 10.5, 800, 'middle');
      s += NOTE(36, 234, 468, 76, [
        ['当前年降水量', c.rain + ' mm → ' + c.zone + '，典型植被：' + c.veg, ORANGE, 11.5],
        ['界线', '800 mm（湿润/半湿润，约秦岭—淮河）、400 mm（半湿润/半干旱，约季风区界）、200 mm（半干旱/干旱）', BLUE, 10],
        ['易错', '干湿地区依据降水量与蒸发量的对比，东北部分地区蒸发弱也属湿润/半湿润', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['年降水量', '' + c.rain + ' mm → ' + c.zone + '，典型植被 ' + c.veg],
        ['四类干湿区', '湿润（>800 mm）、半湿润（400~800 mm）、半干旱（200~400 mm）、干旱（<200 mm）'],
        ['划分依据', '降水量与蒸发量的对比（降水量大于蒸发量为湿润、半湿润）'],
        ['易错', '干湿区与温度带划分指标不同；东北平原北部因蒸发弱属半湿润区而非干旱区']]);
    }
  });

  /* 47 中国行政区划 */
  GE({
    id: 'geo-j47', title: '中国行政区划',
    match: ['行政区划', '省级行政区', '34个省级行政区', '简称', '行政中心'],
    formula: '现行行政区划：省 23 个、自治区 5 个、直辖市 4 个、特别行政区 2 个，共 34 个省级行政区',
    hint: '选「省级行政区」，地图高亮其大致位置并显示简称与行政中心。',
    params: [{ key: 'p', label: '省级行政区', min: 0, max: 9, step: 1, def: 0,
      display: function (v) { return ['北京', '上海', '广东', '四川', '新疆', '黑龙江', '云南', '台湾', '香港', '澳门'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '北京市', short: '京', cap: '北京', lon: 116, lat: 40, col: RED },
        { name: '上海市', short: '沪', cap: '上海', lon: 121, lat: 31, col: BLUE },
        { name: '广东省', short: '粤', cap: '广州', lon: 113, lat: 23, col: GREEN },
        { name: '四川省', short: '川/蜀', cap: '成都', lon: 103, lat: 31, col: ORANGE },
        { name: '新疆维吾尔自治区', short: '新', cap: '乌鲁木齐', lon: 87, lat: 42, col: PURPLE },
        { name: '黑龙江省', short: '黑', cap: '哈尔滨', lon: 128, lat: 47, col: TEAL },
        { name: '云南省', short: '云/滇', cap: '昆明', lon: 102, lat: 25, col: GOLD },
        { name: '台湾省', short: '台', cap: '台北', lon: 121, lat: 24, col: CYAN },
        { name: '香港特别行政区', short: '港', cap: '香港', lon: 114, lat: 22, col: RED },
        { name: '澳门特别行政区', short: '澳', cap: '澳门', lon: 113, lat: 22, col: ORANGE }
      ][Math.round(clamp(v.p, 0, 9))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('中国行政区划：34 个省级行政区', '23 省 + 5 自治区 + 4 直辖市 + 2 特别行政区');
      s += chinaMap({ pins: [[c.lon, c.lat, c.col, 5.5, c.short]] });
      s += NOTE(312, 68, 214, 190, [
        ['省级行政区', c.name, c.col, 11],
        ['简称', c.short, ORANGE, 12],
        ['行政中心', c.cap, BLUE, 11],
        ['数量', '23 省 / 5 自治区 / 4 直辖市 / 2 特别行政区', GRAY, 10],
        ['易错', '中国台湾、中国香港、中国澳门均为中国省级行政区', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前省级行政区', '' + c.name + '（简称 ' + c.short + '，行政中心 ' + c.cap + '）'],
        ['三级行政区划', '省（自治区、直辖市、特别行政区）—县（市、自治县）—乡（镇、民族乡）'],
        ['总数', '34 个省级行政区：23 省、5 自治区、4 直辖市、2 特别行政区'],
        ['易错', '中国台湾省、中国香港特别行政区、中国澳门特别行政区都是中国领土不可分割的部分']]);
    }
  });

  /* 48 北方地区自然特征 */
  GE({
    id: 'geo-j48', title: '北方地区自然特征',
    match: ['北方地区', '黑土地', '黄土地', '旱地农业', '温带季风'],
    formula: '位于秦岭—淮河以北、大兴安岭以东；温带季风气候，耕地以旱地为主，东北黑土地、华北黄土地',
    hint: '调「子区域」，看东北与华北土壤、作物与熟制差异；易错：北方不是全都一年一熟。',
    params: [{ key: 'sub', label: '子区域', type: 'toggle', def: 0, options: ['东北三省', '华北平原/黄土高原'] }],
    calc: function (v) {
      return v.sub ? { name: '华北平原与黄土高原', soil: '黄土地', crop: '冬小麦、玉米、棉花、苹果', ripe: '两年三熟或一年两熟',
        lim: '春旱、盐碱、风沙；黄土高原水土流失' } :
        { name: '东北三省', soil: '黑土地（肥沃）', crop: '春小麦、玉米、大豆、甜菜、水稻', ripe: '一年一熟',
          lim: '纬度高，热量不足，易受低温冻害' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('北方地区自然特征', '地形：东北平原、华北平原、黄土高原；气候：温带季风（雨热同期）');
      s += B(36, 70, 468, 136, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += POLY([[46, 178], [180, 178], [250, 116], [340, 178], [494, 178], [494, 198], [46, 198]],
        v.sub ? '#f2dfba' : '#5e4b3c', v.sub ? GOLD : BROWN, 1.6);
      s += T(110, 148, v.sub ? '华北平原（黄土地）' : '东北平原（黑土地）', v.sub ? GOLD : BROWN, 11, 800, 'middle');
      s += AR(280, 100, 280, 150, BLUE, 2.4) + T(292, 120, '夏季风带来降水', BLUE, 10, 800);
      s += NOTE(36, 222, 468, 88, [
        ['子区域 / 土壤', c.name + ' · ' + c.soil, ORANGE, 11.5],
        ['主要作物 / 熟制', c.crop + '；' + c.ripe, GREEN, 10.5],
        ['主要限制', c.lim, RED, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['区域', '' + c.name + '，土壤：' + c.soil],
        ['作物与熟制', c.crop + '，' + c.ripe],
        ['限制因素', c.lim],
        ['易错', '东北平原一年一熟（春小麦），华北平原两年三熟/一年两熟（冬小麦）']]);
    }
  });

  /* 49 南方地区水田农业 */
  GE({
    id: 'geo-j49', title: '南方地区水田农业',
    match: ['南方地区', '水田农业', '水稻', '红壤', '一年两熟到三熟'],
    formula: '秦岭—淮河以南，亚热带/热带季风气候，水热充足，耕地以水田为主，水稻为主粮',
    hint: '调「农事阶段」，看育秧→插秧→生长→收割流程与水位变化。',
    params: [{ key: 'stage', label: '农事阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['育秧', '插秧', '生长期', '收割'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '育秧', act: '气温回升，秧田育苗，需水保温', h: 12 },
        { name: '插秧', act: '水田犁耙平整，秧苗按行距插入', h: 22 },
        { name: '生长期', act: '高温多雨、雨热同期，田间保持浅水层', h: 32 },
        { name: '收割', act: '稻谷成熟，排水晒田后收割', h: 6 }
      ][Math.round(clamp(v.stage, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.stage, 0, 3)), s = HEAD('南方水田农业：农事流程', '亚热带/热带季风气候，水热充足，水田为主，一年两熟到三熟');
      s += B(36, 74, 468, 140, '#f3f9f2', '#c3cad6', 1.2, 6);
      s += B(56, 170, 428, 34, '#9cc7f5', BLUE, 1.2, 3);
      for (var i = 0; i < 14; i++) {
        var xx = 72 + i * 29;
        var sh = k === 0 ? 6 : k === 1 ? 16 : k === 2 ? 34 : 24;
        s += L(xx, 172, xx, 172 - sh, GREEN, 1.8);
        if (k >= 2) s += L(xx, 172 - sh, xx + 7, 172 - sh - 8, GOLD, 1.6);
      }
      s += T(270, 96, c.name + '：' + c.act, ORANGE, 11, 800, 'middle');
      s += NOTE(36, 230, 468, 80, [
        ['农事阶段', c.name + '（水深 ' + c.h + ' mm）', BLUE, 11.5],
        ['自然条件', '亚热带/热带季风，年降水 >800 mm，热量足、雨热同期', GREEN, 10.5],
        ['易错', '南方耕地以水田为主；红壤呈酸性需改良；一年两熟到三熟', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['农事阶段', '' + c.name + '：' + c.act + '（田间水深 ' + c.h + ' mm）'],
        ['作物与熟制', '水稻为主，兼油菜、甘蔗、茶叶、柑橘；一年两熟到三熟'],
        ['自然条件', '亚热带/热带季风气候，水热充足、雨热同期；平原与丘陵梯田广布'],
        ['易错', '南方土壤以红壤（酸性）为主，东北是黑土、华北是黄土']]);
    }
  });

  /* 50 西北地区干旱成因 */
  GE({
    id: 'geo-j50', title: '西北地区干旱成因',
    match: ['西北地区', '干旱成因', '距海远', '地形阻挡', '水汽衰减'],
    formula: '深居内陆、距海遥远，加上山脉对湿润气流的阻挡，水汽沿途衰减，降水由东向西减少',
    hint: '调「距海距离」，看水汽输送逐段衰减与景观由草原过渡到荒漠；易错：主因是海陆位置而非纬度。',
    params: [{ key: 'dist', label: '距太平洋距离 (km)', min: 500, max: 4000, step: 250, def: 2000 }],
    calc: function (v) {
      var rain = clamp(400 * Math.exp(-(v.dist - 500) / 1300), 20, 400);
      var view = rain > 200 ? '草原' : rain > 80 ? '荒漠草原' : '荒漠';
      return { dist: v.dist, rain: rain, view: view };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('西北地区干旱成因：距海远 + 地形阻挡', '水汽自东向西逐段衰减，景观依次为草原 → 荒漠草原 → 荒漠');
      s += B(36, 76, 468, 132, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += B(36, 174, 468, 34, '#f2dfba', GOLD, 1.2, 0);
      s += POLY([[220, 174], [260, 118], [300, 174]], '#e0d5c0', BROWN, 1.5);
      s += T(260, 108, '山脉阻挡', BROWN, 9.5, 800, 'middle');
      s += AR(440, 112, 310, 112, BLUE, 2.6) + T(438, 100, '海洋水汽 →', BLUE, 10, 800, 'end');
      s += AR(210, 112, 80, 112, BLUE, 1.5, true) + T(140, 100, '水汽衰减', BLUE, 10, 700, 'middle');
      var px = 36 + clamp(c.dist / 4000, 0, 1) * 440;
      s += C(px, 192, 5, RED, '#fff', 1.4) + T(clamp(px - 50, 44, 410), 218, c.dist + ' km · ' + c.view, RED, 10, 800);
      s += NOTE(36, 232, 468, 78, [
        ['年降水量', '约 ' + n(c.rain, 0) + ' mm → ' + c.view, ORANGE, 11.5],
        ['两大成因', '① 深居内陆、距海遥远 ② 山脉阻挡湿润气流', BLUE, 10.5],
        ['易错', '西北干旱的主因是海陆位置＋地形，不是纬度高；绿洲靠高山冰雪融水', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['距海距离', '' + c.dist + ' km → 年降水约 ' + n(c.rain, 0) + ' mm，景观：' + c.view],
        ['干旱成因', '深居内陆、距海遥远 + 山脉阻挡水汽进入'],
        ['景观变化', '自东向西（降水减少）：草原 → 荒漠草原 → 荒漠'],
        ['易错', '主因不是纬度；塔里木盆地绿洲水源主要来自高山冰雪融水']]);
    }
  });

  /* 51 青藏地区高寒特征 */
  GE({
    id: 'geo-j51', title: '青藏地区高寒特征',
    match: ['青藏地区', '高寒', '海拔与气温', '河谷农业', '牦牛'],
    formula: '平均海拔 >4000 m，气温随海拔每升 100 m 降约 0.6 ℃；农业分布在海拔较低的河谷地带',
    hint: '调「海拔」，看气温下降与农业类型变化；易错：青藏地区农业是河谷农业，不是绿洲农业。',
    params: [{ key: 'alt', label: '海拔 (m)', min: 1000, max: 5500, step: 250, def: 4000 }],
    calc: function (v) {
      var t = 26 - (v.alt - 1000) / 100 * 0.6;
      var ag = v.alt < 3200 ? '种植业（青稞、小麦）' : v.alt < 4200 ? '河谷农业（雅鲁藏布江谷地、湟水谷地）' : '高寒牧业（牦牛、藏绵羊）';
      return { alt: v.alt, t: t, ag: ag };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('青藏地区「高」导致「寒」', '海拔每升高 100 m，气温约下降 0.6 ℃；农业集中于海拔较低的河谷');
      s += POLY([[36, 222], [140, 150], [220, 118], [300, 92], [390, 140], [504, 222]], '#e6e2f5', PURPLE, 1.6);
      var py = 222 - (c.alt - 1000) / 4500 * 130;
      var px = 36 + (c.alt - 1000) / 4500 * 268;
      s += C(px, py, 6, RED, '#fff', 1.5) + T(clamp(px + 10, 50, 360), py - 10, c.alt + ' m · ' + n(c.t, 1) + '℃', RED, 10.5, 800);
      s += AR(300, 200, 300, 100, BLUE, 2.2) + T(312, 150, '海拔↑ 气温↓', BLUE, 10.5, 800);
      s += NOTE(36, 240, 468, 70, [
        ['当前海拔 / 气温', c.alt + ' m · 约 ' + n(c.t, 1) + ' ℃', ORANGE, 11.5],
        ['农业类型', c.ag, GREEN, 11],
        ['易错', '青藏高原为河谷农业（热量较足）；西北绿洲为绿洲农业（水源充足）', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['海拔与气温', '' + c.alt + ' m → 约 ' + n(c.t, 1) + ' ℃（每升 100 m 降 0.6 ℃）'],
        ['农业类型', c.ag],
        ['主要河谷', '雅鲁藏布江谷地、湟水谷地（海拔较低、热量条件较好、水源充足）'],
        ['易错', '青藏地区突出的自然特征是高寒，农业是河谷农业；西北是干旱、绿洲农业']]);
    }
  });

  /* 52 东北三省商品粮基地 */
  GE({
    id: 'geo-j52', title: '东北三省商品粮基地',
    match: ['东北三省', '商品粮基地', '黑土地', '春小麦', '机械化'],
    formula: '地广人稀、黑土肥沃、地形平坦、雨热同期、机械化水平高 → 粮食商品率高',
    hint: '调「机械化率/人口密度」，看商品率变化；易错：东北一年一熟，但因人均耕地多而商品率高。',
    params: [{ key: 'mech', label: '机械化率 (%)', min: 40, max: 100, step: 5, def: 90 }],
    calc: function (v) { return { mech: v.mech, surplus: clamp(40 + v.mech * 0.5, 50, 90) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('东北三省商品粮基地', '黑土广布 · 地形平坦 · 地广人稀 · 机械化水平高 → 商品率高');
      s += B(36, 74, 468, 140, '#eef6e8', GREEN, 1.2, 6);
      s += B(50, 150, 440, 48, '#5e4b3c', BROWN, 1, 0) + T(270, 180, '东北黑土地（肥沃，一年一熟）', '#f7e7cf', 11, 800, 'middle');
      for (var k = 0; k < 8; k++) {
        var xx = 68 + k * 54;
        s += L(xx, 150, xx, 122, GOLD, 2) + T(xx, 116, '🌾', GOLD, 10, 700, 'middle');
      }
      s += T(270, 98, '地广人稀 → 人均耕地多 → 余粮多', ORANGE, 11, 800, 'middle');
      s += NOTE(36, 230, 468, 80, [
        ['机械化率', c.mech + '% → 粮食商品率约 ' + n(c.surplus, 0) + '%', ORANGE, 11.5],
        ['主要作物', '春小麦、玉米、大豆、甜菜、水稻', GREEN, 10.5],
        ['易错', '东北一年一熟但商品率高，原因是地广人稀、人均耕地多，不是复种指数高', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['机械化率', '' + c.mech + '%，估算商品率约 ' + n(c.surplus, 0) + '%'],
        ['有利条件', '黑土肥沃、地形平坦开阔、雨热同期、地广人稀、机械化与科技水平高'],
        ['作物', '春小麦、玉米、大豆、甜菜、水稻（一年一熟）'],
        ['易错', '商品率高≠单产最高或一年多熟，关键是人均耕地多、消费少、余粮多']]);
    }
  });

  /* 53 黄土高原水土流失 */
  GE({
    id: 'geo-j53', title: '黄土高原水土流失',
    match: ['水土流失', '黄土高原', '植被覆盖', '水土保持', '千沟万壑'],
    formula: '土质疏松、夏季多暴雨、植被稀少、坡度大 → 水土流失；治理关键在于植树种草、保持水土',
    hint: '调「植被覆盖率」，看坡面侵蚀沟深浅与含沙量变化；易错：治理根本是恢复植被，不是只修梯田。',
    params: [{ key: 'veg', label: '植被覆盖率 (%)', min: 0, max: 90, step: 10, def: 20 }],
    calc: function (v) {
      var loss = clamp(100 - v.veg * 1.05, 5, 100);
      return { veg: v.veg, loss: loss, gully: (1 - v.veg / 100) * 34 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('黄土高原水土流失与治理', '原因：土质疏松 + 夏季暴雨 + 植被稀少 + 坡陡；治理：植树种草、打坝淤地、缓坡修梯田');
      var g = c.gully;
      s += POLY([[36, 120], [170, 150], [250, 150 + g], [330, 150], [504, 120], [504, 226], [36, 226]], '#e8d3a8', BROWN, 1.5);
      s += PATH('M 250 ' + (150 + g) + ' Q 265 ' + (175 + g * 0.5) + ' 250 220', 'none', ORANGE, 2);
      s += AR(270, 138, 270, 208, ORANGE, 2.2) + T(282, 172, '暴雨冲刷', ORANGE, 10, 800);
      for (var k = 0; k < Math.round(c.veg / 10); k++) {
        var tx = 60 + k * 48, ty = 124 + Math.abs(k - 4) * 4;
        s += L(tx, ty, tx, ty - 16, GREEN, 2) + C(tx, ty - 20, 8, '#9cc76b', GREEN, 1);
      }
      s += NOTE(36, 238, 468, 72, [
        ['植被覆盖率', c.veg + '% → 水土流失强度约 ' + n(c.loss, 0) + '%', ORANGE, 11.5],
        ['后果', '千沟万壑、土壤肥力下降；黄河含沙量增大，下游形成「地上河」', BLUE, 10.2],
        ['治理关键', '植树种草恢复植被（生物措施）＋ 缓坡梯田、沟谷打坝淤地', GREEN, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['植被覆盖', '' + c.veg + '% → 水土流失强度约 ' + n(c.loss, 0) + '%'],
        ['自然原因', '黄土土质疏松、垂直节理发育；夏季降水集中且多暴雨；地形坡度较大'],
        ['人为原因', '过度开垦、过度放牧、乱砍滥伐、采矿修路破坏地表'],
        ['治理', '植树种草（根本）、缓坡修梯田、沟谷打坝淤地、合理安排生产活动']]);
    }
  });

  /* 54 长江三角洲区位 */
  GE({
    id: 'geo-j54', title: '长江三角洲区位优势',
    match: ['长江三角洲', '长三角', '区位优势', '河湖密布', '沪宁杭'],
    formula: '地处江海交汇之地、地形平坦、水热充足、河湖密布，交通便利、市场广阔、工农业基础雄厚',
    hint: '调「图层」，叠加地形/水网/交通/城市，看区位优势如何共同作用。',
    params: [{ key: 'layer', label: '区位图层', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['江海位置', '地形与水网', '交通干线', '城市与市场'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '江海交汇', desc: '位于长江入海口、濒临东海与黄海，既能沿江联系内陆，又能海运通向世界' },
        { name: '地形与水网', desc: '长江中下游平原地势平坦、土壤肥沃，太湖等河湖密布，灌溉与水运便利' },
        { name: '交通干线', desc: '京沪、沪杭铁路与高速公路、长江航道、上海港与宁波舟山港组成综合交通网' },
        { name: '城市与市场', desc: '上海、南京、杭州等城市密集，人口众多、消费市场广阔、科技与工业基础强' }
      ][Math.round(clamp(v.layer, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.layer, 0, 3)), s = HEAD('长江三角洲区位优势', '「江海交汇之地」：沿江、沿海、铁路、港口联运，城市群密集');
      s += B(36, 68, 290, 174, '#eef7ff', BLUE, 1.3, 6);
      s += PATH('M 36 120 Q 130 145 200 130 T 326 150', 'none', BLUE, k === 0 || k === 1 ? 5 : 2.5);
      if (k === 1) { s += EL(150, 190, 34, 20, '#9cc7f5', BLUE, 1.2) + T(150, 194, '太湖', BLUE, 9.5, 800, 'middle'); }
      if (k === 2) { s += L(60, 200, 300, 100, ORANGE, 2.6) + L(60, 100, 300, 200, ORANGE, 2.6) + T(180, 90, '铁路/高速干线', ORANGE, 9.5, 800, 'middle'); }
      var cities = [[245, 130, '上海'], [110, 150, '南京'], [185, 205, '杭州']];
      cities.forEach(function (q) { s += C(q[0], q[1], 5, RED, '#fff', 1.2) + T(q[0] + 8, q[1] - 4, q[2], RED, 9.5, 800); });
      if (k === 3) s += C(245, 130, 18, 'none', RED, 1.5, true);
      s += NOTE(340, 68, 176, 174, [
        ['当前图层', c.name, RED, 11.5],
        ['区位优势', c.desc, BLUE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前图层', '' + c.name + '：' + c.desc],
        ['核心优势', '江海交汇的地理位置；地势平坦、水热充足；水陆交通便利；城市与市场广阔'],
        ['城市群', '以上海为核心，包括南京、杭州、苏州等，是我国最大的城市群之一'],
        ['易错', '长三角发展不完全靠矿产（矿产能源缺乏），靠位置、交通、市场与技术']]);
    }
  });

  /* 55 塔里木盆地绿洲 */
  GE({
    id: 'geo-j55', title: '塔里木盆地绿洲分布',
    match: ['塔里木盆地', '绿洲', '天山', '昆仑山', '冰雪融水'],
    formula: '塔里木盆地深居内陆、极端干旱；绿洲沿盆地边缘山麓地带分布，水源来自高山冰雪融水',
    hint: '调「夏季气温」，看高山冰雪融水量与绿洲范围变化；易错：绿洲在盆地边缘而非中心。',
    params: [{ key: 'temp', label: '夏季气温 (°C)', min: 15, max: 35, step: 2, def: 26 }],
    calc: function (v) {
      var melt = clamp((v.temp - 10) * 8, 20, 220);
      return { temp: v.temp, melt: melt, r: 10 + (v.temp - 15) * 1.4 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('塔里木盆地绿洲：沿山麓分布', '水源来自天山、昆仑山冰雪融水；绿洲呈串珠状分布在盆地边缘');
      s += EL(175, 160, 125, 68, '#f2dfba', GOLD, 1.5);
      s += PATH('M 50 110 Q 175 70 300 110', 'none', '#c8d2df', GRAY, 10);
      s += PATH('M 50 212 Q 175 252 300 212', 'none', '#c8d2df', GRAY, 10);
      s += T(175, 82, '天山山脉（冰雪融水）', GRAY, 10, 800, 'middle');
      s += T(175, 248, '昆仑山脉（冰雪融水）', GRAY, 10, 800, 'middle');
      for (var k = 0; k < 9; k++) {
        var a = k / 9 * TAU, ox = 175 + 112 * Math.cos(a), oy = 160 + 58 * Math.sin(a);
        s += C(ox, oy, c.r, '#9cc76b', GREEN, 1.2);
        s += L(ox, oy, ox - Math.cos(a) * 12, oy - Math.sin(a) * 8, BLUE, 1.2, true);
      }
      s += T(175, 156, '塔克拉玛干沙漠', GOLD, 11, 800, 'middle');
      s += NOTE(320, 72, 196, 180, [
        ['夏季气温', c.temp + ' ℃', ORANGE, 12],
        ['冰雪融水', '约 ' + n(c.melt, 0) + '（相对量）', BLUE, 11],
        ['绿洲位置', '盆地边缘山麓地带', GREEN, 10.5],
        ['成因', '高山冰雪融水与山地降水汇成河流，在出山口形成冲积扇绿洲', GRAY, 10],
        ['易错', '绿洲不在盆地中心，而在边缘；水源是冰雪融水不是大气降水', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['夏季气温', '' + c.temp + ' ℃ → 高山冰雪融水相对量约 ' + n(c.melt, 0) + '，绿洲面积随之扩大'],
        ['分布规律', '绿洲沿塔里木盆地边缘（天山南麓、昆仑山北麓）呈串珠状分布'],
        ['水源', '天山、昆仑山高山冰雪融水及山地降水'],
        ['易错', '绿洲不在沙漠中心；夏季气温越高融水越多，绿洲水源越充足']]);
    }
  });


  /* ====================================================================
     二、高中地理（清单逐条 83 个）
     ==================================================================== */

  /* s01 黄赤交角 */
  GE({
    id: 'geo-s01', title: '黄赤交角',
    match: ['黄赤交角', '地轴倾角', '回归线', '极圈'],
    formula: '黄赤交角 = 黄道面与赤道面夹角 ≈ 23.5°；回归线纬度 = 黄赤交角，极圈纬度 = 90° − 黄赤交角',
    hint: '调「黄赤交角」，看回归线、极圈与五带范围同步联动；易错：黄赤交角变大则温带缩小。',
    params: [{ key: 'a', label: '黄赤交角 (°)', min: 10, max: 35, step: 0.5, def: 23.5 }],
    calc: function (v) { return { a: v.a, polar: 90 - v.a, tropic: 2 * v.a * 111, polarArea: 2 * v.a }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('黄赤交角与五带范围', '黄道面与赤道面的夹角；目前约 23.5°，与地轴倾角互余');
      s += L(46, 190, 290, 190, GRAY, 2) + T(54, 206, '黄道面（公转轨道面）', GRAY, 10, 700);
      s += L(46, 190, 290, 190 - 244 * Math.tan(c.a * RAD), BLUE, 2.4);
      s += T(180, 190 - 122 * Math.tan(c.a * RAD) - 12, '赤道面（夹角 ' + n(c.a, 1) + '°）', BLUE, 10.5, 800);
      s += AR(160, 190, 160, 190 - 50, PURPLE, 2.2) + T(172, 154, '地轴（与黄道面 ' + n(90 - c.a, 1) + '°）', PURPLE, 10, 700);
      s += NOTE(308, 70, 216, 180, [
        ['黄赤交角', n(c.a, 1) + '°', ORANGE, 12],
        ['回归线纬度', '±' + n(c.a, 1) + '°（热带跨度 ' + n(2 * c.a, 1) + '°）', BLUE, 10.5],
        ['极圈纬度', '±' + n(c.polar, 1) + '°', GREEN, 10.5],
        ['热带南北跨度', '约 ' + n(c.tropic, 0) + ' km', GRAY, 10],
        ['易错', '黄赤交角变大 → 热带、寒带扩大，温带缩小', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['黄赤交角', '' + n(c.a, 1) + '°；地轴与黄道面夹角 = ' + n(c.polar, 1) + '°'],
        ['回归线', '±' + n(c.a, 1) + '°；南北回归线间跨度 ' + n(2 * c.a, 1) + '° ≈ ' + n(c.tropic, 0) + ' km'],
        ['极圈', '±' + n(c.polar, 1) + '°'],
        ['易错', '黄赤交角变大 → 热带、寒带扩大，温带缩小；若变为 0° 则无四季更替']]);
    }
  });

  /* s02 太阳直射点回归运动 */
  GE({
    id: 'geo-s02', title: '太阳直射点回归运动',
    match: ['直射点回归', '回归年', '正弦曲线', '直射点移动速度'],
    formula: '太阳直射点纬度 δ = 23.5°·sin[360°(N−80)/365]，回归年 365日5时48分46秒',
    hint: '调「日期」，看直射点在地球上的位置及年周期曲线；回归线附近移动变慢并折返。',
    params: [{ key: 'n', label: '年内日序 N', min: 1, max: 365, step: 5, def: 172 }],
    calc: function (v) {
      var dec = 23.5 * Math.sin(TAU * (v.n - 80) / 365);
      var vel = 23.5 * Math.cos(TAU * (v.n - 80) / 365) * TAU / 365;
      return { n: v.n, dec: dec, vel: vel * 30 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('太阳直射点回归运动（回归年）', '3/21 赤道 → 6/22 北回归线 → 9/23 赤道 → 12/22 南回归线');
      var x = 40, y = 74, w = 450, h = 160;
      s += axes(x, y, w, h, '日期（3/21=80）', 'δ/°');
      s += L(x, y + h / 2, x + w, y + h / 2, '#c3cad6', 1, true);
      [-23.5, 23.5].forEach(function (d) {
        s += L(x, y + h / 2 - d / 30 * h * 0.7, x + w, y + h / 2 - d / 30 * h * 0.7, ORANGE, 1, true);
      });
      var pts = [], k;
      for (k = 0; k <= 72; k++) {
        var dd = 1 + 364 * k / 72;
        pts.push([x + (dd - 1) / 364 * w, y + h / 2 - 23.5 * Math.sin(TAU * (dd - 80) / 365) / 30 * h * 0.7]);
      }
      s += curve(pts, BLUE, 2.6);
      var qx = x + (c.n - 1) / 364 * w, qy = y + h / 2 - c.dec / 30 * h * 0.7;
      s += C(qx, qy, 5.5, RED, '#fff', 1.5) + T(clamp(qx + 9, x, x + w - 90), qy - 10, sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', RED, 10.5, 800);
      s += NOTE(36, 250, 470, 60, [
        ['第 ' + c.n + ' 天', 'δ = ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', ORANGE, 11.5],
        ['移动速度', '约 ' + n(Math.abs(c.vel), 2) + '°/月（回归线处趋近 0，赤道处最快）', BLUE, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['直射纬度', 'δ = 23.5°·sin[360°(' + c.n + '−80)/365] = ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°'],
        ['移动速度', '约 ' + n(Math.abs(c.vel), 2) + '°/月；赤道附近最快、回归线附近最慢并折返'],
        ['回归年', '365 日 5 时 48 分 46 秒（太阳直射点完成一次往返的周期）'],
        ['易错', '直射点移动不是匀速，正午太阳高度也不是每天均匀变化']]);
    }
  });

  /* s03 正午太阳高度变化 */
  GE({
    id: 'geo-s03', title: '正午太阳高度变化',
    match: ['正午太阳高度', 'H=90°-纬度差', '太阳高度角', '楼间距'],
    formula: 'H = 90° − |当地纬度 − 太阳直射点纬度|（同半球相减、异半球相加）',
    hint: '调「当地纬度」与「直射纬度」，看光线入射角与影长；易错：纬度差是全局同/异半球判断。',
    params: [
      { key: 'lat', label: '当地纬度 (°N)', min: -60, max: 70, step: 5, def: 40 },
      { key: 'dec', label: '直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 23.5 }
    ],
    calc: function (v) {
      var diff = Math.abs(v.lat - v.dec), H = clamp(90 - diff, 0, 90);
      return { lat: v.lat, dec: v.dec, diff: diff, H: H, shadow: H > 1 ? 1 / Math.tan(H * RAD) : 99 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('正午太阳高度 H = 90° − |φ − δ|', '太阳光线与地平面夹角；高度越小影子越长');
      var gx = 60, gy = 200, gw = 240;
      s += L(36, gy, 320, gy, BROWN, 3);
      s += L(180, gy, 180, gy - 90, GRAY, 3) + T(188, gy - 86, '竖杆 1 m', GRAY, 9.5, 700);
      var len = clamp(c.shadow * 56, 5, 130);
      var sx = 180 - len;
      s += AR(sx, gy - 84, 180, gy - 84, GOLD, 2.4);
      s += L(180, gy - 84, sx, gy, ORANGE, 2.2);
      var a = Math.atan2(84, len);
      s += PATH('M ' + (180 - 38) + ' ' + gy + ' A 38 38 0 0 1 ' + (180 - 38 * Math.cos(a)) + ' ' + (gy - 38 * Math.sin(a)),
        'none', RED, 1.8);
      s += T(128, gy - 16, 'H=' + n(c.H, 1) + '°', RED, 11, 800);
      s += T(sx - 4, gy + 16, '影长 ' + n(c.shadow, 2) + ' m', GRAY, 9.8, 700, 'middle');
      s += NOTE(330, 70, 196, 190, [
        ['当地纬度 φ', sgn(c.lat) + n(Math.abs(c.lat), 1) + '°', BLUE, 11],
        ['直射纬度 δ', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', ORANGE, 11],
        ['纬度差 |φ−δ|', n(c.diff, 1) + '°', GRAY, 11],
        ['正午太阳高度', n(c.H, 1) + '°', RED, 12],
        ['影长（杆高 1m）', n(c.shadow, 2) + ' m', GREEN, 10.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['正午太阳高度', 'H = 90° − |' + n(c.lat, 1) + '° − (' + n(c.dec, 1) + '°)| = ' + n(c.H, 1) + '°'],
        ['影子长度', '1 m 竖杆影长 = cot H ≈ ' + n(c.shadow, 2) + ' m（H 越小影子越长）'],
        ['规律', '同一时刻由直射纬线向南北两侧递减；直射处 H = 90°、影长为 0'],
        ['应用', '楼间距设计取冬至日正午太阳高度（北半球影最长），太阳能热水器倾角与 H 互余']]);
    }
  });

  /* s04 昼夜长短纬度变化 */
  GE({
    id: 'geo-s04', title: '昼夜长短的纬度变化',
    match: ['昼夜长短纬度变化', '昼长曲线', '纬度与昼长', '极昼极夜范围'],
    formula: '昼长 = (2/15°)·arccos[−tan(δ)·tan(φ)]；直射北半球则越向北昼越长',
    hint: '调「直射纬度」，看各纬度昼长曲线；易错：赤道永远昼夜等长 12 h。',
    params: [{ key: 'dec', label: '太阳直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 23.5 }],
    calc: function (v) {
      var arr = [], k, t, h;
      for (k = 0; k <= 24; k++) {
        var phi = -90 + 180 * k / 24;
        t = Math.tan(v.dec * RAD) * Math.tan(clamp(phi, -89.9, 89.9) * RAD);
        h = Math.abs(t) >= 1 ? (t > 1 ? 24 : 0) : 24 * Math.acos(-t) / Math.PI;
        arr.push([phi, h]);
      }
      return { dec: v.dec, arr: arr };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('昼夜长短随纬度的变化', '横轴：昼长/h；纵轴：纬度；赤道恒为 12 h');
      var x = 60, y = 70, w = 220, h = 180;
      s += axes(x, y, w, h, '昼长/h', '纬度');
      s += L(x + w / 2, y, x + w / 2, y + h, ORANGE, 1.2, true) + T(x + w / 2, y - 10, '12h', ORANGE, 9.5, 700, 'middle');
      var pts = c.arr.map(function (p) { return [x + p[1] / 24 * w, y + h - (p[0] + 90) / 180 * h]; });
      s += curve(pts, BLUE, 2.6);
      s += NOTE(310, 70, 216, 180, [
        ['直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', ORANGE, 12],
        ['赤道昼长', '恒为 12 h（全年昼夜等长）', GREEN, 10.5],
        ['北半球', c.dec >= 0 ? '昼长夜短，越向北昼越长' : '昼短夜长，越向北昼越短', BLUE, 10.5],
        ['极昼范围', '北纬 ≥ ' + n(90 - Math.abs(c.dec), 1) + '°（当 δ>0）', RED, 10.5],
        ['易错', '昼长变化幅度随纬度增大而增大', GRAY, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['直射纬度', '' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°'],
        ['计算式', 'cos H₀ = −tan δ · tan φ，昼长 = 2H₀/15°（|tanδ·tanφ|≥1 时出现极昼/极夜）'],
        ['纬度规律', '赤道恒 12 h；直射北半球越向北昼越长，北极圈内出现极昼；南半球相反'],
        ['易错', '昼长相同是两个关于赤道对称的纬度（一南一北），不是同一半球的纬度']]);
    }
  });

  /* s05 晨昏线移动 */
  GE({
    id: 'geo-s05', title: '晨昏线移动',
    match: ['晨昏线', '晨线', '昏线', '晨昏圈与经线夹角'],
    formula: '晨昏圈始终与太阳光线垂直并平分赤道；与经线夹角 = 太阳直射点纬度 δ',
    hint: '调「时刻」与「直射纬度」，看晨昏圈随自转移动及与经线夹角；易错：夹角并不恒为 0。',
    params: [
      { key: 't', label: '时刻 (h)', min: 0, max: 24, step: 1, def: 6 },
      { key: 'dec', label: '直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 15 }
    ],
    calc: function (v) {
      return { t: v.t, dec: v.dec, subLon: (12 - v.t) * 15, angle: Math.abs(v.dec) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('晨昏圈移动与晨线/昏线判读', '晨昏圈始终平分赤道、垂直太阳光线；与经线夹角 = 直射纬度');
      s += sphere3({ cx: 150, cy: 158, R: 90, rotLon: 110, rotLat: 12, sun: [c.dec, c.subLon], land: true });
      s += AR(262, 118, 262, 198, BLUE, 2.2) + T(270, 140, '自西向东自转', BLUE, 10, 700);
      s += NOTE(300, 70, 226, 180, [
        ['时刻', c.t + ':00', ORANGE, 11.5],
        ['直射纬度 / 夹角', sgn(c.dec) + n(Math.abs(c.dec), 1) + '° → 与经线夹角 ' + n(c.angle, 1) + '°', BLUE, 10.5],
        ['晨线', '随自转由夜入昼的界线', GREEN, 10.5],
        ['昏线', '随自转由昼入夜的界线', RED, 10.5],
        ['易错', '只有二分日晨昏圈与经线重合；其余日期斜交', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['时刻与太阳直射', c.t + ':00，直射经线 ' + n(c.subLon, 0) + '°、纬度 ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°'],
        ['晨昏线与经线夹角', '等于太阳直射纬度 δ = ' + n(c.angle, 1) + '°（二分日为 0°，二至日最大 23.5°）'],
        ['晨线/昏线', '沿地球自转方向：由夜进入昼为晨线，由昼进入夜为昏线'],
        ['恒真性质', '晨昏圈永远是大圆、平分赤道、与太阳光线垂直']]);
    }
  });

  /* s06 地方时计算 */
  GE({
    id: 'geo-s06', title: '地方时计算',
    match: ['地方时', '经度差', '东加西减', '区时', '4分钟1度'],
    formula: '经度每差 1° 地方时差 4 min，每差 15° 差 1 h；东早西晚（东加西减）',
    hint: '输入两地经度与已知地方时，看时间轴与数值联动；易错：先算经度差再换算时间。',
    params: [
      { key: 'lon1', label: '已知地经度 (°E)', min: -180, max: 180, step: 5, def: 120 },
      { key: 't1', label: '已知地地方时 (h)', min: 0, max: 23, step: 0.5, def: 12 },
      { key: 'lon2', label: '所求地经度 (°E)', min: -180, max: 180, step: 5, def: 90 }
    ],
    calc: function (v) {
      var d = v.lon2 - v.lon1, mins = d * 4, total = v.t1 * 60 + mins, day = 0;
      while (total < 0) { total += 1440; day--; }
      while (total >= 1440) { total -= 1440; day++; }
      return { d: d, diffH: d / 15, t2: total / 60, h: Math.floor(total / 60), m: total % 60, day: day };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地方时：经度每差 15° 相差 1 小时', '同一纬线上，相对偏东的地点地方时更早（数值更大）');
      var x = 40, y = 140, w = 460;
      s += L(x, y, x + w, y, GRAY, 2);
      for (var k = 0; k <= 12; k++) {
        var xx = x + k / 12 * w;
        s += L(xx, y - 5, xx, y + 5, GRAY, 1);
        s += T(xx, y + 20, (k * 30 - 180) + '°', GRAY, 8.5, 600, 'middle');
      }
      var x1 = x + (v.lon1 + 180) / 360 * w, x2 = x + (v.lon2 + 180) / 360 * w;
      s += C(x1, y, 7, ORANGE, '#fff', 1.5) + T(x1, y - 16, '已知 ' + n(v.lon1, 0) + '° · ' + v.t1 + 'h', ORANGE, 10, 800, 'middle');
      s += C(x2, y, 7, BLUE, '#fff', 1.5) + T(x2, y - 36, '所求 ' + n(v.lon2, 0) + '° · ' + n(c.t2, 2) + 'h', BLUE, 10, 800, 'middle');
      s += AR(x1, y - 62, x2, y - 62, c.d >= 0 ? GREEN : RED, 2.4);
      s += T((x1 + x2) / 2, y - 70, 'Δλ = ' + sgn(c.d) + n(Math.abs(c.d), 0) + '° → Δt = ' + sgn(c.diffH) + n(Math.abs(c.diffH), 1) + ' h',
        c.d >= 0 ? GREEN : RED, 10.5, 800, 'middle');
      s += NOTE(36, 216, 468, 94, [
        ['所求地方时', n(c.h, 0) + ':' + (c.m < 10 ? '0' : '') + c.m + (c.day ? '（' + (c.day > 0 ? '次日' : '前一日') + '）' : '（同日）'), BLUE, 12],
        ['计算', 't₂ = ' + v.t1 + 'h + (' + n(v.lon2, 0) + '° − ' + n(v.lon1, 0) + '°) × 4 min = ' + n(c.t2, 2) + ' h', ORANGE, 10.5],
        ['易错', '经度差先「同号相减、异号相加」定东西，再用东加西减；跨 180° 注意日期', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['经度差', 'Δλ = ' + sgn(c.d) + n(Math.abs(c.d), 0) + '° → 时间差 ' + sgn(c.diffH) + n(Math.abs(c.diffH), 2) + ' h'],
        ['所求地方时', '' + n(c.h, 0) + ':' + (c.m < 10 ? '0' : '') + c.m + '' + (c.day ? '（' + (c.day > 0 ? '次日' : '前一日') + '）' : '')],
        ['公式', '1° = 4 min，15° = 1 h；东加西减（东边的时刻比西边早）'],
        ['易错', '地方时由经度决定，同一经线地方时相同；区时由时区中央经线决定']]);
    }
  });

  /* s07 地转偏向力 */
  GE({
    id: 'geo-s07', title: '地转偏向力',
    match: ['地转偏向力', '南左北右', '赤道不偏转', '科里奥利力'],
    formula: '水平运动物体受地转偏向力：北半球向右偏、南半球向左偏、赤道上不偏转；纬度越高偏转越明显',
    hint: '切「半球」并调「纬度」「初速度」，看运动轨迹偏转；易错：面向运动方向判左右。',
    params: [
      { key: 'hemi', label: '半球', type: 'toggle', def: 0, options: ['北半球', '南半球'] },
      { key: 'lat', label: '纬度绝对值 (°)', min: 0, max: 80, step: 10, def: 40 },
      { key: 'v', label: '初速度', min: 1, max: 5, step: 1, def: 3 }
    ],
    calc: function (v) {
      var f = Math.sin(v.lat * RAD) * (v.hemi ? -1 : 1);
      return { north: !v.hemi, lat: v.lat, v: v.v, f: f, dir: f > 0.001 ? '向右偏' : f < -0.001 ? '向左偏' : '不偏转' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地转偏向力：北右南左，赤道不偏', '面向物体运动方向判断「左/右」；纬度越高偏转越显著');
      s += B(36, 68, 468, 164, '#f2f9f2', '#c3cad6', 1.2, 5);
      var x = 70, y = 206, pts = [], k, t;
      var curvature = c.f * c.v * 0.42;
      for (k = 0; k <= 30; k++) {
        t = k / 30;
        pts.push([x + t * 400, y - t * 116 + curvature * t * t * 116]);
      }
      s += curve(pts, BLUE, 2.6);
      var last = pts[pts.length - 1], prev = pts[pts.length - 3];
      s += AR(prev[0], prev[1], last[0], last[1], BLUE, 2.6);
      s += L(40, 206, 185, 92, '#c3cad6', 1, true) + T(44, 200, '原运动方向', GRAY, 9.5, 700);
      s += T(260, 94, c.north ? '北半球 ' + c.lat + '°：' + c.dir : '南半球 ' + c.lat + '°：' + c.dir, ORANGE, 11.5, 800, 'middle');
      s += NOTE(36, 246, 468, 64, [
        ['偏转方向', c.dir + '（f ∝ sin φ × v）', ORANGE, 11.5],
        ['易错', '「左/右」以面向运动方向为准；赤道上 f=0 不偏转，南北半球相反', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['偏转方向', '' + c.dir + '（' + (c.north ? '北' : '南') + '半球 ' + c.lat + '°，初速度 ' + c.v + '）'],
        ['规律', '北半球向右偏、南半球向左偏、赤道不偏；纬度越高、速度越大，偏转越明显'],
        ['影响', '影响大气水平运动（风向）、洋流方向、河流两岸侵蚀与沉积、炮弹落点'],
        ['易错', '判断左右必须顺着运动方向看；地转偏向力只改变方向不改变速度大小']]);
    }
  });

  /* s08 太阳视运动轨迹 */
  GE({
    id: 'geo-s08', title: '太阳视运动轨迹',
    match: ['太阳视运动', '日出方位', '日落方位', '天球轨迹', '正午太阳方位'],
    formula: '太阳东升西落（视运动）；直射北半球时全球（除极区）东北升西北落，直射南半球时东南升西南落',
    hint: '调「观测纬度」与「直射纬度」，看天球轨迹与日出/日落方位；易错：北回归线以北正午太阳恒在正南。',
    params: [
      { key: 'lat', label: '观测纬度 (°N)', min: -60, max: 70, step: 5, def: 40 },
      { key: 'dec', label: '直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 20 }
    ],
    calc: function (v) {
      var rise = v.dec > 0.5 ? '东北升、西北落' : v.dec < -0.5 ? '东南升、西南落' : '正东升、正西落';
      var noon = v.lat > v.dec ? '正南' : v.lat < v.dec ? '正北' : '天顶（90°）';
      var h = 90 - Math.abs(v.lat - v.dec);
      return { rise: rise, noon: noon, h: h, lat: v.lat, dec: v.dec };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('太阳视运动轨迹（天球示意）', '轨迹平行于天赤道；日出/日落方位由直射点所在半球决定');
      s += B(36, 66, 468, 166, '#eaf4ff', '#c3cad6', 1.2, 6);
      s += EL(270, 208, 200, 42, '#eef6e8', GREEN, 1.4);
      var peak = clamp(208 - c.h * 1.5, 70, 204);
      var eastUp = c.dec > 0, x0 = 110, x1 = 430, y0 = 178;
      s += PATH('M ' + x0 + ' ' + (eastUp ? y0 - 14 : y0 + 14) + ' Q 270 ' + (2 * peak - y0) + ' ' + x1 + ' ' + (eastUp ? y0 - 14 : y0 + 14),
        'none', ORANGE, 2.6);
      s += C(270, peak, 7, '#ffe08a', ORANGE, 1.5) + T(270, peak - 12, '正午 ' + n(c.h, 1) + '°（' + c.noon + '）', ORANGE, 10.5, 800, 'middle');
      s += T(60, 120, c.rise, BLUE, 10, 800) + T(420, 120, '西', GRAY, 10, 700);
      s += NOTE(36, 246, 468, 64, [
        ['日出日落', c.rise + '；正午太阳在' + c.noon, BLUE, 11],
        ['正午高度', n(c.h, 1) + '° = 90° − |' + c.lat + '° − ' + c.dec + '°|', ORANGE, 11]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['日出日落方位', '' + c.rise + ''],
        ['正午太阳方位', '' + c.noon + '，高度 ' + n(c.h, 1) + '°'],
        ['视运动规律', '因地球自西向东自转，太阳看似东升西落；轨迹与天赤道平行，北半球向南倾斜'],
        ['易错', '直射北半球时全球（除极区）都是东北升、西北落，并非只有北半球']]);
    }
  });

  /* s09 极昼极夜范围 */
  GE({
    id: 'geo-s09', title: '极昼极夜范围',
    match: ['极昼', '极夜', '极圈', '极昼范围'],
    formula: '极昼/极夜出现的最低纬度 = 90° − |δ|；直射北半球时北极附近极昼、南极附近极夜',
    hint: '调「直射纬度」，看极区光照范围随季节扩张收缩；易错：二分日全球无极昼极夜。',
    params: [{ key: 'dec', label: '太阳直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 23.5 }],
    calc: function (v) {
      var bd = 90 - Math.abs(v.dec);
      return { dec: v.dec, bd: bd, pole: v.dec >= 0 ? '北极圈内极昼 / 南极圈内极夜' : '南极圈内极昼 / 北极圈内极夜' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('极昼极夜范围随直射点变化', '极昼/极夜边界纬度 = 90° − |δ|；二分日 δ=0 边界退到极点，全球无极昼夜');
      s += sphere3({ cx: 150, cy: 158, R: 90, rotLon: 0, rotLat: 28, sun: [c.dec, 0], land: true });
      s += NOTE(300, 70, 226, 180, [
        ['直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', ORANGE, 12],
        ['极昼极夜边界', '南/北纬 ' + n(c.bd, 1) + '° 以内', BLUE, 11],
        ['当前极区', Math.abs(c.dec) < 0.1 ? '无极昼极夜（二分日）' : c.pole, GREEN, 10.5],
        ['易错', '极圈（66.5°）是极昼极夜范围最大/最小的界线，二至日恰好覆盖到极圈', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['极昼极夜边界', '纬度 ≥ 90° − |δ| = ' + n(c.bd, 1) + '°'],
        ['当前', Math.abs(c.dec) < 0.1 ? 'δ=0，全球无极昼极夜' : c.pole],
        ['二至日', 'δ=±23.5° → 边界为 ±66.5°（极圈），北极圈内全为极昼或极夜'],
        ['易错', '极圈以内并非全年极昼或极夜；只有直射点偏离赤道时才出现']]);
    }
  });

  /* s10 四季更替 */
  GE({
    id: 'geo-s10', title: '四季更替',
    match: ['四季更替', '天文四季', '气候四季', '二分二至'],
    formula: '天文四季以二分二至为界；北半球夏季（立夏→立秋）昼长夜短、正午太阳高度大，获得太阳辐射最多',
    hint: '调「公转角」，看地轴指向、直射纬度与北半球受热变化；易错：四季不是日地距离变化造成。',
    params: [{ key: 'a', label: '公转位置角 (°)', min: 0, max: 360, step: 10, def: 90 }],
    calc: function (v) {
      var d = 23.5 * Math.sin(v.a * RAD);
      var season = v.a < 90 || v.a >= 270 ? (d >= 0 ? '春分→夏至' : '冬至→春分') : (d >= 0 ? '夏至→秋分' : '秋分→冬至');
      return { a: v.a, dec: d, season: season, northH: 90 - Math.abs(40 - d) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('四季更替：地轴倾斜 + 公转', '地轴空间指向基本不变，导致直射点与昼长周年变化');
      s += orbit3({ cx: 165, cy: 160, rx: 128, ry: 52, ang: c.a * RAD, tilt: 23.5, R: 22,
        marks: [[0, '春分 0°', GREEN], [Math.PI / 2, '夏至 90°', ORANGE], [Math.PI, '秋分 180°', GREEN], [Math.PI * 1.5, '冬至 270°', BLUE]] });
      s += NOTE(330, 70, 196, 180, [
        ['公转角', n(c.a, 0) + '°', ORANGE, 12],
        ['直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', BLUE, 11],
        ['北半球 40° 正午 H', n(c.northH, 1) + '°', GREEN, 10.5],
        ['所处时段', c.season, GRAY, 10],
        ['易错', '四季根源是黄赤交角＋公转，与日地远近无关', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['公转位置', '' + n(c.a, 0) + '°，直射 ' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '°'],
        ['北半球 40°N 正午高度', '' + n(c.northH, 1) + '°（夏至 73.5°、冬至 26.5°）'],
        ['四季成因', '黄赤交角存在 + 地球公转 → 正午太阳高度与昼长周年变化 → 获得太阳辐射变化'],
        ['易错', '近日点在 1 月初、远日点在 7 月初，四季与日地距离无关']]);
    }
  });

  /* s11 板块构造运动 */
  GE({
    id: 'geo-s11', title: '板块构造运动',
    match: ['板块构造', '六大板块', '板块漂移', '生长边界', '消亡边界'],
    formula: '岩石圈分为六大板块；生长边界张裂（裂谷/海岭），消亡边界碰撞（山脉/海沟）',
    hint: '调「时间轴」，看大陆漂移与板块边界类型；易错：六大板块中太平洋板块几乎全为海洋。',
    params: [
      { key: 't', label: '地质时间 (百万年)', min: 0, max: 200, step: 20, def: 0 },
      { key: 'bd', label: '边界类型', type: 'toggle', def: 0, options: ['消亡边界', '生长边界'] }
    ],
    calc: function (v) {
      return { t: v.t, grow: !!v.bd, type: v.bd ? '生长边界（张裂）' : '消亡边界（碰撞）',
        landform: v.bd ? '裂谷 / 海岭 / 新海洋' : '高大山脉 / 海沟 / 岛弧' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('板块构造运动与边界类型', '六大板块漂浮在软流层之上；边界处地壳活跃，内部相对稳定');
      var shift = (200 - c.t) / 200 * 34;
      s += B(36, 68, 468, 160, '#d9ecff', BLUE, 1.2, 5);
      s += POLY([[60 - shift, 120], [180 - shift, 110], [220 - shift, 150], [180 - shift, 190], [70 - shift, 180]], '#d8efd2', GREEN, 1.4);
      s += POLY([[360 + shift, 110], [480 + shift, 120], [470 + shift, 185], [350 + shift, 190], [320 + shift, 150]], '#ffe6c8', ORANGE, 1.4);
      if (c.grow) {
        s += AR(235, 150, 200, 150, BLUE, 2.4) + AR(305, 150, 340, 150, BLUE, 2.4);
        s += AR(270, 205, 270, 145, ORANGE, 2.4) + T(270, 92, '张裂 → 海岭/裂谷', ORANGE, 10.5, 800, 'middle');
      } else {
        s += AR(200, 150, 255, 150, BLUE, 2.4) + AR(340, 150, 285, 150, BLUE, 2.4);
        s += AR(270, 175, 270, 105, ORANGE, 2.4) + T(270, 92, '碰撞 → 造山/海沟', ORANGE, 10.5, 800, 'middle');
      }
      s += NOTE(36, 242, 468, 68, [
        ['地质时间', '距今 ' + c.t + ' 百万年 · ' + c.type, ORANGE, 11.5],
        ['典型地貌', c.landform + '；六大板块：亚欧、非洲、美洲、印度洋、太平洋、南极洲', GREEN, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['地质时间', '' + c.t + ' Ma；边界类型：' + c.type],
        ['形成地貌', c.landform],
        ['六大板块', '亚欧、非洲、美洲、印度洋、太平洋（几乎全为海洋）、南极洲板块'],
        ['易错', '板块内部地壳较稳定，交界处活跃；红海位于生长边界会继续扩大，地中海位于消亡边界会缩小']]);
    }
  });

  /* s12 褶皱形成 */
  GE({
    id: 'geo-s12', title: '褶皱形成：背斜与向斜',
    match: ['褶皱', '背斜', '向斜', '岩层弯曲'],
    formula: '水平挤压使岩层弯曲：向上拱起为背斜（核心老、两翼新），向下弯曲为向斜（核心新、两翼老）',
    hint: '调「挤压力」，看岩层弯曲程度；易错：判断背斜/向斜看岩层新老，不是看地表凹凸（地形可倒置）。',
    params: [{ key: 'f', label: '水平挤压力', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) {
      return { f: v.f, amp: v.f * 0.65, antiAge: '核心老、两翼新', synAge: '核心新、两翼老' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('褶皱：背斜与向斜', '背斜岩层向上拱（核心老）、向斜向下弯（核心新）');
      var amp = c.amp;
      for (var k = 0; k < 5; k++) {
        var y0 = 126 + k * 18, d = '';
        for (var i = 0; i <= 40; i++) {
          var x = 50 + i * 11;
          var yy = y0 - amp * Math.sin((x - 50) / 440 * TAU * 1.5);
          d += (i ? ' L ' : 'M ') + n(x, 1) + ' ' + n(yy, 1);
        }
        s += PATH(d, 'none', k % 2 ? BROWN : ORANGE, 1.8);
      }
      s += AR(40, 100, 110, 100, BLUE, 2.4) + AR(500, 100, 430, 100, BLUE, 2.4) + T(270, 88, '水平挤压 →', BLUE, 10, 800, 'middle');
      s += T(150, 114, '向斜', GREEN, 10.5, 800, 'middle') + T(340, 114, '背斜', RED, 10.5, 800, 'middle');
      s += NOTE(36, 246, 468, 64, [
        ['挤压力', c.f + '（弯曲振幅约 ' + n(amp, 0) + '）', ORANGE, 11],
        ['判据', '背斜：' + c.antiAge + '；向斜：' + c.synAge, BLUE, 10.5],
        ['易错', '「地形倒置」：背斜顶部受张力易侵蚀成谷，向斜槽部坚实反成山', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['挤压力', '' + c.f + '，岩层振幅约 ' + n(c.amp, 0)],
        ['背斜', '岩层向上拱起，核心老、两翼新；储油储气构造，顶部适合建隧道（拱形稳定、不易积水）'],
        ['向斜', '岩层向下弯曲，核心新、两翼老；槽部易汇集地下水'],
        ['易错', '判断背斜向斜不能只看地表形态（侵蚀可造成地形倒置），必须看岩层新老关系']]);
    }
  });

  /* s13 断层与地垒地堑 */
  GE({
    id: 'geo-s13', title: '断层与地垒、地堑',
    match: ['断层', '地垒', '地堑', '华山', '渭河平原', '裂谷'],
    formula: '岩层断裂并沿断裂面错动：相对上升岩块为地垒（华山、庐山、泰山），相对下降为地堑（渭河平原、东非大裂谷）',
    hint: '调「错动幅度」，看两侧断块升降；易错：地垒地堑是「相对」升降，不是绝对高度。',
    params: [{ key: 'd', label: '断块错动量', min: 10, max: 60, step: 5, def: 35 }],
    calc: function (v) { return { d: v.d, up: '地垒（断块山）', down: '地堑（谷地/平原）' }; },
    draw: function (v) {
      var c = this.calc(v), d = c.d, s = HEAD('断层：地垒与地堑', '岩层受力超过强度发生断裂，并沿断层面发生明显位移');
      s += POLY([[36, 168], [170, 168], [190, 168 - d], [270, 168 - d], [290, 168], [504, 168], [504, 226], [36, 226]], '#d8efd2', GREEN, 1.4);
      s += L(170, 168, 190, 226, RED, 2, true) + L(270, 168 - d, 290, 226, RED, 2, true);
      s += POLY([[190, 168 - d], [270, 168 - d], [290, 226], [170, 226]], '#ffe6c8', ORANGE, 1.2);
      s += AR(220, 162 - d, 220, 118 - d, ORANGE, 2.2) + T(230, 132 - d, '相对上升：地垒', ORANGE, 10, 800);
      s += AR(110, 130, 110, 172, BLUE, 2.2) + T(50, 126, '相对下降：地堑', BLUE, 10, 800);
      s += NOTE(36, 244, 468, 66, [
        ['错动量', c.d, ORANGE, 11.5],
        ['地垒实例', '华山、庐山、泰山；地堑实例：渭河平原、汾河谷地、东非大裂谷', GREEN, 10.2],
        ['易错', '地垒/地堑是断层两侧岩块的相对升降；断层线附近岩石破碎，易发育泉水、河谷', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['错动幅度', '' + c.d + '：中间断块相对上升 ' + c.d + '，两侧相对下降'],
        ['地垒', '相对上升的岩块 → 块状山地（华山、庐山、泰山）'],
        ['地堑', '相对下降的岩块 → 谷地或平原（渭河平原、汾河谷地、东非大裂谷）'],
        ['易错', '判断依据是相对运动；断层带岩石破碎，易被侵蚀成沟谷、河谷，也常有泉水出露']]);
    }
  });

  /* s14 火山喷发过程 */
  GE({
    id: 'geo-s14', title: '火山喷发过程',
    match: ['火山喷发', '岩浆', '火山锥', '火山口', '熔岩'],
    formula: '地幔软流层岩浆沿地壳薄弱处上涌喷出地表，冷凝堆积形成火山锥与火山口（有时形成火山口湖）',
    hint: '调「喷发强度」，看岩浆上涌通道、火山灰与熔岩流范围；易错：岩浆来自软流层而非地核。',
    params: [{ key: 'p', label: '喷发强度', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { p: v.p, h: 30 + v.p * 0.7, spread: 30 + v.p * 1.9 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('火山喷发过程', '岩浆沿地壳薄弱处上升喷出；火山锥由熔岩与火山碎屑逐次堆积而成');
      var peakY = clamp(165 - c.h, 60, 160);
      s += POLY([[36, 210], [165, 210], [245, peakY], [260, peakY + 8], [340, 210], [504, 210], [504, 232], [36, 232]], '#8d7b68', BROWN, 1.5);
      s += PATH('M 252 ' + (peakY + 10) + ' Q 270 ' + (peakY + 110) + ' 270 225', 'none', RED, 7);
      s += C(252, peakY + 2, 12, RED, ORANGE, 1.5);
      for (var k = -3; k <= 3; k++) {
        s += AR(252, peakY, 252 + k * c.spread * 0.34, peakY - 45 - c.p * 0.6 + Math.abs(k) * 12, ORANGE, 1.8);
      }
      s += PATH('M 260 ' + (peakY + 12) + ' Q 320 ' + (peakY + 40) + ' ' + clamp(260 + c.spread * 1.4, 300, 495) + ' 210', 'none', ORANGE, 3);
      s += NOTE(36, 244, 468, 66, [
        ['喷发强度', c.p + ' → 火山锥高约 ' + n(c.h, 0) + '（相对单位）', ORANGE, 11.5],
        ['喷出物', '熔岩、火山灰、火山气体；火山灰可形成肥沃土壤', GREEN, 10.5],
        ['易错', '岩浆发源于上地幔软流层，不是地核；火山多位于板块交界处', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['喷发强度', '' + c.p + '，火山锥高度约 ' + n(c.h, 0) + '、熔岩流范围约 ' + n(c.spread, 0)],
        ['岩浆来源', '上地幔软流层的高温熔融物质，沿地壳薄弱带上涌'],
        ['喷出物', '熔岩（冷凝成喷出岩，如玄武岩）、火山碎屑、气体'],
        ['易错', '火山灰风化后形成肥沃土壤；火山多分布在板块交界处（环太平洋、地中海—喜马拉雅）']]);
    }
  });

  /* s15 流水侵蚀地貌 */
  GE({
    id: 'geo-s15', title: '流水侵蚀地貌',
    match: ['流水侵蚀', 'V形谷', '峡谷', '溯源侵蚀', '下蚀'],
    formula: '流水侵蚀分下蚀（加深成 V 形谷）、溯源侵蚀（加长）、侧蚀（加宽）；上游以下蚀为主',
    hint: '调「侵蚀时间」，看河谷由浅 V 逐渐加深加宽；易错：V 形谷在上游，冲积平原在中下游。',
    params: [{ key: 't', label: '侵蚀时间', min: 10, max: 100, step: 10, def: 50 }],
    calc: function (v) { return { t: v.t, depth: v.t * 0.85, width: 60 + v.t * 0.9 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('流水侵蚀：V 形谷的形成', '河流上游落差大、流速快，下蚀与溯源侵蚀强烈，河谷深而窄');
      var dep = clamp(c.depth, 8, 90), wd = clamp(c.width / 2, 25, 90);
      s += POLY([[36, 86], [270 - wd, 86], [270, 86 + dep], [270 + wd, 86], [504, 86], [504, 226], [36, 226]], '#e9dfc9', BROWN, 1.4);
      s += PATH('M ' + (270 - wd) + ' 86 Q 270 ' + (86 + dep) + ' ' + (270 + wd) + ' 86', 'none', BLUE, 2.6);
      s += AR(270, 92, 270, 84 + dep, BLUE, 2.2) + T(284, 120, '下蚀（加深）', BLUE, 10, 800);
      s += AR(270 - wd + 6, 96, 270 - wd - 14, 86, ORANGE, 1.8) + T(160, 114, '侧蚀', ORANGE, 9.5, 700);
      s += NOTE(36, 244, 468, 66, [
        ['侵蚀时间', c.t + ' → 谷深约 ' + n(c.depth, 0) + '、谷宽约 ' + n(c.width * 2, 0), ORANGE, 11],
        ['三种侵蚀', '下蚀（加深成 V 形谷）、溯源侵蚀（向源头加长）、侧蚀（加宽河谷）', BLUE, 10],
        ['易错', 'V 形谷多在上游；河流凹岸侵蚀、凸岸堆积（弯曲河道）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['侵蚀时间', '' + c.t + ' → 谷深约 ' + n(c.depth, 0) + '，谷宽约 ' + n(c.width * 2, 0)],
        ['下蚀', '垂直向下侵蚀，使河谷加深，上游形成 V 形谷（如雅鲁藏布江大峡谷、科罗拉多大峡谷）'],
        ['溯源侵蚀', '向河流源头方向侵蚀，使河谷加长（可导致河流袭夺）'],
        ['侧蚀', '侵蚀两岸使河谷加宽，中下游河道弯曲：凹岸侵蚀、凸岸堆积']]);
    }
  });

  /* s16 喀斯特溶洞形成 */
  GE({
    id: 'geo-s16', title: '喀斯特溶洞形成',
    match: ['喀斯特', '溶洞', '钟乳石', '石笋', '石柱', '石灰岩溶蚀'],
    formula: 'CaCO₃ + CO₂ + H₂O ⇌ Ca(HCO₃)₂；含 CO₂ 的水溶蚀石灰岩形成溶洞，滴水中 CaCO₃ 再沉积形成钟乳石、石笋、石柱',
    hint: '调「时间」，看溶洞扩大与钟乳石/石笋生长对接；易错：溶蚀是可逆反应，沉积方向相反。',
    params: [{ key: 't', label: '演化时间', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) {
      var k = v.t / 100;
      return { t: v.t, cave: 20 + k * 90, stal: k * 78, stalag: k * 66, join: k > 0.85 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('喀斯特溶洞：溶蚀与沉积', 'CaCO₃ + CO₂ + H₂O ⇌ Ca(HCO₃)₂（溶蚀向右，滴洗沉积向左）');
      s += B(36, 72, 468, 160, '#e8dfcf', BROWN, 1.3, 4);
      s += EL(270, 165, c.cave * 1.2, c.cave * 0.62, '#f7f9fc', BROWN, 1.6);
      s += L(270, 104, 270, 104 + c.stal, GOLD, 3) + C(270, 104 + c.stal, 3, GOLD, 'none', 0);
      s += L(270, 222, 270, 222 - c.stalag, GOLD, 3) + C(270, 222 - c.stalag, 3, GOLD, 'none', 0);
      if (c.join) s += L(270, 104, 270, 222, GOLD, 3) + T(290, 160, '石柱', ORANGE, 10, 800);
      s += T(150, 122, '钟乳石（顶向下长）', GOLD, 9.8, 700) + T(315, 210, '石笋（底向上长）', GOLD, 9.8, 700);
      s += NOTE(36, 244, 468, 66, [
        ['演化时间', c.t + '% · 溶洞宽约 ' + n(c.cave * 2.4, 0), ORANGE, 11],
        ['条件', '可溶性岩石（石灰岩）+ 岩石透水性 + 流水溶蚀作用 + 气候温暖湿润', GREEN, 10],
        ['易错', '钟乳石/石笋由沉积形成（非溶蚀）；石钟乳从上往下、石笋从下往上，相接成石柱', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['演化时间', '' + c.t + '%，溶洞宽约 ' + n(c.cave * 2.4, 0) + (c.join ? '，钟乳石与石笋已连接成石柱' : '')],
        ['化学反应', 'CaCO₃ + CO₂ + H₂O ⇌ Ca(HCO₃)₂：含 CO₂ 流水溶蚀石灰岩；水滴 CO₂ 逸出则沉积 CaCO₃'],
        ['地貌类型', '地表：石林、峰林、天坑、溶蚀洼地；地下：溶洞、钟乳石、石笋、石柱'],
        ['易错', '溶洞是溶蚀产物，洞内钟乳石等是流水沉积产物']]);
    }
  });

  /* s17 河流侵蚀与堆积 */
  GE({
    id: 'geo-s17', title: '河流弯曲：凹岸侵蚀与凸岸堆积',
    match: ['凹岸', '凸岸', '曲流', '河流侵蚀与堆积', '河漫滩'],
    formula: '弯曲河道水流受离心力影响：凹岸流速快以侵蚀为主（水深岸陡），凸岸流速慢以堆积为主（水浅岸缓）',
    hint: '调「弯曲度」，看凹岸侵蚀与凸岸堆积位置；易错：港口、码头宜建在凹岸，聚落/农田多在凸岸。',
    params: [{ key: 'bend', label: '河道弯曲度', min: 10, max: 60, step: 5, def: 35 }],
    calc: function (v) { return { b: v.bend, concave: '凹岸：侵蚀、水深、岸陡', convex: '凸岸：堆积、水浅、岸缓' }; },
    draw: function (v) {
      var c = this.calc(v), b = c.b, s = HEAD('曲流：凹岸侵蚀、凸岸堆积', '惯性离心力使主流线偏向凹岸，凹岸冲刷侵蚀、凸岸流速减慢泥沙沉积');
      var d1 = 'M 36 130 Q 150 ' + (130 - b * 2) + ' 270 160 Q 390 ' + (190 + b * 2) + ' 504 150';
      var d2 = 'M 36 190 Q 150 ' + (190 - b * 2) + ' 270 220 Q 390 ' + (250 + b * 2) + ' 504 210';
      s += PATH(d1 + ' L 504 210 Q 390 ' + (250 + b * 2) + ' 270 220 Q 150 ' + (190 - b * 2) + ' 36 190 Z', '#b8dcf8', BLUE, 1.4);
      s += PATH(d1, 'none', BLUE, 2) + PATH(d2, 'none', BLUE, 2);
      s += T(150, 74, '凹岸（侵蚀）', RED, 10.5, 800, 'middle') + AR(150, 82, 150, 130 - b * 1.6, RED, 2);
      s += T(390, 266, '凸岸（堆积）', GREEN, 10.5, 800, 'middle') + AR(390, 254, 390, 228 + b * 1.6, GREEN, 2);
      s += NOTE(36, 282, 468, 38, [['弯曲度 ' + c.b + '：港口选址在凹岸（水深不易淤），聚落农田多在凸岸（地形平坦、土壤肥沃）', ORANGE, 10]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['河道弯曲度', '' + c.b + ''],
        ['凹岸', c.concave + '；适合建港口、码头（水深、不易淤积），但易崩塌需护岸'],
        ['凸岸', c.convex + '；泥沙沉积形成河漫滩，适合聚落与耕作'],
        ['易错', '判断凹凸看河岸弯曲形态：向河外侧凸出（岸线凹进河道）为凹岸，反之为凸岸']]);
    }
  });

  /* s18 冲积扇形成 */
  GE({
    id: 'geo-s18', title: '冲积扇形成',
    match: ['冲积扇', '洪积扇', '出山口', '流水堆积'],
    formula: '河流流出山口后坡度骤减、流速下降，携带的泥沙按颗粒大小依次堆积成扇形地貌（扇顶粗、扇缘细）',
    hint: '调「搬运能力」，看扇体范围与分选（扇顶砾石→扇缘粉砂黏土）；易错：冲积扇在出山口，三角洲在河口。',
    params: [{ key: 'q', label: '河流搬运量', min: 20, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { q: v.q, r: 45 + v.q * 1.5 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('冲积扇：出山口流水堆积', '坡度骤减 → 流速下降 → 泥沙堆积；分选性：扇顶粗、扇缘细');
      s += POLY([[36, 86], [150, 86], [200, 176], [36, 176]], '#d8efd2', GREEN, 1.4);
      s += L(150, 86, 150, 176, BROWN, 2);
      var r = clamp(c.r, 50, 175);
      s += PATH('M 150 140 L ' + (150 + r) + ' 92 Q ' + (150 + r * 1.25) + ' 180 ' + (150 + r) + ' 224 L 150 176 Z',
        '#f0d9a8', GOLD, 1.6);
      s += AR(95, 112, 150, 138, BLUE, 2.4) + T(60, 104, '山区河流', BLUE, 10, 800);
      s += AR(180, 160, 150 + r * 0.75, 160, BLUE, 1.6);
      s += T(195, 118, '扇顶：砾石粗大', BROWN, 9.5, 700) + T(150 + r * 0.55, 208, '扇缘：细砂、黏土', GRAY, 9.5, 700);
      s += NOTE(36, 244, 468, 66, [
        ['搬运量', c.q + ' → 扇体半径约 ' + n(r, 0), ORANGE, 11],
        ['形成位置', '河流出山口；扇缘地下水出露常形成绿洲', GREEN, 10.5],
        ['易错', '冲积扇在出山口、三角洲在入海/入湖口；扇顶颗粒粗、扇缘颗粒细', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['河流搬运量', '' + c.q + '，冲积扇半径约 ' + n(clamp(c.r, 50, 175), 0)],
        ['成因', '河流流出山口，坡度突然变缓、流速骤降，搬运能力减弱而堆积成扇形'],
        ['分选规律', '扇顶粗（砾石）→ 扇中砂 → 扇缘细（粉砂、黏土）；扇缘常有地下水出露'],
        ['易错', '冲积扇＝出山口；三角洲＝河口；两者都是流水堆积地貌']]);
    }
  });

  /* s19 三角洲发育 */
  GE({
    id: 'geo-s19', title: '三角洲发育',
    match: ['三角洲', '河口', '流水堆积', '海潮顶托'],
    formula: '河流入海/入湖口流速极慢加上海水顶托，泥沙沉积发育三角洲；呈三角形或鸟足状',
    hint: '调「泥沙输入」，看河口沙洲扩展与分流河道；易错：三角洲是流水堆积，不是海浪侵蚀。',
    params: [{ key: 'sed', label: '泥沙输入量', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { sed: v.sed, reach: 30 + v.sed * 1.3 }; },
    draw: function (v) {
      var c = this.calc(v), r = clamp(c.reach, 40, 155), s = HEAD('三角洲发育：河口泥沙沉积', '河流入海口流速慢 + 海水顶托 → 泥沙沉积，沙洲并岸、河道分汊');
      s += B(36, 68, 468, 170, '#d9ecff', BLUE, 1.2, 4) + T(420, 88, '海洋', BLUE, 10.5, 800);
      s += POLY([[36, 110], [150, 110], [150 + r, 152], [150, 200], [36, 200]], '#e9dfc9', BROWN, 1.4);
      s += AR(60, 155, 145, 155, BLUE, 3.4) + T(60, 142, '河流携沙', BLUE, 10, 800);
      s += AR(152, 155, 150 + r * 0.9, 128, BLUE, 1.8) + AR(152, 155, 150 + r * 0.9, 182, BLUE, 1.8);
      s += NOTE(36, 248, 468, 62, [
        ['泥沙输入', c.sed + ' → 三角洲向海推进约 ' + n(r, 0), ORANGE, 11.5],
        ['易错', '三角洲是流水堆积地貌；海水顶托减缓流速促进沉积；黄河三角洲增长快因含沙量大', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['泥沙输入', '' + c.sed + '，三角洲向海推进约 ' + n(clamp(c.reach, 40, 155), 0)],
        ['成因', '河口坡度平缓、流速骤减，加上海水（湖水）顶托，泥沙沉积并逐渐露出水面'],
        ['形态', '多呈三角形（尼罗河、黄河）或鸟足状（密西西比河）；河网分汊、地势低平、土壤肥沃'],
        ['易错', '三角洲属流水堆积；与河口三角洲对应，出山口形成的是冲积扇']]);
    }
  });

  /* s20 风力侵蚀与堆积 */
  GE({
    id: 'geo-s20', title: '风力侵蚀与堆积地貌',
    match: ['雅丹地貌', '沙丘', '风蚀蘑菇', '风力堆积', '风蚀洼地'],
    formula: '干旱区风力吹蚀、磨蚀形成雅丹、风蚀蘑菇、风蚀洼地；风速降低后沙粒堆积形成沙丘、沙垄',
    hint: '切「侵蚀/堆积」，看迎风坡缓、背风坡陡的沙丘形态；易错：新月形沙丘凸面为迎风坡。',
    params: [{ key: 'kind', label: '作用类型', type: 'toggle', def: 0, options: ['风力侵蚀', '风力堆积'] }],
    calc: function (v) { return { erode: !v.kind, type: v.kind ? '风力堆积（沙丘）' : '风力侵蚀（雅丹/风蚀蘑菇）' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('风成地貌：侵蚀与堆积', '干旱区风力作用为主；沙丘迎风坡缓、背风坡陡');
      s += L(36, 216, 504, 216, GOLD, 2.5);
      if (c.erode) {
        s += POLY([[110, 216], [140, 140], [160, 140], [155, 216]], '#e8d3a8', BROWN, 1.4);
        s += POLY([[260, 216], [290, 162], [330, 162], [355, 216]], '#e8d3a8', BROWN, 1.4);
        s += AR(60, 120, 210, 120, BLUE, 2.4) + T(60, 108, '含沙气流（磨蚀下部更强）', BLUE, 10, 800);
        s += T(150, 128, '风蚀柱', BROWN, 10, 800, 'middle') + T(305, 150, '风蚀蘑菇（下细上粗）', BROWN, 10, 800, 'middle');
      } else {
        s += PATH('M 100 216 Q 210 216 260 124 Q 310 216 420 216 Z', '#f0d9a8', GOLD, 1.6);
        s += AR(60, 150, 200, 150, BLUE, 2.4) + T(60, 138, '盛行风 →', BLUE, 10, 800);
        s += T(175, 198, '迎风坡（缓）', GREEN, 10, 800) + T(310, 198, '背风坡（陡）', RED, 10, 800);
      }
      s += NOTE(36, 240, 468, 70, [
        ['当前作用', c.type, ORANGE, 11.5],
        ['典型地貌', c.erode ? '雅丹地貌、风蚀蘑菇、风蚀城堡、风蚀洼地' : '新月形沙丘、沙垄、黄土高原的风成黄土堆积', GREEN, 10.5],
        ['易错', '沙丘迎风坡缓、背风坡陡；新月形沙丘两翼指向背风方向', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['作用类型', '' + c.type + ''],
        ['风力侵蚀', '雅丹地貌（垄槽相间）、风蚀蘑菇（近地面沙粒多、磨蚀强）、风蚀洼地、风蚀城堡'],
        ['风力堆积', '沙丘、沙垄；迎风坡缓、背风坡陡，沙粒在背风坡滑落堆积'],
        ['易错', '风蚀蘑菇下细上粗是因近地面含沙量更大、磨蚀更强，不是下部岩石更软']]);
    }
  });

  /* s21 冰川地貌 */
  GE({
    id: 'geo-s21', title: '冰川地貌',
    match: ['冰川', 'U形谷', '角峰', '冰斗', '冰碛物', '刃脊'],
    formula: '冰川侵蚀形成 U 形谷、角峰、刃脊、冰斗；冰川消融后冰碛物堆积形成冰碛垄、冰碛湖',
    hint: '调「冰川推进」，看 V 形谷被刨蚀成 U 形谷与冰碛物堆积；易错：U 形谷是冰川侵蚀，不是流水。',
    params: [{ key: 't', label: '冰川作用程度', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { t: v.t, u: v.t / 100 }; },
    draw: function (v) {
      var c = this.calc(v), u = c.u, s = HEAD('冰川地貌：侵蚀与堆积', '冰川刨蚀使 V 形谷变宽变深成 U 形谷，冰斗后壁后退形成角峰、刃脊');
      s += PATH('M 36 110 Q 120 106 165 ' + (140 + u * 45) + ' Q 270 ' + (165 + u * 55) + ' 375 ' + (140 + u * 45) + ' Q 420 106 504 110 L 504 226 L 36 226 Z',
        '#d8e6f2', GRAY, 1.5);
      if (u > 0.3) {
        s += PATH('M 120 108 L 165 84 L 210 108', 'none', BLUE, 2);
        s += T(165, 76, '角峰', BLUE, 10, 800, 'middle');
        s += POLY([[240, 215 - u * 20], [300, 215 - u * 20], [320, 226], [220, 226]], '#c8ccd4', GRAY, 1.2);
        s += T(280, 208 - u * 20, '冰碛垄（堆积）', GRAY, 9.5, 800, 'middle');
      }
      s += AR(270, 124, 270, 185 + u * 35, '#6aa4d8', 3) + T(282, 150, '冰川刨蚀', '#6aa4d8', 10, 800);
      s += NOTE(36, 244, 468, 66, [
        ['冰川作用程度', c.t + '%', ORANGE, 11.5],
        ['侵蚀地貌', 'U 形谷、冰斗、角峰、刃脊、峡湾', BLUE, 10.5],
        ['易错', 'V 形谷＝流水侵蚀，U 形谷＝冰川侵蚀；冰碛湖、冰碛垄为冰川堆积', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['冰川作用程度', '' + c.t + '%'],
        ['冰川侵蚀', 'U 形谷（谷底宽平、两壁陡）、冰斗（围椅状洼地）、角峰（金字塔状）、刃脊、峡湾'],
        ['冰川堆积', '冰碛物（大小混杂、棱角分明、无分选）堆积成冰碛垄、冰碛丘陵，堵塞成冰碛湖'],
        ['易错', 'V 形谷由流水侵蚀、U 形谷由冰川侵蚀；冰碛物无分选性，与流水沉积不同']]);
    }
  });

  /* s22 河流阶地形成 */
  GE({
    id: 'geo-s22', title: '河流阶地形成',
    match: ['河流阶地', '下切侵蚀', '地壳抬升', '阶地'],
    formula: '地壳抬升（或基准面下降）→ 河流下切；相对稳定期 → 侧蚀堆积形成河漫滩；交替进行形成多级阶地',
    hint: '调「抬升次数」，看阶地级数与河流下切深度；易错：阶地是抬升与下切共同产物，阶地越高形成越早。',
    params: [{ key: 'n', label: '抬升—稳定循环次数', min: 1, max: 4, step: 1, def: 3 }],
    calc: function (v) { return { n: v.n, oldest: '第 ' + v.n + ' 级（最高）形成最早' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('河流阶地：地壳抬升与下切交替', '每经历一次「抬升下切 + 稳定侧蚀堆积」形成一级阶地');
      var y = 200, x = 40;
      s += L(36, 226, 504, 226, BLUE, 2.4);
      for (var k = 1; k <= c.n; k++) {
        var x0 = x + (k - 1) * 92, yy = y - (k - 1) * 28;
        s += POLY([[x0, yy], [x0 + 74, yy], [x0 + 74, 226], [x0, 226]], '#e9dfc9', BROWN, 1.3);
        s += T(x0 + 37, yy - 6, 'T' + k, ORANGE, 10, 800, 'middle');
      }
      s += AR(36, 92, 36, 218, BLUE, 2) + T(46, 96, '地壳抬升 → 下切', BLUE, 10, 800);
      s += NOTE(36, 240, 468, 70, [
        ['阶地级数', c.n + ' 级；' + c.oldest, ORANGE, 11],
        ['形成机制', '相对稳定期：侧蚀+堆积成河漫滩 → 地壳抬升：河流下切，原河漫滩高出洪水位成阶地', GREEN, 10],
        ['易错', '阶地越高形成越早；阶地地面平坦、土壤肥沃、取水方便，常为聚落与农田分布区', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['阶地级数', '' + c.n + ' 级；' + c.oldest],
        ['形成过程', '地壳相对稳定 → 侧蚀与堆积形成宽阔河漫滩；地壳抬升 → 河流下切，原河漫滩被抬升为阶地；反复交替形成多级阶地'],
        ['人类利用', '阶地地势平坦、土壤肥沃、靠近水源且不易被洪水淹没，适宜聚落与农耕'],
        ['易错', '阶地序号越大（越高）形成时间越早；主要驱动力是地壳抬升与河流下切']]);
    }
  });

  /* s23 大气受热过程（高中版：辐射定量链） */
  GE({
    id: 'geo-s23', title: '大气受热过程（辐射收支）',
    match: ['大气受热', '太阳辐射', '地面辐射', '大气逆辐射', '削弱作用', '保温作用'],
    formula: '大气对太阳短波辐射削弱少（吸收少）、对地面长波辐射吸收强；大气逆辐射补偿地面热量',
    hint: '调「云量/大气吸收率」，看到达地面太阳辐射、大气逆辐射与地面净热量变化。',
    params: [{ key: 'cloud', label: '云量与温室气体 (%)', min: 0, max: 100, step: 10, def: 40 }],
    calc: function (v) {
      var f = v.cloud / 100;
      return { solarIn: 100, reflect: 20 + 30 * f, reach: 80 - 30 * f,
        groundRad: 80 - 30 * f, absorb: (80 - 30 * f) * (0.75 + 0.2 * f), back: (80 - 30 * f) * (0.35 + 0.45 * f) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('大气受热过程（以 100 单位太阳辐射计）', '短波「太阳暖大地」→ 长波「大地暖大气」→ 逆辐射「大气还大地」');
      s += B(36, 68, 468, 158, '#eaf4ff', '#c3cad6', 1.2, 5);
      s += C(76, 98, 15, '#ffe6a8', ORANGE, 1.4) + T(76, 102, '太阳', ORANGE, 9, 800, 'middle');
      s += AR(94, 98, 215, 142, GOLD, 2.6) + T(116, 98, '100', GOLD, 10, 800);
      s += AR(148, 108, 100, 60, '#c3cad6', 1.8) + T(96, 76, '反射/散射 ' + n(c.reflect, 0), GRAY, 9.5, 700);
      s += AR(222, 148, 222, 196, GOLD, 2.4) + T(232, 174, '到达地面 ' + n(c.reach, 0), GOLD, 9.5, 800);
      s += L(36, 200, 504, 200, BROWN, 3) + T(44, 218, '地面（长波辐射 ' + n(c.groundRad, 0) + '）', BROWN, 10, 800);
      s += AR(280, 194, 390, 148, RED, 2.4) + T(292, 182, '大气吸收 ' + n(c.absorb, 0), RED, 9.5, 800);
      s += AR(410, 154, 330, 194, BLUE, 2.4, true) + T(375, 140, '逆辐射 ' + n(c.back, 0), BLUE, 9.5, 800);
      s += NOTE(36, 240, 468, 70, [
        ['云量/温室气体', v.cloud + '% → 大气逆辐射 ' + n(c.back, 0) + '（保温更强）', BLUE, 11],
        ['易错', '大气对太阳短波吸收很少，主要吸收地面长波；近地面大气直接热源是地面', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['太阳辐射', '100 → 削弱（反射、散射、吸收）' + n(c.reflect, 0) + ' → 到达地面 ' + n(c.reach, 0) + ''],
        ['地面与大气', '地面长波 ' + n(c.groundRad, 0) + ' → 大气吸收 ' + n(c.absorb, 0) + '（水汽、CO₂、云）'],
        ['大气逆辐射', '' + n(c.back, 0) + ' 返还地面，起保温作用；云量/温室气体越多越强'],
        ['易错', '太阳辐射是短波、地面与大气辐射是长波；大气直接吸收太阳辐射很少']]);
    }
  });

  /* s24 热力环流（高中版：等压面） */
  GE({
    id: 'geo-s24', title: '热力环流与等压面弯曲',
    match: ['热力环流', '等压面', '高高低低', '热低压冷高压'],
    formula: '等压面规律「高高低低」：高压处等压面向上凸、低压处向下凹（同一高度比较）',
    hint: '调「温差」，看等压面凸起/凹陷与环流箭头；易错：高空与近地面气压高低相反。',
    params: [{ key: 'd', label: '冷热差 (°C)', min: 2, max: 20, step: 2, def: 10 }],
    calc: function (v) { return { d: v.d, bend: v.d * 1.6 }; },
    draw: function (v) {
      var c = this.calc(v), b = clamp(c.bend, 3, 30), s = HEAD('热力环流与等压面弯曲', '规律：高高低低——气压高处等压面上凸，气压低处下凹');
      s += B(36, 68, 468, 168, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += B(36, 206, 190, 30, '#ffe6c8', ORANGE, 1, 0) + T(130, 226, '热 +' + c.d + '℃', ORANGE, 11, 800, 'middle');
      s += B(314, 206, 190, 30, '#dbeaff', BLUE, 1, 0) + T(410, 226, '冷 0℃', BLUE, 11, 800, 'middle');
      /* 高空等压面：热侧上凸（高压）、冷侧下凹（低压） */
      s += PATH('M 46 108 Q 130 ' + (108 - b) + ' 220 108 Q 320 ' + (108 + b) + ' 494 108', 'none', PURPLE, 2);
      /* 近地面等压面：热侧下凹（低压）、冷侧上凸（高压） */
      s += PATH('M 46 184 Q 130 ' + (184 + b) + ' 220 184 Q 320 ' + (184 - b) + ' 494 184', 'none', GREEN, 2);
      s += T(48, 100, '高空等压面', PURPLE, 9.5, 700) + T(48, 176, '近地面等压面', GREEN, 9.5, 700);
      s += AR(130, 198, 130, 122, ORANGE, 2.4) + AR(410, 122, 410, 198, BLUE, 2.4);
      s += AR(145, 112, 395, 112, BLUE, 2.2) + AR(395, 176, 145, 176, ORANGE, 2.2);
      s += NOTE(36, 246, 468, 64, [
        ['冷热差', c.d + ' ℃ → 等压面弯曲幅度约 ' + n(b, 0), ORANGE, 11],
        ['易错', '近地面热低压/冷高压，高空相反；气压高低只在同一水平高度比较', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['冷热差', '' + c.d + ' ℃，等压面弯曲幅度约 ' + n(clamp(c.bend, 3, 30), 0)],
        ['等压面', '高高低低：高压处上凸、低压处下凹（沿垂直方向气压总随高度降低）'],
        ['气压配置', '近地面：热处低压、冷处高压；高空：热处高压、冷处低压'],
        ['易错', '风总是由同高度高压吹向低压；不能拿高空高压和近地面低压直接比较']]);
    }
  });

  /* s25 三圈环流 */
  GE({
    id: 'geo-s25', title: '三圈环流',
    match: ['三圈环流', '哈里森环流', '低纬环流', '中纬环流', '高纬环流', '气压带风带'],
    formula: '理想状态下：低纬（0°~30°）、中纬（30°~60°）、高纬（60°~90°）三个环流圈，形成 7 个气压带、6 个风带',
    hint: '调「半球」，看气压带（0 低、30 高、60 低、90 高）与风带箭头；易错：30°、60° 是动力成因。',
    params: [{ key: 'hemi', label: '半球', type: 'toggle', def: 0, options: ['北半球', '南半球'] }],
    calc: function (v) {
      return { north: !v.hemi, bands: [
        ['0° 赤道低压带（热力：上升）'], ['30° 副热带高压带（动力：下沉）'],
        ['60° 副极地低压带（动力：上升）'], ['90° 极地高压带（热力：下沉）']] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('三圈环流（' + (c.north ? '北' : '南') + '半球）', '低纬/中纬/高纬三个环流圈，箭头表示气流的垂直与水平运动');
      var x0 = 46, x1 = 280, yT = 82, yB = 206;
      s += L(36, yB, 504, yB, GRAY, 2) + T(36, yB + 16, '赤道 0°', BLUE, 9.5, 800);
      s += T(474, yB + 16, '极地 90°', BLUE, 9.5, 800, 'end');
      [0, 30, 60, 90].forEach(function (la) {
        var xx = x0 + la / 90 * (x1 - x0);
        s += L(xx, yT - 8, xx, yB, '#c3cad6', 1, true);
        s += T(xx, yB + 32, la + '°', GRAY, 9.5, 700, 'middle');
      });
      /* 低纬环流 0-30：地面 30→0，0 上升，高空 0→30，30 下沉 */
      s += AR(x0 + 2, yB - 4, x0 + 6, yT + 12, RED, 2) + AR(x0 + 6, yT + 8, x0 + 78, yT + 8, BLUE, 2);
      s += AR(x0 + 80, yT + 12, x0 + 78, yB - 4, BLUE, 2) + AR(x0 + 78, yB - 8, x0 + 6, yB - 8, ORANGE, 2);
      /* 中纬环流 30-60：地面 30→60，60 上升，高空 60→30 */
      s += AR(x0 + 82, yB - 8, x0 + 154, yB - 8, ORANGE, 2) + AR(x0 + 156, yB - 4, x0 + 154, yT + 12, RED, 2);
      s += AR(x0 + 154, yT + 8, x0 + 82, yT + 8, BLUE, 2) + AR(x0 + 80, yT + 12, x0 + 80, yB - 4, BLUE, 2);
      /* 高纬环流 60-90 */
      s += AR(x0 + 158, yB - 8, x0 + 230, yB - 8, ORANGE, 2) + AR(x0 + 232, yB - 4, x0 + 232, yT + 12, BLUE, 2);
      s += AR(x0 + 232, yT + 8, x0 + 158, yT + 8, BLUE, 2) + AR(x0 + 156, yT + 12, x0 + 156, yB - 4, RED, 2);
      s += NOTE(300, 68, 216, 190, [
        ['0°', '赤道低压带（热力上升，多雨）', RED, 10.2],
        ['30°', '副热带高压带（动力下沉，干燥）', BLUE, 10.2],
        ['60°', '副极地低压带（动力上升，多雨）', RED, 10.2],
        ['90°', '极地高压带（热力下沉，干燥）', BLUE, 10.2],
        ['易错', '30°、60° 气压带是动力成因；0°、90° 是热力成因', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['环流圈', '低纬、中纬、高纬三圈（' + (c.north ? '北' : '南') + '半球）'],
        ['四个气压带', '0° 赤道低压（热力上升）、30° 副热带高压（动力下沉）、60° 副极地低压（动力上升）、90° 极地高压（热力下沉）'],
        ['三个风带', '0°~30° 信风带、30°~60° 盛行西风带、60°~90° 极地东风带（北半球右偏：东北信风/西南风/东北风）'],
        ['易错', '0° 与 90° 为热力成因，30° 与 60° 为动力成因']]);
    }
  });

  /* s26 气压带风带季节移动 */
  GE({
    id: 'geo-s26', title: '气压带和风带的季节移动',
    match: ['气压带季节移动', '风带移动', '气压带南移北移', '南亚西南季风'],
    formula: '气压带与风带随太阳直射点南北移动，北半球夏季北移、冬季南移，幅度约 5°~10°',
    hint: '调「直射纬度」，看气压带整体平移；易错：移动方向与太阳直射点移动方向一致（不是与气温一致）。',
    params: [{ key: 'dec', label: '太阳直射纬度 (°)', min: -23.5, max: 23.5, step: 1.5, def: 20 }],
    calc: function (v) {
      var shift = v.dec / 23.5 * 7;
      return { dec: v.dec, shift: shift, dir: shift > 0.5 ? '北移' : shift < -0.5 ? '南移' : '二分日位置' };
    },
    draw: function (v) {
      var c = this.calc(v), sh = c.shift, s = HEAD('气压带、风带随直射点季节移动', '北半球夏季北移约 5°~10°，冬季南移；南亚夏季西南季风即由此形成');
      var y = 84, h = 150, k = h / 180;
      s += B(46, y, 268, h, '#f7f9fc', '#c3cad6', 1.2, 5);
      [-60, -30, 0, 30, 60].forEach(function (la) {
        var yy = y + (90 - la) * k;
        s += L(46, yy, 314, yy, la === 0 ? ORANGE : '#c3cad6', la === 0 ? 1.6 : 0.8, true);
        s += T(38, yy + 3, la + '°', GRAY, 9, 700, 'end');
      });
      var bands = [[-60, -50, '#e8f1fb', '副极地低压'], [-35, -25, '#ffe6c8', '副热带高压'],
        [-8, 8, '#fdeaea', '赤道低压'], [25, 35, '#ffe6c8', '副热带高压'], [50, 60, '#e8f1fb', '副极地低压']];
      bands.forEach(function (b) {
        var yy = y + (90 - (b[0] + sh)) * k;
        s += B(52, yy, 256, (b[1] - b[0]) * k, b[2], 'none', 0, 3);
        s += T(180, yy + (b[1] - b[0]) * k / 2 + 3, b[3], GRAY, 9, 700, 'middle');
      });
      s += NOTE(330, 70, 196, 180, [
        ['直射纬度', sgn(c.dec) + n(Math.abs(c.dec), 1) + '°', ORANGE, 12],
        ['气压带移动', c.dir + ' 约 ' + n(Math.abs(sh), 1) + '°', BLUE, 11],
        ['典型例子', '夏季气压带风带北移，南半球东南信风越过赤道右偏成西南季风（南亚）', GREEN, 10],
        ['易错', '气压带移动与直射点同步，约滞后 1 个月', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['太阳直射', '' + sgn(c.dec) + n(Math.abs(c.dec), 1) + '° → 气压带风带' + c.dir + '约 ' + n(Math.abs(c.shift), 1) + '°'],
        ['移动规律', '与太阳直射点移动方向一致：北半球夏季偏北、冬季偏南，幅度约 5°~10°'],
        ['气候影响', '地中海气候夏季受副高控制干燥、冬季受西风带控制多雨；南亚夏季风由东南信风越赤道右偏形成'],
        ['易错', '气压带风带移动略滞后于太阳直射点移动（约 1 个月）']]);
    }
  });

  /* s27 锋面系统（含准静止锋） */
  GE({
    id: 'geo-s27', title: '锋面系统与锋面气旋',
    match: ['锋面系统', '冷锋', '暖锋', '准静止锋', '锋面气旋'],
    formula: '锋面与低压槽结合形成锋面气旋：北半球西侧冷锋、东侧暖锋，降水均在冷气团一侧',
    hint: '切「锋面类型」，看雨区位置和气团移动；易错：锋面只能形成于低压槽，不能形成于高压脊。',
    params: [{ key: 'k', label: '锋面类型', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['冷锋', '暖锋', '准静止锋'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '冷锋', rain: '锋后', move: '冷气团主动向暖气团移动', weather: '大风、降温、雨雪，过境后气温降、气压升、转晴' },
        { name: '暖锋', rain: '锋前', move: '暖气团主动沿冷气团爬升', weather: '连续性降水，过境后气温升、气压降、转晴' },
        { name: '准静止锋', rain: '锋线两侧（一侧为主）', move: '冷暖气团势力相当，锋面来回摆动', weather: '阴雨连绵（江淮梅雨、贵阳冬雨）' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('锋面系统：冷锋 / 暖锋 / 准静止锋', '锋面总向冷气团一侧倾斜，降水也主要落在冷气团一侧');
      s += B(36, 68, 468, 164, '#f7f9fc', '#c3cad6', 1.2, 5);
      var fx = 250;
      s += POLY([[36, 118], [fx, 118], [fx + 62, 222], [36, 222]], '#dbeaff', BLUE, 1.2);
      if (k === 0) {
        s += AR(70, 192, fx - 16, 192, BLUE, 3) + T(54, 178, '冷气团（主动）', BLUE, 10, 800);
        s += AR(fx + 40, 152, fx - 36, 96, ORANGE, 2.2) + T(fx + 60, 100, '暖气团被迫抬升', ORANGE, 10, 800);
        s += POLY([[fx - 90, 118], [fx, 118], [fx + 62, 222], [fx - 90, 222]], 'rgba(47,111,237,.16)', 'none', 0);
      } else if (k === 1) {
        s += AR(480, 192, fx + 16, 192, BLUE, 2.2) + T(370, 178, '冷气团（被动）', BLUE, 10, 800);
        s += AR(70, 172, fx - 30, 122, ORANGE, 3) + T(58, 156, '暖气团主动爬升', ORANGE, 10, 800);
        s += POLY([[fx, 118], [fx + 100, 118], [fx + 150, 222], [fx + 62, 222]], 'rgba(47,111,237,.16)', 'none', 0);
      } else {
        s += AR(70, 192, fx - 20, 192, BLUE, 2.2) + AR(480, 152, fx + 20, 152, ORANGE, 2.2);
        s += AR(fx, 190, fx, 130, ORANGE, 2.2);
        s += EL(fx, 168, 90, 28, 'rgba(47,111,237,.16)', BLUE, 1.2, true);
      }
      s += NOTE(36, 244, 468, 66, [
        ['锋面 / 雨区', c.name + ' · 降水主要在' + c.rain, ORANGE, 11.5],
        ['天气', c.weather, GREEN, 10],
        ['易错', '锋面只形成于低压槽中；高压脊气流辐散，冷暖气团不能相遇', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['锋面类型', '' + c.name + '：' + c.move],
        ['雨区位置', '' + c.rain + '（冷气团一侧）'],
        ['天气特征', c.weather],
        ['易错', '锋面气旋中，北半球低压槽西侧为冷锋、东侧为暖锋；锋面不会出现在高压脊']]);
    }
  });

  /* s28 气旋反气旋（高中三力分析） */
  GE({
    id: 'geo-s28', title: '气旋与反气旋（三力平衡）',
    match: ['水平气压梯度力', '地转偏向力', '摩擦力', '近地面风向', '气旋反气旋'],
    formula: '水平气压梯度力垂直等压线由高压指向低压；近地面风向受三力作用斜穿等压线',
    hint: '切「低压/高压」，看等压线、梯度力与近地面风向；易错：梯度力永远垂直等压线、由高指向低。',
    params: [
      { key: 'low', label: '气压系统', type: 'toggle', def: 0, options: ['低压（气旋）', '高压（反气旋）'] },
      { key: 'fric', label: '地面摩擦力', min: 0, max: 100, step: 20, def: 60 }
    ],
    calc: function (v) {
      var isLow = !v.low, f = v.fric / 100;
      return { isLow: isLow, f: f, angle: 90 - f * 55,
        spin: isLow ? '逆时针辐合' : '顺时针辐散',
        grad: isLow ? '由外向中心' : '由中心向外' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('近地面风的受力分析（北半球）', '水平气压梯度力 ⊥ 等压线（高→低）；摩擦力与风向相反；地转偏向力向右');
      var cx = 155, cy = 170;
      [30, 52, 74].forEach(function (r) { s += C(cx, cy, r, 'none', c.isLow ? BLUE : ORANGE, 1.3); });
      s += C(cx, cy, 16, c.isLow ? '#dbeaff' : '#ffe6c8', c.isLow ? BLUE : ORANGE, 1.4);
      s += T(cx, cy + 4, c.isLow ? '低' : '高', c.isLow ? BLUE : ORANGE, 12, 800, 'middle');
      for (var k = 0; k < 6; k++) {
        var a = k * TAU / 6;
        var x1 = cx + 74 * Math.cos(a), y1 = cy + 74 * Math.sin(a);
        var x2 = cx + 30 * Math.cos(a), y2 = cy + 30 * Math.sin(a);
        if (c.isLow) {
          s += AR(x1, y1, x2, y2, RED, 1.6, true);
          s += AR(x1, y1, cx + 52 * Math.cos(a + 0.65), cy + 52 * Math.sin(a + 0.65), BLUE, 2.2);
        } else {
          s += AR(x2, y2, x1, y1, RED, 1.6, true);
          s += AR(cx + 30 * Math.cos(a), cy + 30 * Math.sin(a), cx + 74 * Math.cos(a + 0.65), cy + 74 * Math.sin(a + 0.65), ORANGE, 2.2);
        }
      }
      s += NOTE(300, 70, 226, 180, [
        ['气压系统', c.isLow ? '低压（气旋）' : '高压（反气旋）', ORANGE, 11.5],
        ['气压梯度力', c.grad + '，垂直等压线', RED, 10.5],
        ['近地面风向', c.spin + '，斜穿等压线', BLUE, 10.5],
        ['摩擦力', v.fric + '% → 风向与等压线夹角约 ' + n(c.angle, 0) + '°', GRAY, 10],
        ['易错', '高空风不受摩擦力，最终平行等压线；摩擦力越大越斜穿等压线', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['气压系统', '' + (c.isLow ? '低压（气旋）' : '高压（反气旋）') + ''],
        ['水平气压梯度力', c.grad + '，永远垂直等压线、由高压指向低压（原动力）'],
        ['近地面风', '三力平衡：' + c.spin + '，斜穿等压线（夹角约 ' + n(c.angle, 0) + '°）'],
        ['易错', '高空仅受梯度力与地转偏向力，风向平行等压线；北半球低压逆时针、高压顺时针']]);
    }
  });

  /* s29 季风环流（东亚与南亚） */
  GE({
    id: 'geo-s29', title: '东亚季风与南亚季风',
    match: ['东亚季风', '南亚季风', '西南季风', '东南季风', '季风成因'],
    formula: '东亚季风：海陆热力性质差异（冬西北、夏东南）；南亚夏季西南季风还受气压带风带北移影响',
    hint: '切「地区」与「季节」，对比风向与成因；易错：南亚夏季风主因不是单纯海陆热力差异。',
    params: [
      { key: 'area', label: '地区', type: 'toggle', def: 0, options: ['东亚', '南亚'] },
      { key: 'season', label: '季节', type: 'toggle', def: 0, options: ['冬季', '夏季'] }
    ],
    calc: function (v) {
      var east = !v.area, su = !!v.season;
      return { east: east, summer: su,
        wind: east ? (su ? '东南季风' : '西北季风') : (su ? '西南季风' : '东北季风'),
        cause: east ? '海陆热力性质差异' : (su ? '气压带风带北移 + 海陆热力差异' : '海陆热力性质差异'),
        prop: su ? '温暖湿润，带来丰沛降水' : '寒冷干燥（南亚为干燥凉爽）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD(c.east ? '东亚季风' : '南亚季风', c.wind + '：' + c.cause);
      s += B(36, 70, 468, 154, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += B(36, 70, 170, 154, '#e9dfc9', BROWN, 1, 0) + T(120, 92, c.east ? '亚欧大陆' : '南亚大陆', BROWN, 11, 800, 'middle');
      s += B(334, 70, 170, 154, '#d9ecff', BLUE, 1, 0) + T(420, 92, c.east ? '太平洋' : '印度洋', BLUE, 11, 800, 'middle');
      s += T(120, 126, c.summer ? '亚洲低压（印度低压）' : '亚洲高压（蒙古—西伯利亚）', c.summer ? ORANGE : BLUE, 10, 800, 'middle');
      if (c.summary !== false) {
        if (c.summer) {
          for (var k = 0; k < 3; k++) s += AR(440, 132 + k * 22, 236, 130 + k * 22, GREEN, 2.6);
          s += T(275, 118, c.wind + '（海→陆）', GREEN, 11, 800, 'middle');
        } else {
          for (var j = 0; j < 3; j++) s += AR(236, 132 + j * 22, 440, 134 + j * 22, BLUE, 2.6);
          s += T(275, 118, c.wind + '（陆→海）', BLUE, 11, 800, 'middle');
        }
      }
      s += NOTE(36, 238, 468, 72, [
        ['季节 / 风向', (c.summer ? '夏季' : '冬季') + ' · ' + c.wind + '（' + c.prop + '）', ORANGE, 11],
        ['成因', c.cause, BLUE, 10.5],
        ['易错', '东亚冬季风强于夏季风；南亚夏季西南风是东南信风越过赤道右偏形成', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['地区与季节', (c.east ? '东亚' : '南亚') + ' · ' + (c.summer ? '夏季' : '冬季')],
        ['盛行风向', '' + c.wind + '，' + c.prop],
        ['成因', c.cause],
        ['易错', '东亚冬季吹西北风、夏季吹东南风；南亚冬季东北风、夏季西南风（受气压带风带北移影响）']]);
    }
  });

  /* s30 海陆风 */
  GE({
    id: 'geo-s30', title: '海陆风',
    match: ['海风', '陆风', '海陆风', '海陆热力差异'],
    formula: '白天陆地升温快成低压→海风（海→陆）；夜晚陆地降温快成高压→陆风（陆→海）',
    hint: '切「昼/夜」，看海陆气压反转与风向；易错：海风白天吹、陆风夜晚吹。',
    params: [{ key: 'day', label: '时段', type: 'toggle', def: 0, options: ['白天', '夜晚'] }],
    calc: function (v) { return { day: !v.day, wind: v.day ? '陆风（陆→海）' : '海风（海→陆）',
      land: v.day ? '冷高压' : '热低压', sea: v.day ? '暖低压' : '凉高压' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('海陆风：昼夜风向反转', '陆地比热容小，升温降温快；海洋比热容大，温差小');
      s += B(36, 74, 200, 140, '#e9dfc9', BROWN, 1.2, 4) + T(136, 94, '陆地：' + c.land, BROWN, 10.5, 800, 'middle');
      s += B(304, 74, 200, 140, '#d9ecff', BLUE, 1.2, 4) + T(404, 94, '海洋：' + c.sea, BLUE, 10.5, 800, 'middle');
      if (c.day) {
        s += AR(390, 182, 240, 182, GREEN, 2.8) + T(316, 168, '海风（海→陆）', GREEN, 11, 800, 'middle');
        s += AR(210, 122, 360, 122, GREEN, 1.8, true) + AR(140, 128, 140, 164, BLUE, 2) + AR(404, 164, 404, 128, ORANGE, 2);
      } else {
        s += AR(240, 182, 390, 182, BLUE, 2.8) + T(316, 168, '陆风（陆→海）', BLUE, 11, 800, 'middle');
        s += AR(360, 122, 210, 122, BLUE, 1.8, true) + AR(140, 164, 140, 128, ORANGE, 2) + AR(404, 128, 404, 164, BLUE, 2);
      }
      s += NOTE(36, 232, 468, 78, [
        ['当前', (c.day ? '白天' : '夜晚') + ' · ' + c.wind + '（陆地' + c.land + '，海洋' + c.sea + '）', ORANGE, 11.5],
        ['成因', '海陆比热容差异导致昼夜升温和降温速度不同，近地面气压反转', BLUE, 10.5],
        ['易错', '海风白天吹、陆风夜晚吹；滨海地区海风可缓解白天炎热', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['时段与风向', '' + (c.day ? '白天' : '夜晚') + '：' + c.wind + ''],
        ['气压配置', '陆地 ' + c.land + '，海洋 ' + c.sea],
        ['成因', '海陆热力性质差异（比热容不同）：陆地升温快降温也快'],
        ['易错', '白天吹海风（海→陆）、夜晚吹陆风（陆→海）；海陆风以一天为周期']]);
    }
  });

  /* s31 山谷风 */
  GE({
    id: 'geo-s31', title: '山谷风',
    match: ['谷风', '山风', '山谷风', '山坡热力差异'],
    formula: '白天山坡增温快→谷风（沿坡上升）；夜晚山坡冷却快→山风（沿坡下沉入谷）',
    hint: '切「昼/夜」，看沿坡气流方向与谷底气流补偿；易错：白天吹谷风（上坡），夜晚吹山风（下坡）。',
    params: [{ key: 'day', label: '时段', type: 'toggle', def: 0, options: ['白天', '夜晚'] }],
    calc: function (v) { return { day: !v.day, wind: v.day ? '谷风（沿坡上升）' : '山风（沿坡下沉）' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('山谷风：昼夜沿坡气流反转', '白天山坡比同高度自由大气热→气流沿坡上升；夜晚山坡冷→气流沿坡下沉');
      s += POLY([[36, 206], [150, 96], [240, 206], [340, 96], [504, 206], [504, 226], [36, 226]], '#d8efd2', GREEN, 1.5);
      if (c.day) {
        s += AR(90, 190, 142, 114, ORANGE, 2.6) + AR(420, 190, 348, 114, ORANGE, 2.6);
        s += AR(270, 100, 270, 186, BLUE, 2, true) + T(270, 86, '谷风↑（白天上坡）', ORANGE, 10.5, 800, 'middle');
      } else {
        s += AR(142, 114, 90, 190, BLUE, 2.6) + AR(348, 114, 420, 190, BLUE, 2.6);
        s += AR(270, 186, 270, 100, ORANGE, 2, true) + T(270, 86, '山风↓（夜晚下坡）', BLUE, 10.5, 800, 'middle');
      }
      s += NOTE(36, 238, 468, 72, [
        ['当前', (c.day ? '白天' : '夜晚') + ' · ' + c.wind, ORANGE, 11.5],
        ['成因', '山坡与同高度自由大气受热/冷却差异；巴山夜雨与夜间山风抬升谷底暖湿空气有关', GREEN, 10],
        ['易错', '白天谷风上坡、夜晚山风下坡；山谷风可加剧山谷污染物积聚', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['时段与风向', '' + (c.day ? '白天' : '夜晚') + '：' + c.wind + ''],
        ['白天', '山坡增温快于同高度自由大气，暖空气沿坡上升形成谷风'],
        ['夜晚', '山坡辐射冷却快，冷空气密度大沿坡下沉形成山风，谷底暖空气被抬升易成云致雨（巴山夜雨）'],
        ['易错', '谷风白天上坡、山风夜晚下坡，与海陆风的昼夜气压逻辑同源']]);
    }
  });

  /* s32 城市热岛环流 */
  GE({
    id: 'geo-s32', title: '城市热岛环流',
    match: ['城市热岛', '热岛环流', '城郊风', '城市风'],
    formula: '城市人为排热多、建筑与硬化地面蓄热强，气温高于郊区→城区上升、郊区下沉，近地面风由郊区吹向城区',
    hint: '调「热岛强度」，看环流强弱；易错：污染严重工业应布局在热岛环流下沉距离之外。',
    params: [{ key: 'd', label: '城郊温差 (°C)', min: 1, max: 8, step: 0.5, def: 3 }],
    calc: function (v) { return { d: v.d, force: v.d * 12 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('城市热岛环流', '城区气温高于郊区 → 城区上升、郊区下沉 → 近地面由郊区吹向城区');
      s += L(36, 210, 504, 210, GRAY, 2);
      s += B(36, 186, 130, 24, '#d8efd2', GREEN, 1, 0) + T(100, 202, '郊区（凉）', GREEN, 9.5, 800, 'middle');
      s += B(206, 152, 128, 58, '#fdeaea', RED, 1.4, 0) + T(270, 180, '城区（热 +' + c.d + '℃）', RED, 10, 800, 'middle');
      s += B(374, 186, 130, 24, '#d8efd2', GREEN, 1, 0) + T(439, 202, '郊区（凉）', GREEN, 9.5, 800, 'middle');
      s += AR(270, 146, 270, 84, RED, 2.6) + T(282, 108, '上升', RED, 10, 800);
      s += AR(100, 84, 100, 180, BLUE, 2.2) + AR(439, 84, 439, 180, BLUE, 2.2);
      s += AR(270, 76, 108, 76, BLUE, 2) + AR(270, 76, 432, 76, BLUE, 2);
      s += AR(110, 196, 200, 196, ORANGE, 2.4) + AR(430, 196, 340, 196, ORANGE, 2.4);
      s += T(270, 66, '高空：城区 → 郊区', BLUE, 9.8, 800, 'middle');
      s += NOTE(36, 238, 468, 72, [
        ['热岛强度', '城郊温差 ' + c.d + ' ℃，环流强度约 ' + n(c.force, 0), ORANGE, 11.5],
        ['成因', '人为排热、建筑密集、硬化地面比热小、绿地水面少、通风不畅', GRAY, 10],
        ['易错', '有大气污染的工厂应建在热岛环流下沉距离之外，避免污染物被城郊风带回城区', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['城郊温差', '' + c.d + ' ℃（热岛强度）→ 环流强度约 ' + n(c.force, 0)],
        ['环流方向', '城区上升，郊区下沉；近地面郊区→城区，高空城区→郊区'],
        ['成因', '城市人为热排放多、硬化面蓄热强、绿地与水面少、通风差'],
        ['易错', '大气污染企业须布局在城市热岛环流之外；增加绿地与水体可缓解热岛效应']]);
    }
  });

  /* s33 大气逆温 */
  GE({
    id: 'geo-s33', title: '大气逆温与雾霾',
    match: ['逆温', '逆温层', '对流受阻', '雾霾', '辐射逆温'],
    formula: '正常大气温度随高度升高而降低；逆温时随高度升高气温反而升高，大气层结稳定、抑制对流',
    hint: '调「逆温强度」，看温度曲线与污染物扩散空间；易错：逆温抑制对流，常加重近地面雾霾。',
    params: [{ key: 'inv', label: '逆温强度 (°C)', min: 0, max: 12, step: 1, def: 6 }],
    calc: function (v) { return { inv: v.inv, stable: v.inv > 0, cap: 60 + v.inv * 6 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('大气逆温层与污染物扩散', '正常：T 随高度降低（利于对流）；逆温：T 随高度升高（抑制对流）');
      var x = 56, y = 70, w = 230, h = 150;
      s += axes(x, y, w, h, '气温 T', '高度');
      var pts = [];
      for (var k = 0; k <= 20; k++) {
        var t = k / 20, z = t * 160;
        var temp = z < 70 ? 20 - c.inv * 2 + (70 - z) / 70 * c.inv : 20 - (z - 70) * 0.22;
        pts.push([x + clamp((temp + 10) / 40, 0, 1) * w, y + h - z / 160 * h]);
      }
      s += curve(pts, c.inv > 0 ? RED : GREEN, 2.6);
      s += L(x, y + h - 70 / 160 * h, x + w, y + h - 70 / 160 * h, ORANGE, 1.2, true);
      s += T(x + 8, y + h - 70 / 160 * h - 6, '逆温层顶', ORANGE, 9.5, 700);
      s += NOTE(310, 70, 216, 180, [
        ['逆温强度', c.inv + ' ℃', ORANGE, 11.5],
        ['大气稳定度', c.inv > 0 ? '层结稳定，对流受抑' : '无逆温，对流正常', RED, 10.5],
        ['污染扩散高度', '约 ' + c.cap + '（相对单位）', BLUE, 10.5],
        ['常见成因', '晴朗无风夜间地面辐射冷却（辐射逆温）、下沉增温、暖空气平流到冷地面', GRAY, 10],
        ['易错', '逆温时污染物不易扩散，清晨易出现雾霾，日出后逆温消失空气转好', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['逆温强度', '' + c.inv + ' ℃；' + (c.inv > 0 ? '存在逆温层，大气稳定、对流受抑' : '无逆温，对流正常')],
        ['温度垂直分布', '正常随高度每升 100 m 降约 0.6 ℃；逆温时随高度升高气温反而升高'],
        ['常见类型', '辐射逆温（晴朗无风夜晚最强）、平流逆温、下沉逆温、地形逆温'],
        ['易错', '逆温层像「盖子」压制近地面污染物，加重雾霾；逆温消失后污染扩散']]);
    }
  });

  /* s34 气旋旋涡结构（台风） */
  GE({
    id: 'geo-s34', title: '台风旋涡结构',
    match: ['台风', '台风眼', '眼壁', '螺旋雨带', '热带气旋'],
    formula: '台风是强烈发展的热带气旋：中心台风眼下沉晴朗，眼壁上升风最强雨最大，外围螺旋雨带',
    hint: '调「强度」，看螺旋雨带与眼壁范围；易错：台风眼内风平浪静，不是风雨最大处。',
    params: [{ key: 'p', label: '台风强度', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { p: v.p, eye: 12 + (100 - v.p) * 0.18, wind: 20 + v.p * 0.6 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('台风（强烈热带气旋）结构', '中心台风眼（下沉晴朗）— 眼壁（狂风暴雨）— 螺旋雨带');
      var cx = 165, cy = 162;
      s += B(36, 66, 264, 190, '#d9ecff', BLUE, 1.2, 8);
      for (var k = 0; k < 3; k++) {
        s += EL(cx, cy, c.eye + 18 + k * 28, c.eye + 14 + k * 22, 'none', k === 0 ? RED : BLUE, k === 0 ? 3 : 1.8, k > 0);
      }
      s += C(cx, cy, c.eye, '#f7f9fc', ORANGE, 2) + T(cx, cy + 3, '台风眼', ORANGE, 9.5, 800, 'middle');
      s += AR(cx + c.eye + 6, cy - 6, cx + c.eye + 34, cy - 28, RED, 2.4);
      s += NOTE(312, 70, 214, 186, [
        ['台风强度', c.p + ' → 最大风速约 ' + n(c.wind, 0) + ' m/s', ORANGE, 11.5],
        ['台风眼', '下沉气流，风平浪静、天气晴朗', GREEN, 10.5],
        ['眼壁', '气流强烈上升，风力最大、降水最强', RED, 10.5],
        ['螺旋雨带', '外围旋转上升形成带状暴雨', BLUE, 10.5],
        ['易错', '北半球台风为逆时针辐合；台风眼不是最危险区域', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['台风强度', '' + c.p + '；估算最大风速约 ' + n(c.wind, 0) + ' m/s，台风眼半径 ' + n(c.eye, 0)],
        ['结构', '中心台风眼（下沉、晴朗）→ 眼壁（上升最强、狂风暴雨）→ 外围螺旋雨带'],
        ['形成条件', '热带/副热带广阔暖洋面（>26.5 ℃）、足够地转偏向力（离赤道 5° 以上）、弱垂直风切变'],
        ['易错', '台风登陆后因失去水汽供应和摩擦增大而减弱；台风眼最平静']]);
    }
  });

  /* s35 水循环过程 */
  GE({
    id: 'geo-s35', title: '水循环过程',
    match: ['水循环', '蒸发', '水汽输送', '降水', '径流', '下渗'],
    formula: '水循环主要环节：蒸发（蒸腾）→ 水汽输送 → 降水 → 地表径流 / 下渗 → 地下径流 → 回到海洋',
    hint: '调「蒸发强度」，看各环节通量变化；易错：海陆间循环使陆地水资源不断得到补充更新。',
    params: [{ key: 'e', label: '蒸发强度', min: 20, max: 100, step: 10, def: 70 }],
    calc: function (v) {
      var ev = v.e, p = ev * 0.9, runoff = ev * 0.3;
      return { ev: ev, p: p, runoff: runoff, infil: ev * 0.2 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('水循环主要环节', '蒸发 → 水汽输送 → 降水 → 地表径流 / 下渗 / 地下径流');
      s += B(36, 74, 468, 152, '#eaf4ff', '#c3cad6', 1.2, 5);
      s += B(36, 196, 160, 30, '#e9dfc9', BROWN, 1, 0) + T(116, 215, '陆地', BROWN, 10.5, 800, 'middle');
      s += B(310, 196, 194, 30, '#9cc7f5', BLUE, 1, 0) + T(407, 215, '海洋', BLUE, 10.5, 800, 'middle');
      s += AR(380, 188, 380, 106, BLUE, 2.4) + T(392, 148, '蒸发 ' + c.ev, BLUE, 9.8, 800);
      s += AR(370, 96, 150, 96, GREEN, 2.6) + T(260, 88, '水汽输送', GREEN, 10, 800, 'middle');
      s += AR(140, 108, 140, 184, BLUE, 2.4) + T(152, 150, '降水 ' + n(c.p, 0), BLUE, 9.8, 800);
      s += AR(190, 190, 310, 190, ORANGE, 2.4) + T(250, 178, '地表径流 ' + n(c.runoff, 0), ORANGE, 9.5, 800, 'middle');
      s += AR(160, 198, 160, 218, GRAY, 1.6, true) + T(110, 232, '下渗 ' + n(c.infil, 0), GRAY, 9, 700);
      s += NOTE(36, 246, 468, 64, [
        ['循环类型', '海陆间循环（大循环）、海上内循环、陆地内循环', ORANGE, 10.5],
        ['人类影响', '修建水库、跨流域调水、植树造林、城市化主要改变地表径流与下渗', GREEN, 10],
        ['易错', '海陆间循环把海洋水汽输送到陆地，使陆地淡水资源不断更新', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['蒸发强度', '' + c.ev + ' → 降水约 ' + n(c.p, 0) + '、地表径流约 ' + n(c.runoff, 0) + '、下渗约 ' + n(c.infil, 0)],
        ['三大类型', '海陆间循环（陆地水更新）、海上内循环（水量最大）、陆地内循环'],
        ['主要环节', '蒸发/蒸腾、水汽输送、凝结降水、地表径流、下渗、地下径流、植物蒸腾'],
        ['易错', '人类最易影响的是地表径流（水库、跨流域调水）；水循环使全球水量平衡']]);
    }
  });

  /* s36 海陆间循环 */
  GE({
    id: 'geo-s36', title: '海陆间循环',
    match: ['海陆间循环', '大循环', '陆地水更新'],
    formula: '海洋蒸发 → 水汽输送至陆地 → 陆地降水 → 地表/地下径流回归海洋，补充陆地淡水',
    hint: '调「输送效率」，看陆地降水量与径流回归量；易错：塔里木盆地内流河不参与海陆间循环。',
    params: [{ key: 'tr', label: '水汽输送效率 (%)', min: 20, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { tr: v.tr, rain: v.tr * 0.8, returnFlow: v.tr * 0.35 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('海陆间循环（大循环）', '唯一能把海洋水汽带到陆地、并以径流返回海洋的循环，使陆地淡水不断更新');
      s += PATH('M 40 180 Q 160 140 260 176 L 260 218 L 40 218 Z', '#e9dfc9', BROWN, 1.4);
      s += B(260, 180, 244, 38, '#9cc7f5', BLUE, 1.2, 0);
      s += AR(380, 172, 380, 96, BLUE, 2.6) + T(392, 134, '海洋蒸发', BLUE, 9.8, 800);
      s += AR(368, 88, 130, 88, GREEN, 2.8) + T(250, 80, '水汽输送 ' + c.tr + '%', GREEN, 10.5, 800, 'middle');
      s += AR(120, 100, 120, 168, BLUE, 2.6) + T(132, 138, '陆地降水 ' + n(c.rain, 0), BLUE, 9.8, 800);
      s += AR(160, 178, 270, 178, ORANGE, 2.4) + T(215, 166, '径流归海 ' + n(c.returnFlow, 0), ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['输送效率', c.tr + '% → 陆地降水 ' + n(c.rain, 0) + '，径流回海 ' + n(c.returnFlow, 0), ORANGE, 11],
        ['易错', '外流河参与海陆间循环；内流河（塔里木河）只参与陆地内循环；海上内循环降水量最大', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['水汽输送效率', '' + c.tr + '% → 陆地降水约 ' + n(c.rain, 0) + '，径流回海约 ' + n(c.returnFlow, 0)],
        ['完整路径', '海洋蒸发 → 水汽输送 → 陆地降水 → 地表径流/地下径流 → 回归海洋'],
        ['意义', '使陆地淡水资源不断得到补充更新，维持全球水热平衡'],
        ['易错', '海陆间循环又称「大循环」；内流区域（内流河）主要属陆地内循环']]);
    }
  });

  /* s37 洋流分布规律 */
  GE({
    id: 'geo-s37', title: '世界洋流分布规律',
    match: ['洋流', '暖流', '寒流', '洋流分布规律', '副热带环流'],
    formula: '北半球中低纬顺时针、南半球逆时针；北半球中高纬逆时针；北印度洋季风洋流夏顺冬逆',
    hint: '切「海区」，看环流方向与暖寒流分布；易错：大陆东岸中低纬多为暖流、西岸多为寒流。',
    params: [{ key: 'sea', label: '海区环流', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['北半球中低纬', '南半球中低纬', '北半球中高纬', '北印度洋季风'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '北半球中低纬', dir: '顺时针', warm: '大陆东岸（日本暖流、墨西哥湾暖流）', cold: '大陆西岸（加利福尼亚寒流、加那利寒流）' },
        { name: '南半球中低纬', dir: '逆时针', warm: '大陆东岸（东澳大利亚暖流、巴西暖流）', cold: '大陆西岸（秘鲁寒流、本格拉寒流）' },
        { name: '北半球中高纬', dir: '逆时针', warm: '大洋东岸（北大西洋暖流、阿拉斯加暖流）', cold: '大洋西岸（千岛寒流、拉布拉多寒流）' },
        { name: '北印度洋季风洋流', dir: '夏季顺时针、冬季逆时针', warm: '季风驱动，方向随季节反转', cold: '索马里寒流（夏季上升流）' }
      ][Math.round(clamp(v.sea, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.sea, 0, 3)), s = HEAD('世界洋流分布模式', c.name + '：' + c.dir);
      var cx = 165, cy = 155, rx = 100, ry = 62;
      s += B(36, 66, 264, 180, '#d9ecff', BLUE, 1.2, 6) + T(cx, 82, c.name, BLUE, 11, 800, 'middle');
      s += B(cx - 46, cy - 34, 92, 68, '#e9dfc9', BROWN, 1.2, 4) + T(cx, cy + 3, '大陆', BROWN, 10.5, 800, 'middle');
      var cw = k === 1 || k === 2 ? -1 : 1;
      /* 环流箭头：cw=1 顺时针，cw=-1 逆时针 */
      s += AR(cx - rx, cy, cx - 52, cy - ry * 0.7 * cw, RED, 2.4);
      s += AR(cx + 52, cy - ry * 0.7 * cw, cx + rx, cy, BLUE, 2.4);
      s += AR(cx + rx, cy + 6, cx + 52, cy + ry * 0.7 * cw, BLUE, 2.4);
      s += AR(cx - 52, cy + ry * 0.7 * cw, cx - rx, cy + 6, RED, 2.4);
      s += T(48, 226, '红=暖流  蓝=寒流 · ' + c.dir, GRAY, 9.5, 700);
      s += NOTE(312, 68, 214, 182, [
        ['环流方向', c.dir, ORANGE, 11.5],
        ['暖流多在', c.warm, RED, 10],
        ['寒流多在', c.cold, BLUE, 10],
        ['易错', '中低纬大陆东岸暖、西岸寒；索马里夏季为寒流（离岸风上升流）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['海区与环流', '' + c.name + '：' + c.dir + ''],
        ['暖流', c.warm], ['寒流', c.cold],
        ['规律口诀', '北低顺、南低逆、北高逆；北印度洋「夏顺冬逆」；中低纬大陆东暖西寒'],
        ['易错', '暖流是指水温高于流经海区的洋流，不一定比低纬洋流温度高']]);
    }
  });

  /* s38 洋流对气候影响 */
  GE({
    id: 'geo-s38', title: '洋流对沿岸气候的影响',
    match: ['暖流增温增湿', '寒流降温减湿', '洋流对气候', '温带海洋性气候'],
    formula: '暖流增温增湿（如北大西洋暖流使西欧温带海洋性气候延伸至北极圈内）；寒流降温减湿（沿岸荒漠）',
    hint: '切「暖流/寒流」，看等温线弯曲与沿岸气候；易错：暖流经过使等温线向高纬（低温方向）凸出。',
    params: [{ key: 'warm', label: '洋流性质', type: 'toggle', def: 0, options: ['暖流', '寒流'] }],
    calc: function (v) {
      return v.warm ? { warm: true, t: '+4', rain: '增多', bend: '向高纬（低温侧）凸出', ex: '北大西洋暖流 → 西欧温和湿润；日本暖流 → 日本南部温暖' } :
        { warm: false, t: '−4', rain: '减少', bend: '向低纬（高温侧）凸出', ex: '秘鲁寒流 → 阿塔卡马沙漠；本格拉寒流 → 纳米布沙漠' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('洋流对沿岸气候的影响', '暖流增温增湿、寒流降温减湿；等温线弯曲方向与洋流流向一致');
      s += B(36, 70, 220, 150, '#e9dfc9', BROWN, 1.2, 4) + T(146, 90, '大陆沿岸', BROWN, 10.5, 800, 'middle');
      s += B(256, 70, 248, 150, '#d9ecff', BLUE, 1.2, 4);
      s += AR(370, 196, 370, 100, c.warm ? RED : BLUE, 3.2);
      s += T(386, 150, c.warm ? '暖流 ↑' : '寒流 ↓', c.warm ? RED : BLUE, 11, 800);
      for (var k = 0; k < 3; k++) {
        var yy = 110 + k * 36;
        s += PATH('M 260 ' + yy + ' Q 300 ' + (yy + (c.warm ? -14 : 14)) + ' 350 ' + yy + ' Q 440 ' + (yy + (c.warm ? -18 : 18)) + ' 500 ' + yy,
          'none', ORANGE, 1.4);
      }
      s += T(60, 160, '气温 ' + c.t + ' ℃', c.warm ? RED : BLUE, 11, 800) + T(60, 184, '降水' + c.rain, GREEN, 10.5, 800);
      s += NOTE(36, 238, 468, 72, [
        ['洋流性质', (c.warm ? '暖流' : '寒流') + ' → 等温线' + c.bend, ORANGE, 11],
        ['典型实例', c.ex, BLUE, 10],
        ['易错', '洋流流向与等温线凸出方向一致；暖流使等温线向高纬凸、寒流向低纬凸', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['洋流性质', '' + (c.warm ? '暖流：增温增湿' : '寒流：降温减湿') + ''],
        ['等温线', c.bend + '（等温线凸出方向与洋流流向一致）'],
        ['典型实例', c.ex],
        ['易错', '暖流流经海区等温线向高纬/低温方向凸出（凸低为高），寒流相反']]);
    }
  });

  /* s39 秘鲁寒流上升流 */
  GE({
    id: 'geo-s39', title: '秘鲁寒流与上升流渔场',
    match: ['秘鲁寒流', '上升补偿流', '离岸风', '秘鲁渔场', '上升流'],
    formula: '东南信风（离岸风）把表层海水吹离海岸，深层冷海水上涌补充，带来营养盐，浮游生物繁盛形成渔场',
    hint: '调「离岸风强度」，看表层离岸流与上升流、渔场产量；易错：秘鲁渔场不是寒暖流交汇形成。',
    params: [{ key: 'w', label: '东南信风强度', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { w: v.w, up: v.w * 0.7, fish: v.w }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('秘鲁寒流上升流与渔场', '离岸风 → 表层海水离岸 → 深层冷海水上涌 → 营养盐上泛 → 浮游生物 → 鱼类');
      s += B(36, 70, 468, 156, '#d9ecff', BLUE, 1.2, 5);
      s += B(36, 70, 110, 156, '#e9dfc9', BROWN, 1.2, 0) + T(90, 148, '南美\n西岸', BROWN, 11, 800, 'middle');
      s += AR(175, 108, 330, 108, BLUE, 2.6) + T(250, 98, '离岸表层流（东南信风）', BLUE, 10, 800, 'middle');
      s += AR(180, 208, 180, 124, '#0e9aa7', 3.2) + T(192, 172, '上升流 ' + n(c.up, 0), TEAL, 10.5, 800);
      for (var k = 0; k < Math.round(c.fish / 14); k++) s += C(220 + k * 28, 148 + (k % 2) * 14, 4, GOLD, ORANGE, 1);
      s += NOTE(36, 240, 468, 70, [
        ['信风强度', c.w + ' → 上升流 ' + n(c.up, 0) + '，渔业产量指数 ' + n(c.fish, 0), ORANGE, 11],
        ['形成链条', '离岸风 → 上升补偿流 → 营养盐（磷酸盐、硝酸盐）上泛 → 浮游生物繁盛 → 秘鲁渔场', GREEN, 10],
        ['易错', '秘鲁渔场由上升补偿流形成，不是寒暖流交汇；厄尔尼诺年上升流减弱、渔获减少', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['东南信风强度', '' + c.w + ' → 上升流强度 ' + n(c.up, 0) + '，渔业产量指数 ' + n(c.fish, 0)],
        ['成因', '离岸风把表层暖水吹离海岸，深层冷水上涌补充（上升补偿流），把海底营养盐带至表层'],
        ['四大渔场对比', '北海道、纽芬兰、北海渔场为寒暖流交汇；秘鲁渔场为上升流'],
        ['易错', '厄尔尼诺发生时上升流减弱、表层水温异常升高，秘鲁渔场减产']]);
    }
  });

  /* s40 海水温度盐度密度分布 */
  GE({
    id: 'geo-s40', title: '海水温度、盐度与密度分布',
    match: ['海水温度', '海水盐度', '海水密度', '盐度副热带最高', '温跃层'],
    formula: '表层盐度由副热带海区向南北两侧递减；温度由低纬向高纬递减；密度随纬度升高而增大',
    hint: '调「纬度」，读表层温度、盐度、密度曲线；易错：盐度最高不在赤道（赤道降水丰富）。',
    params: [{ key: 'lat', label: '纬度绝对值 (°)', min: 0, max: 80, step: 5, def: 25 }],
    calc: function (v) {
      var l = v.lat;
      var temp = 28 - 0.34 * l;
      var sal = 34.5 + 2.0 * Math.exp(-Math.pow((l - 25) / 16, 2)) - (l < 10 ? (10 - l) * 0.18 : 0);
      var dens = 1021 + l * 0.18;
      return { lat: l, temp: temp, sal: sal, dens: dens };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('海水表层温度、盐度、密度随纬度变化', '温度低纬高；盐度副热带最高、赤道与高纬较低；密度高纬大');
      var x = 48, y = 74, w = 420, h = 148;
      s += axes(x, y, w, h, '纬度 0° → 90°', '相对值');
      var tp = [], sp = [], dp = [], k;
      for (k = 0; k <= 36; k++) {
        var l = k / 36 * 80;
        var xx = x + k / 36 * w;
        tp.push([xx, y + h - clamp((28 - 0.34 * l) / 30 * h, 0, h)]);
        sp.push([xx, y + h - clamp((34.5 + 2.0 * Math.exp(-Math.pow((l - 25) / 16, 2)) - (l < 10 ? (10 - l) * 0.18 : 0) - 33) / 4 * h, 0, h)]);
        dp.push([xx, y + h - clamp((1021 + l * 0.18 - 1020) / 20 * h, 0, h)]);
      }
      s += curve(tp, ORANGE, 2.4) + curve(sp, BLUE, 2.4) + curve(dp, GREEN, 2.4);
      var qx = x + c.lat / 80 * w;
      s += L(qx, y, qx, y + h, RED, 1.2, true) + C(qx, y + 10, 4, RED, '#fff', 1.2);
      s += NOTE(36, 240, 468, 70, [
        ['纬度 ' + c.lat + '°', '温度 ' + n(c.temp, 1) + '℃ · 盐度 ' + n(c.sal, 1) + '‰ · 密度 ' + n(c.dens, 1) + ' kg/m³', ORANGE, 10.8],
        ['图例', '橙=温度  蓝=盐度  绿=密度', GRAY, 10],
        ['易错', '盐度最高在副热带（约 20°~30°）（蒸发强、降水少），赤道降水多盐度反而略低', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['纬度 ' + c.lat + '°', '表层温度约 ' + n(c.temp, 1) + ' ℃、盐度约 ' + n(c.sal, 1) + '‰、密度约 ' + n(c.dens, 1) + ' kg/m³'],
        ['温度', '由低纬向高纬递减，同纬度暖流经过偏高、寒流偏低；垂向表层变化小、温跃层剧降'],
        ['盐度', '由副热带海区向南北两侧递减（蒸发量与降水量对比决定）'],
        ['密度', '随纬度升高而增大，与温度负相关、与盐度正相关；影响洋流与海水垂直运动']]);
    }
  });

  /* s41 潮汐运动 */
  GE({
    id: 'geo-s41', title: '潮汐运动',
    match: ['潮汐', '大潮', '小潮', '朔望月', '日潮', '月球引潮力'],
    formula: '潮汐由月球与太阳引潮力引起；朔（新月）、望（满月）日地月近一直线为大潮，上/下弦为小潮',
    hint: '调「月相（农历日）」，看潮差变化；易错：大潮在初一、十五前后，不是只由月球决定。',
    params: [{ key: 'day', label: '农历日期', min: 1, max: 30, step: 1, def: 15 }],
    calc: function (v) {
      var align = Math.abs(Math.cos(TAU * (v.day - 1) / 29.5));
      return { day: v.day, amp: 10 + 28 * align, type: align > 0.8 ? '大潮（朔/望）' : align < 0.35 ? '小潮（上/下弦）' : '中潮' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('潮汐：朔望大潮、弦月小潮', '引潮力主要由月球造成，太阳叠加；初一（朔）、十五（望）大潮');
      var y = 148, amp = c.amp;
      var pts = [], k;
      for (k = 0; k <= 60; k++) {
        var t = k / 60;
        pts.push([36 + t * 468, y - Math.sin(t * TAU * 2) * amp]);
      }
      s += B(36, 66, 468, 152, '#d9ecff', BLUE, 1, 4);
      s += PATH('M 36 ' + y + ' L 504 ' + y, 'none', '#8a94a6', 1, true);
      s += curve(pts, BLUE, 2.6);
      s += AR(470, y - amp, 470, y + amp, RED, 2) + T(460, y - amp - 8, '潮差 ' + n(amp * 2, 0), RED, 9.5, 800, 'end');
      s += C(90, 92, 10, '#ffe6a8', ORANGE, 1.2) + T(106, 96, '月球/太阳引潮力', ORANGE, 9.5, 700);
      s += NOTE(36, 236, 468, 74, [
        ['农历 ' + c.day + ' 日', c.type + ' · 潮差约 ' + n(amp * 2, 0), ORANGE, 11.5],
        ['成因', '月球和太阳对地球各点引力差（引潮力）使海水周期性涨落', BLUE, 10],
        ['易错', '大潮出现在朔（初一）、望（十五）前后；上弦（初七/八）、下弦（廿二/廿三）为小潮', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['农历 ' + c.day + ' 日', '' + c.type + '，潮差相对值约 ' + n(c.amp * 2, 0)],
        ['成因', '月球与太阳的引潮力（月球距离近，作用约为太阳的 2.2 倍）'],
        ['大潮/小潮', '朔、望时日地月近一直线，引潮力叠加成大潮；上、下弦时两者垂直，成小潮'],
        ['易错', '一天通常有两次涨落（约 12 h 25 min 一周期）；钱塘江大潮在农历八月十八前后最壮观']]);
    }
  });

  /* s42 波浪运动 */
  GE({
    id: 'geo-s42', title: '波浪运动',
    match: ['波浪', '波峰', '波谷', '波高', '波长', '风浪'],
    formula: '风浪由风摩擦水面形成；水质点在平衡位置附近作圆周运动，波形向前传播而水质点不随波迁移',
    hint: '调「风速」与「波高」，看波长/波高变化；易错：波浪传播的是能量与波形，不是水体整体前移。',
    params: [
      { key: 'wind', label: '风速', min: 2, max: 20, step: 2, def: 10 },
      { key: 'phase', label: '波形相位', min: 0, max: 100, step: 10, def: 20 }
    ],
    calc: function (v) {
      return { wind: v.wind, h: clamp(v.wind * 1.4, 3, 28), len: 80 + v.wind * 5, phase: v.phase };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('波浪运动：波形传播与水质点圆周运动', '波峰、波谷、波高、波长；风速越大波高与波长越大');
      var y0 = 156, pts = [], k;
      for (k = 0; k <= 80; k++) {
        var xx = 36 + k / 80 * 468;
        pts.push([xx, y0 - Math.sin(TAU * (xx - 36 - c.phase * 3) / c.len) * c.h]);
      }
      s += B(36, 66, 468, 148, '#eaf4ff', '#c3cad6', 1, 4);
      s += curve(pts, BLUE, 2.6);
      s += AR(190, y0 - c.h, 190, y0 + c.h, RED, 1.8) + T(198, y0 - 2, '波高 ' + n(c.h * 2, 0), RED, 9.5, 800);
      s += AR(240, 82, 240 + c.len, 82, GREEN, 1.8) + T(240 + c.len / 2, 76, '波长 ' + n(c.len, 0), GREEN, 9.5, 800, 'middle');
      s += C(340, y0, 18, 'none', ORANGE, 1.2, true) + AR(340, y0 - 18, 340, y0 - 14, ORANGE, 1.8);
      s += T(340, y0 + 32, '水质点作圆周运动', ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 236, 468, 74, [
        ['风速', c.wind + ' → 波高 ' + n(c.h * 2, 0) + '、波长 ' + n(c.len, 0), ORANGE, 11.5],
        ['易错', '波浪向前传播的是波形与能量，水质点只在原地附近作圆周运动，并不随波长距离迁移', RED, 10.2]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['风速', '' + c.wind + ' → 波高约 ' + n(c.h * 2, 0) + '、波长约 ' + n(c.len, 0)],
        ['要素', '波峰（最高点）、波谷（最低点）、波高（峰谷垂直距）、波长（相邻波峰水平距）'],
        ['成因', '风浪由风对水面的摩擦与压力形成；海啸由海底地震/火山/滑坡引发，波长极长'],
        ['易错', '波浪传播不搬运大量水体；水质点近似在平衡位置作圆周轨迹运动']]);
    }
  });

  /* s43 海气相互作用 */
  GE({
    id: 'geo-s43', title: '海气相互作用',
    match: ['海气相互作用', '热量交换', '水汽交换', '潜热', '海洋调节气候'],
    formula: '海洋通过蒸发向大气输送水汽与潜热，通过长波辐射与感热供热；大气通过风应力驱动洋流、降水影响盐度',
    hint: '调「海面温度」，看蒸发、水汽与向大气供热变化；易错：海洋是大气主要水汽来源与热量调节器。',
    params: [{ key: 'sst', label: '海面温度 (°C)', min: 5, max: 32, step: 1, def: 26 }],
    calc: function (v) {
      var ev = clamp((v.sst - 2) * 2.6, 5, 80);
      return { sst: v.sst, ev: ev, latent: ev * 2.5, heat: clamp((v.sst - 15) * 3, 0, 60) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('海气相互作用：热量与水汽交换', '海洋→大气：蒸发（水汽+潜热）、感热、长波辐射；大气→海洋：风应力、降水');
      s += B(36, 66, 468, 152, '#eaf4ff', '#c3cad6', 1.2, 5);
      s += B(36, 172, 468, 46, '#9cc7f5', BLUE, 1.2, 0) + T(270, 200, '海洋（SST ' + c.sst + '℃）', BLUE, 11, 800, 'middle');
      s += AR(180, 166, 180, 96, ORANGE, 2.6) + T(192, 128, '蒸发水汽 ' + n(c.ev, 0), ORANGE, 10, 800);
      s += AR(270, 166, 270, 96, RED, 2.4) + T(282, 128, '潜热 ' + n(c.latent, 0), RED, 10, 800);
      s += AR(380, 96, 380, 166, BLUE, 2.4) + T(392, 128, '风 / 降水', BLUE, 10, 800);
      s += NOTE(36, 236, 468, 74, [
        ['蒸发与潜热', '海温 ' + c.sst + '℃ → 蒸发 ' + n(c.ev, 0) + '、潜热输送 ' + n(c.latent, 0), ORANGE, 11],
        ['双向作用', '海洋为大气提供约 80% 水汽与大量热量；大气风应力驱动洋流并影响海水温度盐度', GREEN, 10],
        ['易错', '海洋热容量大，升温降温慢 → 调节气温、减小温差；厄尔尼诺即海气耦合异常', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['海面温度', '' + c.sst + ' ℃ → 蒸发 ' + n(c.ev, 0) + '、潜热 ' + n(c.latent, 0) + '、感热 ' + n(c.heat, 0)],
        ['海洋 → 大气', '水汽（蒸发）、潜热（水汽凝结释放）、感热与长波辐射'],
        ['大气 → 海洋', '风应力驱动表层洋流与波浪、降水影响盐度、辐射影响海温'],
        ['易错', '海洋是大气水汽的主要来源，比热大使其对沿岸气候有显著调节作用']]);
    }
  });

  /* s44 厄尔尼诺现象 */
  GE({
    id: 'geo-s44', title: '厄尔尼诺现象',
    match: ['厄尔尼诺', '拉尼娜', '赤道太平洋', '沃克环流', '秘鲁渔场减产'],
    formula: '赤道中东太平洋表层海水异常增温，沃克环流减弱甚至反转，秘鲁上升流减弱、沿岸暴雨、印尼干旱',
    hint: '切「正常/厄尔尼诺/拉尼娜」，看海温异常与环流、降水变化；易错：厄尔尼诺是增温、拉尼娜是降温。',
    params: [{ key: 'mode', label: '状态', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['正常', '厄尔尼诺', '拉尼娜'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '正常', sst: 0, walk: '正常（西太平洋暖、东太平洋冷）', peru: '上升流正常，渔场丰收', rain: '印尼多雨、秘鲁沿岸干旱' },
        { name: '厄尔尼诺', sst: '+2~+4', walk: '减弱或反转，暖水东移', peru: '上升流减弱，饵料减少、渔场减产', rain: '秘鲁沿岸暴雨洪涝、印尼/澳大利亚干旱' },
        { name: '拉尼娜', sst: '−1~−3', walk: '增强', peru: '上升流增强，渔场可能增产', rain: '印尼降水更多、秘鲁沿岸更干旱' }
      ][Math.round(clamp(v.mode, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.mode, 0, 2)), s = HEAD('厄尔尼诺 / 拉尼娜：赤道太平洋海气异常', c.name + '：赤道中东太平洋海温距平 ' + c.sst + ' ℃');
      s += B(36, 70, 468, 146, '#eaf4ff', '#c3cad6', 1.2, 5);
      s += B(36, 178, 100, 38, '#e9dfc9', BROWN, 1, 0) + T(86, 202, '印尼(西)', BROWN, 9.5, 800, 'middle');
      s += B(404, 178, 100, 38, '#e9dfc9', BROWN, 1, 0) + T(454, 202, '秘鲁(东)', BROWN, 9.5, 800, 'middle');
      var west = k === 2 ? '#ffe0a8' : k === 1 ? '#c5dcf5' : '#ffe6c8';
      var east = k === 1 ? '#ffe0a8' : k === 2 ? '#bcd8f5' : '#c5dcf5';
      s += B(136, 172, 134, 44, west, 'none', 0, 0) + T(203, 198, '西太海温', ORANGE, 9.5, 800, 'middle');
      s += B(270, 172, 134, 44, east, 'none', 0, 0) + T(337, 198, '东太海温 ' + c.sst, k === 1 ? RED : BLUE, 9.5, 800, 'middle');
      if (k === 0) {
        s += AR(350, 126, 160, 126, BLUE, 2.4) + T(255, 116, '沃克环流（西升东沉）', BLUE, 10, 800, 'middle');
        s += AR(420, 164, 420, 134, BLUE, 2.2);
      } else if (k === 1) {
        s += AR(160, 126, 350, 126, RED, 2.4) + T(255, 116, '沃克环流减弱/反转', RED, 10, 800, 'middle');
        s += AR(420, 132, 420, 164, ORANGE, 2.2) + AR(170, 132, 170, 164, BLUE, 1.8);
      } else {
        s += AR(350, 126, 160, 126, BLUE, 2.8) + T(255, 116, '沃克环流增强', BLUE, 10, 800, 'middle');
        s += AR(420, 164, 420, 132, BLUE, 2.4);
      }
      s += NOTE(36, 232, 468, 78, [
        ['状态', c.name + '（海温距平 ' + c.sst + ' ℃）', ORANGE, 11.5],
        ['环流与渔场', c.walk + '；' + c.peru, BLUE, 10],
        ['降水影响', c.rain, GREEN, 10],
        ['易错', '厄尔尼诺＝增温、秘鲁暴雨渔场减产；拉尼娜＝降温、信风与上升流增强', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['状态', '' + c.name + '，赤道中东太平洋海温距平 ' + c.sst + ' ℃'],
        ['沃克环流', c.walk], ['秘鲁渔场', c.peru], ['降水格局', c.rain],
        ['易错', '厄尔尼诺（El Niño）为异常增温，拉尼娜（La Niña）为异常降温；二者均为海气相互作用异常']]);
    }
  });

  /* s45 自然地理环境整体性 */
  GE({
    id: 'geo-s45', title: '自然地理环境整体性',
    match: ['整体性', '要素联动', '牵一发而动全身', '黄土高原水土流失整体性'],
    formula: '气候、地形、水文、土壤、生物五要素相互联系、相互制约，一要素变化引起其他要素连锁变化',
    hint: '点选「扰动要素」，看连锁反应路径；易错：整体性强调要素间相互作用，不是简单相加。',
    params: [{ key: 'k', label: '扰动要素', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['植被破坏', '气候变干', '地形抬升'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '植被破坏', chain: '植被↓ → 下渗↓、地表径流↑ → 土壤侵蚀↑、肥力↓ → 河流含沙量↑ → 下游淤积洪涝↑' },
        { name: '气候变干', chain: '降水↓ → 河流径流↓、湖泊萎缩 → 植被退化 → 土壤荒漠化 → 沙尘天气↑' },
        { name: '地形抬升', chain: '海拔↑ → 气温↓、降水迎风坡↑ → 植被垂直分异 → 河流落差↑、水能↑' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('自然地理环境整体性：牵一发而动全身', '气候 · 地形 · 水文 · 土壤 · 生物 相互联系、相互制约');
      var nodes = [[150, 100, '气候', BLUE], [270, 100, '地形', BROWN], [390, 100, '水文', TEAL],
        [150, 205, '生物', GREEN], [270, 205, '土壤', GOLD], [390, 205, '人类', ORANGE]];
      s += C(270, 154, 32, '#f7f9fc', PURPLE, 1.8) + T(270, 158, '整体性', PURPLE, 10.5, 800, 'middle');
      nodes.forEach(function (q, i) {
        s += C(q[0], q[1], 26, '#f7f9fc', q[3], 1.8) + T(q[0], q[1] + 4, q[2], q[3], 11, 800, 'middle');
        s += AR(270 + (q[0] - 270) * 0.28, 154 + (q[1] - 154) * 0.28, q[0] + (270 - q[0]) * 0.28, q[1] + (154 - q[1]) * 0.28, '#c3cad6', 1.4);
      });
      s += NOTE(36, 250, 468, 60, [['扰动：' + c.name, ORANGE, 11], ['连锁反应：' + c.chain, BLUE, 10]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['扰动要素', '' + c.name + ''],
        ['连锁反应', c.chain],
        ['五个要素', '气候、地形、水文、土壤、生物，通过物质迁移与能量交换构成统一整体'],
        ['易错', '整体性表现为「牵一发而动全身」与「某一要素变化会影响其他要素」；不同区域又存在差异性']]);
    }
  });

  /* s46 由赤道到两极的地域分异 */
  GE({
    id: 'geo-s46', title: '由赤道到两极的地域分异',
    match: ['纬度地带性', '赤道到两极', '热量为基础', '自然带纬度更替'],
    formula: '主导因素为热量（太阳辐射随纬度递减），自然带大致与纬线平行、沿南北方向更替',
    hint: '调「纬度」，看自然带与热量带对应；易错：低纬与高纬表现最典型。',
    params: [{ key: 'lat', label: '纬度 (°N)', min: 0, max: 80, step: 5, def: 40 }],
    calc: function (v) {
      var l = v.lat;
      var band = l < 10 ? '热带雨林带' : l < 20 ? '热带草原带' : l < 30 ? '热带荒漠带' :
        l < 40 ? '亚热带常绿硬叶/阔叶林带' : l < 55 ? '温带落叶阔叶林带' : l < 68 ? '亚寒带针叶林带' : '苔原带 / 冰原带';
      return { lat: l, band: band, heat: clamp(100 - l * 1.2, 5, 100) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('由赤道到两极的地域分异（纬度地带性）', '主导因素：热量；自然带大致与纬线平行，低纬和高纬最明显');
      var bands = ['#2e8b57', '#8fbc5a', '#e8cf8a', '#a3c97a', '#6ea85a', '#3d6f4e', '#c9d6e2', '#ffffff'];
      var names = ['雨林', '草原', '荒漠', '常绿林', '落叶林', '针叶林', '苔原', '冰原'];
      bands.forEach(function (col, i) {
        var yy = 72 + i * 21;
        s += B(40, yy, 250, 21, col, '#c3cad6', 0.6, 0);
        s += T(300, yy + 15, names[i], GRAY, 9.5, 700);
      });
      var py = 72 + clamp(c.lat / 90, 0, 1) * 168;
      s += AR(34, py, 34, py, RED, 1); s += C(34, py, 4, RED, '#fff', 1);
      s += AR(26, 72, 26, 240, RED, 1.6) + T(18, 66, '赤道', RED, 9, 700) + T(18, 252, '北极', RED, 9, 700);
      s += NOTE(340, 72, 176, 180, [
        ['当前纬度', c.lat + '°N', ORANGE, 11.5],
        ['自然带', c.band, GREEN, 10.5],
        ['热量指数', n(c.heat, 0) + '%（随纬度升高递减）', BLUE, 10],
        ['易错', '主导因素是热量（太阳辐射），不是水分', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前纬度', '' + c.lat + '°N → ' + c.band + '，热量指数 ' + n(c.heat, 0) + '%'],
        ['分异规律', '自然带沿南北方向更替、与纬线大致平行'],
        ['主导因素', '热量（太阳辐射随纬度递减），低纬与高纬地区表现最典型'],
        ['易错', '与「从沿海到内陆」区分：前者主导热量、更替方向南北；后者主导水分、更替方向东西']]);
    }
  });

  /* s47 由沿海到内陆的分异 */
  GE({
    id: 'geo-s47', title: '从沿海向内陆的地域分异',
    match: ['经度地带性', '沿海到内陆', '水分为基础', '森林草原荒漠'],
    formula: '主导因素为水分（距海越远降水越少），自然带沿东西方向更替：森林 → 草原 → 荒漠',
    hint: '调「距海距离」，看降水与植被过渡；易错：中纬度大陆表现最明显。',
    params: [{ key: 'd', label: '距海距离 (km)', min: 0, max: 3000, step: 100, def: 1200 }],
    calc: function (v) {
      var rain = clamp(900 * Math.exp(-v.d / 1100), 30, 900);
      var band = rain > 400 ? '森林带' : rain > 200 ? '草原带' : '荒漠带';
      return { d: v.d, rain: rain, band: band };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('从沿海向内陆的地域分异（经度地带性）', '主导因素：水分；中纬度大陆表现最明显：森林 → 草原 → 荒漠');
      var zs = [['森林带', 900, 0, '#d8efd2'], ['草原带', 550, 460, '#e7dfa8'], ['荒漠带', 200, 1100, '#f2dfba']];
      zs.forEach(function (q) {
        s += B(40 + q[2] / 3000 * 250, 82, 250 * (q[2] === 1100 ? 1900 : (q[2] === 460 ? 640 : 460)) / 3000, 118, q[3], '#c3cad6', 1, 0);
      });
      s += T(120, 72, '沿海', BLUE, 10, 800) + T(260, 72, '内陆', ORANGE, 10, 800);
      var px = 40 + clamp(c.d / 3000, 0, 1) * 250;
      s += AR(px, 210, px, 88, RED, 2.2) + T(clamp(px - 40, 44, 245), 224, c.d + ' km · ' + c.band, RED, 9.5, 800);
      s += NOTE(310, 72, 206, 180, [
        ['距海距离', c.d + ' km', ORANGE, 11.5],
        ['年降水', '约 ' + n(c.rain, 0) + ' mm', BLUE, 11],
        ['自然带', c.band, GREEN, 11],
        ['易错', '主导因素是水分；中纬度大陆最典型（我国沿 40°N 自东向西明显）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['距海距离', '' + c.d + ' km → 年降水约 ' + n(c.rain, 0) + ' mm，' + c.band],
        ['分异规律', '自然带大致沿经线方向延伸、东西方向更替：森林 → 草原 → 荒漠'],
        ['主导因素', '水分（距海远近导致降水差异），在中纬度大陆表现最明显'],
        ['易错', '与纬度地带性区分：本规律更替方向为东西（水分主导）']]);
    }
  });

  /* s48 山地垂直自然带 */
  GE({
    id: 'geo-s48', title: '山地垂直自然带',
    match: ['垂直自然带', '山地垂直分异', '雪线', '阳坡阴坡', '基带'],
    formula: '随海拔升高，水热组合变化，自然带类似由赤道到两极更替；基带与当地水平自然带一致',
    hint: '调「山地纬度」与「海拔」，看带谱多少与雪线高低；易错：纬度越低、山越高，带谱越丰富。',
    params: [
      { key: 'lat', label: '山地纬度 (°)', min: 0, max: 65, step: 5, def: 25 },
      { key: 'h', label: '山顶海拔 (m)', min: 2000, max: 8000, step: 500, def: 6000 }
    ],
    calc: function (v) {
      var bands = Math.max(2, Math.round((v.h - 1000) / 900 + (35 - v.lat) / 20));
      return { lat: v.lat, h: v.h, bands: clamp(bands, 2, 7), snow: Math.round(4800 - v.lat * 55) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('山地垂直自然带谱', '纬度越低、山体越高、相对高度越大 → 自然带谱越丰富');
      var top = clamp(180 - c.h / 8000 * 110, 66, 150);
      s += POLY([[46, 214], [155, top], [235, top], [340, 214]], '#e6f2df', GREEN, 1.5);
      var cols = ['#2e8b57', '#8fbc5a', '#6ea85a', '#3d6f4e', '#a3b8c8', '#ffffff'];
      var nB = Math.round(c.bands);
      for (var k = 0; k < nB; k++) {
        var y0 = 214 - (214 - top) * k / nB, y1 = 214 - (214 - top) * (k + 1) / nB;
        s += POLY([[46 + (155 - 46) * k / nB, y0], [340 - (340 - 235) * k / nB, y0],
          [340 - (340 - 235) * (k + 1) / nB, y1], [46 + (155 - 46) * (k + 1) / nB, y1]], cols[k % cols.length], GRAY, 0.6);
      }
      s += T(192, top - 8, '山顶 ' + c.h + ' m', RED, 10, 800, 'middle');
      s += NOTE(350, 68, 176, 180, [
        ['山地纬度', c.lat + '°', ORANGE, 11.5],
        ['带谱数量', '约 ' + nB + ' 个自然带', GREEN, 11],
        ['雪线估算', '约 ' + c.snow + ' m', BLUE, 10.5],
        ['易错', '基带＝当地水平自然带；阳坡热量足带谱上限高于阴坡，迎风坡降水多雪线低', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['山地纬度 / 海拔', '' + c.lat + '° / ' + c.h + ' m，估算带谱约 ' + c.bands + ' 个，雪线约 ' + c.snow + ' m'],
        ['分异规律', '水热随海拔变化，自然带自山麓向山顶更替，类似纬度地带性'],
        ['带谱丰富条件', '纬度低、山体高、相对高度大、降水充足'],
        ['易错', '① 基带与当地水平自然带一致；② 阳坡热量好带界偏高；③ 迎风坡降水多雪线低，背风坡雪线高']]);
    }
  });

  /* s49 雪线高度变化 */
  GE({
    id: 'geo-s49', title: '雪线高度变化',
    match: ['雪线', '雪线纬度', '迎风坡背风坡', '阳坡阴坡'],
    formula: '雪线高度取决于气温（热量）与降水（积雪补给）：纬度越低、气温越高雪线越高；降水越多雪线越低',
    hint: '调「纬度」「降水」，看雪线升降；易错：喜马拉雅山南坡既是阳坡又是迎风坡，降水影响使雪线反而低。',
    params: [
      { key: 'lat', label: '纬度 (°)', min: 0, max: 75, step: 5, def: 30 },
      { key: 'rain', label: '年降水量', min: 200, max: 2500, step: 100, def: 800 }
    ],
    calc: function (v) {
      var snow = clamp(5600 - v.lat * 58 - (v.rain - 500) * 0.45, 200, 5800);
      return { lat: v.lat, rain: v.rain, snow: Math.round(snow) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('雪线高度：热量与降水的博弈', '气温越高雪线越高；降水（积雪补给）越多雪线越低');
      var sy = clamp(212 - (c.snow / 5800) * 140, 66, 210);
      s += POLY([[46, 214], [170, 78], [240, 78], [355, 214]], '#e6f2df', GREEN, 1.4);
      s += POLY([[170 + (46 - 170) * (214 - sy) / 136, sy], [170, 78], [240, 78], [240 + (355 - 240) * (214 - sy) / 136, sy]], '#ffffff', BLUE, 1.6);
      s += L(60, sy, 340, sy, RED, 2, true) + T(352, sy + 4, '雪线 ' + c.snow + ' m', RED, 10.5, 800);
      s += T(192, 232, '纬度 ' + c.lat + '° · 降水 ' + c.rain + ' mm', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 248, 468, 62, [
        ['雪线估算', '5600 − 58×纬度 − 0.45×(降水−500) ≈ ' + c.snow + ' m', BLUE, 10.5],
        ['易错', '全球雪线最高在副热带（约 20°~30°）（热且干），赤道因降水多雪线略低；迎风坡雪线低', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['雪线高度', '约 ' + c.snow + ' m（纬度 ' + c.lat + '°、降水 ' + c.rain + ' mm）'],
        ['热量影响', '气温越高，积雪融化越强 → 雪线越高（纬度越低雪线一般越高）'],
        ['降水影响', '降雪补给越多 → 雪线越低；迎风坡雪线低于背风坡，阴坡低于阳坡'],
        ['易错', '全球雪线最高不在赤道而在副热带干旱区；喜马拉雅南坡虽是阳坡但为迎风坡，雪线比北坡低']]);
    }
  });

  /* s50 地方性分异 */
  GE({
    id: 'geo-s50', title: '地方性分异规律（非地带性）',
    match: ['地方性分异', '非地带性', '绿洲', '地形影响自然带', '雅鲁藏布江谷地'],
    formula: '受海陆分布、地形起伏、洋流、岩石性质等局部因素影响，自然带偏离地带性规律',
    hint: '点选「案例」，看实际自然带与理论带的差异；易错：绿洲不是地带性，而是地方性（水分局部改善）。',
    params: [{ key: 'k', label: '典型案例', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['沙漠绿洲', '南美巴塔哥尼亚', '高原河谷农业', '马达加斯加东侧'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '沙漠绿洲', theory: '温带荒漠带', actual: '局部森林/农耕（绿洲）', factor: '高山冰雪融水或地下水补给' },
        { name: '巴塔哥尼亚高原', theory: '温带草原/森林带', actual: '温带荒漠带', factor: '安第斯山脉阻挡西风，背风坡雨影' },
        { name: '雅鲁藏布江谷地', theory: '高寒荒漠/草甸', actual: '河谷农田（青稞、小麦）', factor: '河谷海拔较低、热量较足、水源充足' },
        { name: '马达加斯加岛东侧', theory: '热带草原带', actual: '热带雨林带', factor: '东南信风迎风坡＋马达加斯加暖流增温增湿' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地方性分异（非地带性）：局部因素改变自然带', c.name + '：' + c.factor);
      s += B(36, 76, 214, 116, '#f7f9fc', '#c3cad6', 1.2, 6) + T(143, 96, '理论地带性', GRAY, 10.5, 800, 'middle');
      s += T(143, 148, c.theory, BLUE, 12, 800, 'middle');
      s += AR(260, 134, 302, 134, ORANGE, 2.8) + T(281, 122, '局部因素', ORANGE, 9, 800, 'middle');
      s += B(314, 76, 190, 116, '#fff7e8', ORANGE, 1.6, 6) + T(409, 96, '实际自然带', ORANGE, 10.5, 800, 'middle');
      s += T(409, 148, c.actual, GREEN, 11.5, 800, 'middle');
      s += NOTE(36, 214, 468, 96, [
        ['案例', c.name, ORANGE, 11.5],
        ['主导局地因素', c.factor, BLUE, 10.5],
        ['易错', '非地带性并非「无规律」，而是受地形、洋流、海陆分布、水源等局部因素控制，仍可解释', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['典型案例', '' + c.name + '：理论「' + c.theory + '」→ 实际「' + c.actual + '」'],
        ['局地因素', c.factor],
        ['非地带性因素', '海陆分布、地形起伏、洋流、地下水与冰雪融水、岩石性质等'],
        ['易错', '绿洲、巴塔哥尼亚荒漠、马达加斯加东侧雨林、天山北坡云杉林均属地方性分异']]);
    }
  });

  /* s51 人口增长模式转变 */
  GE({
    id: 'geo-s51', title: '人口增长模式转变',
    match: ['人口增长模式', '出生率死亡率', '原始型', '传统型', '现代型'],
    formula: '人口增长模式随生产力发展由「高高低」→「高低高」→「低低低」转变，转变从死亡率下降开始',
    hint: '调「发展阶段」，看出生率、死亡率与自然增长率曲线；易错：转变最先从死亡率下降开始。',
    params: [{ key: 's', label: '发展阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['原始型', '传统型', '过渡型', '现代型'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '原始型', b: 40, d: 39, r: 1, feat: '高出生、高死亡、极低自然增长' },
        { name: '传统型', b: 38, d: 22, r: 16, feat: '高出生、死亡率开始下降、自然增长率高' },
        { name: '过渡型', b: 25, d: 9, r: 16, feat: '出生率下降、低死亡、增长放缓' },
        { name: '现代型', b: 9, d: 8, r: 1, feat: '低出生、低死亡、低自然增长（可能负增长）' }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人口增长模式转变：从「高高低」到「低低低」', '死亡率最先下降，随后出生率下降，自然增长率先升后降');
      var x = 48, y = 76, w = 300, h = 148;
      s += axes(x, y, w, h, '时间/生产力', '‰');
      var bs = [[40, 38, 25, 9]], ds = [[39, 22, 9, 8]], rs = [[1, 16, 16, 1]];
      [[bs[0], ORANGE, '出生率'], [ds[0], BLUE, '死亡率'], [rs[0], GREEN, '自然增长率']].forEach(function (q) {
        var pts = q[0].map(function (val, i) { return [x + i / 3 * w, y + h - val / 45 * h]; });
        s += curve(pts, q[1], 2.4) + T(x + w + 6, y + h - q[0][3] / 45 * h, q[2], q[1], 9.5, 700);
      });
      var qx = x + Math.round(clamp(v.s, 0, 3)) / 3 * w;
      s += L(qx, y, qx, y + h, RED, 1.4, true) + C(qx, y + h - c.b / 45 * h, 4, RED, '#fff', 1);
      s += NOTE(36, 242, 468, 68, [
        ['当前模式', c.name + '：出生 ' + c.b + '‰、死亡 ' + c.d + '‰、自然增长 ' + sgn(c.r) + c.r + '‰', ORANGE, 11],
        ['特点', c.feat, GREEN, 10],
        ['易错', '人口转变从死亡率下降开始；发达国家多为现代型，部分出现负增长', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前模式', '' + c.name + '：出生率 ' + c.b + '‰、死亡率 ' + c.d + '‰、自然增长率 ' + sgn(c.r) + c.r + '‰'],
        ['阶段特点', c.feat],
        ['转变顺序', '生产力提高 → 死亡率率先下降 → 出生率随后下降 → 自然增长率先升后降'],
        ['易错', '自然增长率 = 出生率 − 死亡率；现代型可能出现零增长或负增长']]);
    }
  });

  /* s52 人口迁移推拉因素 */
  GE({
    id: 'geo-s52', title: '人口迁移的推拉因素',
    match: ['推拉理论', '人口迁移因素', '经济因素', '迁出地迁入地'],
    formula: '迁出地的推力（不利因素）与迁入地的拉力（有利因素）共同促成迁移；中间障碍与个人因素影响决策',
    hint: '点选「主导因素」，看推力/拉力如何变化；易错：经济因素常为主导，但政治、生态也可成为主因。',
    params: [{ key: 'k', label: '主导因素', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['经济', '政治/政策', '生态环境', '社会文化'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '经济', push: '就业少、收入低、产业外迁', pull: '就业机会多、收入高、产业集聚' },
        { name: '政治/政策', push: '战乱、政策限制、户籍约束', pull: '政局稳定、宽松落户与人才政策' },
        { name: '生态环境', push: '干旱、污染、灾害频发', pull: '气候宜人、环境优美、资源充足' },
        { name: '社会文化', push: '教育医疗资源匮乏', pull: '优质教育医疗、亲友团聚、文化认同' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人口迁移的推拉机制', '迁出地「推力」+ 迁入地「拉力」− 中间障碍 = 迁移决策');
      s += B(36, 76, 198, 124, '#fdeaea', RED, 1.4, 7) + T(135, 98, '迁出地 · 推力', RED, 11, 800, 'middle');
      s += T(135, 132, c.push, GRAY, 9.8, 700, 'middle');
      s += B(306, 76, 198, 124, '#e6f2df', GREEN, 1.4, 7) + T(405, 98, '迁入地 · 拉力', GREEN, 11, 800, 'middle');
      s += T(405, 132, c.pull, GRAY, 9.8, 700, 'middle');
      s += AR(240, 138, 302, 138, ORANGE, 3.4) + T(271, 122, c.name, ORANGE, 10.5, 800, 'middle');
      s += NOTE(36, 220, 468, 90, [
        ['主导因素', c.name, ORANGE, 11.5],
        ['迁移定义', '人口在地区之间迁出或迁入，改变常住地的人口移动（通常超过一年）', BLUE, 10],
        ['易错', '经济因素通常是主要推力/拉力；但战争、政策、环境恶化也可成为决定性因素', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['主导因素', '' + c.name + ''],
        ['迁出地推力', c.push], ['迁入地拉力', c.pull],
        ['易错', '推拉因素需成对分析：同一因素（如高房价）对某地是推力、对另一地可能是拉力；人口迁移须改变常住地']]);
    }
  });

  /* s53 人口容量 */
  GE({
    id: 'geo-s53', title: '人口容量与资源环境承载力',
    match: ['人口容量', '环境人口容量', '合理人口容量', '木桶效应', '短板资源'],
    formula: '环境人口容量受资源（短板）、科技、消费水平、开放程度制约；合理人口容量小于环境人口容量',
    hint: '调「短板资源量」与「科技水平」，看可承载人口变化；易错：消费水平与人口容量呈负相关。',
    params: [
      { key: 'res', label: '短板资源供给', min: 40, max: 160, step: 10, def: 100 },
      { key: 'tech', label: '科技/开放水平', min: 50, max: 160, step: 10, def: 100 }
    ],
    calc: function (v) {
      var cap = Math.round(v.res * v.tech / 100);
      return { res: v.res, tech: v.tech, cap: cap, reasonable: Math.round(cap * 0.75) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人口容量与「木桶效应」', '承载力由最短缺的资源决定；科技与开放程度可提高容量，消费水平降低容量');
      var boards = [140, 120, c.res, 150, 130];
      boards.forEach(function (h, i) {
        var bx = 70 + i * 62;
        s += B(bx, 218 - h, 48, h, i === 2 ? '#fdeaea' : '#dbeaff', i === 2 ? RED : BLUE, 1.4, 2);
        s += T(bx + 24, 226, ['耕地', '淡水', '能源', '矿产', '环境'][i], GRAY, 9.5, 700, 'middle');
      });
      s += L(56, 218 - Math.min.apply(null, boards), 390, 218 - Math.min.apply(null, boards), ORANGE, 1.6, true);
      s += T(396, 218 - Math.min.apply(null, boards) + 4, '短板决定上限', ORANGE, 9.5, 800);
      s += NOTE(36, 248, 468, 62, [
        ['环境人口容量', '约 ' + c.cap + '（相对指数）；合理人口容量约 ' + c.reasonable, ORANGE, 11],
        ['易错', '资源、科技、开放程度与容量正相关；消费水平与容量负相关；合理容量 ＜ 环境人口容量', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['环境人口容量', '约 ' + c.cap + '（相对指数，由短板资源 ' + c.res + ' 与科技水平 ' + c.tech + ' 决定）'],
        ['合理人口容量', '约 ' + c.reasonable + '（保证合理生活水平与可持续发展，小于环境人口容量）'],
        ['影响因素', '资源（首要、短板决定）、科技发展水平、地区开放程度、人口消费水平、经济发达程度'],
        ['易错', '消费水平越高，环境人口容量越小（负相关）']]);
    }
  });

  /* s54 城市空间结构 */
  GE({
    id: 'geo-s54', title: '城市空间结构',
    match: ['城市空间结构', '同心圆', '扇形', '多核心', '城市功能区'],
    formula: '常见城市空间结构：同心圆模式、扇形模式、多核心模式；中心商务区（CBD）位于市中心',
    hint: '切「模式」，看功能区布局形态；易错：城市功能区之间没有明确界线，往往交错分布。',
    params: [{ key: 'm', label: '结构模式', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['同心圆', '扇形', '多核心'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '同心圆模式', desc: '各功能区围绕市中心呈同心环状：CBD → 居住/工业 → 郊区' },
        { name: '扇形模式', desc: '功能区沿交通线由市中心向外呈楔形（扇形）延伸' },
        { name: '多核心模式', desc: '城市有多个核心（CBD、次级商务区、工业区），各核心独立发展' }
      ][Math.round(clamp(v.m, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.m, 0, 2)), s = HEAD('城市空间结构：' + c.name, c.desc);
      var cx = 165, cy = 160;
      if (k === 0) {
        [78, 56, 34, 15].forEach(function (r, i) {
          s += C(cx, cy, r, ['#e9dfc9', '#d8efd2', '#dbeaff', '#ffe6a8'][i], GRAY, 1.2);
        });
        s += T(cx, cy + 3, 'CBD', ORANGE, 9.5, 800, 'middle');
        s += T(cx - 60, cy - 46, '居住', GREEN, 9, 700) + T(cx + 30, cy + 60, '工业', BLUE, 9, 700);
      } else if (k === 1) {
        s += C(cx, cy, 76, '#d8efd2', GRAY, 1.2) + C(cx, cy, 18, '#ffe6a8', ORANGE, 1.4) + T(cx, cy + 3, 'CBD', ORANGE, 9, 800, 'middle');
        s += POLY([[cx, cy], [cx + 120, cy - 60], [cx + 130, cy + 8]], '#dbeaff', BLUE, 1.2);
        s += POLY([[cx, cy], [cx - 25, cy - 90], [cx + 35, cy - 85]], '#fdeaea', RED, 1.2);
        s += T(cx + 85, cy - 18, '工业区（沿交通线）', BLUE, 9, 700);
      } else {
        s += C(cx - 45, cy - 25, 22, '#ffe6a8', ORANGE, 1.4) + T(cx - 45, cy - 21, 'CBD', ORANGE, 9, 800, 'middle');
        s += C(cx + 60, cy - 45, 16, '#dbeaff', BLUE, 1.2) + T(cx + 60, cy - 41, '副中心', BLUE, 8.5, 800, 'middle');
        s += C(cx + 55, cy + 55, 18, '#e9dfc9', BROWN, 1.2) + T(cx + 55, cy + 59, '工业区', BROWN, 8.5, 800, 'middle');
        s += C(cx - 65, cy + 55, 16, '#d8efd2', GREEN, 1.2) + T(cx - 65, cy + 59, '居住区', GREEN, 8.5, 800, 'middle');
        s += L(cx - 45, cy - 25, cx + 60, cy - 45, GRAY, 1.4) + L(cx - 45, cy - 25, cx + 55, cy + 55, GRAY, 1.4);
      }
      s += NOTE(300, 68, 226, 180, [
        ['模式', c.name, ORANGE, 12],
        ['布局特征', c.desc, BLUE, 10],
        ['主要功能区', '商业区（CBD）、居住区（最广泛）、工业区（外围沿交通线）', GREEN, 10],
        ['易错', '功能区之间没有明确界线；中心商务区昼夜人口差异大，建筑物高大密集', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['空间结构', '' + c.name + '：' + c.desc],
        ['三大功能区', '商业区（市中心、交通最优与市场最优）、居住区（面积最大）、工业区（城市外围、沿主要交通干线）'],
        ['CBD 特征', '经济活动最繁忙、人口昼夜差别大、建筑物高大稠密、内部分区明显'],
        ['易错', '各功能区无明确界线，呈交错、片状分布']]);
    }
  });

  /* s55 城镇化进程 */
  GE({
    id: 'geo-s55', title: '城镇化进程',
    match: ['城镇化', '城市化水平', '郊区城镇化', '逆城市化', '再城市化'],
    formula: '城镇化水平 = 城镇人口 / 总人口；经历初期（<30%）、加速（30%~70%）、后期（>70%）阶段',
    hint: '调「城镇化率」，看 S 形曲线阶段与现象；易错：逆城市化不是城市化水平下降，而是人口由市中心向乡村小城镇迁移。',
    params: [{ key: 'u', label: '城镇化率 (%)', min: 10, max: 90, step: 5, def: 55 }],
    calc: function (v) {
      var stage = v.u < 30 ? '初期阶段（发展慢）' : v.u < 70 ? '加速阶段（发展快，郊区城镇化）' : '后期阶段（趋缓，逆/再城市化）';
      return { u: v.u, stage: stage };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('城镇化进程的 S 形曲线', '衡量指标：城镇人口占总人口的比重（城镇化率）');
      var x = 48, y = 74, w = 300, h = 150;
      s += axes(x, y, w, h, '时间', '城镇化率%');
      var pts = [], k;
      for (k = 0; k <= 40; k++) {
        var t = k / 40, u = 90 / (1 + Math.exp(-10 * (t - 0.5)));
        pts.push([x + t * w, y + h - u / 100 * h]);
      }
      s += curve(pts, BLUE, 2.8);
      [30, 70].forEach(function (lv) {
        s += L(x, y + h - lv / 100 * h, x + w, y + h - lv / 100 * h, ORANGE, 1, true);
      });
      var t0 = Math.log(c.u / (90 - c.u)) / 10 + 0.5;
      var qx = x + clamp(t0, 0, 1) * w, qy = y + h - c.u / 100 * h;
      s += C(qx, qy, 5, RED, '#fff', 1.4) + T(clamp(qx + 8, x, x + w - 70), qy - 8, c.u + '%', RED, 10.5, 800);
      s += NOTE(360, 72, 166, 180, [
        ['城镇化率', c.u + '%', ORANGE, 12],
        ['所处阶段', c.stage, BLUE, 10.2],
        ['标志', '城镇人口增加、城镇用地规模扩大、城镇人口占总人口比重上升', GREEN, 9.8],
        ['易错', '逆城市化是人口由市中心迁往乡村和小城镇，不等于城镇化水平下降', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['城镇化率', '' + c.u + '%（城镇人口 / 总人口），' + c.stage],
        ['三个标志', '城镇人口数量增加、建设用地规模扩大、城镇人口占总人口比重上升（最重要指标）'],
        ['阶段现象', '加速期：郊区城镇化；后期：逆城市化（市中心→乡村小城镇）、再城市化（人口回流中心）'],
        ['易错', '逆城市化是城镇化高级阶段的空间调整，不是城镇化倒退']]);
    }
  });

  /* s56 城市热岛效应 */
  GE({
    id: 'geo-s56', title: '城市热岛效应',
    match: ['城市热岛效应', '热岛强度', '缓解热岛', '城市气温'],
    formula: '城市中心气温高于郊区，等温线呈闭合环状（热岛）；缓解措施：增加绿地水体、通风廊道、节能减排',
    hint: '调「绿地率」，看城郊温差与热岛强度变化；易错：热岛强度夜间通常大于白天。',
    params: [{ key: 'green', label: '城市绿地/水体率 (%)', min: 0, max: 60, step: 5, def: 20 }],
    calc: function (v) {
      var d = clamp(5.2 - v.green * 0.085, 0.1, 5.2);
      return { green: v.green, d: d, level: d > 3 ? '强热岛' : d > 1.5 ? '中等热岛' : '弱热岛' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('城市热岛效应与缓解', '城区排热多、硬化面蓄热强；绿地与水体能显著削弱热岛');
      s += B(36, 68, 280, 162, '#f7f9fc', '#c3cad6', 1.2, 5);
      [100, 74, 48, 24].forEach(function (rx, i) {
        s += EL(176, 148, rx, rx * 0.6, ['#eef6e8', '#fff2d8', '#ffe0c0', '#fdbb9e'][i], ORANGE, 1);
      });
      s += T(176, 152, '城区 +' + n(c.d, 1) + '℃', RED, 10.5, 800, 'middle');
      s += NOTE(330, 68, 196, 162, [
        ['绿地/水体率', c.green + '%', GREEN, 11.5],
        ['城郊温差', n(c.d, 1) + ' ℃（' + c.level + '）', RED, 11],
        ['主要成因', '人为排热、建筑密集、硬化地面蓄热强、通风差', GRAY, 10],
        ['缓解措施', '增加绿地与水体、建设通风廊道、节能与清洁能源', BLUE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['绿地/水体率', '' + c.green + '% → 城郊温差约 ' + n(c.d, 1) + ' ℃（' + c.level + '）'],
        ['成因', '人为热排放、硬化地面比热小蓄热多、建筑密集通风不畅、绿地水面少'],
        ['时间变化', '一般夜间热岛强于白天（郊区夜间降温更快）；冬季常强于夏季'],
        ['缓解', '扩大绿地与水体、建城市通风廊道、提高能源效率与清洁能源比例']]);
    }
  });

  /* s57 地域文化与城乡景观 */
  GE({
    id: 'geo-s57', title: '地域文化与城乡景观',
    match: ['地域文化', '城乡景观', '民居', '聚落景观', '文化景观'],
    formula: '地域文化影响聚落形态、民居建筑、饮食与生产习俗；自然环境与历史文化共同塑造城乡景观',
    hint: '点选「文化区」，看典型民居与景观特征；易错：民居形态是对当地气候与材料的适应，不只是审美。',
    params: [{ key: 'k', label: '地域文化案例', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['江南水乡', '黄土高原窑洞', '福建土楼', '西亚平顶房'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '江南水乡', form: '粉墙黛瓦、坡顶、临河而建、小桥流水', env: '降水丰富、河网密布、气候湿润' },
        { name: '黄土高原窑洞', form: '依崖挖窑、平顶或拱顶、厚土墙', env: '黄土直立性好、降水少、冬冷夏热（冬暖夏凉）' },
        { name: '福建土楼', form: '圆形/方形聚族而居的大型夯土楼', env: '山区聚族而居、防御需求、就地取材' },
        { name: '西亚平顶房', form: '平顶、厚墙、小窗、紧凑院落', env: '炎热干旱、降水极少、防风沙与隔热' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('地域文化与城乡景观：' + c.name, c.form);
      s += B(36, 68, 468, 166, '#f7f9fc', '#c3cad6', 1.2, 5);
      if (k === 0) {
        s += B(90, 140, 110, 64, '#ffffff', GRAY, 1.4, 0) + POLY([[82, 140], [145, 112], [208, 140]], '#5a6478', 'none', 0);
        s += B(240, 140, 110, 64, '#ffffff', GRAY, 1.4, 0) + POLY([[232, 140], [295, 112], [358, 140]], '#5a6478', 'none', 0);
        s += PATH('M 36 214 Q 200 196 504 214', 'none', BLUE, 14);
      } else if (k === 1) {
        s += B(80, 130, 200, 84, '#e8d3a8', BROWN, 1.5, 0);
        [0, 1, 2].forEach(function (i) { s += PATH('M ' + (110 + i * 58) + ' 214 L ' + (110 + i * 58) + ' 160 A 20 20 0 0 1 ' + (150 + i * 58) + ' 160 L ' + (150 + i * 58) + ' 214', 'none', BROWN, 1.4); });
        s += L(50, 214, 490, 214, GOLD, 2.4);
      } else if (k === 2) {
        s += EL(250, 156, 78, 62, '#e8d3a8', BROWN, 2);
        s += EL(250, 156, 50, 40, '#f7f9fc', BROWN, 1.2);
        for (var a = 0; a < 12; a++) {
          var th = a * TAU / 12;
          s += L(250 + 50 * Math.cos(th), 156 + 40 * Math.sin(th), 250 + 78 * Math.cos(th), 156 + 62 * Math.sin(th), BROWN, 0.9);
        }
      } else {
        s += B(140, 108, 180, 106, '#f0d9a8', BROWN, 1.6, 0);
        s += B(175, 144, 22, 30, '#8d7b68', BROWN, 1, 0) + B(263, 144, 22, 30, '#8d7b68', BROWN, 1, 0);
      }
      s += NOTE(36, 246, 468, 64, [
        ['建筑/景观特征', c.form, ORANGE, 10.5],
        ['与自然/人文环境', c.env, GREEN, 10.5],
        ['易错', '地域文化景观是自然适应＋文化传统共同产物，不能只看建筑外形', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['文化案例', '' + c.name + '：' + c.form],
        ['形成背景', c.env],
        ['地域文化作用', '影响聚落选址与形态、民居建筑、饮食服饰、生产生活方式与城乡景观'],
        ['易错', '民居形态首先是对当地气候、地形、材料的适应，同时体现宗族、防御等文化因素']]);
    }
  });

  /* s58 城市功能区形成（地租曲线） */
  GE({
    id: 'geo-s58', title: '地租曲线与城市功能区形成',
    match: ['地租曲线', '商业区', '住宅区', '工业区', '付租能力', '距市中心距离'],
    formula: '商业付租能力随距市中心距离下降最快，住宅次之，工业最慢；由市中心向外依次为商业区、住宅区、工业区',
    hint: '调「交通通达度」，看地租峰值与功能区范围变化；易错：交通干线交会处会形成地租次高峰。',
    params: [{ key: 'tr', label: '交通通达度提升 (%)', min: 0, max: 100, step: 10, def: 30 }],
    calc: function (v) {
      var k = v.tr / 100;
      return { tr: v.tr, r1: 5 + k * 3, r2: 15 + k * 4 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地租水平与城市功能区形成', '商业付租能力下降最快；距市中心由近到远：商业区 → 住宅区 → 工业区');
      var x = 48, y = 72, w = 410, h = 150;
      s += axes(x, y, w, h, '距市中心距离', '地租');
      [[100, 0.95, ORANGE, '商业'], [65, 0.38, GREEN, '住宅'], [35, 0.15, BLUE, '工业']].forEach(function (q) {
        var pts = [], k;
        for (k = 0; k <= 20; k++) {
          var d = k / 20;
          pts.push([x + d * w, y + h - clamp(q[0] * Math.exp(-q[1] * d * 4), 0, 100) / 100 * h]);
        }
        s += curve(pts, q[2], 2.4) + T(x + w - 40, y + h - clamp(q[0] * Math.exp(-q[1] * 3.2), 0, 100) / 100 * h, q[3], q[2], 9.5, 700);
      });
      /* 交通节点次高峰 */
      var bx = x + w * 0.68;
      s += C(bx, y + h - (28 + c.tr * 0.3) / 100 * h, 4, RED, '#fff', 1.2);
      s += T(bx, y + h - (28 + c.tr * 0.3) / 100 * h - 10, '交通节点次高峰', RED, 9, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['通达度提升', c.tr + '% → 地租次高峰更显著', ORANGE, 11],
        ['两大影响因素', '距市中心远近与交通通达度；各功能区由付租能力最高者占据', BLUE, 10],
        ['易错', '工业区布局还须考虑盛行风（下风向/垂直郊外）与河流（下游），减轻污染', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['交通通达度提升', '' + c.tr + '%（交通干线交会处形成地租次高峰）'],
        ['地租影响因素', '距市中心越近地租越高；交通越通达地租越高'],
        ['功能分区', '商业付租能力随距离下降最快（占市中心）→ 住宅居中 → 工业最慢（占外围）'],
        ['易错', '功能区并非只由地租决定，工业区还要考虑风向与河流以减少对城区污染']]);
    }
  });

  /* s59 农业区位因素 */
  GE({
    id: 'geo-s59', title: '农业区位因素',
    match: ['农业区位', '自然因素', '社会经济因素', '市场', '气候地形土壤水源'],
    formula: '自然因素：气候（光照、热量、降水、昼夜温差）、地形、土壤、水源；社会经济：市场、交通、政策、科技、劳动力',
    hint: '点选「主导因素」，看其对作物品质/产量的作用；易错：市场需求最终决定农业生产的类型与规模。',
    params: [{ key: 'k', label: '主导因素', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['光照与温差', '水源', '市场', '交通冷链', '科技'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '光照与温差', cat: '自然（气候）', effect: '光照足、昼夜温差大 → 光合作用强、呼吸消耗少 → 瓜果甜、单产高（新疆瓜果、高原青稞）' },
        { name: '水源', cat: '自然（水文）', effect: '干旱区农业分布在河流沿岸、山麓绿洲与冰雪融水可用区（河西走廊、塔里木绿洲）' },
        { name: '市场', cat: '社会经济', effect: '决定农业生产的类型与规模；城市乳畜、蔬菜、花卉等城郊农业环绕市场布局' },
        { name: '交通冷链', cat: '社会经济', effect: '保鲜与冷藏延长农产品货架期，使易腐产品远离市场生产（花卉、反季节蔬菜）' },
        { name: '科技', cat: '社会经济', effect: '培育良种、大棚温室、节水灌溉、机械化，可改造自然条件限制、提高单产' }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('农业区位因素：自然 + 社会经济', c.name + '（' + c.cat + '）');
      var src = [[110, 110, '气候', BLUE], [250, 94, '地形', BROWN], [390, 110, '土壤', GOLD],
        [110, 195, '水源', TEAL], [250, 210, '市场', ORANGE], [390, 195, '交通/科技', PURPLE]];
      s += C(250, 152, 34, '#f7f9fc', GREEN, 2) + T(250, 156, '农业\n区位', GREEN, 10, 800, 'middle');
      src.forEach(function (q, i) {
        var hi = (k === 0 && i === 0) || (k === 1 && i === 3) || (k === 2 && i === 4) || (k === 3 && i === 5) || (k === 4 && i === 5);
        s += C(q[0], q[1], 25, hi ? '#ffe6c8' : '#f7f9fc', hi ? ORANGE : q[3], hi ? 2.6 : 1.3);
        s += T(q[0], q[1] + 4, q[2], hi ? ORANGE : q[3], 10, 800, 'middle');
      });
      s += NOTE(36, 246, 468, 64, [['主导因素：' + c.name, ORANGE, 11], ['作用：' + c.effect, BLUE, 10],
        ['易错', '自然条件是基础，市场需求决定农业生产的类型和规模；科技可改造不利自然条件', RED, 9.8]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['主导因素', '' + c.name + '（' + c.cat + '）'], ['作用', c.effect],
        ['自然因素', '气候（光照、热量、降水、昼夜温差）、地形、土壤、水源'],
        ['社会经济因素', '市场（决定类型与规模）、交通、政策、科技、劳动力、历史与文化'],
        ['易错', '农业区位选择要抓主导因素与限制性因素（如新疆农业限制是水源、优势是光照温差）']]);
    }
  });

  /* s60 工业区位因素 */
  GE({
    id: 'geo-s60', title: '工业区位因素与导向型',
    match: ['工业区位', '原料导向', '市场导向', '动力导向', '劳动力导向', '技术导向'],
    formula: '五种导向型：原料（制糖/水产）、市场（啤酒/家具）、动力（炼铝）、劳动力（服装/电子装配）、技术（芯片/飞机）',
    hint: '点选「导向型」，看主导因素与典型工业；易错：炼铝属于动力导向（耗电大），不是原料导向。',
    params: [{ key: 'k', label: '工业导向型', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['原料导向', '市场导向', '动力导向', '劳动力导向', '技术导向'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '原料导向型', factor: '原料（不便长途运输或失重比大）', ex: '制糖厂、水产品加工、水果罐头、采掘工业' },
        { name: '市场导向型', factor: '市场（产品不便运输或运输成本高）', ex: '啤酒厂、家具厂、印刷厂、石油加工厂' },
        { name: '动力导向型', factor: '能源（消耗大量电力）', ex: '电解铝、有色金属冶炼、化工（高耗能）' },
        { name: '劳动力导向型', factor: '廉价劳动力（需要大量手工）', ex: '服装加工、电子装配、制鞋、玩具' },
        { name: '技术导向型', factor: '科技与人才、高速交通与环境', ex: '集成电路、航空航天、生物制药、精密仪表' }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('工业区位导向型：' + c.name, '主导因素：' + c.factor);
      var labels = ['原料', '市场', '动力', '劳动力', '技术'];
      labels.forEach(function (lb, i) {
        var xx = 66 + i * 102, hi = i === k;
        s += C(xx, 145, 32, hi ? '#ffe6c8' : '#f7f9fc', hi ? ORANGE : GRAY, hi ? 3 : 1.4);
        s += T(xx, 149, lb, hi ? ORANGE : GRAY, 10.5, 800, 'middle');
        s += T(xx, 198, ['失重大', '运费高', '耗电大', '用工多', '靠人才'][i], hi ? ORANGE : LGRAY, 9, 700, 'middle');
      });
      s += NOTE(36, 232, 468, 78, [
        ['典型工业', c.ex, GREEN, 10.5],
        ['区位原则', '选择成本最低、利润最高的地点，主导因素往往决定工厂布局', BLUE, 10],
        ['易错', '炼铝是动力导向（电解耗电巨大，常靠近水电站/火电站）；制糖是原料导向（甘蔗失重大）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['导向型', '' + c.name + '，主导因素：' + c.factor],
        ['典型工业', c.ex],
        ['工业区位因素', '原料、动力、市场、交通、劳动力、科技、政策、土地、水源、集聚与环境'],
        ['易错', '看「什么成本占比最大」判导向：制糖靠原料、啤酒靠市场、炼铝靠动力、服装靠劳动力、芯片靠技术']]);
    }
  });

  /* s61 工业集聚与分散 */
  GE({
    id: 'geo-s61', title: '工业集聚与工业分散',
    match: ['工业集聚', '工业分散', '工业地域', '协作', '产品零部件'],
    formula: '集聚可加强协作、共用基础设施、降低运输与能耗成本；分散可充分利用各地优势、降低生产成本',
    hint: '切「集聚/分散」，看企业空间联系与利弊；易错：现代高技术产品常「分散生产、全球协作」。',
    params: [{ key: 'mode', label: '组织方式', type: 'toggle', def: 0, options: ['工业集聚', '工业分散'] }],
    calc: function (v) {
      return v.mode ? { disperse: true, name: '工业分散', adv: '利用各地劳动力、原料、技术与交通优势，降低总成本；减少局部污染',
        ex: '飞机、汽车、电子产品零部件全球化生产（跨国公司在全球布局）' } :
        { disperse: false, name: '工业集聚', adv: '加强信息交流与技术协作、共用基础设施、降低中间产品运费与能耗、取得规模效益',
          ex: '钢铁工业区、石化工业区、高新技术开发区（如硅谷、中关村）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('工业集聚与工业分散', c.name + '：' + c.adv);
      if (!c.disperse) {
        s += B(120, 88, 300, 140, '#eef6e8', GREEN, 1.6, 10);
        [[175, 130, '原料'], [265, 130, '加工'], [355, 130, '组装'], [220, 190, '动力'], [320, 190, '物流']].forEach(function (q) {
          s += C(q[0], q[1], 20, '#ffe6c8', ORANGE, 1.4) + T(q[0], q[1] + 4, q[2], ORANGE, 9.5, 800, 'middle');
        });
        s += AR(200, 130, 240, 130, BLUE, 2) + AR(290, 130, 330, 130, BLUE, 2);
      } else {
        [[100, 120, '研发/核心件', PURPLE], [265, 95, '零部件 A', BLUE], [420, 125, '组装', ORANGE],
          [130, 210, '零部件 B', GREEN], [350, 210, '市场/售后', RED]].forEach(function (q) {
          s += B(q[0] - 48, q[1] - 20, 96, 40, '#f7f9fc', q[3], 1.6, 6) + T(q[0], q[1] + 4, q[2], q[3], 9.5, 800, 'middle');
        });
        s += AR(150, 120, 215, 100, GRAY, 1.5, true) + AR(310, 100, 372, 120, GRAY, 1.5, true);
        s += AR(180, 205, 295, 205, GRAY, 1.5, true) + AR(370, 195, 410, 150, GRAY, 1.5, true);
      }
      s += NOTE(36, 242, 468, 68, [
        ['组织方式', c.name, ORANGE, 11.5], ['优势', c.adv, GREEN, 10], ['典型', c.ex, BLUE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['组织方式', '' + c.name + ''],
        ['主要优势', c.adv], ['典型案例', c.ex],
        ['易错', '集聚与分散不是对立的：复杂工业产品（如飞机）常在全球分散生产、在核心企业集聚组装，依赖现代交通与通信']]);
    }
  });

  /* s62 服务业区位 */
  GE({
    id: 'geo-s62', title: '服务业区位因素',
    match: ['服务业区位', '商业中心', '市场最优', '交通最优', '现代服务业'],
    formula: '传统服务业趋向市场最优（市中心）或交通最优（干线交会/环路边缘）；现代服务业更看重人才、信息、技术与环境',
    hint: '切「商业/现代服务业」，看区位指向差异；易错：大型仓储式超市常布局在城市边缘交通干线旁（交通最优）。',
    params: [{ key: 'k', label: '服务业类型', type: 'toggle', def: 0, options: ['零售商业', '现代服务业'] }],
    calc: function (v) {
      return v.k ? { modern: true, name: '现代服务业（金融、信息、研发）',
        loc: '靠近高等院校与科研机构、信息通达、环境优美、高端交通与通信完善', ex: '中关村科技服务、伦敦金融城、硅谷研发' } :
        { modern: false, name: '零售商业与商贸',
          loc: '市场最优（市中心人口密集）或交通最优（交通干线交会、环路边缘）', ex: '市级商业中心、高速公路出入口大型超市与物流园' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('服务业区位：市场最优 / 交通最优 / 人才信息', c.name);
      s += B(36, 70, 468, 160, '#f7f9fc', '#c3cad6', 1.2, 5);
      if (!c.modern) {
        s += C(165, 150, 55, '#ffe6c8', ORANGE, 1.6) + T(165, 154, '市中心', ORANGE, 11, 800, 'middle');
        s += T(165, 232, '市场最优（商业中心）', ORANGE, 9.8, 800, 'middle');
        s += B(350, 130, 110, 40, '#dbeaff', BLUE, 1.4, 5) + T(405, 155, '大型超市', BLUE, 10, 800, 'middle');
        s += L(330, 110, 480, 110, GRAY, 3) + L(330, 196, 480, 196, GRAY, 3);
        s += T(405, 232, '交通最优（干线旁）', BLUE, 9.8, 800, 'middle');
      } else {
        [[120, 130, '高校/科研', PURPLE], [270, 110, '信息通信', BLUE], [420, 130, '金融资本', ORANGE],
          [200, 195, '优美环境', GREEN], [360, 195, '高端人才', RED]].forEach(function (q) {
          s += C(q[0], q[1], 32, '#f7f9fc', q[3], 1.6) + T(q[0], q[1] + 4, q[2], q[3], 9.5, 800, 'middle');
        });
        s += AR(155, 130, 235, 115, GRAY, 1.4) + AR(305, 115, 385, 128, GRAY, 1.4);
        s += AR(290, 145, 370, 185, GRAY, 1.4) + AR(230, 185, 150, 150, GRAY, 1.4);
      }
      s += NOTE(36, 244, 468, 66, [
        ['区位要求', c.loc, BLUE, 10], ['典型案例', c.ex, GREEN, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类型', '' + c.name + ''], ['区位指向', c.loc], ['典型案例', c.ex],
        ['易错', '商业中心布局遵循市场最优或交通最优；现代服务业更依赖人才、科技、信息与通信，对自然条件依赖减弱']]);
    }
  });

  /* s63 交通运输布局 */
  GE({
    id: 'geo-s63', title: '交通运输布局与选线',
    match: ['交通运输布局', '铁路选线', '地形对交通', '交通线区位', '桥隧'],
    formula: '交通线选线受地形、地质、水文、经济、人口与技术影响；山区沿等高线迂回、以桥隧缩短距离与坡度',
    hint: '调「地形起伏」，看线路绕行与桥隧比例；易错：山区不是走直线最省，而需避开陡坡与地质灾害。',
    params: [{ key: 'r', label: '地形起伏度', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { r: v.r, bridge: Math.round(v.r * 0.6), detour: v.r > 50 ? '迂回＋桥隧' : '较平直' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('交通运输线选线：地形约束与技术保障', '起伏 ' + c.r + ' → ' + c.detour + '（桥隧比约 ' + c.bridge + '%）');
      var amp = c.r * 0.9;
      s += PATH('M 36 200 Q 120 ' + (200 - amp) + ' 220 170 Q 330 ' + (200 + amp * 0.4) + ' 504 150 L 504 226 L 36 226 Z',
        '#d8efd2', GREEN, 1.4);
      var d = 'M 36 186 ';
      for (var k = 1; k <= 12; k++) {
        var x = 36 + k * 39;
        var y = clamp(186 - amp * Math.sin(k / 12 * Math.PI) * 0.7 + (k > 8 ? (k - 8) * 4 : 0), 96, 210);
        d += 'L ' + n(x, 1) + ' ' + n(y, 1) + ' ';
      }
      s += PATH(d, 'none', ORANGE, 3);
      if (c.r > 40) {
        s += B(180, 132, 80, 12, '#dbeaff', BLUE, 1, 0) + T(220, 124, '桥梁/隧道', BLUE, 9, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['地形起伏 / 选线', c.r + ' / ' + c.detour + '，桥隧比约 ' + c.bridge + '%', ORANGE, 11],
        ['区位因素', '自然（地形、地质、气候、水文）＋ 社会经济（人口、城市、资源、科技、政策）', BLUE, 10],
        ['易错', '山区铁路沿河谷和等高线迂回以减小坡度；现代技术（桥隧）可缩短里程但成本更高', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['地形起伏', '' + c.r + ' → ' + c.detour + '，桥隧比约 ' + c.bridge + '%'],
        ['选线原则', '在自然条件允许前提下，尽量连接更多城镇与资源点，缩短里程、降低坡度与造价'],
        ['山区交通', '优先沿河谷、山间盆地与等高线延伸；遇陡坡沟谷以桥梁隧道通过'],
        ['易错', '交通运输线布局的决定性因素往往是社会经济需求，自然条件是基础限制，科技可提供保障']]);
    }
  });

  /* s64 产业转移路径 */
  GE({
    id: 'geo-s64', title: '产业转移路径',
    match: ['产业转移', '劳动密集型', '东亚产业转移', '梯度转移', '生产成本'],
    formula: '产业转移由发达地区向欠发达地区推进，以降低成本、扩大市场；东亚：日本→亚洲四小龙→中国沿海→中西部/东南亚',
    hint: '调「转移阶段」，看劳动密集型产业的空间推移；易错：转出地并非产业全面衰退，而是产业升级。',
    params: [{ key: 's', label: '转移阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['日本', '亚洲四小龙', '中国东部沿海', '中西部/东南亚'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '日本', to: '亚洲四小龙', ind: '劳动密集型纺织、装配', why: '国内劳动力成本上涨、日元升值' },
        { name: '亚洲四小龙', to: '中国东部沿海、东南亚', ind: '劳动密集型、出口加工', why: '工资与地价上升、产业升级' },
        { name: '中国东部沿海', to: '中西部、东南亚、南亚', ind: '服装、电子装配、部分制造业', why: '要素成本上升、环保要求提高、开拓内陆市场' },
        { name: '中西部/东南亚', to: '承接产业、局部再转移', ind: '承接劳动与资源密集型产业', why: '劳动力与土地成本低、政策优惠、市场潜力大' }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('产业转移路径：由高成本区向低成本区', c.name + ' → ' + c.to);
      var nodes = [[90, 140, '日本', BLUE], [205, 140, '四小龙', PURPLE], [325, 140, '中国沿海', ORANGE], [445, 140, '中西部/东南亚', GREEN]];
      nodes.forEach(function (q, i) {
        s += B(q[0] - 48, q[1] - 26, 96, 52, i === k ? '#ffe6c8' : '#f7f9fc', i === k ? ORANGE : q[3], i === k ? 2.6 : 1.4, 6);
        s += T(q[0], q[1] + 4, q[2], i === k ? ORANGE : q[3], 10, 800, 'middle');
        if (i < 3) s += AR(q[0] + 50, q[1], q[0] + 64, q[1], i === k ? ORANGE : LGRAY, i === k ? 2.8 : 1.6);
      });
      s += NOTE(36, 214, 468, 96, [
        ['当前阶段', c.name + ' → ' + c.to, ORANGE, 11.5],
        ['转移产业', c.ind, BLUE, 10.5], ['驱动原因', c.why, GREEN, 10],
        ['易错', '产业转移对转出地可促进产业升级但短期可能减少就业；对转入地带动就业与工业化，但须防污染转移', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['转移阶段', '' + c.name + ' → ' + c.to + ''],
        ['转移产业', c.ind], ['驱动因素', c.why],
        ['影响', '转出地：促产业升级、减轻资源环境压力（短期就业减少）；转入地：促工业化与就业（须防污染转移）']]);
    }
  });

  /* s65 农业地域类型 */
  GE({
    id: 'geo-s65', title: '主要农业地域类型',
    match: ['季风水田农业', '商品谷物农业', '大牧场放牧业', '乳畜业', '混合农业', '农业地域类型'],
    formula: '季风水田（亚洲，小农、单产高商品率低）、商品谷物（美加澳，大规模机械化）、乳畜（城市周边）、混合农业（澳新）',
    hint: '点选「类型」，看生产特点与分布；易错：季风水田单产高但商品率低（人多地少、自给为主）。',
    params: [{ key: 'k', label: '农业地域类型', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['季风水田', '商品谷物', '大牧场放牧', '乳畜业', '混合农业'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '季风水田农业', dist: '亚洲季风区（东亚、东南亚、南亚）', feat: '小农经营、单产高、商品率低、机械化和科技水平较低、水利工程量大' },
        { name: '商品谷物农业', dist: '美国、加拿大、阿根廷、澳大利亚、乌克兰', feat: '家庭农场、生产规模大、机械化与科技水平高、商品率高（小麦、玉米）' },
        { name: '大牧场放牧业', dist: '阿根廷潘帕斯、美国、澳大利亚、南非', feat: '大面积天然草场、生产规模大、专业化与商品率高（肉牛/羊）' },
        { name: '乳畜业', dist: '北美五大湖、西欧、中欧、澳大利亚、新西兰及大城市周边', feat: '面向城市市场，饲料供应＋接近市场，商品率高、易腐败需近市场与冷链' },
        { name: '混合农业', dist: '澳大利亚墨累—达令盆地、新西兰、欧洲', feat: '种植业与畜牧业并重，形成良性农业生态系统，市场适应性强' }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('农业地域类型：' + c.name, c.dist);
      s += B(36, 70, 468, 156, '#f3f9f2', '#c3cad6', 1.2, 5);
      if (k === 0) {
        s += B(36, 180, 468, 46, '#9cc7f5', BLUE, 1, 0);
        for (var i = 0; i < 9; i++) s += L(72 + i * 48, 180, 72 + i * 48, 148, GREEN, 2);
        s += T(270, 122, '高温多雨 · 精耕细作 · 水利工程', GREEN, 11, 800, 'middle');
      } else if (k === 1 || k === 4) {
        for (var j = 0; j < 5; j++) s += B(56 + j * 88, 100, 74, 106, j % 2 ? '#e6f2df' : '#f2dfba', GOLD, 1.2, 2);
        if (k === 4) s += C(470, 150, 22, '#d8efd2', GREEN, 1.5) + T(470, 154, '牧', GREEN, 10, 800, 'middle');
        s += T(270, 92, k === 1 ? '大规模机械化作业（小麦/玉米）' : '小麦种植 + 牧羊轮作（良性生态循环）', ORANGE, 10.5, 800, 'middle');
      } else if (k === 2) {
        s += L(36, 195, 504, 195, GREEN, 3);
        for (var m = 0; m < 7; m++) s += C(70 + m * 65, 172, 12, '#f7f9fc', BROWN, 1.3);
        s += T(270, 116, '广阔天然草场 · 专业化大牧场', BROWN, 11, 800, 'middle');
      } else {
        s += B(320, 110, 130, 70, '#dbeaff', BLUE, 1.4, 4) + T(385, 150, '城市市场', BLUE, 10.5, 800, 'middle');
        s += B(70, 112, 120, 66, '#e6f2df', GREEN, 1.4, 4) + T(130, 150, '饲料/牧场', GREEN, 10.5, 800, 'middle');
        s += AR(195, 145, 315, 145, ORANGE, 2.6) + T(255, 132, '鲜奶冷链', ORANGE, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [['生产特点', c.feat, ORANGE, 10],
        ['易错', '季风水田单产高但商品率低；乳畜业是市场导向（紧邻城市、冷链保障）', RED, 10]]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['农业地域类型', '' + c.name + ''], ['主要分布', c.dist], ['生产特点', c.feat],
        ['易错', '季风水田农业：小农经营、单位面积产量高但商品率低、水利工程量大；乳畜业主导因素是市场与饲料供应']]);
    }
  });

  /* s66 工业地域形成 */
  GE({
    id: 'geo-s66', title: '工业地域形成',
    match: ['工业地域', '工业点', '工业区', '工业城市', '发育程度'],
    formula: '工业联系 → 工业集聚 → 工业地域；发育程度低的（食品/制糖）面积小、协作少，高的（钢铁/石化/汽车）可形成工业城市',
    hint: '调「发育程度」，看企业协作数量与地域规模；易错：并非所有工业集聚都能形成工业城市。',
    params: [{ key: 'd', label: '发育程度', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) {
      var n = clamp(Math.round(v.d / 12), 2, 7);
      return { d: v.d, n: n, level: v.d >= 70 ? '高（钢铁/石化/汽车，可形成工业城市）' : v.d >= 40 ? '中（机械/纺织工业区）' : '低（制糖/食品，规模小）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('工业地域的形成与发育程度', '工业联系 → 工业集聚 → 工业地域；发育程度取决于产业链长度与协作复杂度');
      s += B(46, 74, 448, 146, '#f7f9fc', '#c3cad6', 1.4, 8);
      var pts = [[100, 120], [200, 105], [300, 120], [400, 105], [145, 185], [245, 185], [345, 185]];
      for (var i = 0; i < c.n; i++) {
        s += C(pts[i][0], pts[i][1], 18, i % 2 ? '#dbeaff' : '#ffe6c8', i % 2 ? BLUE : ORANGE, 1.6);
        s += T(pts[i][0], pts[i][1] + 4, '厂' + (i + 1), GRAY, 9.5, 800, 'middle');
        if (i > 0) s += L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], GRAY, 1.4, true);
      }
      s += NOTE(36, 236, 468, 74, [
        ['发育程度', c.d + ' → ' + c.level, ORANGE, 11],
        ['形成链条', '投入—产出联系 / 空间利用联系 / 信息联系 → 集聚 → 工业地域', BLUE, 10],
        ['易错', '工业地域发育程度高（如鞍山、大庆、底特律）才可能扩展为工业城市；食品厂类协作少、地域小', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['发育程度', '' + c.d + ' → ' + c.level + '（约 ' + c.n + ' 个协作工厂）'],
        ['形成链条', '工业联系（投入产出、共用空间、信息）→ 工业集聚 → 工业地域'],
        ['类型对比', '发育程度低：制糖、食品工业，面积小、潜力小；发育程度高：钢铁、石化、汽车，面积大、协作厂多、可形成工业城市'],
        ['易错', '自发形成的工业地域多为传统工业；规划建设的工业地域（开发区）先建基础设施再引企业']]);
    }
  });

  /* s67 流域综合开发 */
  GE({
    id: 'geo-s67', title: '流域综合开发（梯级开发）',
    match: ['流域综合开发', '梯级开发', '田纳西河', '红水河', '水库电站'],
    formula: '以河流梯级开发为核心，综合防洪、发电、航运、灌溉、供水、旅游与生态保护',
    hint: '调「开发级数」，看梯级水库与综合效益；易错：梯级开发须兼顾生态与移民，不能只看发电。',
    params: [{ key: 'n', label: '梯级电站数', min: 1, max: 5, step: 1, def: 3 }],
    calc: function (v) { return { n: v.n, power: v.n * 120 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('流域梯级综合开发', '防洪 · 发电 · 航运 · 灌溉 · 供水 · 旅游 · 生态，统一协调管理');
      s += PATH('M 36 90 Q 160 120 250 150 T 504 214', 'none', BLUE, 6);
      for (var k = 0; k < c.n; k++) {
        var x = 80 + k * 88, y = 100 + k * 23;
        s += B(x, y, 50, 20, '#dbeaff', BLUE, 1.6, 2) + T(x + 25, y + 14, '电站' + (k + 1), BLUE, 9, 800, 'middle');
        s += L(x + 45, y - 6, x + 45, y + 20, GRAY, 2);
      }
      s += NOTE(36, 238, 468, 72, [
        ['梯级数', c.n + ' 级 · 装机估算 ' + c.power + '（相对单位）', ORANGE, 11.5],
        ['综合效益', '防洪、发电、航运、灌溉、供水、养殖与旅游；改善上游通航与下游防洪', GREEN, 10],
        ['易错', '流域开发须全流域统一规划，兼顾生态保护、移民安置与水质，不可只追求发电量', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['梯级电站', '' + c.n + ' 级，装机估算 ' + c.power + '（相对单位）'],
        ['核心', '以梯级开发为龙头，实现防洪、发电、航运、灌溉、供水、旅游与生态保护综合效益'],
        ['典型案例', '美国田纳西河流域（TVA）、中国红水河/澜沧江梯级开发'],
        ['易错', '梯级水库可调节径流、改善航运与防洪，但会改变生态与影响移民，需统筹']]);
    }
  });

  /* s68 资源跨区域调配 */
  GE({
    id: 'geo-s68', title: '资源跨区域调配',
    match: ['西气东输', '西电东送', '北煤南运', '南水北调', '资源跨区域调配'],
    formula: '资源生产与消费空间不匹配 → 跨区域调配，兼顾输出地资源优势转化与输入地缓解短缺、改善环境',
    hint: '点选「工程」，看调配方向与对输出/输入地的影响；易错：西气东输主干由新疆塔里木至上海。',
    params: [{ key: 'k', label: '调配工程', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['西气东输', '西电东送', '北煤南运', '南水北调'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '西气东输', from: '新疆塔里木盆地（西部）', to: '上海及长三角（东部）', res: '天然气',
          out: '资源优势转经济优势、带动就业与基建', in: '缓解能源紧张、优化能源结构、改善大气质量' },
        { name: '西电东送', from: '西南水电/坑口火电、西北风光电', to: '华北、华东、华南', res: '电力',
          out: '变输煤为输电、促进西部能源开发', in: '缓解用电紧张、减轻东部运输与环境压力' },
        { name: '北煤南运', from: '山西、陕西、内蒙古西部', to: '华东、华南沿海', res: '煤炭',
          out: '带动煤炭与铁路产业发展', in: '保障能源供应（海运＋铁路联运）' },
        { name: '南水北调', from: '长江流域', to: '华北、西北', res: '水资源',
          out: '促进沿线水利建设与生态保护', in: '缓解华北缺水、改善地下水与生态环境' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('资源跨区域调配：' + c.name, c.res + '：' + c.from + ' → ' + c.to);
      s += B(36, 78, 180, 120, '#e9dfc9', BROWN, 1.5, 6) + T(126, 102, '输出地（西部/北方）', BROWN, 10, 800, 'middle');
      s += T(126, 146, c.from, GRAY, 9.5, 700, 'middle');
      s += B(324, 78, 180, 120, '#dbeaff', BLUE, 1.5, 6) + T(414, 102, '输入地（东部/南方）', BLUE, 10, 800, 'middle');
      s += T(414, 146, c.to, GRAY, 9.5, 700, 'middle');
      s += AR(222, 138, 318, 138, ORANGE, 3.6) + T(270, 122, c.res, ORANGE, 11, 800, 'middle');
      s += NOTE(36, 218, 468, 92, [
        ['对输出地', c.out, GREEN, 10.5], ['对输入地', c.in, BLUE, 10.5],
        ['易错', '跨区域调配的根本原因是资源分布与消费需求不匹配；同时须注意沿线生态保护', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['调配工程', '' + c.name + '（' + c.res + '）：' + c.from + ' → ' + c.to],
        ['输出地影响', c.out], ['输入地影响', c.in],
        ['易错', '西气东输一线西起塔里木盆地轮南、东至上海；西电东送「变输煤为输电」可减轻铁路与东部环境压力']]);
    }
  });

  /* s69 生态脆弱区治理 */
  GE({
    id: 'geo-s69', title: '生态脆弱区治理',
    match: ['生态脆弱区', '荒漠化', '石漠化', '退耕还林还草', '水土保持'],
    formula: '生态脆弱区自然条件敏感、人类活动干扰易导致不可逆退化；治理需因地制宜、生物与工程措施结合',
    hint: '点选「生态问题」，看成因与治理措施；易错：荒漠化不等于沙漠扩张，石漠化在喀斯特地区。',
    params: [{ key: 'k', label: '生态问题', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['土地荒漠化', '石漠化', '水土流失'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '土地荒漠化', area: '西北干旱半干旱区', cause: '过度放牧、过度开垦、过度樵采、水资源利用不当 + 气候干旱', fix: '退耕还林还草、合理载畜、草方格固沙、节水灌溉、生态移民' },
        { name: '石漠化', area: '西南喀斯特地区（云贵高原）', cause: '石灰岩易溶蚀、土层薄、坡陡降水多 + 滥垦滥伐', fix: '封山育林、退耕还林、发展立体农业与特色经济林、生态补偿' },
        { name: '水土流失', area: '黄土高原、南方丘陵', cause: '土质疏松/坡陡暴雨 + 植被破坏、不合理耕作', fix: '植树种草、缓坡梯田、沟谷打坝淤地、小流域综合治理' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('生态脆弱区治理：' + c.name, c.area);
      s += B(36, 70, 468, 74, '#fdeaea', RED, 1.4, 6) + T(50, 92, '退化成因', RED, 10.5, 800) + T(50, 124, c.cause, GRAY, 9.8, 700);
      s += AR(270, 150, 270, 176, ORANGE, 2.6);
      s += B(36, 180, 468, 62, '#e6f2df', GREEN, 1.4, 6) + T(50, 202, '治理措施', GREEN, 10.5, 800) + T(50, 232, c.fix, GRAY, 9.8, 700);
      s += NOTE(36, 252, 468, 58, [
        ['治理原则', '因地制宜、生物措施与工程措施结合，兼顾生态效益与群众生计', ORANGE, 10],
        ['易错', '荒漠化主因是人类不合理活动（干旱是背景条件）；治理须控制人口与合理用水', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['生态问题', '' + c.name + '，典型分布：' + c.area],
        ['成因', c.cause], ['治理措施', c.fix],
        ['易错', '土地荒漠化的主要成因是人类过度活动，气候干旱只是基础背景；西南石漠化的基础是石灰岩＋薄土层']]);
    }
  });

  /* s70 资源枯竭型城市转型 */
  GE({
    id: 'geo-s70', title: '资源枯竭型城市转型',
    match: ['资源枯竭型城市', '产业转型', '延长产业链', '接续产业', '鲁尔区'],
    formula: '依托原有资源优势延长产业链、发展接续与替代产业、改善环境与基础设施，实现可持续发展',
    hint: '调「转型进度」，看产业结构由单一采掘向多元演进；易错：转型不能只靠关停资源产业，需培育新增长点。',
    params: [{ key: 't', label: '转型进度 (%)', min: 0, max: 100, step: 10, def: 50 }],
    calc: function (v) {
      return { t: v.t, old: 100 - v.t, new: v.t,
        stage: v.t < 30 ? '依赖资源采掘，结构单一' : v.t < 70 ? '延长产业链、培育接续产业' : '多元产业与服务业为主，生态修复完成' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('资源枯竭型城市转型路径', '延长产业链 → 发展接续替代产业 → 完善交通与科教 → 治理环境');
      var x = 70, y = 200, w = 400, h = 110;
      s += B(x, y - c.old / 100 * h, w * c.old / 100, c.old / 100 * h, '#e9dfc9', BROWN, 1.2, 0);
      s += B(x + w * c.old / 100, y - c.new / 100 * h, w * c.new / 100, c.new / 100 * h, '#d8efd2', GREEN, 1.2, 0);
      s += L(x, y, x + w, y, GRAY, 1.8);
      s += T(x + w * c.old / 200, y + 20, '资源型产业 ' + c.old + '%', BROWN, 10, 800, 'middle');
      s += T(x + w * c.old / 100 + w * c.new / 200, y + 20, '接续/新兴产业 ' + c.new + '%', GREEN, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['转型阶段', c.t + '% · ' + c.stage, ORANGE, 11],
        ['措施', '延长产业链（深加工）、引进接续产业、发展旅游服务业、治理污染、完善交通与人才引进', BLUE, 10],
        ['易错', '典型如德国鲁尔区、辽宁鞍山/阜新、江西萍乡；转型关键是产业结构多元化', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['转型进度', '' + c.t + '%：' + c.stage + '（资源型 ' + c.old + '%、接续新兴 ' + c.new + '%）'],
        ['主要措施', '延长产业链提高附加值、发展接续替代产业、改造基础设施、治理环境污染、引进人才与技术'],
        ['典型案例', '德国鲁尔区、中国鞍山、阜新、大庆、萍乡'],
        ['易错', '转型不是简单「放弃资源产业」，而是延长产业链＋培育新产业并重']]);
    }
  });

  /* s71 碳循环与温室效应 */
  GE({
    id: 'geo-s71', title: '碳循环与温室效应增强',
    match: ['碳循环', '温室效应', '二氧化碳', '碳源碳汇', '全球变暖'],
    formula: '碳在大气圈、生物圈、水圈、岩石圈间循环；化石燃料燃烧与毁林使 CO₂ 增加，温室效应增强',
    hint: '调「化石燃料排放」，看大气 CO₂ 与估算增温；易错：温室效应本身是自然必需，增强才导致变暖。',
    params: [{ key: 'co2', label: '人为 CO₂ 排放指数', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) {
      var ppm = 280 + v.co2 * 1.8;
      return { ppm: ppm, warm: (ppm - 280) * 0.011 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('碳循环与温室效应增强', '碳源：呼吸、分解、化石燃料燃烧；碳汇：光合作用、海洋吸收、沉积');
      var nodes = [[110, 108, '大气 CO₂', ORANGE], [300, 90, '植物(光合)', GREEN], [430, 160, '海洋吸收', BLUE],
        [280, 200, '土壤/沉积', BROWN], [100, 195, '化石燃料', RED]];
      s += C(110, 108, 34, '#ffe6c8', ORANGE, 1.6) + T(110, 112, n(c.ppm, 0) + ' ppm', ORANGE, 10, 800, 'middle');
      nodes.slice(1).forEach(function (q) { s += C(q[0], q[1], 30, '#f7f9fc', q[3], 1.5) + T(q[0], q[1] + 3, q[2], q[3], 9, 800, 'middle'); });
      s += AR(145, 100, 265, 92, GREEN, 2) + AR(265, 118, 145, 124, RED, 1.8);
      s += AR(145, 128, 92, 176, RED, 2.2) + AR(110, 176, 110, 146, ORANGE, 2.4);
      s += AR(330, 104, 400, 145, BLUE, 1.8) + AR(320, 195, 405, 176, BLUE, 1.4);
      s += NOTE(36, 244, 468, 66, [
        ['大气 CO₂ 浓度', n(c.ppm, 0) + ' ppm（工业化前约 280 ppm）→ 估算增温 ' + n(c.warm, 2) + ' ℃', ORANGE, 10.8],
        ['易错', '温室效应是自然现象（使地球适宜居住）；人类排放增加导致温室效应增强与全球变暖', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['人为排放指数', '' + v.co2 + ' → 大气 CO₂ 约 ' + n(c.ppm, 0) + ' ppm，估算增温 ' + n(c.warm, 2) + ' ℃'],
        ['碳源', '动植物呼吸、微生物分解、化石燃料燃烧、毁林与土地利用变化'],
        ['碳汇', '绿色植物光合作用、海洋溶解吸收、土壤与沉积物固定'],
        ['易错', '温室效应本身无害且必需；问题是人为温室气体增加导致增强，引发全球变暖']]);
    }
  });

  /* s72 污染物跨境转移 */
  GE({
    id: 'geo-s72', title: '污染物跨境转移',
    match: ['污染物跨境转移', '酸雨', '洋流输送污染', '大气输送污染', '洋垃圾'],
    formula: '污染物可随大气环流、洋流与河流跨区域/跨国界迁移，需国际合作共同治理',
    hint: '切「输送介质」，看迁移路径与受影响区域；易错：污染无国界，治理须全球协作。',
    params: [{ key: 'k', label: '输送方式', type: 'toggle', def: 0, options: ['大气输送', '洋流/河流输送'] }],
    calc: function (v) {
      return v.k ? { air: false, name: '洋流/河流输送', ex: '核污水随洋流扩散、上游排污影响下游国家、海洋塑料与石油污染跨海迁移' } :
        { air: true, name: '大气环流输送', ex: '二氧化硫、氮氧化物随西风形成跨境酸雨（北欧酸雨、东亚跨境雾霾）、沙尘跨国传输' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('污染物跨境转移：' + c.name, c.ex);
      s += B(36, 70, 468, 160, c.air ? '#eaf4ff' : '#d9ecff', '#c3cad6', 1.2, 5);
      s += B(60, 140, 110, 70, '#e9dfc9', BROWN, 1.2, 4) + T(115, 178, '排放源区', BROWN, 10.5, 800, 'middle');
      s += B(370, 140, 110, 70, '#fdeaea', RED, 1.2, 4) + T(425, 178, '受影响区', RED, 10.5, 800, 'middle');
      if (c.air) {
        for (var k = 0; k < 3; k++) s += AR(180, 110 + k * 26, 360, 102 + k * 26, ORANGE, 2.2);
        s += T(270, 94, '盛行风 / 气团运送', ORANGE, 10, 800, 'middle');
      } else {
        for (var j = 0; j < 3; j++) s += AR(180, 146 + j * 22, 360, 150 + j * 22, BLUE, 2.6);
        s += T(270, 132, '洋流 / 河流搬运扩散', BLUE, 10, 800, 'middle');
      }
      s += NOTE(36, 244, 468, 66, [
        ['典型案例', c.ex, BLUE, 10],
        ['治理途径', '源头减排、跨境监测与信息共享、国际公约与协同治理', GREEN, 10],
        ['易错', '污染物可借大气与水体远距离迁移，污染没有国界，单国治理难以根治', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['输送方式', '' + c.name + ''], ['典型案例', c.ex],
        ['主要途径', '大气环流（酸雨、沙尘、雾霾）、洋流与河流（核污染、石油、塑料、上游排污）、废弃物贸易转移'],
        ['易错', '环境问题具有全球性，需通过国际合作（监测、公约、技术）共同应对']]);
    }
  });

  /* s73 自然保护区功能 */
  GE({
    id: 'geo-s73', title: '自然保护区功能分区',
    match: ['自然保护区', '核心区', '缓冲区', '实验区', '生物多样性保护'],
    formula: '自然保护区分核心区（严格保护、禁止进入）、缓冲区（只允许科研观测）、实验区（可开展科普与可持续活动）',
    hint: '点选「功能区」，看允许的人类活动强度；易错：核心区严禁任何生产与旅游活动。',
    params: [{ key: 'k', label: '功能区', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['核心区', '缓冲区', '实验区'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '核心区', allow: '严禁任何生产建设与旅游活动，保持原生状态', col: RED },
        { name: '缓冲区', allow: '只准科学研究与观测，禁止生产与旅游', col: ORANGE },
        { name: '实验区', allow: '可开展科学试验、科普教育、生态旅游与可持续利用', col: GREEN }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('自然保护区功能分区（圈层结构）', c.name + '：' + c.allow);
      var cols = ['#fdeaea', '#fff2d8', '#e6f2df'], st = [RED, ORANGE, GREEN];
      [130, 95, 58].forEach(function (r, i) {
        s += C(165, 160, r, cols[i], i === k ? ORANGE : st[i], i === k ? 3 : 1.4);
      });
      s += T(165, 164, '核心区', RED, 10, 800, 'middle');
      s += T(165, 122, '缓冲区', ORANGE, 9, 800, 'middle');
      s += T(165, 84, '实验区', GREEN, 9, 800, 'middle');
      s += NOTE(310, 70, 216, 180, [
        ['当前分区', c.name, c.col, 11.5],
        ['允许活动', c.allow, BLUE, 10],
        ['设立意义', '保护珍稀濒危物种、典型生态系统与生物多样性、科研与科普基地', GREEN, 10],
        ['易错', '核心区绝对禁止旅游与生产；示范区/实验区才可开展限定科普活动', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前分区', '' + c.name + '：' + c.allow],
        ['三区对比', '核心区（严禁进入）→ 缓冲区（仅科研观测）→ 实验区（科普、试验、可持续利用）'],
        ['设立目的', '保护代表性自然生态系统、珍稀濒危野生动植物与自然遗迹'],
        ['易错', '建立自然保护区属于就地保护，是保护生物多样性最有效的措施']]);
    }
  });

  /* s74 耕地保护与粮食安全 */
  GE({
    id: 'geo-s74', title: '耕地保护与粮食安全',
    match: ['耕地红线', '粮食安全', '18亿亩', '高标准农田', '耕地占补平衡'],
    formula: '守住耕地红线、建设高标准农田、科技增产与减损，是保障粮食安全的基础',
    hint: '调「单产提升」与「耕地保护率」，看粮食总产指数；易错：粮食安全不能只靠扩大耕地，须靠科技与保护并重。',
    params: [
      { key: 'land', label: '耕地保护率 (%)', min: 70, max: 100, step: 5, def: 90 },
      { key: 'tech', label: '单产提升 (%)', min: 0, max: 50, step: 5, def: 20 }
    ],
    calc: function (v) {
      var out = v.land * (1 + v.tech / 100);
      return { land: v.land, tech: v.tech, out: out };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('耕地保护与粮食安全', '守住 18 亿亩耕地红线 + 高标准农田 + 良种与农技 + 减少损耗');
      s += B(46, 84, 200, 130, '#f7f9fc', '#c3cad6', 1.2, 6) + T(146, 104, '耕地保护率', GRAY, 10.5, 800, 'middle');
      s += B(80, 196 - c.land * 0.9, 132, c.land * 0.9, '#e6f2df', GREEN, 1.2, 0);
      s += T(146, 188 - c.land * 0.9, c.land + '%', GREEN, 11, 800, 'middle');
      s += B(294, 84, 200, 130, '#f7f9fc', '#c3cad6', 1.2, 6) + T(394, 104, '粮食总产指数', GRAY, 10.5, 800, 'middle');
      s += B(328, 196 - clamp(c.out, 60, 150), 132, clamp(c.out, 60, 150), '#f2dfba', GOLD, 1.2, 0);
      s += T(394, 188 - clamp(c.out, 60, 150), n(c.out, 0), ORANGE, 11, 800, 'middle');
      s += NOTE(36, 232, 468, 78, [
        ['当前组合', '耕地保护 ' + c.land + '% + 单产提升 ' + c.tech + '% → 总产指数 ' + n(c.out, 0), ORANGE, 11],
        ['政策措施', '18 亿亩耕地红线、占补平衡、高标准农田、良种与节水灌溉、机械化和减损', GREEN, 10],
        ['易错', '保障粮食安全要保数量、提质量、靠科技，并非单纯开垦更多耕地（生态代价大）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['耕地保护率 / 单产提升', '' + c.land + '% / +' + c.tech + '% → 粮食总产指数 ' + n(c.out, 0)],
        ['基本国策', '十分珍惜、合理利用土地和切实保护耕地，守住 18 亿亩耕地红线'],
        ['保障路径', '耕地数量与质量保护（高标准农田）+ 科技良种与机械化 + 减少产后损耗 + 储备调节'],
        ['易错', '提高粮食产量主要靠单产提升与耕地质量，盲目开垦易造成生态破坏']]);
    }
  });

  /* s75 海洋空间资源开发 */
  GE({
    id: 'geo-s75', title: '海洋空间资源开发',
    match: ['海洋空间', '海上风能', '港口', '海底管线', '海洋牧场', '填海造陆'],
    formula: '海洋空间利用包括海上（航运、风电、旅游）、海中和海底（养殖、矿产、管线、通信电缆）多层次开发',
    hint: '点选「开发层次」，看利用方式与生态约束；易错：海洋开发须兼顾生态承载力与海洋权益。',
    params: [{ key: 'k', label: '开发层次', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['海面及上空', '水体中层', '海底'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '海面及上空', use: '港口航运、海上风电、海上机场、滨海旅游、填海造陆', note: '受风浪、台风影响大；注意海岸带生态与航道安全' },
        { name: '水体中层', use: '海洋牧场与网箱养殖、海水淡化、温差发电、海洋药物', note: '受洋流、水温、盐度影响；防止养殖污染与外来种' },
        { name: '海底', use: '海底油气、可燃冰、锰结核、海底隧道、跨海管线与光缆', note: '技术难度与成本高；须防泄漏污染与海底生态破坏' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('海洋空间立体开发：' + c.name, c.use);
      s += B(36, 68, 468, 160, '#eaf4ff', BLUE, 1.2, 5);
      s += L(36, 112, 504, 112, BLUE, 2);
      s += B(36, 158, 468, 70, '#d9ecff', 'none', 0, 0);
      s += B(36, 196, 468, 32, '#e9dfc9', BROWN, 1, 0);
      if (k === 0) {
        s += B(140, 84, 60, 26, '#f7f9fc', ORANGE, 1.4, 2) + T(170, 101, '风电', ORANGE, 9.5, 800, 'middle');
        s += B(320, 84, 90, 26, '#f7f9fc', BLUE, 1.4, 2) + T(365, 101, '港口/船舶', BLUE, 9.5, 800, 'middle');
      } else if (k === 1) {
        s += EL(220, 146, 40, 16, '#e6f2df', GREEN, 1.4) + T(220, 150, '海洋牧场', GREEN, 9.5, 800, 'middle');
        s += B(350, 134, 80, 26, '#f7f9fc', TEAL, 1.4, 3) + T(390, 151, '海水淡化', TEAL, 9.5, 800, 'middle');
      } else {
        s += C(180, 180, 16, '#fdeaea', RED, 1.4) + T(180, 184, '油气', RED, 9, 800, 'middle');
        s += L(220, 182, 440, 182, ORANGE, 3) + T(330, 174, '海底管线/光缆', ORANGE, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['开发方式', c.use, ORANGE, 10], ['生态约束', c.note, GREEN, 10],
        ['易错', '海洋开发须立体、综合利用并保护海洋生态，兼顾国家海洋权益与国际法', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['开发层次', '' + c.name + '：' + c.use], ['注意问题', c.note],
        ['海洋资源', '空间、生物、矿产（油气、可燃冰、锰结核）、化学（盐、镁、溴）、能源（潮汐、波浪、温差、风电）'],
        ['易错', '海洋空间开发成本高、风险大（台风、腐蚀、深海压力），须兼顾生态保护与海洋权益']]);
    }
  });

  /* s76 区域协调发展 */
  GE({
    id: 'geo-s76', title: '区域协调发展',
    match: ['区域协调发展', '东中西部', '要素流动', '优势互补', '共同富裕'],
    formula: '通过产业转移、基础设施互联、公共服务均等化与生态补偿，实现区域优势互补、协调发展',
    hint: '调「要素流动强度」，看区域差距变化；易错：协调发展不是「平均发展」，而是发挥各地比较优势。',
    params: [{ key: 'f', label: '要素流动与协作强度', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { f: v.f, gap: Math.round(100 - v.f * 0.65) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('区域协调发展：优势互补、要素流动', '资金 · 技术 · 人才 · 产业 · 资源 双向流动，缩小发展差距');
      s += B(40, 86, 130, 96, '#dbeaff', BLUE, 1.5, 7) + T(105, 118, '东部沿海', BLUE, 11, 800, 'middle') + T(105, 146, '资金/技术/产业', GRAY, 9, 700, 'middle');
      s += B(205, 86, 130, 96, '#ffe6c8', ORANGE, 1.5, 7) + T(270, 118, '中部地区', ORANGE, 11, 800, 'middle') + T(270, 146, '承接/制造', GRAY, 9, 700, 'middle');
      s += B(370, 86, 130, 96, '#e6f2df', GREEN, 1.5, 7) + T(435, 118, '西部地区', GREEN, 11, 800, 'middle') + T(435, 146, '资源/生态/市场', GRAY, 9, 700, 'middle');
      s += AR(175, 134, 200, 134, BLUE, 2 + c.f / 40) + AR(340, 134, 365, 134, BLUE, 2 + c.f / 40);
      s += AR(200, 164, 175, 164, GREEN, 1.5 + c.f / 60) + AR(365, 164, 340, 164, GREEN, 1.5 + c.f / 60);
      s += NOTE(36, 216, 468, 94, [
        ['协作强度', c.f + '% → 区域发展差距指数约 ' + c.gap, ORANGE, 11.5],
        ['主要举措', '产业转移与承接、交通与信息基础设施互联、公共服务均等化、对口支援与生态补偿', BLUE, 10],
        ['易错', '协调发展≠平均发展，而是依据各地比较优势分工协作（如西部生态屏障、东部创新高地）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['协作强度', '' + c.f + '%，区域差距指数约 ' + c.gap],
        ['核心机制', '产业梯度转移、基础设施互联互通、要素双向流动、公共服务均等化、生态补偿'],
        ['战略', '西部大开发、东北振兴、中部崛起、东部率先发展、京津冀协同、粤港澳大湾区、长三角一体化'],
        ['易错', '协调发展强调优势互补而非「削峰填谷式平均主义」']]);
    }
  });

  /* s77 产业结构升级 */
  GE({
    id: 'geo-s77', title: '产业结构升级',
    match: ['产业结构', '三次产业', '产业升级', '配第克拉克定理'],
    formula: '随经济发展，第一产业比重下降，第二产业先升后降，第三产业比重持续上升并成为主导',
    hint: '调「发展阶段」，看三次产业比重变化；易错：比重下降不等于第一产业产值下降。',
    params: [{ key: 's', label: '发展阶段', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['初期', '工业化前期', '工业化中期', '后工业化', '发达阶段'][Math.round(v)]; } }],
    calc: function (v) {
      var arr = [[60, 20, 20], [40, 35, 25], [20, 45, 35], [10, 35, 55], [5, 25, 70]];
      var q = arr[Math.round(clamp(v.s, 0, 4))];
      return { stage: ['初期', '工业化前期', '工业化中期', '后工业化', '发达阶段'][Math.round(clamp(v.s, 0, 4))], a: q[0], b: q[1], c: q[2] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('产业结构升级：三次产业比重演变', c.stage + '：第一 ' + c.a + '% · 第二 ' + c.b + '% · 第三 ' + c.c + '%');
      var x = 60, y = 86, w = 200, h = 130, acc = 0;
      [[c.a, '#d8efd2', GREEN, '一产'], [c.b, '#ffe6c8', ORANGE, '二产'], [c.c, '#dbeaff', BLUE, '三产']].forEach(function (q) {
        var hh = q[0] / 100 * h;
        s += B(x, y + acc, w, hh, q[1], q[2], 1, 0);
        s += T(x + w / 2, y + acc + hh / 2 + 4, q[3] + ' ' + q[0] + '%', q[2], 10.5, 800, 'middle');
        acc += hh;
      });
      var stages = [[60, 20, 20], [40, 35, 25], [20, 45, 35], [10, 35, 55], [5, 25, 70]];
      for (var k = 0; k < 5; k++) {
        var bx = 300 + k * 40, acc2 = 0;
        stages[k].forEach(function (val, i) {
          var hh = val / 100 * 120;
          s += B(bx, y + 10 + acc2, 30, hh, ['#d8efd2', '#ffe6c8', '#dbeaff'][i], 'none', 0, 0);
          acc2 += hh;
        });
        if (k === Math.round(clamp(v.s, 0, 4))) s += B(bx - 3, y + 7, 36, 126, 'none', RED, 2, 0);
      }
      s += NOTE(36, 236, 468, 74, [
        ['演进规律', '第一产业比重持续下降；第二产业先升后降；第三产业持续上升并逐渐占主导', ORANGE, 10.5],
        ['易错', '第一产业比重下降≠产值下降（总产值增长更快）；产业升级靠技术创新与劳动生产率提升', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['发展阶段', '' + c.stage + '：第一产业 ' + c.a + '%、第二产业 ' + c.b + '%、第三产业 ' + c.c + '%'],
        ['一般规律', '随人均收入提高：第一产业比重下降 → 第二产业先升后降 → 第三产业持续上升'],
        ['升级路径', '改造传统农业、发展高端制造与战略性新兴产业、壮大现代服务业与数字经济'],
        ['易错', '比重下降不代表产值减少；判断产业升级更看劳动生产率与附加值']]);
    }
  });

  /* s78 国际合作 */
  GE({
    id: 'geo-s78', title: '国际合作与全球治理',
    match: ['国际合作', '一带一路', '全球化', '全球治理', '人类命运共同体'],
    formula: '各国依托比较优势开展贸易、投资、技术、气候与公共卫生合作，实现互利共赢',
    hint: '点选「合作领域」，看合作内容与意义；易错：合作与竞争并存，需遵循平等互利与规则。',
    params: [{ key: 'k', label: '合作领域', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['贸易与投资', '基础设施联通', '气候变化', '公共卫生'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '贸易与投资', ex: 'WTO 多边贸易、区域自贸协定、产业链全球分工', mean: '发挥各国比较优势，提高资源配置效率，降低生产成本' },
        { name: '基础设施联通', ex: '「一带一路」中欧班列、港口与能源通道互联', mean: '降低物流成本、打通内陆发展瓶颈、促进沿线经贸与就业' },
        { name: '气候变化', ex: '《巴黎协定》、碳减排与碳市场合作、清洁能源技术共享', mean: '全球性问题须共同减排、资金与技术支持发展中国家' },
        { name: '公共卫生', ex: '传染病联防联控、疫苗与医疗物资协作、WHO 协调', mean: '疾病无国界，信息共享与能力建设共同守护全球健康' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('国际合作与全球治理：' + c.name, c.ex);
      [[110, 110, '亚洲'], [270, 95, '欧洲'], [430, 120, '美洲'], [165, 205, '非洲'], [365, 205, '大洋洲']].forEach(function (q) {
        s += C(q[0], q[1], 28, '#f7f9fc', BLUE, 1.6) + T(q[0], q[1] + 4, q[2], BLUE, 10, 800, 'middle');
      });
      s += AR(140, 116, 240, 100, ORANGE, 2) + AR(300, 100, 400, 116, ORANGE, 2);
      s += AR(400, 135, 390, 185, ORANGE, 2) + AR(330, 195, 195, 200, ORANGE, 2);
      s += AR(138, 190, 118, 140, ORANGE, 2) + AR(125, 118, 130, 180, ORANGE, 1.4, true);
      s += NOTE(36, 244, 468, 66, [
        ['合作内容', c.ex, BLUE, 10], ['意义', c.mean, GREEN, 10],
        ['易错', '国际合作的地理基础是各国资源、市场与技术互补；竞争与合作并存，须平等互利', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['合作领域', '' + c.name + '：' + c.ex], ['意义', c.mean],
        ['地理基础', '各国自然条件、资源禀赋、劳动力、市场与技术差异形成比较优势与互补性'],
        ['易错', '全球化伴随竞争与利益分配不均，国际合作需遵循平等互利、合作共赢与多边规则']]);
    }
  });

  /* s79 台风路径 */
  GE({
    id: 'geo-s79', title: '台风路径与影响',
    match: ['台风路径', '台风移动方向', '副热带高压', '台风登陆'],
    formula: '西北太平洋台风多向西或西北移动，受副热带高压南侧偏东气流引导，登陆后因摩擦与水汽减少而减弱',
    hint: '调「副高强弱」，看台风路径西移或转向；易错：台风登陆后减弱，但强降雨与风暴潮仍可致灾。',
    params: [{ key: 'h', label: '副热带高压强度', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) {
      return { h: v.h, path: v.h >= 50 ? '偏西路径（登陆华南/东南沿海）' : '转向路径（先西北后转向东北）',
        landfall: v.h >= 50 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('台风路径受副热带高压引导', c.path);
      s += B(36, 70, 468, 162, '#eaf4ff', BLUE, 1.2, 5);
      s += EL(380, 90, 90, 22, 'rgba(232,89,42,.18)', ORANGE, 1.4, true) + T(380, 94, '副热带高压', ORANGE, 10, 800, 'middle');
      var pts = c.landfall ? [[450, 116], [390, 130], [320, 148], [250, 168], [180, 190]] :
        [[450, 116], [395, 128], [340, 142], [330, 112], [370, 82]];
      s += curve(pts, RED, 3);
      pts.forEach(function (p, i) { s += C(p[0], p[1], 5 - i * 0.4, RED, '#fff', 1); });
      if (c.landfall) s += T(105, 212, '东南沿海登陆 → 减弱', RED, 10, 800);
      else s += T(240, 76, '转向东北 → 影响日本/朝鲜半岛', RED, 10, 800);
      s += NOTE(36, 246, 468, 64, [
        ['副高强度', c.h + ' → ' + c.path, ORANGE, 11],
        ['易错', '台风由副高南侧偏东气流引导向西/西北移动；登陆后减弱但暴雨、狂风、风暴潮危害仍大', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['副热带高压强度', '' + c.h + ' → ' + c.path],
        ['引导机制', '台风位于副热带高压南侧时受偏东气流引导向西/西北移动；副高东退则台风转向东北'],
        ['灾害', '狂风、暴雨、风暴潮；登陆后因摩擦增大与水汽供应减少而逐渐减弱'],
        ['易错', '台风有利有弊：可缓解伏旱与带来降水，但强台风是气象灾害']]);
    }
  });

  /* s80 洪涝形成 */
  GE({
    id: 'geo-s80', title: '洪涝形成过程',
    match: ['洪涝', '洪水', '内涝', '汇流', '水位上涨'],
    formula: '强降水或融雪使径流激增，超过河道排泄能力或排水系统能力，造成漫溢与淹没',
    hint: '调「降水量」与「排水能力」，看水位与淹没范围；易错：洪涝既与来水多有关，也与排水不畅有关。',
    params: [
      { key: 'rain', label: '降雨强度', min: 20, max: 100, step: 10, def: 80 },
      { key: 'drain', label: '排涝能力', min: 20, max: 100, step: 10, def: 50 }
    ],
    calc: function (v) {
      var level = clamp((v.rain - v.drain) * 0.9, 0, 80);
      return { rain: v.rain, drain: v.drain, level: level, risk: level > 35 ? '严重洪涝' : level > 10 ? '轻度积水' : '安全' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('洪涝形成：来水量 > 排水能力', c.rain + ' 降雨 vs ' + c.drain + ' 排涝 → ' + c.risk);
      var wy = 205 - c.level;
      s += B(36, 68, 468, 160, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += POLY([[36, 178], [160, 178], [210, 222], [420, 222], [420, 178], [504, 178], [504, 228], [36, 228]], '#e9dfc9', BROWN, 1.3);
      s += B(210, wy, 210, 222 - wy, '#9cc7f5', BLUE, 1, 0);
      s += L(36, 178, 504, 178, ORANGE, 1.4, true) + T(44, 172, '警戒水位', ORANGE, 9, 700);
      for (var k = 0; k < Math.round(c.rain / 12); k++) s += L(100 + k * 26, 78, 94 + k * 26, 104, BLUE, 1.6);
      s += AR(380, 190, 440, 190, TEAL, 2.2) + T(410, 180, '排涝', TEAL, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['水位超警戒', '约 ' + n(c.level, 0) + ' → ' + c.risk, ORANGE, 11.5],
        ['成因', '自然：暴雨集中、融雪、河道弯曲淤积、地势低洼；人为：植被破坏、围湖造田、城市硬化与排水不足', GRAY, 9.8],
        ['易错', '洪涝＝来水超过排泄能力；城市内涝还与硬化地面下渗减少、排水管网能力不足有关', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['降雨 / 排涝', '' + c.rain + ' / ' + c.drain + ' → 水位超警戒约 ' + n(c.level, 0) + '，风险：' + c.risk],
        ['自然原因', '降水集中且强度大、冰雪融水、地势低平排水不畅、河道淤积或弯曲'],
        ['人为原因', '上游植被破坏（涵养水源能力下降）、围湖造田（调蓄减弱）、城市硬化与排水设施不足'],
        ['易错', '洪涝取决于来水与排水的对比；上游植树造林、中游退田还湖、下游疏浚河道均可防洪']]);
    }
  });

  /* s81 地震波传播 */
  GE({
    id: 'geo-s81', title: '地震波传播与地球内部圈层',
    match: ['地震波', 'P波', 'S波', '莫霍面', '古登堡面', '地球内部圈层'],
    formula: '纵波 P 传播快、固液气均可通过；横波 S 较慢、只能通过固体；在 2900 km 古登堡面 S 波消失、P 波骤减',
    hint: '调「传播时间」，看 P 波与 S 波波前差异；易错：S 波不能通过外核（液态），证明外核为液态。',
    params: [{ key: 't', label: '传播时间 (min)', min: 2, max: 14, step: 1, def: 8 }],
    calc: function (v) {
      return { t: v.t, p: clamp(v.t * 8, 10, 110), s: clamp(v.t * 4.5, 6, 62) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('地震波：P 波（纵波）与 S 波（横波）', 'P 波快、可通过固液气；S 波慢、仅通过固体；古登堡面（2900 km）S 波消失');
      var cx = 155, cy = 165, R = 92;
      s += C(cx, cy, R, '#f7f9fc', GRAY, 1.5);
      s += C(cx, cy, R * 0.55, '#dbeaff', BLUE, 1.2);
      s += C(cx, cy, R * 0.22, '#e9dfc9', ORANGE, 1.2);
      s += AR(36, 165, 36 + c.p * 1.9, 165, RED, 2.6) + T(44, 152, 'P 波（快）', RED, 9.8, 800);
      s += AR(36, 185, 36 + c.s * 1.9, 185, BLUE, 2.6) + T(44, 204, 'S 波（慢，仅固体）', BLUE, 9.8, 800);
      s += NOTE(300, 70, 226, 180, [
        ['传播时间', c.t + ' min', ORANGE, 11.5],
        ['P 波波前', c.p + '（相对距离）；S 波 ' + c.s, BLUE, 10.5],
        ['莫霍面（约 33 km）', '波速突然增加 → 地壳/地幔分界', GREEN, 10],
        ['古登堡面（2900 km）', 'S 波消失、P 波骤降 → 外核为液态', RED, 10],
        ['易错', '先感到上下颠簸（P 波），后感到左右摇晃（S 波）', ORANGE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['传播时间', '' + c.t + ' min：P 波波前 ' + c.p + '，S 波波前 ' + c.s + '（P 波始终领先）'],
        ['P 波（纵波）', '速度快，可通过固体、液体、气体，引起地面上下颠簸'],
        ['S 波（横波）', '速度较慢，只能通过固体，引起地面左右摇晃'],
        ['地球内部证据', '33 km 莫霍面波速突增；2900 km 古登堡面 S 波完全消失，证明外核呈液态']]);
    }
  });

  /* s82 滑坡泥石流 */
  GE({
    id: 'geo-s82', title: '滑坡与泥石流',
    match: ['滑坡', '泥石流', '地质灾害', '坡体失稳', '沟谷'],
    formula: '滑坡：斜坡岩土体沿滑动面整体下滑；泥石流：山区沟谷中由暴雨/冰雪融水激发的含大量泥沙石块的特殊洪流',
    hint: '切「灾害类型」并调「降水量」，看运动路径与触发条件；易错：泥石流必须有充足松散物质＋陡峻沟谷＋短时水源。',
    params: [
      { key: 'kind', label: '灾害类型', type: 'toggle', def: 0, options: ['滑坡', '泥石流'] },
      { key: 'rain', label: '短时降水量', min: 10, max: 100, step: 10, def: 70 }
    ],
    calc: function (v) {
      return { slide: !v.kind, rain: v.rain, risk: v.rain > 60 ? '高发' : v.rain > 30 ? '中等' : '较低' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD(c.slide ? '滑坡：坡体沿滑动面整体下滑' : '泥石流：沟谷中的固液混合洪流', '降水 ' + c.rain + ' → 风险' + c.risk);
      s += POLY([[36, 92], [200, 92], [330, 198], [504, 198], [504, 226], [36, 226]], '#d8efd2', GREEN, 1.5);
      if (c.slide) {
        s += PATH('M 190 100 Q 240 145 320 196', 'none', RED, 2, true);
        s += POLY([[200, 92], [265, 130], [245, 162], [180, 122]], '#e8d3a8', BROWN, 1.5);
        s += AR(220, 118, 300, 184, RED, 2.6);
        s += T(110, 130, '滑动面', RED, 10, 800);
      } else {
        s += PATH('M 200 96 Q 270 138 330 198 Q 420 206 504 214', 'none', BLUE, 3 + c.rain / 30);
        for (var k = 0; k < Math.round(c.rain / 10); k++) s += C(250 + k * 26, 130 + k * 10, 4, BROWN, 'none', 0);
        s += AR(220, 108, 320, 190, ORANGE, 2.4) + T(90, 130, '陡峻沟谷＋松散物质', ORANGE, 10, 800);
      }
      s += NOTE(36, 240, 468, 70, [
        ['风险等级', c.risk + '（短时降水 ' + c.rain + '）', ORANGE, 11],
        ['形成条件', '陡坡/陡沟 + 松散破碎物质 + 短时强降水或冰雪融水 + 植被破坏', GREEN, 10],
        ['易错', '避灾要向垂直于河谷/滑动方向的两侧高处跑，不能顺沟或沿坡向下跑', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['灾害类型', '' + (c.slide ? '滑坡' : '泥石流') + '，短时降水 ' + c.rain + ' → 风险' + c.risk],
        ['滑坡', '斜坡上的岩土体沿一定滑动面整体下滑（坡陡、岩土松散、降水润滑、地震触发）'],
        ['泥石流', '山区沟谷中由暴雨或冰雪融水激发，含大量泥沙石块的特殊洪流'],
        ['避险', '向垂直于沟谷/滑坡方向的两侧高地撤离；植树种草、护坡与排水工程可防治']]);
    }
  });

  /* s83 地理信息技术应用 */
  GE({
    id: 'geo-s83', title: '地理信息技术（3S）应用',
    match: ['RS', 'GIS', 'GPS', '北斗', '遥感', '地理信息系统', '全球定位系统', '3S技术'],
    formula: 'RS 获取影像（看「面」）、GNSS/GPS/北斗定位导航（定「点」）、GIS 分析处理与图层叠加（管「系统」）',
    hint: '点选「技术」，看核心功能与典型应用；易错：定位用 GNSS/GPS，灾害监测用 RS，选址分析用 GIS。',
    params: [{ key: 'k', label: '技术', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['RS 遥感', 'GNSS 定位导航', 'GIS 地理信息系统'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: 'RS 遥感', key: '获取地表影像（"看"）', use: '资源调查、农作物估产、森林/水体监测、灾害（台风、森林火灾、洪涝）动态监测', icon: '卫星' },
        { name: 'GNSS 全球卫星导航', key: '定位、导航、授时（"定"）', use: '车辆导航、精准农业、无人机测绘、地壳形变与滑坡位移监测、应急救援定位', icon: '定位' },
        { name: 'GIS 地理信息系统', key: '存储、查询、叠加分析与制图（"算"）', use: '城市选址、交通选线、灾害风险评估、资源管理、疫情与人口空间分析', icon: '图层' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('3S 技术分工与协同', c.name + '：' + c.key);
      s += B(36, 70, 468, 160, '#f7f9fc', '#c3cad6', 1.2, 5);
      if (k === 0) {
        s += C(150, 128, 18, '#dbeaff', BLUE, 1.6) + T(150, 132, '卫星', BLUE, 9.5, 800, 'middle');
        s += AR(168, 140, 300, 182, ORANGE, 2.4) + T(228, 150, '电磁波/影像', ORANGE, 9.5, 800, 'middle');
        s += B(300, 170, 150, 44, '#e6f2df', GREEN, 1.4, 4) + T(375, 196, '地表/植被/水体', GREEN, 10, 800, 'middle');
      } else if (k === 1) {
        s += C(270, 150, 60, 'none', BLUE, 1.4, true) + C(270, 150, 30, 'none', BLUE, 1.2, true);
        s += L(270, 150, 270, 84, BLUE, 1.4) + C(270, 150, 5, RED, '#fff', 1.2);
        [[150, 100], [390, 100], [150, 200], [390, 200]].forEach(function (q) { s += C(q[0], q[1], 11, '#ffe6c8', ORANGE, 1.4); });
        s += L(270, 150, 150, 100, ORANGE, 1.2, true) + L(270, 150, 390, 100, ORANGE, 1.2, true);
        s += L(270, 150, 150, 200, ORANGE, 1.2, true) + L(270, 150, 390, 200, ORANGE, 1.2, true);
        s += T(270, 218, '至少 4 颗卫星解算三维坐标', BLUE, 9.8, 800, 'middle');
      } else {
        [[110, 105, '#d8efd2', '地形'], [210, 105, '#dbeaff', '水系'], [310, 105, '#ffe6c8', '交通'], [160, 185, '#fdeaea', '人口'], [350, 185, '#e4dcff', '用地']].forEach(function (q, i) {
          s += B(q[0], q[1], 80, 46, q[2], GRAY, 1.1, 4) + T(q[0] + 40, q[1] + 28, q[3], GRAY, 10, 800, 'middle');
        });
        s += AR(200, 152, 290, 152, ORANGE, 2.4) + T(245, 142, '图层叠加分析', ORANGE, 9.5, 800, 'middle');
      }
      s += NOTE(36, 242, 468, 68, [
        ['核心功能', c.key, ORANGE, 11], ['典型应用', c.use, BLUE, 9.8],
        ['易错', 'RS 是获取信息（遥感影像），GNSS 负责定位，GIS 负责分析处理；三者常协同使用', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['技术', '' + c.name + '：' + c.key], ['典型应用', c.use],
        ['3S 分工', 'RS（遥感，获取面状影像）＋ GNSS/GPS/北斗（定位点状坐标）＋ GIS（图层叠加、查询与空间分析）'],
        ['易错', '「监测台风/森林火灾/洪涝范围」用 RS；「车辆导航/精准定位」用 GNSS；「选址分析/灾害评估」用 GIS']]);
    }
  });


  /* ====================================================================
     生物专用绘图 helper
     ==================================================================== */
  function FBOX(x, y, w, h, title, sub, col, hi) {
    var c = col || BLUE;
    return B(x, y, w, h, hi ? '#ffe6c8' : '#f7f9fc', hi ? ORANGE : c, hi ? 2.4 : 1.4, 6) +
      T(x + w / 2, y + (sub ? h / 2 - 3 : h / 2 + 4), title, hi ? ORANGE : c, 10.8, 800, 'middle') +
      (sub ? T(x + w / 2, y + h / 2 + 13, sub, GRAY, 9.2, 600, 'middle') : '');
  }
  /* 流程链：nodes = [{t,s,c}] */
  function CHAIN(nodes, active, y) {
    var yy = y || 145, n = nodes.length, w = clamp(440 / n - 14, 54, 118), gap = (468 - n * w) / Math.max(1, n - 1);
    var s = '', i, x;
    for (i = 0; i < n; i++) {
      x = 36 + i * (w + gap);
      s += FBOX(x, yy - 30, w, 60, nodes[i].t, nodes[i].s, nodes[i].c || BLUE, active === i);
      if (i < n - 1) s += AR(x + w + 2, yy, x + w + gap - 2, yy, ORANGE, 2.2);
    }
    return s;
  }
  /* 双螺旋 */
  function HELIX(x, y, len, turns, amp, shift) {
    var s = '', k, t, a, pts1 = [], pts2 = [], links = [];
    for (k = 0; k <= 60; k++) {
      t = k / 60; a = t * turns * TAU + (shift || 0);
      var px = x + t * len, y1 = y + Math.sin(a) * amp, y2 = y - Math.sin(a) * amp;
      pts1.push([px, y1]); pts2.push([px, y2]);
      if (k % 4 === 0 && Math.abs(Math.cos(a)) < 0.85) links.push([px, y1, y2]);
    }
    links.forEach(function (q) { s += L(q[0], q[1], q[0], q[2], '#c3cad6', 1.2, true); });
    s += curve(pts1, BLUE, 2.6) + curve(pts2, RED, 2.6);
    return s;
  }
  /* 孟德尔棋盘格 */
  function PUNNET(g1, g2, dom) {
    var alleles1 = g1.split(''), alleles2 = g2.split(''), s = '', i, j;
    var x0 = 130, y0 = 100, cw = 74, ch = 46;
    for (i = 0; i < 2; i++) s += T(x0 + cw * (i + 0.5), y0 - 10, alleles1[i], BLUE, 12, 800, 'middle');
    for (j = 0; j < 2; j++) s += T(x0 - 14, y0 + ch * (j + 0.5), alleles2[j], BLUE, 12, 800, 'middle');
    for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) {
      var pair = (alleles1[i] + alleles2[j]).split('').sort().reverse().join('');
      var pure = alleles1[i] === alleles2[j];
      s += B(x0 + i * cw, y0 + j * ch, cw, ch, pair.indexOf(dom) >= 0 ? '#ffe6c8' : '#dbeaff', ORANGE, 1.2, 3);
      s += T(x0 + cw * (i + 0.5), y0 + ch * (j + 0.5) + 4, pair, ORANGE, 12, 800, 'middle');
    }
    return s;
  }
  /* 人体轮廓简图 */
  function BODY(cx, cy, k) {
    var q = k || 1;
    return C(cx, cy - 62 * q, 15 * q, '#f7f9fc', GRAY, 1.5) +
      PATH('M ' + (cx - 20 * q) + ' ' + (cy - 42 * q) + ' Q ' + cx + ' ' + (cy - 48 * q) + ' ' + (cx + 20 * q) + ' ' + (cy - 42 * q) +
        ' L ' + (cx + 16 * q) + ' ' + (cy + 18 * q) + ' L ' + (cx - 16 * q) + ' ' + (cy + 18 * q) + ' Z', '#f7f9fc', GRAY, 1.5) +
      L(cx - 8 * q, cy + 18 * q, cx - 10 * q, cy + 66 * q, GRAY, 2.4) +
      L(cx + 8 * q, cy + 18 * q, cx + 10 * q, cy + 66 * q, GRAY, 2.4) +
      L(cx - 18 * q, cy - 38 * q, cx - 30 * q, cy + 8 * q, GRAY, 2.4) +
      L(cx + 18 * q, cy - 38 * q, cx + 30 * q, cy + 8 * q, GRAY, 2.4);
  }

  /* ====================================================================
     三、初中生物（75 个）
     ==================================================================== */

  /* j01 显微镜操作 */
  BI({
    id: 'bio-j01', title: '显微镜操作',
    match: ['显微镜', '对光', '调焦', '物镜', '目镜', '反光镜'],
    formula: '取镜安放 → 对光（低倍镜＋大光圈＋反光镜）→ 放置玻片 → 调焦（先降镜筒侧视物镜，再升镜筒找像）→ 观察',
    hint: '调「放大倍数」与「操作步骤」，看镜筒升降与视野变化；易错：下降镜筒时必须从侧面看物镜，防止压碎玻片。',
    params: [
      { key: 'step', label: '操作步骤', min: 0, max: 4, step: 1, def: 2,
        display: function (v) { return ['取镜安放', '对光', '放片', '调焦', '观察'][Math.round(v)]; } },
      { key: 'mag', label: '总放大倍数 (×)', min: 40, max: 400, step: 40, def: 100 }
    ],
    calc: function (v) {
      return { step: Math.round(clamp(v.step, 0, 4)), mag: v.mag, field: n(400 / v.mag, 2),
        cellN: Math.max(1, Math.round(v.mag / 100)) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('显微镜操作：对光与调焦', '总放大倍数 = 目镜 × 物镜；倍数越大，视野越小、细胞越大、数目越少');
      /* 镜臂与镜筒 */
      s += PATH('M 150 92 Q 220 88 224 168 Q 224 212 196 226', 'none', GRAY, 8);
      s += B(108, 80, 34, 76, '#eef2f8', BLUE, 1.6, 3) + T(125, 74, '目镜', BLUE, 9, 800, 'middle');
      s += B(114, 156 - c.step * 3, 24, 26, '#dbeaff', BLUE, 1.4, 2);
      s += L(126, 182 - c.step * 3, 126, 198 - c.step * 3, GRAY, 3);
      s += B(70, 198, 154, 10, '#e9dfc9', BROWN, 1.2, 2) + T(78, 218, '载物台（放玻片）', BROWN, 9, 700);
      s += AR(126, 232, 126, 206, ORANGE, 2) + T(136, 228, '反光镜', ORANGE, 9, 700);
      if (c.step >= 3) s += AR(126, 156, 126, 178, RED, 2.4);
      /* 右侧视野 */
      s += C(390, 148, 66, '#f7f9fc', GRAY, 2) + T(390, 66, '视野（' + c.mag + '×）', BLUE, 10.5, 800, 'middle');
      for (var k = 0; k < Math.min(6, Math.max(1, Math.round(360 / c.mag))); k++) {
        s += EL(370 + (k % 3) * 22, 128 + Math.floor(k / 3) * 28, 8, 5, '#d8efd2', GREEN, 1);
      }
      s += NOTE(36, 244, 468, 66, [
        ['操作步骤', ['取镜安放', '对光', '放片', '调焦', '观察'][c.step] + '；总放大 ' + c.mag + '×', ORANGE, 11],
        ['视野中细胞', c.cellN + ' 个（相对），视野直径约 ' + c.field + '（相对）', BLUE, 10],
        ['易错', '下降镜筒时眼睛要<b>侧视物镜</b>；像为<b>倒像</b>（上下左右均颠倒），玻片上「上」字视野中呈「下」翻转', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前步骤', '<b>' + ['取镜安放', '对光', '放片', '调焦', '观察'][c.step] + '</b>；总放大 ' + c.mag + '×'],
        ['放大与视野', '放大倍数越大 → 视野范围越小（约 ' + c.field + ' 相对值）、细胞越大、数目越少、视野越暗'],
        ['对光', '转动转换器使<b>低倍物镜</b>对准通光孔，选大光圈，左眼注视目镜调反光镜至白亮视野'],
        ['易错', '下降镜筒须<b>从侧面看物镜</b>；显微镜成<b>倒立的像</b>，物像偏哪就往哪移玻片']]);
    }
  });

  /* j02 植物细胞结构 */
  BI({
    id: 'bio-j02', title: '植物细胞结构',
    match: ['植物细胞', '细胞壁', '叶绿体', '液泡', '细胞核'],
    formula: '植物细胞具有细胞壁、细胞膜、细胞质、细胞核、液泡，绿色部分还有叶绿体（动物细胞无壁、叶绿体和大液泡）',
    hint: '调「高亮结构」，逐一点亮细胞器；易错：不是所有植物细胞都有叶绿体（如根细胞无）。',
    params: [{ key: 'k', label: '高亮结构', min: 0, max: 5, step: 1, def: 2,
      display: function (v) { return ['细胞壁', '细胞膜', '细胞核', '液泡', '叶绿体', '细胞质'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '细胞壁', role: '全透性，保护和支持，维持细胞形态', c: BROWN },
        { name: '细胞膜', role: '紧贴细胞壁内侧，控制物质进出', c: BLUE },
        { name: '细胞核', role: '含遗传物质，是细胞生命活动的控制中心', c: PURPLE },
        { name: '液泡', role: '内含细胞液（溶解糖、色素等），调节细胞内环境', c: TEAL },
        { name: '叶绿体', role: '光合作用的场所（仅绿色部分细胞有）', c: GREEN },
        { name: '细胞质', role: '液态，细胞代谢的主要场所，可流动', c: ORANGE }
      ][Math.round(clamp(v.k, 0, 5))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 5)), s = HEAD('植物细胞结构（立体剖切）', c.name + '：' + c.role);
      var cx = 160, cy = 152, R = 80;
      s += cell3({ cx: cx, cy: cy, R: R, plant: true, vacuole: true,
        orgs: [
          { x: -0.52, y: 0.5, rx: 15, ry: 9, z: -0.4, fill: '#c6e8c0', stroke: k === 4 ? ORANGE : GREEN, label: '叶绿体', rot: -16 },
          { x: 0.5, y: -0.42, rx: 14, ry: 8, z: 0.3, fill: '#c6e8c0', stroke: k === 4 ? ORANGE : GREEN, label: '叶绿体', rot: 22 },
          { x: 0.42, y: 0.62, rx: 13, ry: 8, z: 0.6, fill: '#c6e8c0', stroke: k === 4 ? ORANGE : GREEN, label: '叶绿体', rot: -28 }
        ] });
      /* 高亮叠加：按选中结构描粗橙边 */
      if (k === 0) s += EL(cx, cy, R + 13, R + 6, 'none', ORANGE, 3.4);
      if (k === 1) s += EL(cx, cy, R + 4, R - 2, 'none', ORANGE, 3);
      if (k === 2) s += C(cx - R * 0.2, cy - R * 0.08, R * 0.3 + 3, 'none', ORANGE, 3);
      if (k === 3) s += EL(cx + R * 0.24, cy + R * 0.2, R * 0.32 + 3, R * 0.24 + 3, 'none', ORANGE, 3);
      if (k === 5) s += T(cx, cy + R * 0.72, '细胞质（代谢主要场所）', ORANGE, 10, 800, 'middle');
      s += NOTE(292, 68, 214, 162, [
        ['高亮：' + c.name, c.role, c.c, 10.2],
        ['植物细胞特有', '细胞壁、叶绿体（绿色部分）、大液泡', GREEN, 10],
        ['易错', '根尖细胞<b>无叶绿体</b>；细胞壁是全透性的，控制物质进出的是细胞膜', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['高亮结构', '<b>' + c.name + '</b>：' + c.role],
        ['基本结构', '细胞壁、细胞膜、细胞质、细胞核、液泡；绿色部分含叶绿体，线粒体提供能量'],
        ['与动物细胞区别', '植物细胞多<b>细胞壁、大液泡、叶绿体</b>（绿色部分）'],
        ['易错', '并非所有植物细胞都有叶绿体（如根细胞、洋葱鳞片叶内表皮细胞无叶绿体）']]);
    }
  });

  /* j03 动物细胞结构 */
  BI({
    id: 'bio-j03', title: '动物细胞结构',
    match: ['动物细胞', '细胞膜', '细胞质', '细胞核', '线粒体'],
    formula: '动物细胞基本结构：细胞膜、细胞质、细胞核、线粒体；无细胞壁、叶绿体和大液泡',
    hint: '调「高亮结构」，与植物细胞对比；易错：细胞膜控制物质进出，细胞核控制遗传与代谢。',
    params: [{ key: 'k', label: '高亮结构', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['细胞膜', '细胞质', '细胞核', '线粒体'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '细胞膜', role: '保护细胞、控制物质进出（选择透过性）', c: BLUE },
        { name: '细胞质', role: '细胞膜以内、细胞核以外的液态部分，代谢场所', c: ORANGE },
        { name: '细胞核', role: '含遗传物质 DNA，控制细胞生命活动与遗传', c: PURPLE },
        { name: '线粒体', role: '呼吸作用主要场所，为细胞生命活动提供能量', c: RED }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('动物细胞结构（立体剖切）', c.name + '：' + c.role);
      var cx = 160, cy = 152, R = 84;
      s += cell3({ cx: cx, cy: cy, R: R, plant: false,
        orgs: [
          { x: 0.48, y: 0.34, rx: 16, ry: 9, z: 0.5, fill: '#fdeaea', stroke: k === 3 ? ORANGE : RED, label: '线粒体', rot: 24 },
          { x: -0.5, y: 0.46, rx: 15, ry: 9, z: -0.3, fill: '#fdeaea', stroke: k === 3 ? ORANGE : RED, label: '线粒体', rot: -18 },
          { x: 0.52, y: -0.4, rx: 14, ry: 8, z: 0.2, fill: '#fdeaea', stroke: k === 3 ? ORANGE : RED, label: '线粒体', rot: 40 }
        ] });
      if (k === 0) s += C(cx, cy, R + 4, 'none', ORANGE, 3.4);
      if (k === 1) s += T(cx, cy + R * 0.7, '细胞质（代谢场所）', ORANGE, 10, 800, 'middle');
      if (k === 2) s += C(cx - R * 0.2, cy - R * 0.08, R * 0.3 + 3, 'none', ORANGE, 3);
      s += NOTE(290, 68, 216, 162, [
        ['高亮：' + c.name, c.role, c.c, 10.2],
        ['与植物细胞比', '无细胞壁、无叶绿体、无大液泡', BLUE, 10],
        ['易错', '细胞膜能<b>控制</b>物质进出，但控制是<b>相对的</b>（有用物质可进、有害物也可能进入）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['高亮结构', '<b>' + c.name + '</b>：' + c.role],
        ['动物细胞结构', '细胞膜、细胞质、细胞核、线粒体'],
        ['与植物细胞区别', '动物细胞<b>没有</b>细胞壁、叶绿体和中央大液泡'],
        ['易错', '线粒体是呼吸作用场所（动植物都有）；叶绿体是光合作用场所（仅植物绿色部分）']]);
    }
  });

  /* j04 细胞的分裂 */
  BI({
    id: 'bio-j04', title: '细胞的分裂',
    match: ['细胞分裂', '染色体复制', '细胞核分裂', '一分为二'],
    formula: '分裂时染色体先复制加倍，再平均分成完全相同的两份，分别进入两个新细胞；新细胞遗传物质与原细胞相同',
    hint: '调「分裂阶段」，看染色体复制→排列→分离→细胞一分为二；易错：染色体先复制再均分，新细胞染色体数不变。',
    params: [{ key: 't', label: '分裂阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['分裂前', '染色体复制', '均分两极', '形成两个细胞'][Math.round(v)]; } }],
    calc: function (v) { return { t: Math.round(clamp(v.t, 0, 3)), n: v.t >= 1 ? 4 : 2, cells: v.t >= 3 ? 2 : 1 }; },
    draw: function (v) {
      var c = this.calc(v), k = c.t, s = HEAD('细胞分裂：染色体复制后均分', '分裂前 2 条 → 复制成 4 条 → 均分两极 → 两个新细胞各 2 条');
      function chrom(xx, yy, ang, col) {
        var dx = Math.cos(ang) * 11, dy = Math.sin(ang) * 11;
        return L(xx - dx, yy - dy, xx + dx, yy + dy, col, 4.2) +
          C(xx - dx, yy - dy, 2.6, col, '#fff', 0.8) + C(xx + dx, yy + dy, 2.6, col, '#fff', 0.8);
      }
      if (k < 3) {
        s += cell3({ cx: 160, cy: 152, R: 76, plant: false, nucleus: k === 0, cut: false });
        var ys = k === 0 ? [138, 166] : k === 1 ? [126, 144, 162, 180] : [128, 148];
        ys.forEach(function (yy, i) {
          var xx = (k === 2) ? (i % 2 ? 112 : 208) : 160;
          s += chrom(xx, yy, k === 2 ? 0 : 0.6, PURPLE);
        });
        if (k === 2) s += AR(160, 152, 112, 152, RED, 1.6) + AR(160, 152, 208, 152, RED, 1.6);
      } else {
        [104, 224].forEach(function (cx) {
          s += cell3({ cx: cx, cy: 152, R: 54, plant: false, cut: false });
          s += chrom(cx, 146, 0.6, PURPLE) + chrom(cx, 160, -0.6, PURPLE);
        });
      }
      s += NOTE(290, 68, 216, 162, [
        ['当前阶段', ['分裂前', '染色体复制', '均分两极', '形成两个细胞'][k], ORANGE, 11],
        ['染色体数', '新细胞与原细胞<b>相同</b>（先复制加倍再均分）', BLUE, 10],
        ['易错', '细胞分裂中<b>变化最明显的是染色体</b>；先核分裂、后细胞质分裂；新细胞遗传物质相同', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', '<b>' + ['分裂前', '染色体复制', '均分两极', '形成两个细胞'][c.t] + '</b>，细胞数 ' + c.cells],
        ['染色体行为', '先<b>复制加倍</b>，再<b>平均分配</b>到两个新细胞'],
        ['结果', '新细胞与原细胞所含的<b>遗传物质完全相同</b>，染色体数目不变'],
        ['易错', '细胞分裂时变化最明显的是<b>染色体</b>；细胞核先分裂，随后细胞质分成两份']]);
    }
  });

  /* j05 细胞的分化 */
  BI({
    id: 'bio-j05', title: '细胞的分化',
    match: ['细胞分化', '组织形成', '形态功能改变', '遗传物质不变'],
    formula: '细胞分化：形态、结构和功能发生差异性变化，形成不同组织；遗传物质不变，是基因选择性表达的结果',
    hint: '调「分化程度」，看同源细胞分化为不同形态；易错：分化不改变遗传物质。',
    params: [{ key: 't', label: '分化程度 (%)', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) { return { t: v.t, types: Math.max(1, Math.round(v.t / 25) + 1) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞分化：同源细胞形成不同组织', '分裂产生新细胞 → 分化形成形态、结构、功能不同的细胞群（组织）');
      s += C(110, 152, 34, '#eef4ff', BLUE, 2) + T(110, 156, '受精卵\n/干细胞', BLUE, 9.5, 800, 'middle');
      var shapes = [
        [270, 100, '上皮细胞（扁平）', '#fdeaea', RED],
        [270, 152, '肌肉细胞（梭形）', '#ffe6c8', ORANGE],
        [270, 204, '神经细胞（分支）', '#e4dcff', PURPLE],
        [440, 126, '红细胞（双凹）', '#fdeaea', RED],
        [440, 180, '骨细胞', '#e9dfc9', BROWN]
      ];
      for (var i = 0; i < c.types; i++) {
        var q = shapes[i];
        s += AR(148, 152, q[0] - 40, q[1], ORANGE, 1.8);
        s += EL(q[0], q[1], 22, i === 1 ? 9 : 14, q[3], q[4], 1.8);
        if (i === 2) s += L(q[0] - 18, q[1], q[0] - 38, q[1] - 12, PURPLE, 1.6) + L(q[0] + 18, q[1], q[0] + 38, q[1] + 12, PURPLE, 1.6);
        s += T(q[0] + 28, q[1] + 4, q[2], GRAY, 9, 700);
      }
      s += NOTE(36, 244, 468, 66, [
        ['分化程度', c.t + '% → 形成约 ' + c.types + ' 类细胞', ORANGE, 11],
        ['易错', '分化<b>不改变遗传物质</b>，只是基因选择性表达；细胞分裂增加数量、细胞分化增加种类', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['分化程度', '<b>' + c.t + '%</b>，约形成 ' + c.types + ' 类不同细胞'],
        ['定义', '在个体发育中，细胞在形态、结构和功能上发生稳定性差异的过程'],
        ['结果', '形成不同的<b>组织</b>；分化是个体发育的基础，遗传物质<b>不变</b>'],
        ['易错', '分裂＝细胞<b>数目增多</b>；分化＝细胞<b>种类增多</b>，两者遗传物质均不变']]);
    }
  });

  /* j06 细胞的生活 */
  BI({
    id: 'bio-j06', title: '细胞的生活：物质与能量转换',
    match: ['细胞的生活', '物质进出', '能量转换', '叶绿体线粒体'],
    formula: '细胞膜控制物质进出；叶绿体把光能转为化学能储存在有机物中，线粒体分解释放能量供细胞利用',
    hint: '切「能量转换器」，看光能→化学能→可用能量的路径；易错：植物细胞同时有叶绿体和线粒体。',
    params: [{ key: 'k', label: '转换器', type: 'toggle', def: 0, options: ['叶绿体', '线粒体'] }],
    calc: function (v) {
      return v.k ? { chloro: false, name: '线粒体', inE: '有机物中的化学能', outE: '细胞可利用的能量（ATP）', eq: '有机物 + O₂ → CO₂ + H₂O + 能量' } :
        { chloro: true, name: '叶绿体', inE: '光能', outE: '储存在有机物中的化学能', eq: 'CO₂ + H₂O —光→ 有机物 + O₂' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞的生活：物质进出与能量转换', c.name + '：' + c.inE + ' → ' + c.outE);
      s += B(36, 74, 468, 148, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += FBOX(52, 124, 108, 48, '外界物质', '水/无机盐/CO₂', BLUE, false);
      s += AR(166, 148, 212, 148, ORANGE, 2.4) + T(190, 136, '细胞膜控制', ORANGE, 9, 700, 'middle');
      s += EL(270, 148, 52, 34, c.chloro ? '#d8efd2' : '#fdeaea', c.chloro ? GREEN : RED, 2.4);
      s += T(270, 152, c.name, c.chloro ? GREEN : RED, 11, 800, 'middle');
      s += AR(326, 148, 372, 148, ORANGE, 2.4) + T(350, 136, '转换', ORANGE, 9, 700, 'middle');
      s += FBOX(376, 124, 114, 48, c.chloro ? '有机物' : '生命活动', c.chloro ? '储存化学能' : '供能', GREEN, false);
      s += NOTE(36, 238, 468, 72, [
        ['能量转换', c.eq, ORANGE, 10.5],
        ['细胞核', '含遗传物质，控制细胞的生命活动与遗传', PURPLE, 10],
        ['易错', '植物细胞既有叶绿体又有<b>线粒体</b>；动物细胞只有线粒体；细胞膜控制物质进出是<b>相对的</b>', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前转换器', '<b>' + c.name + '</b>：' + c.inE + ' → ' + c.outE],
        ['反应概括', c.eq],
        ['细胞生活', '细胞膜控制物质进出；细胞质进行生命活动；细胞核含遗传物质控制生命活动；叶绿体与线粒体转换能量'],
        ['易错', '植物绿色细胞有叶绿体和线粒体两种能量转换器；动物细胞只有线粒体']]);
    }
  });

  /* j07 单细胞生物运动 */
  BI({
    id: 'bio-j07', title: '单细胞生物：草履虫的运动',
    match: ['草履虫', '纤毛', '单细胞生物', '表膜', '食物泡'],
    formula: '草履虫靠体表纤毛摆动旋转前进，通过表膜呼吸，食物泡消化，伸缩泡排泄，对外界刺激作出趋避反应',
    hint: '调「纤毛摆动频率」，看运动轨迹与趋性；易错：草履虫仅由一个细胞构成，却能完成全部生命活动。',
    params: [{ key: 'f', label: '纤毛摆动频率', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { f: v.f, speed: v.f / 10 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('草履虫：单细胞生物的运动与结构', '纤毛摆动 → 旋转前进；能对外界刺激作出反应（趋利避害）');
      s += EL(195, 150, 88, 46, '#eef4ff', BLUE, 2);
      for (var k = 0; k < 26; k++) {
        var a = k / 26 * TAU, px = 195 + 88 * Math.cos(a), py = 150 + 46 * Math.sin(a);
        s += L(px, py, px + 12 * Math.cos(a), py + 10 * Math.sin(a), GRAY, 1.2);
      }
      s += C(160, 146, 14, '#f3e8ff', PURPLE, 1.2) + T(160, 150, '核', PURPLE, 9, 800, 'middle');
      s += C(230, 140, 9, '#ffe6c8', ORANGE, 1.2) + C(218, 172, 7, '#dbeaff', BLUE, 1.2);
      s += AR(290, 150, 290 + c.speed * 20, 150, ORANGE, 2.8) + T(300, 136, '运动速度 ' + c.speed, ORANGE, 10, 800);
      s += NOTE(36, 236, 468, 74, [
        ['结构功能', '纤毛运动、表膜呼吸、口沟摄食、食物泡消化、伸缩泡排泄', GREEN, 10],
        ['应激性', '趋向有利刺激（如食物）、躲避有害刺激（如食盐）', BLUE, 10],
        ['易错', '草履虫是<b>单细胞</b>生物，一个细胞就能完成摄食、呼吸、排泄、生殖等全部生命活动', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['纤毛摆动', '<b>' + c.f + '</b> → 运动速度指数 ' + c.speed + '（靠纤毛摆动旋转前进）'],
        ['主要结构', '表膜（呼吸与排泄）、纤毛（运动）、口沟（摄食）、食物泡（消化）、伸缩泡（排水与废物）、细胞核'],
        ['应激性', '能对外界刺激作出反应，<b>趋利避害</b>，有利于生存'],
        ['易错', '单细胞生物<b>只有一个细胞</b>，但具备完整生命活动；不是「低等」到没有功能']]);
    }
  });

  /* j08 细胞膜控制物质进出 */
  BI({
    id: 'bio-j08', title: '细胞膜控制物质进出',
    match: ['细胞膜', '选择透过性', '控制物质进出', '通道蛋白'],
    formula: '细胞膜具有选择透过性：细胞需要的物质可进入，代谢废物排出，不需要或有害物质一般被阻挡（控制是相对的）',
    hint: '切「物质类型」，看能否通过膜；易错：细胞膜的控制作用是相对的，部分病毒、病菌仍可侵入。',
    params: [{ key: 'k', label: '物质类型', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['水/无机盐（需要）', '二氧化碳（废物）', '大分子有用物', '部分病菌病毒'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '水、无机盐等', pass: true, way: '自由扩散或通过通道蛋白进入', col: GREEN },
        { name: 'CO₂、尿素等代谢废物', pass: true, way: '通过细胞膜排出细胞外', col: BLUE },
        { name: '蛋白质等大分子', pass: false, way: '一般不能直接穿过磷脂双分子层（需胞吞/胞吐）', col: ORANGE },
        { name: '部分病菌、病毒', pass: true, way: '可利用细胞表面受体侵入（控制作用是相对的）', col: RED }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('细胞膜控制物质进出（选择透过性）', c.name + '：' + c.way);
      s += B(36, 78, 468, 144, '#f7f9fc', '#c3cad6', 1.2, 5);
      for (var i = 0; i < 14; i++) {
        s += C(66 + i * 31, 130, 9, '#dbeaff', BLUE, 1) + C(66 + i * 31, 172, 9, '#dbeaff', BLUE, 1);
        s += L(66 + i * 31, 139, 66 + i * 31, 163, BLUE, 1);
      }
      s += T(270, 214, '细胞外 ↑  |  细胞内 ↓', GRAY, 9.5, 700, 'middle');
      for (var j = 0; j < 5; j++) {
        var px = 100 + j * 82, py = c.pass ? 200 : 96;
        s += C(px, py, 6, c.col, '#fff', 1.2);
        if (j === 2) s += AR(px, c.pass ? 108 : 96, px, c.pass ? 194 : 168, c.col, 2.6);
      }
      s += NOTE(36, 236, 468, 74, [
        ['物质：' + c.name, c.way, c.col, 10.5],
        ['结构基础', '磷脂双分子层构成基本支架，蛋白质分子镶嵌或贯穿其中', BLUE, 10],
        ['易错', '细胞膜的控制作用是<b>相对的</b>：并非所有有害物质都绝对进不来，也并非所有有用物质都绝对不流失', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['物质类型', '<b>' + c.name + '</b>：' + (c.pass ? '可通过' : '一般不能直接通过') + '；' + c.way],
        ['细胞膜功能', '① 将细胞与外界分隔开 ② <b>控制物质进出</b> ③ 进行细胞间的信息交流'],
        ['结构特点', '具有一定的<b>流动性</b>（流动镶嵌模型），功能特性是<b>选择透过性</b>'],
        ['易错', '控制作用是<b>相对的</b>，某些病菌、病毒仍可能侵入细胞']]);
    }
  });

  /* j09 细胞核功能 */
  BI({
    id: 'bio-j09', title: '细胞核功能：遗传信息库',
    match: ['细胞核', '遗传信息库', 'DNA', '伞藻嫁接', '克隆羊多莉'],
    formula: '细胞核内含遗传物质 DNA，是遗传信息库，是细胞代谢和遗传的控制中心',
    hint: '调「实验证据」，看伞藻嫁接/多莉羊实验如何指向细胞核；易错：DNA 主要在细胞核，线粒体/叶绿体也有少量。',
    params: [{ key: 'k', label: '经典实验', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['伞藻嫁接', '美西螈核移植', '克隆羊多莉'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '伞藻嫁接', res: '伞帽形状由<b>假根（含细胞核）</b>决定，与柄无关' },
        { name: '美西螈核移植', res: '后代体色由<b>供核个体</b>决定，与供卵细胞质无关' },
        { name: '克隆羊多莉', res: '多莉的性状与<b>供核母羊（乳腺细胞）</b>几乎完全相同' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('细胞核：遗传信息库与控制中心', c.name + ' → ' + c.res);
      s += C(150, 152, 72, '#f7f9fc', BLUE, 2) + C(150, 152, 34, '#f3e8ff', PURPLE, 2.2);
      s += helix3({ x: 124, y: 152, len: 52, turns: 2, amp: 12 });
      s += AR(226, 152, 282, 152, ORANGE, 2.6) + T(254, 140, '控制', ORANGE, 9.5, 800, 'middle');
      s += FBOX(288, 122, 170, 60, ['伞帽形状', '体色', '性状表现'][k], '由细胞核中遗传信息决定', PURPLE, true);
      s += NOTE(36, 236, 468, 74, [
        ['实验结论', c.res, BLUE, 10.5],
        ['细胞核结构', '核膜（双层）、核仁、染色质（DNA＋蛋白质）、核孔', GRAY, 10],
        ['易错', '真核细胞 DNA 主要在<b>细胞核</b>，线粒体与叶绿体中也有少量；原核细胞<b>无成形细胞核</b>', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['实验证据', '<b>' + c.name + '</b>：' + c.res],
        ['细胞核功能', '遗传信息库，是细胞<b>代谢和遗传的控制中心</b>'],
        ['结构', '核膜（双层，有核孔）、核仁、染色质（由 DNA 和蛋白质组成）'],
        ['易错', '并非所有细胞都有细胞核（成熟哺乳动物红细胞、原核细胞无成形细胞核）']]);
    }
  });

  /* j10 组织形成 */
  BI({
    id: 'bio-j10', title: '组织形成',
    match: ['组织', '细胞分化形成组织', '保护组织', '上皮组织'],
    formula: '形态相似、结构和功能相同的细胞联合在一起形成组织；是细胞分化的结果',
    hint: '切「动物/植物组织」，看四类基本组织；易错：组织由分化后的细胞群构成，不是单个细胞。',
    params: [{ key: 'k', label: '生物类别', type: 'toggle', def: 0, options: ['动物组织', '植物组织'] }],
    calc: function (v) {
      return v.k ? { name: '植物组织', items: ['分生组织', '保护组织', '营养组织', '输导组织', '机械组织'] } :
        { name: '动物组织', items: ['上皮组织', '肌肉组织', '神经组织', '结缔组织'] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('组织形成：细胞分化 → 细胞群', c.name + '：' + c.items.join(' · '));
      s += C(96, 152, 28, '#eef4ff', BLUE, 1.6) + T(96, 156, '细胞\n分化', BLUE, 9.5, 800, 'middle');
      s += AR(130, 152, 172, 152, ORANGE, 2.4);
      c.items.forEach(function (lb, i) {
        var xx = 184 + (i % 3) * 106, yy = 92 + Math.floor(i / 3) * 78;
        s += FBOX(xx, yy, 92, 56, lb, '', i % 2 ? GREEN : ORANGE, false);
      });
      s += NOTE(36, 246, 468, 64, [
        ['组织定义', '形态相似、结构与功能相同的细胞联合形成的细胞群', ORANGE, 10.5],
        ['易错', '组织是<b>细胞分化</b>的产物；动物四大基本组织、植物主要五类组织要分清', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类别', '<b>' + c.name + '</b>：' + c.items.join('、')],
        ['形成', '细胞<b>分化</b>产生形态相似、结构和功能相同的细胞群，即组织'],
        ['动物四大组织', '上皮（保护/分泌）、肌肉（收缩）、神经（感受刺激传导兴奋）、结缔（支持/连接/运输）'],
        ['植物主要组织', '分生、保护、营养、输导、机械组织']]);
    }
  });

  /* j11 器官形成 */
  BI({
    id: 'bio-j11', title: '器官形成',
    match: ['器官', '不同组织构成器官', '叶', '心脏'],
    formula: '由不同的组织按照一定的次序联合起来，形成具有一定功能的结构，叫做器官',
    hint: '点选「器官」，看由哪些组织构成；易错：器官由多种组织构成，组织由同种细胞群构成。',
    params: [{ key: 'k', label: '器官实例', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['叶（营养器官）', '心脏（动物器官）', '花（生殖器官）'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '叶', orgs: '保护组织（表皮）＋营养组织（叶肉）＋输导组织（叶脉）', func: '光合作用、蒸腾作用' },
        { name: '心脏', orgs: '肌肉组织（心肌）＋上皮组织（内表皮）＋结缔组织（血液）＋神经组织', func: '泵血，推动血液循环' },
        { name: '花', orgs: '保护组织＋营养组织＋输导组织＋分生组织（花蕊）', func: '开花、传粉、受精、结果（生殖）' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('器官形成：多种组织按一定次序联合', c.name + '：' + c.func);
      s += C(270, 152, 48, '#f7f9fc', ORANGE, 2);
      if (k === 0) s += EL(270, 152, 68, 30, '#d8efd2', GREEN, 1.8) + L(270, 124, 270, 180, BLUE, 2);
      else if (k === 1) s += PATH('M 240 132 Q 270 108 300 132 L 290 178 Q 270 192 250 178 Z', '#fdeaea', RED, 1.8);
      else s += [0, 1, 2, 3, 4].map(function (i) {
        var a = i * TAU / 5;
        return EL(270 + 38 * Math.cos(a), 152 + 38 * Math.sin(a), 18, 10, '#ffe6c8', ORANGE, 1.2);
      }).join('');
      s += T(270, 156, c.name, ORANGE, 11, 800, 'middle');
      s += NOTE(36, 236, 468, 74, [
        ['参与组织', c.orgs, BLUE, 10],
        ['器官功能', c.func, GREEN, 10.5],
        ['易错', '结构层次：细胞 → 组织 → <b>器官</b> → 系统（动物）→ 个体；<b>植物没有「系统」</b>层次', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['器官实例', '<b>' + c.name + '</b>：' + c.func],
        ['组织构成', c.orgs],
        ['定义', '不同组织按一定次序联合起来，形成具有一定功能的结构'],
        ['易错', '植物体结构层次无「系统」：细胞→组织→器官→植物体；动物多了「系统」层次']]);
    }
  });

  /* j12 系统形成 */
  BI({
    id: 'bio-j12', title: '系统形成：器官协同',
    match: ['系统', '消化系统', '人体八大系统', '器官协同'],
    formula: '能够共同完成一种或几种生理功能的多个器官按一定次序组合，构成系统；人体有八大系统',
    hint: '点选「系统」，看协同器官；易错：系统由多个器官构成，植物体无系统层次。',
    params: [{ key: 'k', label: '系统', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['消化系统', '循环系统', '呼吸系统', '泌尿系统', '神经系统'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '消化系统', orgs: '口、咽、食道、胃、小肠、大肠、肛门 + 唾液腺/肝/胰', func: '消化食物、吸收营养' },
        { name: '循环系统', orgs: '心脏 + 动脉、静脉、毛细血管', func: '运输氧气、营养物质与代谢废物' },
        { name: '呼吸系统', orgs: '鼻、咽、喉、气管、支气管、肺', func: '吸入氧气、排出二氧化碳' },
        { name: '泌尿系统', orgs: '肾、输尿管、膀胱、尿道', func: '形成与排出尿液，排出代谢废物' },
        { name: '神经系统', orgs: '脑、脊髓、神经', func: '调节全身各项生命活动' }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('系统形成：器官协同完成生理功能', c.name + '：' + c.func);
      s += BODY(100, 160, 0.95);
      s += C(100, 130, 16, '#ffe6c8', ORANGE, 1.4);
      s += NOTE(190, 70, 316, 168, [
        ['当前系统', c.name, ORANGE, 11.5],
        ['协同器官', c.orgs, BLUE, 10],
        ['系统功能', c.func, GREEN, 10.5],
        ['易错', '人体八大系统在神经和体液调节下协调配合；植物体<b>没有系统</b>层次', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['系统', '<b>' + c.name + '</b>：' + c.func], ['组成器官', c.orgs],
        ['定义', '多个器官按一定次序联合，共同完成一种或几种生理功能'],
        ['易错', '人体八大系统：运动、消化、呼吸、循环、泌尿、神经、内分泌、生殖；植物无系统层次']]);
    }
  });

  /* j13 种子萌发过程 */
  BI({
    id: 'bio-j13', title: '种子萌发过程',
    match: ['种子萌发', '胚根', '胚芽', '子叶', '萌发条件'],
    formula: '萌发条件：适宜温度、一定水分、充足空气；萌发时胚根先突破种皮发育成根，胚芽发育成茎和叶',
    hint: '调「萌发阶段」，看胚根先出、胚轴伸长、胚芽出土；易错：胚根先突破种皮，不是胚芽。',
    params: [
      { key: 't', label: '萌发阶段', min: 0, max: 3, step: 1, def: 2,
        display: function (v) { return ['吸水膨胀', '胚根突破', '胚轴伸长', '幼苗出土'][Math.round(v)]; } },
      { key: 'water', label: '水分条件', type: 'toggle', def: 0, options: ['适量水分', '缺水/过多水'] }
    ],
    calc: function (v) {
      var ok = !v.water;
      return { t: Math.round(clamp(v.t, 0, 3)), ok: ok, root: ok ? 10 + v.t * 26 : 0, stem: ok ? Math.max(0, v.t - 1) * 28 : 0 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('种子萌发：胚根先出，胚芽成茎叶', '外界条件：适宜温度 + 一定水分 + 充足空气；自身条件：胚完整且活、度过休眠期');
      s += L(36, 224, 504, 224, BROWN, 2.4);
      s += EL(180, 206, 34, 20, '#e8d3a8', BROWN, 1.6);
      s += AR(180, 230, 180, 206, BLUE, 1.8);
      if (c.ok) {
        s += PATH('M 180 214 Q 176 ' + (206 - c.root) + ' 168 ' + (206 - c.root - 10), 'none', GREEN, 2.6);
        if (c.stem > 0) s += L(180, 192, 180, 192 - c.stem, GREEN, 2.8) + EL(180, 194 - c.stem, 18, 8, '#9cc76b', GREEN, 1.2);
        if (c.t >= 3) s += T(180, 108, '幼叶展开', GREEN, 9.5, 800, 'middle');
      } else {
        s += T(180, 178, c.ok ? '' : '不萌发（缺水或缺氧）', RED, 10.5, 800, 'middle');
      }
      s += NOTE(300, 70, 216, 176, [
        ['萌发阶段', ['吸水膨胀', '胚根突破', '胚轴伸长', '幼苗出土'][c.t], ORANGE, 11.5],
        ['水分条件', c.ok ? '适量（萌发可正常进行）' : '缺水或积水缺氧（不能萌发）', c.ok ? GREEN : RED, 10.5],
        ['发育对应', '胚根→根；胚芽→茎和叶；胚轴→连接根和茎；子叶/胚乳→提供营养', BLUE, 10],
        ['易错', '萌发时<b>胚根最先</b>突破种皮；种子萌发<b>不需要光</b>（多数），但需充足空气', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['萌发阶段', '<b>' + ['吸水膨胀', '胚根突破', '胚轴伸长', '幼苗出土'][c.t] + '</b>；水分条件：' + (c.ok ? '适宜' : '不适宜')],
        ['外界条件', '适宜的温度、<b>一定水分</b>、<b>充足空气</b>（三者缺一不可）'],
        ['发育对应', '胚根→根；胚芽→茎和叶；胚轴→连接部分；子叶或胚乳→提供营养后逐渐消失'],
        ['易错', '<b>胚根最先突破种皮</b>；积水会使种子缺氧而不能萌发（并非水越多越好）']]);
    }
  });

  /* j14 根的生长 */
  BI({
    id: 'bio-j14', title: '根的生长',
    match: ['根尖', '分生区', '伸长区', '成熟区', '根毛'],
    formula: '根尖由下到上：根冠、分生区（分裂增生）、伸长区（生长最快）、成熟区（根毛吸收水分和无机盐）',
    hint: '调「根尖区域」，看细胞形态与功能；易错：根生长最快的是伸长区，吸收水分主要靠成熟区根毛。',
    params: [{ key: 'k', label: '根尖区域', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['根冠', '分生区', '伸长区', '成熟区'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '根冠', role: '保护分生区，细胞排列不整齐', c: BROWN },
        { name: '分生区', role: '细胞小、壁薄核大，<b>分裂</b>产生新细胞', c: PURPLE },
        { name: '伸长区', role: '细胞迅速<b>伸长</b>，是根生长最快的部位', c: GREEN },
        { name: '成熟区', role: '表皮细胞形成<b>根毛</b>，是吸收水分和无机盐的主要部位', c: BLUE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('根尖结构与生长', '自下而上：根冠 → 分生区 → 伸长区 → 成熟区（根毛）');
      var zones = [[185, 38, '成熟区', '#dbeaff'], [135, 38, '伸长区', '#d8efd2'], [100, 30, '分生区', '#f3e8ff'], [66, 28, '根冠', '#e9dfc9']];
      zones.forEach(function (q, i) {
        s += B(150, q[0], 64, q[1], q[3], i === k ? ORANGE : GRAY, i === k ? 2.6 : 1, 0);
        s += T(226, q[0] + q[1] / 2 + 4, q[2], i === k ? ORANGE : GRAY, 10, 800);
      });
      for (var j = 0; j < 6; j++) s += L(150, 192 + j * 5, 132, 188 + j * 5, BLUE, 1.4);
      for (var m = 0; m < 6; m++) s += L(214, 192 + m * 5, 232, 188 + m * 5, BLUE, 1.4);
      s += AR(182, 178, 182, 68, ORANGE, 2.2) + T(120, 76, '根向地生长', ORANGE, 9.5, 700);
      s += NOTE(300, 68, 216, 176, [
        ['高亮：' + c.name, c.role, c.c, 10.2],
        ['根生长原因', '分生区细胞<b>分裂增加数量</b> + 伸长区细胞<b>伸长增大体积</b>', GREEN, 10],
        ['易错', '吸收水分和无机盐主要在<b>成熟区根毛</b>（表面积大），不是分生区', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['高亮区域', '<b>' + c.name + '</b>：' + c.role],
        ['根尖四区', '根冠（保护）→ 分生区（分裂）→ 伸长区（伸长最快）→ 成熟区（根毛吸收）'],
        ['根为什么能长长', '一方面<b>分生区</b>细胞分裂增加数目，另一方面<b>伸长区</b>细胞体积迅速增大'],
        ['易错', '根生长最快的部位是<b>伸长区</b>，吸收水分和无机盐的主要部位是<b>成熟区</b>']]);
    }
  });

  /* j15 植株生长 */
  BI({
    id: 'bio-j15', title: '植株生长',
    match: ['植株生长', '芽发育成枝条', '茎伸长', '顶端优势'],
    formula: '枝条是芽发育成的：生长点细胞分裂分化使芽轴伸长、幼叶展开成叶、芽原基发育成侧芽；根与茎顶端分生组织使植株长高长粗',
    hint: '调「生长时间」，看芽展开为枝条与植株长高；易错：枝条由芽发育而来，不是由叶发育。',
    params: [{ key: 't', label: '生长时间', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) { return { t: v.t, h: 40 + v.t * 1.2, leaves: Math.max(1, Math.round(v.t / 25)) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('植株生长：芽发育成枝条', '芽轴→茎、幼叶→叶、芽原基→侧芽；木本植物茎能逐年加粗（形成层）');
      var top = 218 - c.h;
      s += L(140, 218, 140, top, GREEN, 3.2);
      for (var k = 0; k < c.leaves; k++) {
        var yy = 196 - k * 28;
        s += EL(140 + (k % 2 ? 24 : -24), yy, 24, 10, '#9cc76b', GREEN, 1.4);
        s += L(140, yy, 140 + (k % 2 ? 20 : -20), yy, GREEN, 1.6);
      }
      s += C(140, top, 8, '#d8efd2', GREEN, 1.4) + T(160, top + 3, '顶芽', GREEN, 9.5, 700);
      s += L(100, 218, 180, 218, BROWN, 2.4);
      s += NOTE(290, 70, 216, 176, [
        ['生长时间', c.t + ' → 株高约 ' + n(c.h, 0) + '、叶片 ' + c.leaves + ' 片', ORANGE, 11],
        ['芽的发育', '幼叶→叶；芽轴→茎；芽原基→侧芽', GREEN, 10.5],
        ['加粗原因', '木本茎有<b>形成层</b>，细胞不断分裂向内形成木质部、向外形成韧皮部', BLUE, 10],
        ['易错', '枝条由<b>芽</b>发育成；草本茎一般无形成层，不能逐年加粗', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['生长时间', '<b>' + c.t + '</b> → 株高约 ' + n(c.h, 0) + '、叶片 ' + c.leaves + ' 片'],
        ['枝条来源', '枝条是<b>芽</b>发育成的：幼叶→叶、芽轴→茎、芽原基→侧芽'],
        ['长高与加粗', '根与茎的顶端分生组织使植株长高；木本茎的<b>形成层</b>使茎逐年加粗'],
        ['易错', '草本植物茎无形成层，不能逐年加粗；芽中有分生组织']]);
    }
  });

  /* j16 开花与传粉 */
  BI({
    id: 'bio-j16', title: '开花与传粉',
    match: ['开花', '传粉', '自花传粉', '异花传粉', '花药', '柱头'],
    formula: '花药成熟后裂开散出花粉，花粉落到同一朵或另一朵花的柱头上，叫传粉（自花传粉 / 异花传粉）',
    hint: '切「传粉方式」，看花粉路径；易错：传粉是花粉从花药到柱头，受精是精子与卵细胞结合，二者不同。',
    params: [{ key: 'k', label: '传粉方式', type: 'toggle', def: 0, options: ['自花传粉', '异花传粉'] }],
    calc: function (v) { return { self: !v.k, name: v.k ? '异花传粉' : '自花传粉',
      agent: v.k ? '靠昆虫（虫媒花）或风力（风媒花）把花粉传到另一朵花的柱头' : '同一朵花的花粉落到自身柱头上' }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('开花与传粉', c.name + '：' + c.agent);
      function flower(cx, cy, sc) {
        var q = '', i;
        for (i = 0; i < 6; i++) {
          var a = i * TAU / 6;
          q += EL(cx + 34 * sc * Math.cos(a), cy + 34 * sc * Math.sin(a), 22 * sc, 12 * sc, '#ffe6ea', RED, 1.2);
        }
        return q + C(cx, cy, 13 * sc, '#ffe6a8', ORANGE, 1.4) + T(cx, cy + 3, '柱头', ORANGE, 8, 800, 'middle');
      }
      s += flower(150, 152, 1);
      s += C(118, 122, 5, GOLD, ORANGE, 1) + C(182, 122, 5, GOLD, ORANGE, 1) + T(118, 112, '花药', GOLD, 8.5, 700, 'middle');
      if (!c.self) s += flower(370, 152, 0.9);
      s += AR(122, 120, 146, 140, ORANGE, 2.2);
      if (!c.self) s += AR(186, 122, 360, 138, ORANGE, 2.6);
      s += NOTE(36, 240, 468, 70, [
        ['传粉方式', c.name, ORANGE, 11],
        ['花的主要结构', '花蕊：<b>雄蕊（花药＋花丝）</b>与<b>雌蕊（柱头＋花柱＋子房）</b>', GREEN, 10],
        ['易错', '传粉≠受精：花粉落到柱头是传粉，精子与胚珠内卵细胞结合才是受精', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['传粉方式', '<b>' + c.name + '</b>：' + c.agent],
        ['花的主要结构', '雌蕊（柱头、花柱、子房）和雄蕊（花药、花丝）是花的主要部分，与果实种子形成有关'],
        ['传粉媒介', '虫媒花（花大色艳、有蜜腺）与风媒花（花粉多而轻、柱头分叉有黏液）'],
        ['易错', '传粉是花粉从花药落到柱头；受精是精子与卵细胞融合，两者先后发生']]);
    }
  });

  /* j17 受精与结果 */
  BI({
    id: 'bio-j17', title: '受精与结果',
    match: ['受精', '花粉管', '子房发育成果实', '胚珠发育成种子'],
    formula: '花粉萌发长出花粉管，精子到达胚珠与卵细胞结合成受精卵；子房→果实，子房壁→果皮，胚珠→种子，受精卵→胚',
    hint: '调「发育阶段」，看花粉管伸入与子房→果实对应；易错：果实由子房发育，种子由胚珠发育。',
    params: [{ key: 't', label: '发育阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['花粉落柱头', '花粉管伸长', '受精', '果实种子形成'][Math.round(v)]; } }],
    calc: function (v) { return { t: Math.round(clamp(v.t, 0, 3)) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('受精与结果：子房 → 果实，胚珠 → 种子', ['花粉落在柱头', '花粉管沿花柱伸长', '精子与卵细胞结合成受精卵', '子房膨大发育成果实'][c.t]);
      s += PATH('M 190 82 L 190 132 Q 190 176 230 186 Q 266 196 266 158 L 266 132 L 266 82', 'none', GREEN, 2.4);
      s += EL(228, 176, 34, 26, '#d8efd2', GREEN, 1.6) + T(228, 222, '子房', GREEN, 10, 800, 'middle');
      s += C(228, 176, 9, '#ffe6c8', ORANGE, 1.4) + T(228, 180, '胚珠', ORANGE, 8, 800, 'middle');
      s += C(190, 78, 7, GOLD, ORANGE, 1.2);
      var tube = c.t >= 1 ? 80 + c.t * 26 : 80;
      s += L(190, 82, 190, tube, ORANGE, 2);
      if (c.t >= 1) s += PATH('M 190 ' + tube + ' Q 205 ' + (tube + 24) + ' 224 174', 'none', ORANGE, 2);
      if (c.t >= 2) s += C(226, 174, 4, RED, '#fff', 1);
      if (c.t === 3) s += EL(228, 176, 44, 34, '#ffe6c8', ORANGE, 2.4);
      s += NOTE(36, 240, 468, 70, [
        ['发育对应', '子房→果实；子房壁→果皮；胚珠→种子；珠被→种皮；受精卵→胚；受精极核→胚乳', ORANGE, 10],
        ['易错', '<b>果实</b>由子房发育、<b>种子</b>由胚珠发育；桃可食部分是果皮（子房壁发育），桃核里的仁才是种子', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', '<b>' + ['花粉落柱头', '花粉管伸长', '受精', '果实种子形成'][c.t] + '</b>'],
        ['发育对应', '子房→果实；子房壁→果皮；胚珠→种子；珠被→种皮；受精卵→胚'],
        ['双受精', '绿色开花植物特有：一个精子与卵细胞结合成受精卵，另一个与极核结合成受精极核（发育成胚乳）'],
        ['易错', '桃、李的食用部分是<b>果皮</b>（子房壁发育），不是种子；瓜子、花生米才是种子']]);
    }
  });

  /* j18 蒸腾作用 */
  BI({
    id: 'bio-j18', title: '蒸腾作用',
    match: ['蒸腾作用', '气孔', '保卫细胞', '水汽散失'],
    formula: '水分以水蒸气形式从植物体内散失到体外的过程，主要通过叶片气孔进行；气孔由一对保卫细胞控制开闭',
    hint: '调「光照强度」，看气孔开闭与水分散失；易错：蒸腾作用散失约 99% 吸收的水，并非浪费，可促进吸水与降温。',
    params: [{ key: 'light', label: '光照强度', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) { return { light: v.light, open: v.light > 15, rate: v.light > 15 ? 20 + v.light * 0.8 : 2 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('蒸腾作用：气孔开合与水汽散失', '气孔是植物蒸腾失水的「门户」，也是气体交换的「窗口」');
      s += B(36, 72, 468, 154, '#f3f9f2', '#c3cad6', 1.2, 5);
      var gap = c.open ? 12 + c.light * 0.16 : 2;
      s += EL(240 - 20 - gap / 2, 150, 32, 18, '#b8dfa8', GREEN, 1.6);
      s += EL(240 + 20 + gap / 2, 150, 32, 18, '#b8dfa8', GREEN, 1.6);
      s += T(240, 196, '气孔' + (c.open ? '张开' : '关闭'), c.open ? GREEN : RED, 10.5, 800, 'middle');
      if (c.open) {
        for (var k = 0; k < Math.round(c.light / 20) + 1; k++) s += AR(240, 138, 240 + (k - 2) * 16, 86, BLUE, 1.8);
      }
      s += AR(240, 218, 240, 170, BLUE, 2.2) + T(252, 208, '根吸收的水分经导管上升', BLUE, 9.5, 700);
      s += NOTE(36, 240, 468, 70, [
        ['光照', c.light + ' → 气孔' + (c.open ? '张开' : '关闭') + '，蒸腾速率约 ' + n(c.rate, 0), ORANGE, 11],
        ['意义', '促进根对水分的吸收与运输、拉动无机盐向上运输、降低叶片温度、增加大气湿度', GREEN, 10],
        ['易错', '保卫细胞<b>吸水膨胀→气孔张开</b>，失水收缩→气孔关闭；蒸腾失水约 99%，并非浪费', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['光照强度', '<b>' + c.light + '</b> → 气孔' + (c.open ? '张开' : '关闭') + '，蒸腾速率约 ' + n(c.rate, 0)],
        ['主要部位', '叶片的<b>气孔</b>（由一对保卫细胞围成，保卫细胞吸水膨胀时气孔张开）'],
        ['意义', '促进根吸水和水无机盐运输、降低叶温、参与水循环、提高大气湿度'],
        ['易错', '植物吸收的水约 <b>99% 用于蒸腾作用</b>，只有约 1% 用于光合作用等生命活动']]);
    }
  });

  /* j19 光合作用过程 */
  BI({
    id: 'bio-j19', title: '光合作用过程',
    match: ['光合作用', '二氧化碳+水', '有机物+氧气', '叶绿体', '光能'],
    formula: '二氧化碳 + 水 —(光能/叶绿体)→ 有机物（储存能量）+ 氧气；实质是合成有机物、储存能量',
    hint: '调「光照强度」，看产氧与有机物生成速率；易错：光合作用的场所是叶绿体，原料是 CO₂ 和水。',
    params: [{ key: 'light', label: '光照强度', min: 0, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { light: v.light, rate: clamp(v.light - 5, 0, 95) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('光合作用：合成有机物、储存能量', 'CO₂ + H₂O —(光能 / 叶绿体)→ 有机物（储存能量）+ O₂');
      s += B(36, 72, 468, 152, '#f3f9f2', '#c3cad6', 1.2, 5);
      s += FBOX(52, 128, 104, 48, 'CO₂ + H₂O', '原料', BLUE, false);
      s += AR(160, 152, 208, 152, ORANGE, 2.4) + T(184, 140, '光能', ORANGE, 9, 700, 'middle');
      s += EL(262, 152, 48, 34, '#d8efd2', GREEN, 2.2) + T(262, 156, '叶绿体', GREEN, 11, 800, 'middle');
      s += AR(314, 152, 362, 152, ORANGE, 2.4) + T(338, 140, '合成', ORANGE, 9, 700, 'middle');
      s += FBOX(366, 128, 124, 48, '有机物 + O₂', '产物', GREEN, false);
      s += T(262, 204, '光合速率约 ' + n(c.rate, 0) + '%（光照 ' + c.light + '%）', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 238, 468, 72, [
        ['物质转变', '无机物（CO₂、H₂O）→ 有机物（如淀粉）；释放 O₂', BLUE, 10.5],
        ['能量转变', '光能 → 储存在有机物中的<b>化学能</b>', GREEN, 10.5],
        ['易错', '光合作用需要光、场所是<b>叶绿体</b>（不是线粒体）；淀粉遇碘变蓝可检验产物', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['光照强度', '<b>' + c.light + '%</b> → 光合速率约 ' + n(c.rate, 0) + '%'],
        ['反应式', '二氧化碳 + 水 —(光能 / 叶绿体)→ 有机物（储存能量）+ 氧气'],
        ['实质', '<b>合成有机物，储存能量</b>（把无机物变成有机物、光能变成化学能）'],
        ['易错', '光合作用场所是<b>叶绿体</b>；无光时不能进行光合作用，但呼吸作用仍在进行']]);
    }
  });

  /* j20 呼吸作用过程 */
  BI({
    id: 'bio-j20', title: '呼吸作用过程',
    match: ['呼吸作用', '有机物分解', '线粒体', '释放能量'],
    formula: '有机物 + 氧气 —(线粒体)→ 二氧化碳 + 水 + 能量；实质是分解有机物、释放能量',
    hint: '调「温度」，看呼吸速率变化；易错：呼吸作用白天黑夜都进行，所有活细胞都进行。',
    params: [{ key: 'temp', label: '温度 (°C)', min: 0, max: 45, step: 5, def: 25 }],
    calc: function (v) { return { temp: v.temp, rate: clamp((v.temp + 5) * 2.2, 5, 100) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('呼吸作用：分解有机物、释放能量', '有机物 + O₂ —(线粒体)→ CO₂ + H₂O + 能量（白天夜间均进行）');
      s += B(36, 72, 468, 152, '#fff7ec', '#c3cad6', 1.2, 5);
      s += FBOX(52, 128, 104, 48, '有机物 + O₂', '原料', ORANGE, false);
      s += AR(160, 152, 208, 152, RED, 2.4);
      s += EL(262, 152, 48, 34, '#fdeaea', RED, 2.2) + T(262, 156, '线粒体', RED, 11, 800, 'middle');
      s += AR(314, 152, 362, 152, ORANGE, 2.4);
      s += FBOX(366, 128, 124, 48, 'CO₂ + H₂O + 能量', '产物', RED, false);
      s += T(262, 204, '温度 ' + c.temp + '℃ → 呼吸速率约 ' + n(c.rate, 0) + '%', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 238, 468, 72, [
        ['物质与能量', '有机物<b>分解</b>成无机物，释放<b>能量</b>供生命活动', ORANGE, 10.5],
        ['应用', '低温冷藏、干燥、充氮可降低呼吸作用，延长果蔬粮食贮藏时间', GREEN, 10],
        ['易错', '呼吸作用在<b>所有活细胞</b>中<b>时时刻刻</b>进行，与有无光照无关', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['温度', '<b>' + c.temp + ' ℃</b> → 呼吸速率约 ' + n(c.rate, 0) + '%（一定范围内温度越高呼吸越强）'],
        ['反应式', '有机物 + 氧气 —(线粒体)→ 二氧化碳 + 水 + 能量'],
        ['实质', '<b>分解有机物，释放能量</b>（与光合作用相反、相互依存）'],
        ['易错', '呼吸作用<b>白天和黑夜都进行</b>、所有活细胞都进行；贮藏果蔬要低温低氧以减弱呼吸']]);
    }
  });

  /* j21 导管运输 */
  BI({
    id: 'bio-j21', title: '导管运输水分和无机盐',
    match: ['导管', '木质部', '水分无机盐运输', '蒸腾拉力'],
    formula: '导管位于木质部，由死细胞上下连通形成，自下而上运输水分和无机盐，动力主要来自蒸腾拉力',
    hint: '调「蒸腾强度」，看导管中水流上升速度；易错：导管运水和无机盐（向上），筛管运有机物（向下为主）。',
    params: [{ key: 't', label: '蒸腾拉力', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { t: v.t, speed: v.t / 10 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('导管：自下而上运输水分和无机盐', '导管由死细胞构成，位于木质部；蒸腾拉力是水分上升的主要动力');
      s += B(140, 68, 70, 158, '#eef4ff', BLUE, 1.6, 0);
      for (var k = 0; k < 5; k++) s += L(140, 100 + k * 30, 210, 100 + k * 30, GRAY, 1.2, true);
      for (var j = 0; j < 3; j++) s += AR(175, 215 - j * 46, 175, 185 - j * 46, BLUE, 2.2);
      s += C(175, 236, 8, BLUE, '#fff', 1.2) + T(175, 256, '根毛吸水', BLUE, 9.5, 800, 'middle');
      s += T(175, 60, '叶（蒸腾失水）', GREEN, 9.8, 800, 'middle');
      s += NOTE(280, 70, 226, 176, [
        ['蒸腾拉力', c.t + ' → 上升速度 ' + c.speed, ORANGE, 11.5],
        ['运输物质', '水分 + 溶于水中的<b>无机盐</b>', BLUE, 10.5],
        ['导管特点', '位于<b>木质部</b>，由死细胞上下贯通，管壁木质化，自下而上运输', GREEN, 10],
        ['易错', '导管运水/无机盐向上，<b>筛管</b>运有机物（主要由叶向根、果实等，方向不唯一但常向下）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['蒸腾拉力', '<b>' + c.t + '</b> → 水分上升速度指数 ' + c.speed],
        ['导管', '位于<b>木质部</b>，由一串死细胞上下连通形成，自下而上运输<b>水分和无机盐</b>'],
        ['动力', '主要来自<b>蒸腾拉力</b>，根压也起作用；无机盐随水一起运输'],
        ['易错', '导管是死细胞、筛管是活细胞（成熟筛管细胞无细胞核）；导管向上、筛管主要向下']]);
    }
  });

  /* j22 筛管运输 */
  BI({
    id: 'bio-j22', title: '筛管运输有机物',
    match: ['筛管', '韧皮部', '有机物运输', '光合产物'],
    formula: '筛管位于韧皮部，由活细胞连接而成，把叶片光合作用制造的有机物运输到根、茎、果实等部位',
    hint: '调「光合产物量」，看有机物由叶片经筛管向根与果实输送；易错：筛管是活细胞，运输方向为「源→库」。',
    params: [{ key: 'p', label: '光合产物量', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { p: v.p, flow: v.p / 10 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('筛管：运输光合作用制造的有机物', '筛管位于韧皮部，由活细胞构成，运输方向为「制造/储存部位 → 需要部位」');
      s += EL(190, 88, 56, 24, '#d8efd2', GREEN, 1.6) + T(190, 92, '叶片（源）', GREEN, 10, 800, 'middle');
      s += B(170, 108, 40, 122, '#fff2d8', ORANGE, 1.6, 0);
      for (var k = 0; k < 4; k++) s += L(170, 118 + k * 30, 210, 118 + k * 30, ORANGE, 1.4, true);
      for (var j = 0; j < 3; j++) s += AR(190, 130 + j * 36, 190, 156 + j * 36, ORANGE, 2.2);
      s += C(190, 240, 10, '#e9dfc9', BROWN, 1.4) + T(190, 260, '根 / 果实（库）', BROWN, 9.5, 800, 'middle');
      s += NOTE(280, 70, 226, 176, [
        ['光合产物', c.p + ' → 运输通量 ' + c.flow, ORANGE, 11.5],
        ['运输物质', '光合作用制造的<b>有机物</b>（如蔗糖、淀粉分解产物）', GREEN, 10.5],
        ['筛管特点', '位于<b>韧皮部</b>，由活细胞上下连接，相邻细胞间有筛孔', BLUE, 10],
        ['易错', '「源→库」而非固定向下：叶片制造的有机物可向上运往花果，也可向下运往根', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['光合产物', '<b>' + c.p + '</b> → 筛管运输通量 ' + c.flow],
        ['筛管', '位于<b>韧皮部</b>，由活细胞连接而成，运输光合作用制造的<b>有机物</b>'],
        ['运输方向', '由「源」（制造或储存有机物的部位）到「库」（消耗或储存的部位），并非固定向下'],
        ['易错', '导管（木质部、死细胞、运水与无机盐）与筛管（韧皮部、活细胞、运有机物）要分清']]);
    }
  });

  /* j23 植物对水分吸收 */
  BI({
    id: 'bio-j23', title: '植物对水分的吸收',
    match: ['根毛吸水', '吸水', '渗透', '细胞液浓度'],
    formula: '根毛区表皮细胞向外突起形成根毛，增大吸水面积；当根毛细胞液浓度大于土壤溶液浓度时细胞吸水，反之失水',
    hint: '调「土壤溶液浓度」，看根毛细胞吸水或失水；易错：施肥过浓会「烧苗」是因为根细胞失水。',
    params: [{ key: 'c', label: '土壤溶液浓度相对值', min: 1, max: 20, step: 1, def: 5 }],
    calc: function (v) {
      var cell = 10;
      return { soil: v.c, cell: cell, absorb: v.c < cell, diff: cell - v.c };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('根毛吸水：细胞液浓度 vs 土壤溶液浓度', c.absorb ? '根毛细胞液(10) > 土壤溶液(' + c.soil + ') → 细胞吸水' : '根毛细胞液(10) < 土壤溶液(' + c.soil + ') → 细胞失水（烧苗）');
      s += B(36, 76, 468, 146, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += B(240, 92, 168, 114, '#eef8ea', GREEN, 1.8, 6) + T(324, 110, '根毛细胞（细胞液 10）', GREEN, 10, 800, 'middle');
      s += B(64, 100, 130, 98, '#dbeaff', BLUE, 1.4, 6) + T(129, 118, '土壤溶液（' + c.soil + '）', BLUE, 10, 800, 'middle');
      for (var k = 0; k < 3; k++) {
        if (c.absorb) s += AR(200, 132 + k * 20, 234, 132 + k * 20, GREEN, 2.4);
        else s += AR(234, 132 + k * 20, 200, 132 + k * 20, RED, 2.4);
      }
      s += NOTE(36, 236, 468, 74, [
        ['浓度对比', '细胞液 10 vs 土壤溶液 ' + c.soil + ' → ' + (c.absorb ? '<b>吸水</b>' : '<b>失水</b>'), c.absorb ? GREEN : RED, 11],
        ['吸水部位', '根尖<b>成熟区</b>的根毛，根毛大大增加与土壤接触的表面积', BLUE, 10],
        ['易错', '施肥过浓或盐碱地使土壤溶液浓度过高，根细胞<b>失水</b>，出现「烧苗」', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['土壤溶液浓度', '<b>' + c.soil + '</b>（根毛细胞液 10）→ 细胞' + (c.absorb ? '<b>吸水</b>' : '<b>失水</b>')],
        ['吸水原理', '根毛细胞液浓度<b>大于</b>土壤溶液浓度时吸水；小于时失水'],
        ['主要部位', '根尖<b>成熟区</b>的根毛（表皮细胞向外突起，增大吸水面积）'],
        ['易错', '一次施肥过多会使土壤溶液浓度过高导致根细胞失水「烧苗」，应及时浇水稀释']]);
    }
  });

  /* j24 光合与呼吸的碳氧平衡 */
  BI({
    id: 'bio-j24', title: '光合作用与呼吸作用的碳氧平衡',
    match: ['碳氧平衡', '光合与呼吸对比', '昼夜气体变化'],
    formula: '光合作用吸收 CO₂ 释放 O₂（需光），呼吸作用吸收 O₂ 释放 CO₂（时刻进行）；两者共同维持生物圈碳—氧平衡',
    hint: '切「白天/夜晚」，看两种作用的相对强弱与气体净变化；易错：夜间植物只进行呼吸作用，释放 CO₂。',
    params: [{ key: 'day', label: '时段', type: 'toggle', def: 0, options: ['白天（有光）', '夜晚（无光）'] }],
    calc: function (v) {
      return v.day ? { day: true, photo: 100, resp: 40, netO2: '+60', netCO2: '−60' } :
        { day: false, photo: 0, resp: 40, netO2: '−40', netCO2: '+40' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('光合作用与呼吸作用的碳氧平衡', c.day ? '白天：光合 > 呼吸，净吸收 CO₂、释放 O₂' : '夜晚：只有呼吸，净吸收 O₂、释放 CO₂');
      s += B(36, 74, 220, 142, '#f3f9f2', GREEN, 1.4, 6) + T(146, 96, '光合作用（叶绿体）', GREEN, 10.5, 800, 'middle');
      s += T(146, 132, '强度 ' + c.photo, GREEN, 11.5, 800, 'middle');
      s += T(146, 166, 'CO₂ → O₂', GRAY, 10, 700, 'middle');
      s += B(284, 74, 220, 142, '#fff7ec', RED, 1.4, 6) + T(394, 96, '呼吸作用（线粒体）', RED, 10.5, 800, 'middle');
      s += T(394, 132, '强度 ' + c.resp, RED, 11.5, 800, 'middle');
      s += T(394, 166, 'O₂ → CO₂', GRAY, 10, 700, 'middle');
      s += NOTE(36, 234, 468, 76, [
        ['净气体变化', 'O₂ ' + c.netO2 + '，CO₂ ' + c.netCO2, ORANGE, 11.5],
        ['意义', '绿色植物光合作用维持生物圈中<b>碳—氧平衡</b>', GREEN, 10.5],
        ['易错', '夜间植物<b>仍进行呼吸作用</b>（吸收 O₂、放 CO₂），所以卧室不宜放过多大型绿植', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['时段', (c.day ? '白天' : '夜晚') + '：光合 ' + c.photo + '、呼吸 ' + c.resp],
        ['净变化', 'O₂ ' + c.netO2 + '，CO₂ ' + c.netCO2],
        ['碳氧平衡', '光合作用消耗 CO₂、释放 O₂，与生物呼吸及燃料燃烧相抗衡，维持大气中 CO₂ 与 O₂ 相对稳定'],
        ['易错', '呼吸作用昼夜不停；只有有光且光合强于呼吸时，植物才净释放 O₂']]);
    }
  });

  /* j25 藻类苔藓蕨类 */
  BI({
    id: 'bio-j25', title: '藻类、苔藓与蕨类植物',
    match: ['藻类植物', '苔藓植物', '蕨类植物', '孢子植物', '演化顺序'],
    formula: '藻类（无根茎叶分化）→ 苔藓（有茎叶、无真正根和输导组织）→ 蕨类（有根茎叶和输导组织），均用孢子繁殖',
    hint: '点选「类群」，看结构复杂度递进；易错：苔藓没有真正的根，只有假根；蕨类有输导组织。',
    params: [{ key: 'k', label: '植物类群', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['藻类', '苔藓', '蕨类'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '藻类植物', struct: '无根、茎、叶的分化', life: '大多生活在水中，如海带、紫菜、衣藻', role: '释放氧气（占地球氧的重要来源）' },
        { name: '苔藓植物', struct: '有茎和叶，<b>无真正根</b>（假根），无输导组织', life: '阴湿陆地，如葫芦藓、墙藓', role: '监测空气污染程度的指示植物' },
        { name: '蕨类植物', struct: '有真正的<b>根、茎、叶</b>，内有输导组织', life: '阴湿陆地，如肾蕨、满江红、煤的历史来源', role: '植株较高大；古代蕨类形成煤' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('孢子植物演化：藻类 → 苔藓 → 蕨类', c.name + '：' + c.struct);
      s += B(36, 70, 468, 158, '#f3f9f2', '#c3cad6', 1.2, 5);
      if (k === 0) {
        s += PATH('M 70 174 Q 140 138 210 174 T 350 174 T 480 174', 'none', GREEN, 3);
        s += C(130, 162, 6, TEAL, '#fff', 1) + C(280, 168, 6, TEAL, '#fff', 1) + C(410, 160, 6, TEAL, '#fff', 1);
        s += T(270, 112, '无根茎叶分化 · 水中生活', GREEN, 10.5, 800, 'middle');
      } else if (k === 1) {
        s += L(36, 208, 504, 208, BROWN, 2.4);
        [130, 210, 290, 370].forEach(function (x) {
          s += L(x, 208, x, 158, GREEN, 2) + EL(x - 12, 162, 12, 5, '#9cc76b', GREEN, 1) + EL(x + 12, 162, 12, 5, '#9cc76b', GREEN, 1);
          s += L(x - 5, 208, x - 8, 216, BROWN, 1) + L(x + 5, 208, x + 8, 216, BROWN, 1);
        });
        s += T(270, 112, '矮小 · 假根 · 无输导组织', ORANGE, 10.5, 800, 'middle');
      } else {
        s += L(36, 208, 504, 208, BROWN, 2.4);
        [150, 270, 390].forEach(function (x) {
          s += L(x, 208, x, 112, GREEN, 2.6);
          for (var j = 0; j < 4; j++) {
            var yy = 196 - j * 22, lw = 24 - j * 3;
            s += L(x, yy, x - lw, yy - 12, GREEN, 1.8) + L(x, yy, x + lw, yy - 12, GREEN, 1.8);
          }
        });
        s += T(270, 92, '根茎叶齐全 · 有输导组织 · 较高大', GREEN, 10.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['结构特征', c.struct, ORANGE, 10.5], ['生活与价值', c.life + '；' + c.role, BLUE, 10],
        ['易错', '三类都靠<b>孢子</b>繁殖（不产生种子）；苔藓<b>无真正根</b>，蕨类有真正的根和输导组织', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前类群', '<b>' + c.name + '</b>：' + c.struct],
        ['生活与价值', c.life + '；' + c.role],
        ['演化顺序', '藻类（无根茎叶）→ 苔藓（茎叶＋假根，无输导）→ 蕨类（根茎叶＋输导组织）'],
        ['易错', '三者都是<b>孢子植物</b>，不产生种子；苔藓的「根」是假根，只起固定作用']]);
    }
  });

  /* j26 种子植物 */
  BI({
    id: 'bio-j26', title: '种子植物：裸子与被子植物',
    match: ['种子植物', '裸子植物', '被子植物', '松', '桃'],
    formula: '种子植物用种子繁殖；裸子植物种子裸露无果皮包被（松、杉、银杏），被子植物种子外有果皮包被（有花和果实）',
    hint: '切「裸子/被子」，看种子是否有果皮包被；易错：松球果不是果实，松种子裸露。',
    params: [{ key: 'k', label: '类群', type: 'toggle', def: 0, options: ['裸子植物', '被子植物'] }],
    calc: function (v) {
      return v.k ? { naked: false, name: '被子植物', ex: '桃、李、水稻、小麦、油菜', feat: '种子外有<b>果皮</b>包被，有真正的花和果实，是分布最广、种类最多的植物类群' } :
        { naked: true, name: '裸子植物', ex: '松、杉、柏、银杏、苏铁', feat: '种子<b>裸露</b>，无果皮包被；无真正的花和果实，多为常绿乔木' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('种子植物：裸子 vs 被子', c.name + '：' + c.ex);
      s += B(36, 72, 468, 154, '#f3f9f2', '#c3cad6', 1.2, 5);
      s += L(160, 210, 160, 118, BROWN, 4);
      s += C(160, 106, 44, '#9cc76b', GREEN, 1.4);
      if (c.naked) {
        s += EL(160, 174, 18, 12, '#e8d3a8', BROWN, 1.6) + T(160, 178, '球果', BROWN, 9, 800, 'middle');
        s += C(160, 174, 6, GOLD, ORANGE, 1.4) + T(230, 164, '种子裸露，无果皮', RED, 10, 800);
        s += AR(182, 174, 224, 174, RED, 1.8);
      } else {
        s += C(160, 168, 22, '#fdeaea', RED, 1.8) + T(160, 172, '果实', RED, 9.5, 800, 'middle');
        s += C(160, 168, 9, '#ffe6c8', ORANGE, 1.4) + T(240, 164, '果皮包被种子', GREEN, 10, 800);
        s += AR(184, 168, 234, 168, GREEN, 1.8);
      }
      s += NOTE(36, 240, 468, 70, [
        ['代表植物', c.ex, ORANGE, 10.5], ['主要特征', c.feat, BLUE, 10],
        ['易错', '松的「球果」<b>不是果实</b>（无果皮），银杏的「白果」是种子不是果实', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类群', '<b>' + c.name + '</b>，代表：' + c.ex], ['主要特征', c.feat],
        ['共同点', '都产生<b>种子</b>并用种子繁殖，摆脱了孢子繁殖对水的依赖，更适应陆地生活'],
        ['易错', '松球果不是果实；银杏「白果」是裸露的种子，银杏属于裸子植物']]);
    }
  });

  /* j27 被子植物的一生 */
  BI({
    id: 'bio-j27', title: '被子植物的一生',
    match: ['被子植物的一生', '种子萌发', '开花结果', '生命周期'],
    formula: '种子 → 萌发成幼苗 → 植株生长 → 开花 → 传粉受精 → 结果产生种子，完成一个生命周期',
    hint: '调「生活阶段」，看全周期循环；易错：开花和结果之间必须经过传粉和受精两个过程。',
    params: [{ key: 't', label: '生活阶段', min: 0, max: 5, step: 1, def: 3,
      display: function (v) { return ['种子', '萌发', '幼苗生长', '开花', '传粉受精', '结果'][Math.round(v)]; } }],
    calc: function (v) { return { t: Math.round(clamp(v.t, 0, 5)) }; },
    draw: function (v) {
      var stages = ['种子', '萌发', '幼苗', '开花', '传粉受精', '结果'], c = this.calc(v), k = c.t;
      var s = HEAD('被子植物的一生（生命周期）', '种子 → 萌发 → 生长 → 开花 → 传粉受精 → 结果 → 新种子');
      s += CHAIN(stages.map(function (lb, i) { return { t: lb, c: i === k ? ORANGE : GREEN }; }), k, 148);
      s += NOTE(36, 226, 468, 84, [
        ['当前阶段', '<b>' + stages[k] + '</b>（第 ' + (k + 1) + ' / 6 阶段）', ORANGE, 11.5],
        ['关键 Transition', '种子萌发需适宜温度、水分、空气；开花后必须经<b>传粉和受精</b>才能结果', BLUE, 10],
        ['易错', '不是所有花都能结果（未传粉受精、或仅雄花不能结果）；子房发育成果实、胚珠发育成种子', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', '<b>' + ['种子', '萌发', '幼苗', '开花', '传粉受精', '结果'][c.t] + '</b>'],
        ['完整周期', '种子 → 萌发 → 幼苗 → 植株生长 → 开花 → 传粉与受精 → 果实和种子'],
        ['关键条件', '萌发需适宜温度、一定水分、充足空气；结果需经过传粉与受精'],
        ['易错', '开花≠结果，必须经过<b>传粉和受精</b>；只有雌蕊的子房才能发育成果实']]);
    }
  });

  /* j28 人的生殖过程 */
  BI({
    id: 'bio-j28', title: '人的生殖过程',
    match: ['人的生殖', '受精', '受精卵', '着床', '胚胎发育', '胎盘'],
    formula: '精子与卵细胞在输卵管结合成受精卵 → 细胞分裂形成胚泡并植入子宫内膜（着床）→ 胚胎在子宫内经胎盘获取营养发育',
    hint: '调「发育阶段」，看受精部位与胚胎发育；易错：受精在输卵管，胚胎发育主要在子宫，胎盘是物质交换器官。',
    params: [{ key: 't', label: '发育阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['受精（输卵管）', '着床（子宫）', '胚胎发育', '分娩'][Math.round(v)]; } }],
    calc: function (v) { return { t: Math.round(clamp(v.t, 0, 3)) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人的生殖与胚胎发育', ['精子 + 卵细胞 → 受精卵（输卵管）', '胚泡植入子宫内膜（着床）',
        '胚胎在子宫内经胎盘与母体交换物质', '胎儿成熟，经阴道分娩'][c.t]);
      s += EL(240, 152, 88, 62, '#fdeaea', RED, 2);
      s += PATH('M 152 132 Q 118 106 100 132', 'none', ORANGE, 4) + PATH('M 152 172 Q 118 198 100 172', 'none', ORANGE, 4);
      s += C(120, 132, 9, '#ffe6c8', ORANGE, 1.4) + C(120, 172, 9, '#ffe6c8', ORANGE, 1.4);
      if (c.t === 0) s += C(132, 152, 8, PURPLE, '#fff', 1.4) + T(132, 138, '受精卵', PURPLE, 9, 800);
      else {
        s += C(240, 152, c.t === 1 ? 9 : c.t === 2 ? 26 : 34, '#ffe6c8', ORANGE, 1.6);
        if (c.t >= 2) s += C(240, 152, 16, '#f7f9fc', PURPLE, 1.2) + T(240, 156, '胎儿', PURPLE, 9, 800, 'middle');
        s += L(240, 100, 240, 124, BLUE, 2) + T(252, 108, '胎盘（物质交换）', BLUE, 9, 700);
      }
      s += NOTE(36, 236, 468, 74, [
        ['生殖细胞', '睾丸产生精子，卵巢产生卵细胞；<b>受精卵</b>是新生命的起点', ORANGE, 10],
        ['发育场所', '受精在<b>输卵管</b>，胚胎发育主要在<b>子宫</b>，通过胎盘和脐带从母体获得营养与氧', BLUE, 10],
        ['易错', '胎儿与母体血液<b>不直接混合</b>，通过胎盘进行物质交换；怀孕约 280 天', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', '<b>' + ['受精（输卵管）', '着床（子宫）', '胚胎发育', '分娩'][c.t] + '</b>'],
        ['受精', '精子与卵细胞在<b>输卵管</b>结合形成受精卵，受精卵是新生命的起点'],
        ['胚胎发育', '主要在<b>子宫</b>内进行，通过<b>胎盘和脐带</b>从母体获得氧气与营养物质，排出代谢废物'],
        ['易错', '胎儿血液与母体血液<b>不直接相通</b>；受精≠着床，受精在输卵管、着床在子宫']]);
    }
  });

  /* j29 青春期发育 */
  BI({
    id: 'bio-j29', title: '青春期发育',
    match: ['青春期', '第二性征', '身高突增', '性发育'],
    formula: '青春期最突出特征是身高突增；性器官迅速发育并分泌性激素，出现第二性征；神经系统与心脏功能显著增强',
    hint: '调「年龄」，看身高增长曲线与第二性征出现；易错：身高突增是青春期最显著特征，不是体重。',
    params: [{ key: 'age', label: '年龄 (岁)', min: 8, max: 20, step: 1, def: 14 }],
    calc: function (v) {
      var h = 125 + 55 / (1 + Math.exp(-(v.age - 12) * 0.9));
      return { age: v.age, h: h, pub: v.age >= 10 && v.age <= 18 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('青春期发育：身高突增与性发育', '青春期约 10~20 岁，是身体发育和智力发展的黄金时期');
      var x = 48, y = 76, w = 300, h = 148;
      s += axes(x, y, w, h, '年龄/岁', '身高/cm');
      var pts = [], k;
      for (k = 0; k <= 24; k++) {
        var a = 8 + k / 24 * 12;
        pts.push([x + k / 24 * w, y + h - clamp((125 + 55 / (1 + Math.exp(-(a - 12) * 0.9)) - 120) / 70, 0, 1) * h]);
      }
      s += curve(pts, GREEN, 2.6);
      var qx = x + (c.age - 8) / 12 * w;
      s += L(qx, y, qx, y + h, ORANGE, 1.2, true) + C(qx, y + h - clamp((c.h - 120) / 70, 0, 1) * h, 5, RED, '#fff', 1.2);
      s += NOTE(360, 72, 166, 180, [
        ['年龄 / 身高', c.age + ' 岁 · 约 ' + n(c.h, 0) + ' cm', ORANGE, 11],
        ['最突出特征', '<b>身高突增</b>', GREEN, 10.5],
        ['性发育', '性器官迅速发育，分泌性激素，出现第二性征', BLUE, 10],
        ['易错', '青春期开始早晚会因性别、个体而异；应正确对待生理与心理变化', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['年龄 / 身高', '<b>' + c.age + ' 岁，约 ' + n(c.h, 0) + ' cm</b>'],
        ['最突出特征', '<b>身高突增</b>（生长激素与性激素共同作用）'],
        ['主要变化', '性器官迅速发育并出现第二性征；神经系统、心脏和肺功能显著增强；独立意识增强'],
        ['易错', '第二性征由<b>性激素</b>引起（男：睾丸分泌雄性激素；女：卵巢分泌雌性激素），生殖器官属于第一性征']]);
    }
  });

  /* j30 食物消化吸收 */
  BI({
    id: 'bio-j30', title: '食物的消化与吸收',
    match: ['消化', '吸收', '小肠', '淀粉', '蛋白质', '脂肪'],
    formula: '淀粉→麦芽糖→葡萄糖；蛋白质→多肽→氨基酸；脂肪→甘油+脂肪酸；<b>小肠</b>是消化和吸收的主要场所',
    hint: '点选「营养物质」，看起始消化部位与终产物；易错：淀粉起始于口腔，蛋白质起始于胃，脂肪主要在小肠。',
    params: [{ key: 'k', label: '营养物质', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['淀粉（糖类）', '蛋白质', '脂肪'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '淀粉', start: '口腔（唾液淀粉酶）', end: '葡萄糖', where: '小肠（肠液、胰液）' },
        { name: '蛋白质', start: '胃（胃蛋白酶）', end: '氨基酸', where: '小肠（肠液、胰液）' },
        { name: '脂肪', start: '主要在小肠（胆汁乳化＋脂肪酶）', end: '甘油 + 脂肪酸', where: '小肠' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('食物消化吸收：小肠是主要场所', c.name + '：' + c.start + ' → ' + c.end);
      s += CHAIN([
        { t: '口腔', s: v.k === 0 ? '淀粉开始消化' : '咀嚼', c: BLUE },
        { t: '胃', s: v.k === 1 ? '蛋白质开始消化' : '暂存', c: ORANGE },
        { t: '小肠', s: '彻底消化＋吸收', c: GREEN },
        { t: '大肠', s: '吸收水/无机盐', c: BROWN }
      ], 2, 146);
      s += NOTE(36, 224, 468, 86, [
        ['起始与终产物', c.name + '起始于' + c.start + '，在' + c.where + '彻底分解为<b>' + c.end + '</b>', ORANGE, 10.2],
        ['小肠适于吸收', '长约 5~6 m，内表面有皱襞和小肠绒毛，壁薄仅一层上皮细胞，富含毛细血管', GREEN, 10],
        ['易错', '胆汁<b>不含消化酶</b>，只对脂肪起乳化作用；<b>小肠</b>是消化和吸收的主要场所，胃只吸收少量水和酒精', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['营养物质', '<b>' + c.name + '</b>：起始于' + c.start + '，终产物 ' + c.end],
        ['三大有机物消化', '淀粉（口腔起）→葡萄糖；蛋白质（胃起）→氨基酸；脂肪（小肠起，胆汁乳化）→甘油＋脂肪酸'],
        ['小肠适应特征', '长、有皱襞和小肠绒毛（面积大）、绒毛壁与毛细血管壁仅一层上皮细胞、含多种消化液'],
        ['易错', '胆汁由<b>肝脏</b>分泌、不含消化酶；小肠是消化和吸收的主要场所']]);
    }
  });

  /* j31 血液循环 */
  BI({
    id: 'bio-j31', title: '血液循环：体循环与肺循环',
    match: ['血液循环', '体循环', '肺循环', '动脉血', '静脉血'],
    formula: '体循环：左心室→主动脉→全身毛细血管→上下腔静脉→右心房；肺循环：右心室→肺动脉→肺部毛细血管→肺静脉→左心房',
    hint: '切「体循环/肺循环」，看血流方向与动静脉血转变；易错：动脉/静脉按血流方向分，动脉血/静脉血按含氧量分。',
    params: [{ key: 'k', label: '循环路径', type: 'toggle', def: 0, options: ['体循环', '肺循环'] }],
    calc: function (v) {
      return v.k ? { pulm: true, name: '肺循环', path: '右心室 → 肺动脉 → 肺部毛细血管 → 肺静脉 → 左心房', change: '静脉血 → 动脉血（释放 CO₂、结合 O₂）' } :
        { pulm: false, name: '体循环', path: '左心室 → 主动脉 → 全身毛细血管 → 上下腔静脉 → 右心房', change: '动脉血 → 静脉血（供 O₂ 和营养、带走 CO₂ 和废物）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('血液循环：' + c.name, c.path);
      s += B(36, 76, 468, 152, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += FBOX(56, 130, 96, 48, '右心', '右房/右室', BLUE, false);
      s += FBOX(386, 130, 96, 48, '左心', '左房/左室', RED, false);
      s += FBOX(206, 86, 126, 38, c.pulm ? '肺部毛细血管' : '全身毛细血管', c.pulm ? '气体交换' : '物质交换', GREEN, false);
      s += FBOX(206, 182, 126, 38, c.pulm ? '肺静脉（动脉血）' : '上下腔静脉（静脉血）', '回流', BLUE, false);
      if (c.pulm) {
        s += AR(156, 150, 202, 112, BLUE, 2.8) + AR(332, 112, 382, 150, RED, 2.8);
      } else {
        s += AR(386, 150, 336, 112, RED, 2.8) + AR(202, 112, 156, 150, BLUE, 2.8);
      }
      s += NOTE(36, 240, 468, 70, [
        ['血液变化', c.change, ORANGE, 11],
        ['易错', '<b>动脉血</b>含氧丰富色鲜红、<b>静脉血</b>含氧少色暗红；肺动脉流静脉血、肺静脉流动脉血（按路径判，不按血管名）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['循环路径', '<b>' + c.name + '</b>：' + c.path], ['血液变化', c.change],
        ['体循环', '左心室→主动脉→全身毛细血管→上下腔静脉→右心房（动脉血变静脉血）'],
        ['肺循环', '右心室→肺动脉→肺部毛细血管→肺静脉→左心房（静脉血变动脉血）'],
        ['易错', '动脉/静脉按<b>血流方向</b>（离开心脏/回到心脏）分；动脉血/静脉血按<b>含氧量</b>分；两条循环在心脏处连通']]);
    }
  });

  /* j32 心脏泵血 */
  BI({
    id: 'bio-j32', title: '心脏泵血与瓣膜',
    match: ['心脏四腔', '瓣膜', '房室瓣', '动脉瓣', '左心室', '收缩舒张'],
    formula: '心房舒张时静脉血/动脉血入心房 → 心房收缩、房室瓣开、血液入心室 → 心室收缩、房室瓣关、动脉瓣开、血液射入动脉',
    hint: '调「心动周期阶段」，看瓣膜开合与血流方向；易错：瓣膜保证血液单向流动，心室壁左厚右薄。',
    params: [{ key: 't', label: '心动周期', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['心房收缩', '心室收缩', '全心舒张'][Math.round(v)]; } }],
    calc: function (v) { return { t: Math.round(clamp(v.t, 0, 2)), avOpen: v.t === 0, semOpen: v.t === 1 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('心脏四腔与瓣膜：单向泵血', ['心房收缩→血入心室', '心室收缩→血射入动脉', '全心舒张→静脉血回流心房'][c.t]);
      s += B(136, 86, 92, 62, '#dbeaff', BLUE, 1.8, 6) + T(182, 102, '右心房', BLUE, 10, 800, 'middle');
      s += B(136, 166, 92, 62, '#dbeaff', BLUE, 1.8, 6) + T(182, 186, '右心室', BLUE, 10, 800, 'middle');
      s += B(312, 86, 92, 62, '#fdeaea', RED, 1.8, 6) + T(358, 102, '左心房', RED, 10, 800, 'middle');
      s += B(312, 166, 92, 78, '#fdeaea', RED, 2.4, 6) + T(358, 198, '左心室\n（壁最厚）', RED, 10, 800, 'middle');
      s += L(182, 148, 182, 166, c.avOpen ? GREEN : RED, c.avOpen ? 3 : 2, !c.avOpen);
      s += L(358, 148, 358, 166, c.avOpen ? GREEN : RED, c.avOpen ? 3 : 2, !c.avOpen);
      s += AR(182, 158, 182, 176, c.avOpen ? GREEN : LGRAY, 2);
      s += AR(358, 158, 358, 176, c.avOpen ? GREEN : LGRAY, 2);
      if (c.semOpen) { s += AR(230, 196, 306, 196, RED, 2.8) + AR(230, 118, 306, 118, BLUE, 2.8); }
      s += NOTE(36, 252, 468, 58, [
        ['瓣膜状态', '房室瓣' + (c.avOpen ? '开' : '关') + '、动脉瓣' + (c.semOpen ? '开' : '关'), ORANGE, 11],
        ['易错', '瓣膜只能<b>单向开放</b>防止血液倒流；左心室壁最厚（需把血泵向全身）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['心动周期', '<b>' + ['心房收缩', '心室收缩', '全心舒张'][c.t] + '</b>；房室瓣' + (c.avOpen ? '开放' : '关闭') + '、动脉瓣' + (c.semOpen ? '开放' : '关闭')],
        ['血流方向', '静脉 → 心房 →（房室瓣）→ 心室 →（动脉瓣）→ 动脉，<b>单向流动</b>'],
        ['心脏四腔', '左心房/左心室流动脉血，右心房/右心室流静脉血；左右完全隔开'],
        ['易错', '<b>左心室壁最厚</b>（输送距离最远）；房室瓣防心室血倒流回心房，动脉瓣防动脉血倒流回心室']]);
    }
  });

  /* j33 肺内气体交换 */
  BI({
    id: 'bio-j33', title: '肺泡与血液的气体交换',
    match: ['肺泡', '气体交换', '氧气扩散', '二氧化碳扩散'],
    formula: '肺泡壁和毛细血管壁都仅由一层上皮细胞构成；O₂ 由肺泡扩散入血液，CO₂ 由血液扩散入肺泡',
    hint: '调「肺泡通气量」，看 O₂/CO₂ 扩散箭头；易错：气体靠扩散作用交换，方向由浓度（分压）高到低。',
    params: [{ key: 'v', label: '通气量', min: 10, max: 100, step: 10, def: 70 }],
    calc: function (v) { return { v: v.v, o2: 20 + v.v * 0.7 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('肺泡内的气体交换', '肺泡壁与毛细血管壁都只有一层上皮细胞，利于气体扩散');
      s += C(165, 148, 62, '#eaf4ff', BLUE, 2.2) + T(165, 152, '肺泡（O₂多）', BLUE, 10.5, 800, 'middle');
      s += PATH('M 262 118 Q 320 118 320 148 Q 320 178 262 178', 'none', RED, 3);
      s += PATH('M 262 178 Q 320 178 320 208 Q 320 238 262 238', 'none', BLUE, 3);
      s += T(360, 132, '毛细血管', GRAY, 9.5, 700);
      s += AR(226, 138, 282, 138, RED, 2.6) + T(254, 126, 'O₂', RED, 10, 800, 'middle');
      s += AR(282, 168, 226, 168, BLUE, 2.6) + T(254, 184, 'CO₂', BLUE, 10, 800, 'middle');
      s += NOTE(36, 244, 468, 66, [
        ['通气量', c.v + ' → 血液含氧指数约 ' + n(c.o2, 0), ORANGE, 11],
        ['交换结果', '静脉血 → 动脉血（O₂ 增加、CO₂ 减少）', GREEN, 10.5],
        ['易错', '气体交换靠<b>扩散作用</b>（高浓度→低浓度），不消耗能量；肺泡适于交换的特点：数量多、壁薄、外包毛细血管', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['通气量', '<b>' + c.v + '</b> → 血液含氧指数约 ' + n(c.o2, 0)],
        ['交换方向', 'O₂：肺泡 → 血液；CO₂：血液 → 肺泡（通过<b>扩散作用</b>）'],
        ['结构适应', '肺泡数量多、总面积大；肺泡壁与毛细血管壁都<b>仅一层上皮细胞</b>；肺泡外包丰富毛细血管'],
        ['易错', '肺内气体交换后血液由<b>静脉血变为动脉血</b>，与组织处气体交换方向相反']]);
    }
  });

  /* j34 呼吸运动 */
  BI({
    id: 'bio-j34', title: '呼吸运动：吸气与呼气',
    match: ['呼吸运动', '膈肌', '肋间肌', '胸腔容积', '吸气', '呼气'],
    formula: '吸气：肋间肌与膈肌收缩→胸廓扩大→肺内压降低→气体入肺；呼气：肌肉舒张→胸廓缩小→肺内压升高→气体出肺',
    hint: '切「吸气/呼气」，看膈肌位置、胸腔容积与气压；易错：膈肌收缩时下降（不是上升）。',
    params: [{ key: 'inh', label: '呼吸状态', type: 'toggle', def: 0, options: ['吸气', '呼气'] }],
    calc: function (v) {
      return v.inh ? { inhale: false, name: '呼气', muscle: '肋间肌、膈肌舒张', diaphragm: '膈顶部上升',
        vol: '胸廓缩小', p: '肺内压 > 外界' } :
        { inhale: true, name: '吸气', muscle: '肋间肌、膈肌收缩', diaphragm: '膈顶部下降', vol: '胸廓扩大', p: '肺内压 < 外界' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('呼吸运动：吸气与呼气', c.muscle + ' → ' + c.vol + ' → ' + c.p);
      var dy = c.inhale ? 26 : -6;
      s += B(110, 78, 190, 110, '#f7f9fc', '#c3cad6', 1.4, 6);
      s += EL(205, 132, 70, 38, '#eaf4ff', BLUE, 1.6);
      s += PATH('M 110 ' + (174 + dy) + ' Q 205 ' + (198 + dy) + ' 300 ' + (174 + dy), 'none', RED, 3.4);
      s += T(205, 196 + dy, '膈（' + c.diaphragm + '）', RED, 9.8, 800, 'middle');
      if (c.inhale) {
        s += AR(205, 60, 205, 104, GREEN, 2.8) + T(218, 72, '外界气体入肺', GREEN, 10, 800);
      } else {
        s += AR(205, 104, 205, 60, ORANGE, 2.8) + T(218, 72, '肺内气体排出', ORANGE, 10, 800);
      }
      s += NOTE(330, 70, 196, 176, [
        ['状态', c.name, ORANGE, 12], ['肌肉', c.muscle, BLUE, 10.5],
        ['膈顶部', c.diaphragm, RED, 10.5], ['胸廓 / 气压', c.vol + '；' + c.p, GREEN, 10],
        ['易错', '膈肌<b>收缩→顶部下降→吸气</b>；舒张→顶部上升→呼气', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['呼吸状态', '<b>' + c.name + '</b>：' + c.muscle + '，' + c.diaphragm + '，' + c.vol],
        ['吸气', '肋间肌与膈肌<b>收缩</b> → 胸廓扩大 → 肺扩张 → 肺内压低于外界 → 气体入肺'],
        ['呼气', '肋间肌与膈肌<b>舒张</b> → 胸廓缩小 → 肺回缩 → 肺内压高于外界 → 气体出肺'],
        ['易错', '吸气是<b>主动</b>过程（肌肉收缩），平静呼气是被动过程；膈肌收缩时膈顶<b>下降</b>']]);
    }
  });

  /* j35 尿液形成 */
  BI({
    id: 'bio-j35', title: '尿液形成：滤过与重吸收',
    match: ['尿液形成', '肾小球滤过', '肾小管重吸收', '原尿', '肾小囊'],
    formula: '肾小球和肾小囊内壁滤过形成原尿（不含血细胞和大分子蛋白质）；肾小管重吸收全部葡萄糖、大部分水和部分无机盐后形成尿液',
    hint: '调「重吸收强度」，看原尿→尿液成分变化；易错：原尿与尿液最大区别是原尿含葡萄糖、尿液不含。',
    params: [{ key: 'r', label: '肾小管重吸收率 (%)', min: 50, max: 100, step: 10, def: 90 }],
    calc: function (v) {
      var gl = 180, re = v.r / 100;
      return { r: v.r, orig: gl, urine: gl * (1 - re * 0.9), glucose: v.r >= 99 ? 0 : 1 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('尿液形成：肾小球滤过 + 肾小管重吸收', '滤过形成原尿 → 重吸收全部葡萄糖、大部分水、部分无机盐 → 尿液');
      s += C(120, 140, 42, '#fdeaea', RED, 2) + T(120, 144, '肾小球', RED, 9.8, 800, 'middle');
      s += PATH('M 76 140 Q 92 90 164 90 Q 180 140 164 190', 'none', BLUE, 2.4);
      s += AR(162, 140, 220, 140, ORANGE, 2.4) + T(192, 128, '滤过', ORANGE, 9.5, 800, 'middle');
      s += PATH('M 220 112 L 370 112 L 370 156 L 220 156 Z', '#fff2d8', GOLD, 1.6);
      s += T(295, 138, '肾小管（重吸收 ' + c.r + '%）', GOLD, 9.8, 800, 'middle');
      s += AR(295, 164, 295, 204, RED, 1.8) + T(295, 216, '回血液（葡萄糖/水/无机盐）', RED, 9, 700, 'middle');
      s += AR(374, 134, 440, 134, BLUE, 2.6) + T(440, 124, '尿液', BLUE, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['原尿 / 尿液', '原尿约 ' + c.orig + '（相对）→ 尿液约 ' + n(c.urine, 0) + '；尿糖：' + (c.glucose ? '有（异常）' : '无（正常）'), ORANGE, 10.5],
        ['易错', '肾小球滤过<b>不含血细胞和大分子蛋白质</b>；肾小管重吸收<b>全部葡萄糖</b>；原尿含葡萄糖、正常尿液不含', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['肾小管重吸收率', '<b>' + c.r + '%</b> → 原尿 ' + c.orig + ' → 尿液约 ' + n(c.urine, 0) + '（相对量）'],
        ['滤过', '肾小球与肾小囊内壁滤过：血细胞和大分子蛋白质<b>不能</b>通过，形成原尿'],
        ['重吸收', '肾小管重吸收<b>全部葡萄糖、大部分水、部分无机盐</b>，剩下水、无机盐、尿素等形成尿液'],
        ['易错', '原尿与血浆成分相近但<b>无大分子蛋白质</b>；尿液与原尿相比<b>无葡萄糖</b>；若尿中出现葡萄糖可能是糖尿病或肾小管病变']]);
    }
  });

  /* j36 神经系统组成 */
  BI({
    id: 'bio-j36', title: '神经系统组成',
    match: ['神经系统', '中枢神经系统', '周围神经系统', '脑', '脊髓', '神经元'],
    formula: '神经系统 = 中枢神经系统（脑＋脊髓）+ 周围神经系统（脑神经＋脊神经）；结构和功能基本单位是神经元',
    hint: '点选「组成」，看中枢与周围的分工；易错：脑神经和脊神经属于周围神经系统，不是中枢。',
    params: [{ key: 'k', label: '组成', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['整体组成', '大脑', '小脑', '脑干/脊髓'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '整体组成', desc: '中枢（脑＋脊髓）＋周围（脑神经＋脊神经）' },
        { name: '大脑', desc: '大脑皮层是调节人体生理活动的<b>最高级中枢</b>（感觉、运动、语言等）' },
        { name: '小脑', desc: '协调运动、维持<b>身体平衡</b>' },
        { name: '脑干 / 脊髓', desc: '脑干含调节心跳、呼吸、血压等基本生命活动中枢；脊髓有反射与传导功能' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('神经系统组成', c.name + '：' + c.desc);
      s += BODY(130, 158, 0.95);
      s += EL(130, 100, 20, 16, k === 1 ? '#ffe6c8' : '#f3e8ff', PURPLE, 1.6);
      s += EL(130, 112, 12, 8, k === 2 ? '#ffe6c8' : '#dbeaff', BLUE, 1.4);
      s += L(130, 120, 130, 186, k === 3 ? ORANGE : GRAY, 3);
      s += NOTE(220, 68, 286, 176, [
        ['中枢神经系统', '脑（大脑/小脑/脑干）＋脊髓', ORANGE, 10.5],
        ['周围神经系统', '脑神经（12 对）＋脊神经（31 对）', BLUE, 10.5],
        ['当前：' + c.name, c.desc, GREEN, 10],
        ['基本单位', '神经元（胞体＋树突＋轴突），接受刺激、产生并传导兴奋', GRAY, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前结构', '<b>' + c.name + '</b>：' + c.desc],
        ['中枢 vs 周围', '中枢＝脑＋脊髓；周围＝脑神经＋脊神经'],
        ['脑各部分', '大脑（最高级中枢）、小脑（平衡协调）、脑干（心跳呼吸血压等基本中枢）'],
        ['基本单位', '神经元：树突接受刺激→胞体整合→轴突传出兴奋']]);
    }
  });

  /* j37 神经冲动传导 */
  BI({
    id: 'bio-j37', title: '神经冲动传导',
    match: ['神经元', '神经冲动', '树突', '轴突', '兴奋传导'],
    formula: '神经元接受刺激后产生兴奋，沿「树突 → 胞体 → 轴突 → 轴突末梢」方向传导，传给下一个神经元或效应器',
    hint: '调「刺激强度」，看冲动沿神经元传导；易错：在一个神经元内兴奋传导方向是树突→胞体→轴突（单向）。',
    params: [{ key: 's', label: '刺激强度', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { s: v.s, freq: v.s / 10 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('神经元与神经冲动传导', '树突 → 胞体 → 轴突 → 轴突末梢（单向传导）');
      s += C(160, 152, 22, '#f3e8ff', PURPLE, 2) + C(160, 152, 8, PURPLE, '#fff', 1) + T(160, 156, '胞体', PURPLE, 8.5, 800, 'middle');
      [[136, 124], [124, 152], [136, 180]].forEach(function (q) { s += L(142, 152, q[0], q[1], PURPLE, 2); });
      s += L(182, 152, 420, 152, BLUE, 3) + T(230, 140, '轴突', BLUE, 9.5, 700);
      for (var k = 0; k < 4; k++) s += L(220 + k * 52, 144, 220 + k * 52, 160, GRAY, 1.4);
      s += AR(195, 152, 380, 152, ORANGE, 2.6);
      s += T(96, 130, '树突', PURPLE, 9.5, 700) + T(430, 156, '轴突末梢', ORANGE, 9.5, 700);
      s += NOTE(36, 236, 468, 74, [
        ['刺激强度', c.s + ' → 冲动频率约 ' + c.freq, ORANGE, 11],
        ['传导方向', '树突（接受）→ 胞体 → 轴突（传出）→ 轴突末梢', BLUE, 10.5],
        ['易错', '神经元内传导单向；神经元之间经<b>突触</b>传递也是单向的（神经递质只由突触前膜释放）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['刺激强度', '<b>' + c.s + '</b> → 神经冲动频率约 ' + c.freq],
        ['神经元结构', '胞体（含核）＋树突（短、分支多、接受刺激）＋轴突（长、传出兴奋）'],
        ['传导方向', '树突 → 胞体 → 轴突 → 轴突末梢；在反射弧中总体为单向传导'],
        ['易错', '神经冲动在<b>离体神经纤维</b>上可双向传导，但在<b>完整反射弧</b>中因突触而单向传递']]);
    }
  });

  /* j38 反射弧 */
  BI({
    id: 'bio-j38', title: '反射弧：反射的结构基础',
    match: ['反射弧', '感受器', '传入神经', '神经中枢', '传出神经', '效应器'],
    formula: '反射弧五部分：感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器；反射弧必须完整才能完成反射',
    hint: '点选「受损部位」，看反射是否完成及有无感觉；易错：传出神经受损，有感觉但不能作出反应。',
    params: [{ key: 'k', label: '受损部位', min: 0, max: 5, step: 1, def: 0,
      display: function (v) { return ['完整', '感受器', '传入神经', '神经中枢', '传出神经', '效应器'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 5));
      return { k: k, reflex: k === 0, feel: k === 0 || k === 4 || k === 5,
        result: k === 0 ? '反射完整，既有感觉又能反应' :
          (k <= 3 ? '无感觉、无反射（信号无法传入/整合）' : '有感觉，但不能完成反射（传出通路或效应器受损）') };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('反射弧五环节', c.result);
      var nodes = ['感受器', '传入神经', '神经中枢', '传出神经', '效应器'];
      for (var i = 0; i < 5; i++) {
        var x = 36 + i * 96, bad = c.k === i + 1;
        s += FBOX(x, 126, 78, 52, nodes[i], bad ? '受损 ×' : '', bad ? RED : (i === 2 ? PURPLE : BLUE), bad);
        if (i < 4) s += AR(x + 80, 152, x + 94, 152, c.k > i + 1 && c.k !== 0 ? LGRAY : ORANGE, 2.2);
      }
      s += NOTE(36, 226, 468, 84, [
        ['反射与感觉', '反射完成：' + (c.reflex ? '能' : '不能') + '；产生感觉：' + (c.feel ? '能' : '不能'), ORANGE, 11.5],
        ['完整反射弧', '感受器→传入神经→神经中枢→传出神经→效应器，<b>缺一不可</b>', BLUE, 10.5],
        ['易错', '<b>传出神经受损：有感觉但无反应</b>；传入神经受损：既无感觉也无反应；反射弧完整但无适宜刺激也不发生反射', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['受损部位', '<b>' + ['无（完整）', '感受器', '传入神经', '神经中枢', '传出神经', '效应器'][c.k] + '</b>：' + c.result],
        ['反射弧', '感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器（反射的结构基础，必须完整）'],
        ['反射类型', '简单（非条件）反射：生来就有，中枢在脊髓（缩手、膝跳）；复杂（条件）反射：后天形成，需大脑皮层（望梅止渴）'],
        ['易错', '反射必须通过完整反射弧；<b>仅有感觉不一定是反射</b>（感觉在大脑皮层形成）']]);
    }
  });

  /* j39 眼的成像 */
  BI({
    id: 'bio-j39', title: '眼的成像与视力矫正',
    match: ['眼的成像', '晶状体', '视网膜', '近视', '远视', '倒立实像'],
    formula: '光线经角膜、瞳孔、晶状体（折射）在视网膜上成倒立、缩小的实像；近视用凹透镜矫正，远视用凸透镜矫正',
    hint: '切「正常/近视/远视」，看焦点位置与矫正透镜；易错：物像落在视网膜前方是近视，用凹透镜发散光线矫正。',
    params: [{ key: 'k', label: '视力状态', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['正常眼', '近视眼', '远视眼'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '正常眼', focus: '恰好落在视网膜上', lens: '无需矫正' },
        { name: '近视眼', focus: '落在视网膜<b>前方</b>（晶状体过凸或眼球前后径过长）', lens: '配戴<b>凹透镜</b>（发散光线）矫正' },
        { name: '远视眼', focus: '落在视网膜<b>后方</b>（晶状体过平或眼球前后径过短）', lens: '配戴<b>凸透镜</b>（会聚光线）矫正' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('眼的成像与矫正：' + c.name, c.focus);
      s += C(300, 148, 78, '#f7f9fc', GRAY, 2);
      s += PATH('M 240 100 Q 260 148 240 196', 'none', BLUE, 3);
      s += EL(268, 148, 12, 26, '#dbeaff', BLUE, 1.6) + T(268, 94, '晶状体', BLUE, 9, 700, 'middle');
      s += AR(60, 118, 244, 142, ORANGE, 2) + AR(60, 178, 244, 154, ORANGE, 2);
      var fx = k === 0 ? 368 : k === 1 ? 334 : 408;
      s += AR(280, 142, fx, 148, ORANGE, 1.8) + AR(280, 154, fx, 148, ORANGE, 1.8);
      s += C(fx, 148, 4, RED, '#fff', 1);
      s += T(fx, 130, '焦点', RED, 9, 800, 'middle');
      if (k === 1) s += L(150, 96, 150, 200, PURPLE, 5) + T(150, 86, '凹透镜', PURPLE, 9.5, 800, 'middle');
      if (k === 2) s += EL(150, 148, 9, 48, '#e4dcff', PURPLE, 2) + T(150, 86, '凸透镜', PURPLE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['成像特点', '视网膜上成<b>倒立、缩小的实像</b>；视觉最终在<b>大脑皮层视觉中枢</b>形成', ORANGE, 10],
        ['矫正', c.lens, BLUE, 10.5],
        ['易错', '近视焦点在视网膜<b>前</b>用凹透镜，远视在<b>后</b>用凸透镜；成像在视网膜、感觉在大脑皮层', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['视力状态', '<b>' + c.name + '</b>：' + c.focus],
        ['成像', '外界物体反射的光线经角膜、瞳孔、<b>晶状体</b>折射，在<b>视网膜</b>上成倒立、缩小的实像'],
        ['矫正', c.lens],
        ['易错', '视觉形成部位是<b>大脑皮层视觉中枢</b>（不是视网膜）；近视用凹透镜、远视用凸透镜']]);
    }
  });

  /* j40 耳的听觉形成 */
  BI({
    id: 'bio-j40', title: '耳的听觉形成',
    match: ['耳', '鼓膜', '听小骨', '耳蜗', '听觉感受器', '声波传导'],
    formula: '声波→外耳道→鼓膜振动→听小骨放大→耳蜗内听觉感受器产生兴奋→听觉神经→大脑皮层听觉中枢（形成听觉）',
    hint: '调「声波强度」，看传导链；易错：听觉感受器在耳蜗，听觉在大脑皮层形成；咽鼓管平衡鼓膜两侧气压。',
    params: [{ key: 'v', label: '声波强度', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { v: v.v, loud: v.v / 10 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('耳的听觉形成通路', '外耳道 → 鼓膜 → 听小骨 → 耳蜗（感受器）→ 听觉神经 → 大脑皮层');
      s += PATH('M 90 118 Q 130 90 170 118', 'none', GRAY, 3);
      s += L(90, 118, 130, 148, GRAY, 3) + L(130, 148, 170, 118, GRAY, 3);
      s += L(170, 120, 170, 178, GRAY, 3);
      s += L(170, 122, 188, 128, BROWN, 2) + L(188, 128, 206, 134, BROWN, 2) + L(206, 134, 218, 142, BROWN, 2);
      s += PATH('M 218 112 Q 258 108 258 150 Q 258 192 218 188', 'none', ORANGE, 3);
      s += AR(50, 148, 160, 148, BLUE, 2.6) + T(50, 136, '声波 ' + c.v, BLUE, 9.5, 800);
      s += AR(258, 150, 348, 150, PURPLE, 2.4) + T(302, 138, '听觉神经', PURPLE, 9.5, 800, 'middle');
      s += FBOX(352, 124, 140, 52, '大脑皮层', '听觉中枢', PURPLE, true);
      s += NOTE(36, 240, 468, 70, [
        ['关键结构', '鼓膜（接受声波振动）、听小骨（放大振动）、<b>耳蜗（听觉感受器）</b>、咽鼓管（平衡气压）', ORANGE, 10],
        ['响度指数', c.loud + '（声波越强鼓膜振幅越大）', BLUE, 10.5],
        ['易错', '听觉感受器在<b>耳蜗</b>，听觉在<b>大脑皮层听觉中枢</b>形成；遇巨大声响应闭嘴堵耳或张嘴使咽鼓管开放', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['声波强度', '<b>' + c.v + '</b> → 响度指数 ' + c.loud],
        ['传导通路', '声波→外耳道→鼓膜振动→听小骨放大→耳蜗听觉感受器兴奋→听觉神经→大脑皮层听觉中枢'],
        ['咽鼓管作用', '连通鼓室与咽部，使<b>鼓膜两侧气压平衡</b>，保护鼓膜'],
        ['易错', '感受器在耳蜗、听觉在大脑皮层；<b>晕车/晕船</b>与前庭和半规管（位觉感受器）有关']]);
    }
  });

  /* j41 激素调节 */
  BI({
    id: 'bio-j41', title: '激素调节',
    match: ['激素调节', '生长激素', '甲状腺激素', '胰岛素', '内分泌腺'],
    formula: '内分泌腺无导管，激素直接进入血液，微量高效调节生命活动；与神经调节共同构成人体主要调节方式',
    hint: '点选「激素」，看分泌腺、作用与分泌异常病症；易错：生长激素幼年不足→侏儒症，甲状腺激素幼年不足→呆小症。',
    params: [{ key: 'k', label: '激素', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['生长激素', '甲状腺激素', '胰岛素', '肾上腺素'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '生长激素', gland: '垂体', func: '促进生长发育（尤其骨骼）', less: '幼年不足→侏儒症（智力正常）', more: '幼年过多→巨人症；成年过多→肢端肥大症' },
        { name: '甲状腺激素', gland: '甲状腺', func: '促进代谢、生长发育，提高神经系统兴奋性', less: '幼年不足→呆小症（智力低下）；缺碘→地方性甲状腺肿', more: '成年过多→甲亢' },
        { name: '胰岛素', gland: '胰岛（胰腺）', func: '降低血糖（促进血糖合成糖原、加速分解利用）', less: '分泌不足→糖尿病', more: '过多→低血糖' },
        { name: '肾上腺素', gland: '肾上腺', func: '应急反应：心跳加快、血压升高、血糖升高', less: '影响应激能力', more: '紧张激动时分泌增多' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('激素调节：内分泌腺 → 血液 → 靶器官', c.name + '（' + c.gland + '分泌）：' + c.func);
      s += BODY(100, 158, 0.95);
      s += C(100, 130, 9, ORANGE, '#fff', 1.4);
      s += AR(130, 130, 230, 148, ORANGE, 2.6) + T(180, 128, '进入血液', ORANGE, 9.5, 800, 'middle');
      s += NOTE(240, 70, 266, 176, [
        ['分泌腺', c.gland, ORANGE, 11],
        ['主要作用', c.func, GREEN, 10.2],
        ['分泌不足', c.less, RED, 10],
        ['分泌过多', c.more, BLUE, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['激素', '<b>' + c.name + '</b>（' + c.gland + '分泌）：' + c.func],
        ['分泌不足', c.less], ['分泌过多', c.more],
        ['特点', '内分泌腺<b>无导管</b>，激素直接入血，<b>微量高效</b>、作用缓慢持久；与神经调节相互配合'],
        ['易错', '侏儒症（生长激素幼年不足，智力正常）≠呆小症（甲状腺激素幼年不足，智力低下）']]);
    }
  });

  /* j42 血糖调节 */
  BI({
    id: 'bio-j42', title: '血糖调节',
    match: ['血糖调节', '胰岛素', '胰高血糖素', '糖原', '糖尿病'],
    formula: '血糖升高→胰岛 B 细胞分泌胰岛素→降血糖（合成糖原、加速氧化分解）；血糖降低→胰岛 A 细胞分泌胰高血糖素→升血糖',
    hint: '调「血糖浓度」，看胰岛素/胰高血糖素分泌与血糖回归；易错：胰岛素是唯一降血糖激素。',
    params: [{ key: 'g', label: '当前血糖 (mmol/L)', min: 2.5, max: 12, step: 0.5, def: 8.5 }],
    calc: function (v) {
      var ins = clamp((v.g - 5) * 18, 0, 100), glu = clamp((5 - v.g) * 25, 0, 100);
      return { g: v.g, ins: ins, glu: glu, state: v.g > 6.1 ? '偏高' : v.g < 3.9 ? '偏低' : '正常(3.9~6.1)' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('血糖平衡调节（负反馈）', '血糖 ' + n(c.g, 1) + ' mmol/L → ' + c.state);
      s += FBOX(46, 126, 120, 56, '血糖浓度', n(c.g, 1) + ' mmol/L', ORANGE, true);
      s += AR(172, 140, 218, 114, c.ins > 10 ? RED : LGRAY, 2.2) + T(196, 100, '升高', RED, 9, 700);
      s += AR(172, 168, 218, 194, c.glu > 10 ? BLUE : LGRAY, 2.2) + T(196, 212, '降低', BLUE, 9, 700);
      s += FBOX(222, 86, 140, 56, '胰岛素（B细胞）', '分泌 ' + n(c.ins, 0) + '%', RED, c.ins > 10);
      s += FBOX(222, 176, 140, 56, '胰高血糖素（A细胞）', '分泌 ' + n(c.glu, 0) + '%', BLUE, c.glu > 10);
      s += AR(366, 114, 430, 148, RED, 2) + AR(366, 204, 430, 168, BLUE, 2);
      s += FBOX(432, 126, 74, 56, '血糖', '回归稳态', GREEN, false);
      s += NOTE(36, 246, 468, 64, [
        ['当前状态', c.state + '；胰岛素 ' + n(c.ins, 0) + '%、胰高血糖素 ' + n(c.glu, 0) + '%', ORANGE, 10.8],
        ['易错', '<b>胰岛素是唯一降血糖的激素</b>；胰岛素分泌不足或作用障碍导致糖尿病（「三多一少」）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['血糖浓度', '<b>' + n(c.g, 1) + ' mmol/L</b>（' + c.state + '，正常空腹 3.9~6.1）'],
        ['胰岛素分泌', n(c.ins, 0) + '%；胰高血糖素分泌 ' + n(c.glu, 0) + '%'],
        ['降血糖', '胰岛素促进血糖<b>合成糖原、氧化分解、转化为非糖物质</b>，抑制肝糖原分解和非糖物质转化'],
        ['易错', '胰岛素是<b>唯一降低血糖</b>的激素；胰高血糖素与肾上腺素升高血糖；糖尿病需注射胰岛素（不能口服，会被消化）']]);
    }
  });

  /* j43 免疫过程 */
  BI({
    id: 'bio-j43', title: '人体的免疫过程',
    match: ['免疫', '第一道防线', '第二道防线', '第三道防线', '抗体', '抗原'],
    formula: '第一道（皮肤黏膜）、第二道（杀菌物质与吞噬细胞）为非特异性免疫；第三道（免疫器官与免疫细胞，产生抗体）为特异性免疫',
    hint: '点选「防线」，看防御机制；易错：抗体由淋巴细胞产生，针对特定抗原，具有专一性。',
    params: [{ key: 'k', label: '免疫防线', min: 0, max: 2, step: 1, def: 2,
      display: function (v) { return ['第一道防线', '第二道防线', '第三道防线'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '第一道防线', type: '非特异性免疫', desc: '皮肤和黏膜阻挡病原体、分泌物杀菌、纤毛清扫', c: GREEN },
        { name: '第二道防线', type: '非特异性免疫', desc: '体液中的杀菌物质（溶菌酶）和吞噬细胞吞噬病原体', c: BLUE },
        { name: '第三道防线', type: '特异性免疫', desc: '免疫器官和免疫细胞借助抗体清除特定抗原（体液免疫/细胞免疫）', c: PURPLE }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('人体三道免疫防线', c.name + '（' + c.type + '）：' + c.desc);
      s += B(36, 72, 468, 156, '#f7f9fc', '#c3cad6', 1.2, 5);
      var names = ['第一道\n皮肤黏膜', '第二道\n吞噬/杀菌', '第三道\n抗体免疫'];
      for (var i = 0; i < 3; i++) {
        var x = 56 + i * 152;
        s += FBOX(x, 112, 128, 76, names[i].replace('\n', ' '), i === k ? '当前重点' : '', i === 2 ? PURPLE : (i === 1 ? BLUE : GREEN), i === k);
      }
      s += AR(188, 150, 204, 150, ORANGE, 2) + AR(340, 150, 356, 150, ORANGE, 2);
      if (k === 2) s += T(270, 210, '抗原刺激 → 淋巴细胞产生<b>抗体</b> → 抗体与抗原特异性结合', PURPLE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['防线类型', c.name + '属于<b>' + c.type + '</b>', c.c, 10.5],
        ['易错', '前两道防线<b>生来就有、对多种病原体有效</b>（非特异性）；第三道<b>后天获得、只针对特定抗原</b>（特异性）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前防线', '<b>' + c.name + '</b>（' + c.type + '）：' + c.desc],
        ['非特异性免疫', '第一道（皮肤、黏膜）＋第二道（溶菌酶、吞噬细胞），生来就有、无针对性'],
        ['特异性免疫', '第三道（免疫器官、免疫细胞），抗原刺激淋巴细胞产生<b>抗体</b>，具有专一性和记忆性'],
        ['易错', '抗体是蛋白质，由<b>淋巴细胞</b>产生；抗原通常是病原体或其毒素等异物']]);
    }
  });

  /* j44 传染病传播 */
  BI({
    id: 'bio-j44', title: '传染病传播与预防',
    match: ['传染病', '传染源', '传播途径', '易感人群', '切断传播途径'],
    formula: '传染病流行三环节：传染源 → 传播途径 → 易感人群；预防三措施：控制传染源、切断传播途径、保护易感人群',
    hint: '点选「预防措施」，看针对哪个环节；易错：戴口罩、消毒属切断传播途径，接种疫苗属保护易感人群。',
    params: [{ key: 'k', label: '预防措施', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['隔离病人', '戴口罩/消毒', '接种疫苗'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '隔离治疗病人', target: '控制传染源', ex: '对患者或患病动物隔离、治疗、扑杀' },
        { name: '戴口罩、勤洗手、消毒', target: '切断传播途径', ex: '空气/飞沫、饮食饮水、接触、媒介生物传播途径的阻断' },
        { name: '接种疫苗、锻炼', target: '保护易感人群', ex: '提高人群免疫力，减少易感者' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('传染病流行的三个环节与预防', c.name + ' → <b>' + c.target + '</b>');
      s += CHAIN([{ t: '传染源', s: '能散播病原体的人/动物', c: RED },
        { t: '传播途径', s: '空气/饮食/接触/生物媒介', c: ORANGE },
        { t: '易感人群', s: '缺乏免疫力的人群', c: BLUE }], v.k, 146);
      s += NOTE(36, 224, 468, 86, [
        ['当前措施', c.name + ' → 针对<b>' + c.target + '</b>', ORANGE, 11],
        ['常见措施', c.ex, GREEN, 10],
        ['易错', '隔离病人＝<b>控制传染源</b>；消毒/戴口罩/灭蚊＝<b>切断传播途径</b>；接种疫苗＝<b>保护易感人群</b>', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['预防措施', '<b>' + c.name + '</b> → 针对环节：<b>' + c.target + '</b>'],
        ['三个流行环节', '传染源 → 传播途径 → 易感人群（缺一不可）'],
        ['三个预防措施', '控制传染源、切断传播途径、保护易感人群'],
        ['易错', '患病的人/动物才是<b>传染源</b>，病原体不是传染源；接种疫苗属于保护易感人群']]);
    }
  });

  /* j45 疫苗接种 */
  BI({
    id: 'bio-j45', title: '疫苗接种与特异性免疫',
    match: ['疫苗', '接种', '抗体', '记忆细胞', '计划免疫'],
    formula: '疫苗是用失活或减毒的病原体制成的生物制品，接种后刺激淋巴细胞产生特异性抗体和记忆细胞，获得免疫力',
    hint: '调「接种次数」，看抗体浓度与记忆应答；易错：疫苗通常含减毒/灭活抗原，不是直接注射抗体。',
    params: [{ key: 'n', label: '接种次数/天数', min: 0, max: 30, step: 5, def: 15 }],
    calc: function (v) {
      var ab = v.n === 0 ? 0 : clamp(20 + v.n * 3, 0, 100);
      return { n: v.n, ab: ab, mem: v.n > 0 };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('疫苗接种：刺激机体产生抗体与记忆细胞', '接种减毒/灭活抗原 → 淋巴细胞产生特异性抗体 → 获得长期免疫记忆');
      var x = 48, y = 76, w = 420, h = 148;
      s += axes(x, y, w, h, '接种后时间', '抗体水平');
      var pts = [[x, y + h], [x + 40, y + h]], k;
      for (k = 0; k <= 20; k++) {
        var t = k / 20;
        pts.push([x + 40 + t * (w - 40), y + h - clamp(85 * (1 - Math.exp(-t * 5)) * Math.exp(-t * 0.6), 0, 85) / 100 * h]);
      }
      s += curve(pts, GREEN, 2.6);
      var qx = x + 40 + c.n / 30 * (w - 40);
      s += L(qx, y, qx, y + h, ORANGE, 1.2, true) + C(qx, y + h - c.ab / 100 * h, 5, RED, '#fff', 1.2);
      s += NOTE(36, 240, 468, 70, [
        ['接种后时间', c.n + ' → 抗体水平约 ' + n(c.ab, 0) + '%' + (c.mem ? '，已形成记忆细胞' : ''), ORANGE, 11],
        ['免疫类型', '接种疫苗属于<b>特异性免疫</b>、<b>人工主动免疫</b>；计划免疫可预防相应传染病', BLUE, 10],
        ['易错', '疫苗通常是<b>减毒或灭活的病原体（抗原）</b>，刺激自身产生抗体；直接注射抗体属于人工被动免疫', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['接种后', '<b>' + c.n + '</b> → 抗体水平约 ' + n(c.ab, 0) + '%' + (c.mem ? '，形成记忆细胞' : '')],
        ['疫苗本质', '用失活或减毒的病原体制成的<b>抗原</b>制品，接种后刺激淋巴细胞产生特异性抗体和记忆细胞'],
        ['免疫类型', '特异性免疫（人工主动免疫），可获较持久免疫力；有计划地预防接种称计划免疫'],
        ['易错', '疫苗不是抗体；注射抗毒素/免疫球蛋白才是直接输入抗体（人工被动免疫，见效快但时间短）']]);
    }
  });

  /* j46 体温调节 */
  BI({
    id: 'bio-j46', title: '体温调节',
    match: ['体温调节', '产热', '散热', '皮肤血管', '汗液蒸发'],
    formula: '体温相对稳定依赖产热（主要来自骨骼肌与肝脏）与散热（主要经皮肤：辐射、传导、对流、汗液蒸发）动态平衡',
    hint: '切「寒冷/炎热」，看产热散热调节；易错：寒冷时皮肤血管收缩减少散热，同时骨骼肌战栗增加产热。',
    params: [{ key: 'cold', label: '环境', type: 'toggle', def: 0, options: ['寒冷环境', '炎热环境'] }],
    calc: function (v) {
      return v.cold ? { cold: true, heat: '骨骼肌战栗、甲状腺/肾上腺素分泌↑ → 产热增加',
        loss: '皮肤血管收缩、汗液分泌↓ → 散热减少' } :
        { cold: false, heat: '产热相对减少', loss: '皮肤血管舒张、汗液分泌↑ → 散热增加（蒸发为主）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('体温调节：产热与散热动态平衡', (c.cold ? '寒冷' : '炎热') + '环境下维持约 37 ℃');
      s += BODY(120, 158, 0.95);
      s += FBOX(220, 92, 266, 58, '产热调节', c.heat, ORANGE, c.cold);
      s += FBOX(220, 168, 266, 58, '散热调节', c.loss, BLUE, !c.cold);
      s += AR(210, 122, 216, 122, ORANGE, 2) + AR(210, 196, 216, 196, BLUE, 2);
      s += NOTE(36, 244, 468, 66, [
        ['调节中枢', '下丘脑（体温调节中枢）；感觉中枢在大脑皮层（产生冷/热觉）', ORANGE, 10],
        ['易错', '炎热时<b>主要靠汗液蒸发散热</b>；寒冷时<b>减少散热＋增加产热</b>；体温恒定是产热＝散热的动态平衡', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['环境', (c.cold ? '寒冷' : '炎热') + '：' + c.heat + '；' + c.loss],
        ['产热', '安静时主要来自<b>肝脏</b>等内脏，运动时主要来自<b>骨骼肌</b>'],
        ['散热', '主要通过<b>皮肤</b>（辐射、传导、对流、汗液蒸发），少量随呼吸、排泄散失'],
        ['易错', '体温调节中枢在<b>下丘脑</b>，冷觉/热觉在<b>大脑皮层</b>形成；中暑是散热障碍导致体温失衡']]);
    }
  });

  /* j47 淋巴循环 */
  BI({
    id: 'bio-j47', title: '淋巴循环',
    match: ['淋巴', '淋巴液', '淋巴结', '淋巴管', '组织液回流'],
    formula: '部分组织液进入毛细淋巴管形成淋巴液，经淋巴管和淋巴结单向回流，最终汇入左右锁骨下静脉进入血液循环',
    hint: '调「组织液生成量」，看淋巴回流；易错：淋巴循环是单向的，起点是毛细淋巴管盲端，终点是静脉。',
    params: [{ key: 'f', label: '组织液生成量', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { f: v.f, flow: v.f * 0.15 }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('淋巴循环：组织液 → 淋巴液 → 血液', '毛细淋巴管（盲端）→ 淋巴管 → 淋巴结 → 锁骨下静脉');
      s += B(36, 76, 468, 148, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += C(90, 150, 26, '#eef4ff', BLUE, 1.6) + T(90, 154, '毛细血管', BLUE, 9, 800, 'middle');
      s += T(168, 122, '组织液', GRAY, 9.8, 800, 'middle');
      s += AR(120, 150, 195, 150, BLUE, 2.2);
      s += PATH('M 195 112 L 195 188', 'none', GREEN, 2.4);
      s += AR(220, 150, 290, 150, GREEN, 2.6);
      s += C(316, 150, 18, '#ffe6c8', ORANGE, 1.6) + T(316, 154, '淋巴结', ORANGE, 8.8, 800, 'middle');
      s += AR(338, 150, 410, 150, GREEN, 2.6) + T(446, 154, '静脉', BLUE, 10, 800, 'middle');
      s += NOTE(36, 238, 468, 72, [
        ['回流速度', '组织液 ' + c.f + ' → 淋巴回流 ' + n(c.flow, 0), ORANGE, 11],
        ['功能', '回收部分组织液（含大分子蛋白质）、运输脂肪、经<b>淋巴结</b>过滤病原体并参与免疫', GREEN, 10],
        ['易错', '淋巴循环<b>单向</b>回流至静脉，不形成闭合循环；毛细淋巴管一端为盲端', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['组织液 / 淋巴回流', '<b>' + c.f + ' / ' + n(c.flow, 0) + '</b>（相对量）'],
        ['循环路径', '组织液 → 毛细淋巴管（盲端）→ 淋巴管 → 淋巴结 → 锁骨下静脉 → 血液循环'],
        ['功能', '回收组织液中大分子物质与多余液体、吸收运输脂肪、淋巴结过滤与免疫防御'],
        ['易错', '淋巴循环是<b>单向</b>的，不同于血液循环的闭环；内环境包括血浆、组织液和淋巴液']]);
    }
  });

  /* j48 无脊椎动物类群 */
  BI({
    id: 'bio-j48', title: '无脊椎动物类群',
    match: ['无脊椎动物', '腔肠动物', '扁形动物', '线形动物', '环节动物', '软体动物', '节肢动物'],
    formula: '主要类群（由简单到复杂）：腔肠 → 扁形 → 线形 → 环节 → 软体 → 节肢动物（种类最多、分布最广）',
    hint: '点选「类群」，看主要特征与代表；易错：节肢动物是动物界种类最多的类群，昆虫属节肢动物。',
    params: [{ key: 'k', label: '类群', min: 0, max: 5, step: 1, def: 5,
      display: function (v) { return ['腔肠', '扁形', '线形', '环节', '软体', '节肢'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '腔肠动物', feat: '辐射对称、有口无肛门、刺细胞', ex: '水螅、海葵、水母、珊瑚虫' },
        { name: '扁形动物', feat: '两侧对称、背腹扁平、有口无肛门', ex: '涡虫、华枝睾吸虫、血吸虫（寄生）' },
        { name: '线形动物', feat: '身体细长呈圆柱形、有口有肛门', ex: '蛔虫、蛲虫、钩虫（多寄生）' },
        { name: '环节动物', feat: '身体由许多相似体节组成、靠刚毛或疣足辅助运动', ex: '蚯蚓、沙蚕、蛭' },
        { name: '软体动物', feat: '柔软身体、大多有贝壳、外套膜', ex: '河蚌、蜗牛、乌贼、章鱼' },
        { name: '节肢动物', feat: '体表有坚韧外骨骼、身体和附肢都分节（种类最多）', ex: '蝗虫、蜜蜂、蜘蛛、虾、蟹' }
      ][Math.round(clamp(v.k, 0, 5))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('无脊椎动物主要类群', c.name + '：' + c.feat);
      var names = ['腔肠', '扁形', '线形', '环节', '软体', '节肢'];
      s += CHAIN(names.map(function (lb, i) { return { t: lb, c: i === 5 ? ORANGE : BLUE }; }), Math.round(clamp(v.k, 0, 5)), 146);
      s += NOTE(36, 224, 468, 86, [
        ['主要特征', c.feat, ORANGE, 10.5], ['代表动物', c.ex, GREEN, 10.5],
        ['易错', '节肢动物外骨骼<b>不能随身体生长</b>所以需蜕皮；<b>蜘蛛、虾、蟹属于节肢动物但不是昆虫</b>（昆虫 3 对足、2 对翅）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前类群', '<b>' + c.name + '</b>：' + c.feat + '；代表：' + c.ex],
        ['演化顺序', '腔肠 → 扁形 → 线形 → 环节 → 软体 → 节肢（结构趋于复杂）'],
        ['节肢动物', '种类最多、分布最广；体表外骨骼＋身体和附肢分节；外骨骼需蜕皮更新'],
        ['易错', '昆虫是节肢动物中最大的类群（3 对足、一般 2 对翅）；蜘蛛 4 对足、虾蟹多对足，都不是昆虫']]);
    }
  });

  /* j49 脊椎动物类群 */
  BI({
    id: 'bio-j49', title: '脊椎动物类群',
    match: ['脊椎动物', '鱼类', '两栖类', '爬行类', '鸟类', '哺乳类'],
    formula: '由低等到高等：鱼类（鳃呼吸）→ 两栖类（幼体鳃、成体肺＋皮肤）→ 爬行类（肺、卵有壳）→ 鸟类（气囊辅助肺）→ 哺乳类（胎生哺乳）',
    hint: '点选「类群」，看呼吸、生殖与适应特征；易错：蝙蝠会飞但属哺乳动物，企鹅不会飞但属鸟类。',
    params: [{ key: 'k', label: '类群', min: 0, max: 4, step: 1, def: 4,
      display: function (v) { return ['鱼类', '两栖类', '爬行类', '鸟类', '哺乳类'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '鱼类', feat: '终生水中生活，用<b>鳃</b>呼吸，靠鳍游泳，卵生变温', ex: '鲫鱼、鲨鱼、海马' },
        { name: '两栖类', feat: '幼体水中用鳃、成体水陆两栖用<b>肺＋皮肤</b>辅助呼吸，卵生变温', ex: '青蛙、蟾蜍、大鲵' },
        { name: '爬行类', feat: '用肺呼吸，体表角质鳞/甲，产<b>有硬壳的卵</b>，变温，真正适应陆地', ex: '蜥蜴、龟、蛇、鳄' },
        { name: '鸟类', feat: '体表覆羽、前肢成翼、<b>气囊辅助肺（双重呼吸）</b>，卵生恒温', ex: '家鸽、鹰、企鹅、鸵鸟' },
        { name: '哺乳类', feat: '体表被毛、<b>胎生哺乳</b>、用肺呼吸，体温恒定，大脑发达', ex: '人、家兔、鲸、蝙蝠、海豚' }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('脊椎动物类群（由低等到高等）', c.name + '：' + c.feat);
      s += CHAIN([{ t: '鱼类', c: BLUE }, { t: '两栖', c: TEAL }, { t: '爬行', c: GREEN }, { t: '鸟类', c: ORANGE }, { t: '哺乳', c: RED }], k, 146);
      s += NOTE(36, 224, 468, 86, [
        ['主要特征', c.feat, ORANGE, 10.5], ['代表动物', c.ex, GREEN, 10.5],
        ['易错', '<b>蝙蝠、鲸、海豚是哺乳动物</b>；企鹅、鸵鸟是鸟类；龟、鳄是爬行类；恒温动物只有鸟类和哺乳类', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前类群', '<b>' + c.name + '</b>：' + c.feat + '；代表：' + c.ex],
        ['演化趋势', '鱼类 → 两栖类 → 爬行类 → 鸟类 / 哺乳类；由水生到陆生、变温到恒温、卵生到胎生'],
        ['恒温动物', '仅<b>鸟类与哺乳类</b>体温恒定，增强对环境的适应能力'],
        ['易错', '蝙蝠（会飞）是哺乳类、鲸（水生）是哺乳类、企鹅（不会飞）是鸟类']]);
    }
  });

  /* j50 鱼的运动与呼吸 */
  BI({
    id: 'bio-j50', title: '鱼的运动与呼吸',
    match: ['鱼鳍', '鱼鳃', '鳃丝', '侧线', '鱼的呼吸'],
    formula: '鱼靠尾部和躯干部摆动产生前进动力、鳍协调运动；鳃由鳃弓、鳃耙、鳃丝组成，鳃丝富含毛细血管进行气体交换',
    hint: '调「水流速度」，看水经口入、经鳃盖后缘流出与气体交换；易错：水流方向与血液流向相反利于交换。',
    params: [{ key: 'v', label: '水流速度', min: 10, max: 100, step: 10, def: 60 }],
    calc: function (v) { return { v: v.v, o2: clamp(30 + v.v * 0.6, 0, 90) }; },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('鱼的运动与鳃呼吸', '水由口进入 → 流经鳃丝（毛细血管）→ 从鳃盖后缘流出');
      s += PATH('M 110 150 Q 190 108 280 142 Q 330 156 350 150 Q 330 144 280 158 Q 190 192 110 150 Z', '#dbeaff', BLUE, 2);
      s += POLY([[280, 142], [330, 116], [318, 150], [330, 184], [280, 158]], '#9cc7f5', BLUE, 1.4);
      s += C(150, 140, 4, GRAY, '#fff', 1);
      s += AR(64, 150, 108, 150, BLUE, 2.6) + T(62, 136, '水入口', BLUE, 9.5, 800);
      s += AR(180, 150, 180, 186, RED, 2) + T(188, 196, '鳃丝（O₂入血、CO₂出水）', RED, 9.5, 800, 'middle');
      s += AR(310, 150, 400, 150, TEAL, 2.6) + T(400, 136, '鳃盖后缘出水', TEAL, 9.5, 800);
      s += NOTE(36, 240, 468, 70, [
        ['水流速度 / 摄氧', c.v + ' → 摄氧效率约 ' + n(c.o2, 0) + '%', ORANGE, 11],
        ['运动与感知', '尾部与躯干部摆动提供动力，胸/腹/背/臀鳍协调；<b>侧线</b>感知水流方向和水压', GREEN, 10],
        ['易错', '鳃丝<b>展开且富含毛细血管</b>利于气体交换；流出鳃的水 O₂ 减少、CO₂ 增多', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['水流速度 / 摄氧', '<b>' + c.v + '</b> → 摄氧效率约 ' + n(c.o2, 0) + '%'],
        ['呼吸', '水从<b>口</b>流入，经过鳃丝（毛细血管）进行气体交换，再从<b>鳃盖后缘</b>流出；鳃丝多而细、表面积大'],
        ['运动', '靠<b>躯干部和尾部摆动</b>产生前进动力，各种鳍起协调平衡作用'],
        ['易错', '流出的水与流入相比<b>氧气减少、二氧化碳增多</b>；侧线感知水流与测定方向']]);
    }
  });

  /* 51 两栖动物变态发育 */
  BI({
    id: 'bio-j51', title: '两栖动物变态发育',
    match: ['变态发育', '蝌蚪变青蛙', '两栖动物发育', '蝌蚪'],
    formula: '受精卵 → 蝌蚪（鳃呼吸、尾游泳）→ 长出后肢 → 长出前肢、尾缩短 → 幼蛙 → 成蛙（肺呼吸、皮肤辅助）',
    hint: '调「发育阶段」，看外形与呼吸器官变化；易错：蝌蚪用鳃呼吸、成蛙主要用肺呼吸，皮肤辅助。',
    params: [{ key: 's', label: '发育阶段', min: 0, max: 4, step: 1, def: 1,
      display: function (v) { return ['蝌蚪', '长后肢', '长前肢', '幼蛙', '成蛙'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 4));
      return { k: k, name: ['蝌蚪', '长出后肢', '长出前肢', '幼蛙（尾缩短）', '成蛙'][k],
        resp: k < 2 ? '鳃呼吸' : k === 2 ? '鳃退化、肺形成' : '肺呼吸＋皮肤辅助',
        tail: [100, 95, 70, 28, 0][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('青蛙的变态发育：' + c.name, '水中受精、水中发育；幼体与成体形态和呼吸方式显著不同');
      s += B(36, 66, 468, 162, '#f2fbf3', '#c3cad6', 1.2, 5);
      var x = 230, y = 150;
      s += EL(x, y, 26 + k * 3, 16 + k * 2, '#d8efd2', GREEN, 1.6);
      if (c.tail > 0) s += PATH('M ' + (x - 24) + ' ' + y + ' Q ' + (x - 24 - c.tail) + ' ' + (y - 22) + ' ' + (x - 24 - c.tail) + ' ' + y +
        ' Q ' + (x - 24 - c.tail) + ' ' + (y + 22) + ' ' + (x - 24) + ' ' + y, '#a8dfa0', GREEN, 1.4);
      if (k >= 1) s += L(x + 8, y + 10, x + 24, y + 26, GREEN, 3);
      if (k >= 2) s += L(x - 6, y + 10, x - 16, y + 26, GREEN, 3);
      if (k >= 3) { s += C(x + 18, y - 10, 5, '#fff', GREEN, 1.5) + C(x + 19, y - 10, 2, '#222', 'none', 0); }
      else { s += C(x - 18, y - 5, 4, '#fff', GREEN, 1.2); }
      s += AR(70, 150, 130, 150, ORANGE, 2.4) + T(72, 136, '时间推移', ORANGE, 9.5, 800);
      s += AR(330, 150, 440, 150, BLUE, 2.4) + T(390, 136, '成体', BLUE, 9.5, 800);
      s += NOTE(36, 240, 468, 70, [
        ['当前阶段', c.name + '；呼吸：' + c.resp, ORANGE, 10.8],
        ['发育特点', '有性生殖、体外受精、变态发育，生殖和发育都离不开水', GREEN, 10],
        ['易错', '「变态发育」指幼体与成体差别很大；成蛙水陆两栖，但受精与幼体发育必须在水中', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '，' + c.resp],
        ['发育过程', '受精卵 → 蝌蚪 → 长出后肢 → 长出前肢 → 幼蛙 → 成蛙'],
        ['生殖特点', '雌雄异体、体外受精（水中）、卵生、变态发育'],
        ['易错', '幼体蝌蚪像鱼用鳃呼吸；成体用肺呼吸、皮肤裸露湿润可辅助呼吸；生殖发育离不开水']]);
    }
  });

  /* 52 鸟卵结构与孵化 */
  BI({
    id: 'bio-j52', title: '鸟的生殖发育（鸟卵与孵化）',
    match: ['鸟卵结构', '胚盘', '孵化', '卵黄', '卵白', '气室'],
    formula: '鸟卵由卵壳、卵壳膜、卵白、卵黄、胚盘、气室等构成；体内受精、卵生，胚胎发育所需营养主要来自卵黄',
    hint: '调「孵化天数」，看胚盘发育为雏鸟；易错：胚盘是胚胎发育部位，卵黄是主要营养物质。',
    params: [{ key: 'd', label: '孵化天数 (天)', min: 0, max: 21, step: 3, def: 9 }],
    calc: function (v) {
      var k = Math.round(clamp(v.d / 21 * 4, 0, 4));
      return { d: v.d, k: k, stage: ['未开始发育', '细胞分裂形成胚胎', '胚胎分化、长出器官', '雏鸟成形', '破壳出雏'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('鸟卵结构与孵化：第 ' + c.d + ' 天', c.stage);
      s += EL(150, 145, 78, 98, '#fff8ea', '#c9a66b', 2);
      s += EL(150, 152, 56, 68, '#ffe9a8', GOLD, 1.2);
      s += EL(150, 138, 46, 50, '#f9d26b', ORANGE, 1.2);
      s += C(150, 112, 9 + c.k * 2, '#ffe6c8', RED, 1.6) + T(150, 116, '胚盘', RED, 8.5, 800, 'middle');
      s += PATH('M 196 92 Q 214 100 196 112 Q 184 102 196 92 Z', '#e8f1fb', BLUE, 1.2);
      s += T(196, 84, '气室', BLUE, 9.2, 800, 'middle');
      s += T(150, 178, '卵黄（主要营养）', ORANGE, 9, 800, 'middle');
      s += T(150, 218, '卵白（保护＋水分营养）', BLUE, 9, 800, 'middle');
      s += AR(250, 145, 300, 145, ORANGE, 2.4) + T(275, 131, '孵化', ORANGE, 9.5, 800, 'middle');
      var r = 10 + c.k * 6;
      s += EL(385, 145, r + 14, r + 8, '#fff3d6', ORANGE, 1.5);
      s += C(385 + r * 0.6, 145 - r * 0.3, 3, '#222', 'none', 0);
      s += T(385, 145 + r + 26, c.stage, ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 250, 468, 60, [
        ['关键结构', '胚盘内有细胞核，是胚胎发育部位（受精的胚盘才能发育成雏鸟）', RED, 10],
        ['易错', '气室提供氧气；卵壳和卵壳膜起保护作用；体内受精、卵生，亲鸟有孵卵育雏行为提高成活率', GREEN, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['孵化进度', '第 ' + c.d + ' 天：' + c.stage],
        ['卵的结构', '卵壳、卵壳膜（保护）、卵白（水分和营养）、卵黄（主要营养）、胚盘（胚胎发育）、气室（氧气）、系带'],
        ['生殖方式', '体内受精、卵生；求偶、交配、筑巢、产卵、孵卵、育雏'],
        ['易错', '不是所有鸟卵都能孵化，只有受精的蛋胚盘才能发育；卵黄而非卵白是主要营养物质']]);
    }
  });

  /* 53 哺乳动物特征 */
  BI({
    id: 'bio-j53', title: '哺乳动物主要特征',
    match: ['哺乳动物', '胎生', '哺乳', '体表被毛', '牙齿分化'],
    formula: '哺乳动物体表被毛、体腔内有膈、体温恒定、牙齿有门齿/犬齿/臼齿分化，多数胎生并哺乳',
    hint: '调「观察项目」，看结构特征与功能；易错：胎生哺乳大幅提高后代成活率，但不是所有哺乳动物都胎生（如鸭嘴兽卵生）。',
    params: [{ key: 'k', label: '观察项目', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['体表与体温', '生殖哺乳', '牙齿分化', '体腔与神经'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '体表被毛 + 体温恒定', ex: '毛保温，皮肤汗腺散热，属恒温动物', use: '减少对环境的依赖，分布广' },
        { name: '胎生、哺乳', ex: '胚胎在子宫内发育，通过胎盘获取营养；乳汁哺育幼仔', use: '提高后代成活率，是哺乳动物特有' },
        { name: '牙齿分化', ex: '门齿切断、犬齿撕裂（肉食类发达）、臼齿磨碎', use: '提高摄食与消化效率，与食性相适应' },
        { name: '膈 + 高度发达神经系统', ex: '膈把体腔分为胸腔和腹腔，辅助呼吸；大脑发达', use: '呼吸效率高，行为复杂、能迅速作出反应' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('哺乳动物的主要特征：' + c.name, c.ex);
      s += B(50, 68, 210, 156, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += EL(155, 142, 62, 38, '#e6f2df', GREEN, 1.6);
      s += C(212, 128, 22, '#e6f2df', GREEN, 1.6) + C(220, 123, 3, '#222', 'none', 0);
      s += L(110, 174, 104, 208, GREEN, 4) + L(195, 174, 202, 208, GREEN, 4);
      if (k === 0) {
        for (var i = 0; i < 16; i++) s += L(108 + i * 6, 112, 112 + i * 6, 104, GREEN, 1.1);
        s += T(155, 202, '被毛保温 · 恒温', GREEN, 9.5, 800, 'middle');
      } else if (k === 1) {
        s += EL(155, 188, 26, 14, '#ffe6c8', ORANGE, 1.4) + T(155, 192, '胚胎', ORANGE, 8.5, 800, 'middle');
        s += AR(190, 190, 212, 190, RED, 2) + T(212, 180, '胎盘', RED, 8.5, 800, 'middle');
      } else if (k === 2) {
        s += PATH('M 190 138 L 214 138 L 214 148 L 190 148 Z', '#fff', GRAY, 1.2);
        s += POLY([[196, 148], [200, 160], [204, 148]], '#fff', GRAY, 1.2);
        s += PATH('M 206 148 L 214 148 L 214 160 L 206 160 Z', '#fff', GRAY, 1.2);
        s += T(200, 174, '门/犬/臼齿', ORANGE, 8.5, 800, 'middle');
      } else {
        s += L(155, 112, 155, 172, RED, 2.4, true) + T(178, 126, '膈', RED, 9.5, 800);
        s += T(128, 140, '胸腔', BLUE, 9, 800, 'middle') + T(128, 172, '腹腔', GREEN, 9, 800, 'middle');
      }
      s += NOTE(276, 68, 228, 156, [
        [c.name, c.use, ORANGE, 10.5],
        ['共同特征', '体表被毛；牙齿有分化；体腔内有膈；用肺呼吸；体温恒定；大脑发达；多数胎生、哺乳', BLUE, 9.8],
        ['易错', '胎生哺乳提高成活率；鸭嘴兽卵生但仍属哺乳动物（哺乳）', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['观察项目', c.name + '：' + c.ex],
        ['主要特征', '体表被毛、体腔内有膈、用肺呼吸、体温恒定、牙齿分化、神经系统发达、多数胎生哺乳'],
        ['适应意义', '恒温减少环境依赖；胎生哺乳提高后代成活率；牙齿分化提高摄食消化能力'],
        ['易错', '「胎生」不是哺乳动物的唯一标志，鸭嘴兽卵生但哺乳，仍属哺乳动物']]);
    }
  });

  /* 54 病毒结构与增殖 */
  BI({
    id: 'bio-j54', title: '病毒结构与侵染过程',
    match: ['病毒', '蛋白质外壳', '遗传物质', '噬菌体', '病毒增殖'],
    formula: '病毒无细胞结构，由蛋白质外壳和内部遗传物质组成，只能寄生在活细胞内，靠复制增殖',
    hint: '调「侵染阶段」，看吸附→注入→合成→组装→释放；易错：病毒离开活细胞不能独立生活，对抗生素不敏感。',
    params: [{ key: 's', label: '侵染阶段', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['吸附', '注入', '合成', '组装', '释放'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 4));
      return { k: k, stage: ['吸附', '注入遗传物质', '合成蛋白质与核酸', '组装新病毒', '裂解释放'][k],
        part: ['蛋白质外壳 + 遗传物质（无细胞结构）', '只有遗传物质进入宿主细胞', '利用宿主细胞的原料和能量合成自身成分', '新病毒颗粒装配完成', '宿主细胞破裂，病毒扩散'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('病毒的结构与增殖：' + c.stage, c.part);
      s += ellip3(150, 148, 95, 68, '#e8f1fb', BLUE, 0);
      s += T(150, 205, '宿主活细胞', BLUE, 9.5, 800, 'middle');
      if (k <= 1) {
        s += POLY([[80, 90], [116, 78], [134, 100], [116, 122], [80, 110]], '#e6f2df', GREEN, 1.6);
        s += L(88, 96, 124, 90, RED, 2) + L(90, 106, 126, 104, RED, 2);
        s += T(104, 70, '蛋白质外壳＋遗传物质', GREEN, 9, 800, 'middle');
      }
      if (k >= 1) s += AR(112, 104, 165, 140, RED, 2.2) + T(140, 122, '注入核酸', RED, 9, 800, 'middle');
      if (k >= 2) {
        s += helix3({ x: 185, y: 128, len: 42, turns: 2, amp: 9 });
        for (var i = 0; i < 4; i++) s += ellip3(210 + (i % 2) * 22, 156 + Math.floor(i / 2) * 18, 6, 5, '#ffe6c8', ORANGE, 0);
      }
      if (k >= 3) {
        for (var j = 0; j < 3; j++) s += POLY([[230 + j * 20, 108], [242 + j * 20, 102], [248 + j * 20, 114], [236 + j * 20, 120]], '#e6f2df', GREEN, 1.2);
      }
      if (k === 4) s += AR(245, 148, 310, 148, RED, 2.6) + T(350, 140, '细胞裂解、新病毒释放', RED, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['结构', '蛋白质外壳 + 内部遗传物质（DNA 或 RNA），无细胞结构、无独立代谢', ORANGE, 10],
        ['生活', '必须寄生在活细胞中，靠宿主原料复制增殖；离开活细胞会变成结晶体', GREEN, 10],
        ['易错', '病毒不是原核生物；抗生素对病毒无效，预防主要靠疫苗与切断传播途径', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['侵染阶段', c.stage + '：' + c.part],
        ['结构', '无细胞结构，由蛋白质外壳和内部遗传物质组成'],
        ['增殖', '吸附 → 注入 → 合成 → 组装 → 释放，必须在活细胞内完成'],
        ['易错', '病毒不能独立生活、对抗生素不敏感；按宿主可分动物病毒、植物病毒、细菌病毒（噬菌体）']]);
    }
  });

  /* 55 细菌结构 */
  BI({
    id: 'bio-j55', title: '细菌结构与分裂生殖',
    match: ['细菌', '荚膜', '鞭毛', '分裂生殖', '原核生物'],
    formula: '细菌有细胞壁、细胞膜、细胞质，DNA 集中区域无核膜包被（无成形细胞核），靠分裂生殖',
    hint: '调「分裂进度」，看一个细菌一分为二；易错：细菌无成形细胞核、无叶绿体，多数为异养。',
    params: [{ key: 't', label: '分裂进度 (%)', min: 0, max: 100, step: 25, def: 50 }],
    calc: function (v) {
      return { t: v.t, n: Math.pow(2, Math.round(v.t / 25)), dna: v.t >= 50 ? 'DNA 已复制并分开' : 'DNA 复制中' };
    },
    draw: function (v) {
      var c = this.calc(v), t = c.t / 100, s = HEAD('细菌的结构与分裂生殖', '单细胞原核生物：无成形细胞核，无叶绿体，靠分裂繁殖');
      var x1 = 175 - t * 45, x2 = 175 + t * 45, sep = t > 0.5;
      s += ellip3(x1, 145, 46, 30, '#e6f2df', GREEN, 0);
      if (sep) s += ellip3(x2, 145, 46, 30, '#e6f2df', GREEN, 0);
      else s += EL(x2, 145, 46 - t * 40, 30, 'none', GREEN, 1.2, true);
      s += EL(x1, 145, 38, 23, 'none', BLUE, 1.1, true);
      s += PATH('M ' + (x1 - 44) + ' 165 Q ' + (x1 - 80) + ' 188 ' + (x1 - 98) + ' 160', 'none', GRAY, 1.6);
      s += T(x1 - 90, 182, '鞭毛（运动）', GRAY, 9, 700);
      s += PATH('M ' + (x1 - 40) + ' 120 Q ' + x1 + ' 106 ' + (x1 + 40) + ' 120 L ' + (x1 + 40) + ' 127 Q ' + x1 + ' 113 ' + (x1 - 40) + ' 127 Z', '#ffe6c8', ORANGE, 1);
      s += T(x1, 112, '荚膜（保护）', ORANGE, 9, 800, 'middle');
      s += PATH('M ' + (x1 - 16) + ' 146 Q ' + x1 + ' 134 ' + (x1 + 16) + ' 146 Q ' + x1 + ' 158 ' + (x1 - 16) + ' 146 Z', '#fdeaea', RED, 1.3);
      s += T(x1, 175, 'DNA 集中区（无核膜）', RED, 9, 800, 'middle');
      if (sep) s += PATH('M ' + (x2 - 16) + ' 146 Q ' + x2 + ' 134 ' + (x2 + 16) + ' 146 Q ' + x2 + ' 158 ' + (x2 - 16) + ' 146 Z', '#fdeaea', RED, 1.3);
      s += AR(380, 145, 440, 145, ORANGE, 2.4) + T(410, 131, '一分为二', ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['分裂进度', c.t + '% → ' + c.dna + '（理论上 ' + c.n + ' 个）', ORANGE, 10.5],
        ['结构', '细胞壁、细胞膜、细胞质、DNA 集中区；有些有鞭毛和荚膜', GREEN, 10],
        ['易错', '细菌无成形细胞核（原核生物），无叶绿体；分裂生殖速度快，形成菌落', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['分裂进度', c.t + '%，' + c.dna],
        ['结构', '单细胞；有细胞壁、细胞膜、细胞质、DNA 集中区，部分有鞭毛（运动）和荚膜（保护）'],
        ['营养与生殖', '多数异养（腐生或寄生），少数自养；分裂生殖，环境适宜时繁殖极快'],
        ['易错', '细菌没有成形的细胞核（无核膜），也没有叶绿体；与真菌区别在有无成形细胞核']]);
    }
  });

  /* 56 真菌结构 */
  BI({
    id: 'bio-j56', title: '真菌结构与孢子繁殖',
    match: ['真菌', '菌丝', '孢子', '青霉', '酵母菌', '蘑菇'],
    formula: '真菌有成形细胞核（真核生物），由菌丝构成（酵母菌为单细胞），靠孢子繁殖，无叶绿体',
    hint: '调「孢子成熟度」，看孢子囊形成与散播；易错：真菌有细胞核但无叶绿体，不能进行光合作用。',
    params: [{ key: 'm', label: '孢子成熟度 (%)', min: 0, max: 100, step: 25, def: 75 }],
    calc: function (v) {
      return { m: v.m, state: v.m < 50 ? '营养菌丝吸收有机物' : v.m < 100 ? '直立菌丝顶端形成孢子' : '孢子成熟散播',
        spores: Math.round(v.m / 20) };
    },
    draw: function (v) {
      var c = this.calc(v), m = c.m / 100, s = HEAD('真菌：菌丝体与孢子繁殖', c.state);
      s += L(36, 210, 504, 210, BROWN, 3);
      s += T(44, 226, '培养基（富含有机物）', BROWN, 9, 700);
      for (var i = 0; i < 6; i++) s += PATH('M ' + (90 + i * 55) + ' 210 Q ' + (80 + i * 55) + ' 232 ' + (110 + i * 55) + ' 228', 'none', '#b89a6a', 1.4);
      s += L(180, 210, 180, 104, TEAL, 3) + L(180, 150, 140, 128, TEAL, 2) + L(180, 140, 222, 118, TEAL, 2);
      s += T(110, 184, '营养菌丝', TEAL, 9, 800);
      s += T(196, 154, '直立菌丝', TEAL, 9, 800);
      s += EL(180, 100, 16 + m * 12, 10 + m * 6, '#e8f1fb', BLUE, 1.4);
      for (var k = 0; k < c.spores; k++) {
        var a = k * 0.9, rr = 16 + m * 12;
        s += C(180 + Math.cos(a) * rr, 100 + Math.sin(a) * (10 + m * 6), 3.5, '#7b61ff', 'none', 0);
      }
      if (c.m >= 100) {
        s += AR(210, 92, 320, 72, PURPLE, 2.2) + T(348, 70, '孢子散播→萌发成新菌丝', PURPLE, 9.5, 800);
      }
      s += NOTE(36, 244, 468, 66, [
        ['发育状态', c.state + '，已形成约 ' + c.spores + ' 个孢子', ORANGE, 10.5],
        ['常见类群', '单细胞酵母菌；多细胞青霉、曲霉、蘑菇（大型真菌）', GREEN, 10],
        ['易错', '真菌有成形细胞核、无叶绿体，靠现成有机物生活；孢子繁殖，不是分裂生殖', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['孢子成熟度', c.m + '%：' + c.state],
        ['结构', '细胞有细胞壁、细胞膜、细胞质、成形细胞核；多细胞由菌丝构成，分营养菌丝和直立菌丝'],
        ['生殖', '主要靠孢子繁殖；酵母菌在营养充足时也可出芽生殖'],
        ['易错', '真菌是真核生物（有成形细胞核），与细菌（原核）不同；无叶绿体，不能光合作用']]);
    }
  });

  /* 57 发酵食品制作 */
  BI({
    id: 'bio-j57', title: '发酵食品制作',
    match: ['发酵', '乳酸菌', '酵母菌', '酸奶', '泡菜', '酿酒', '馒头'],
    formula: '乳酸菌无氧发酵产乳酸（酸奶、泡菜）；酵母菌有氧产 CO₂ 和水（发面），无氧产酒精和 CO₂（酿酒）',
    hint: '切换微生物与氧气条件，看产物差异；易错：酸奶、泡菜需无氧；酿酒先通气促繁殖后密封发酵。',
    params: [
      { key: 'k', label: '发酵类型', min: 0, max: 2, step: 1, def: 0,
        display: function (v) { return ['乳酸菌·无氧', '酵母菌·有氧', '酵母菌·无氧'][Math.round(v)]; } },
      { key: 'temp', label: '温度 (°C)', min: 5, max: 45, step: 5, def: 30 }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 2));
      var act = clamp(1 - Math.abs(v.temp - 30) / 28, 0.15, 1);
      return [
        { name: '乳酸菌 · 无氧', food: '酸奶、泡菜', prod: '葡萄糖 → 乳酸', rate: Math.round(act * 100), o2: '须密封无氧' },
        { name: '酵母菌 · 有氧', food: '馒头、面包蓬松', prod: '葡萄糖 + O₂ → CO₂ + 水 + 大量能量', rate: Math.round(act * 100), o2: '需充足氧气' },
        { name: '酵母菌 · 无氧', food: '米酒、葡萄酒', prod: '葡萄糖 → 酒精 + CO₂ + 少量能量', rate: Math.round(act * 100), o2: '先通气后密封' }
      ][k];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('微生物发酵：' + c.name, c.food + '；' + c.prod);
      s += B(50, 74, 140, 108, '#fff8ea', ORANGE, 1.6, 8);
      s += T(120, 104, '原料：葡萄糖', ORANGE, 10, 800, 'middle');
      s += C(120, 142, 16, k === 0 ? '#d8efd2' : '#ffe6c8', k === 0 ? GREEN : ORANGE, 1.5);
      s += T(120, 147, k === 0 ? '乳酸菌' : '酵母菌', k === 0 ? GREEN : ORANGE, 9, 800, 'middle');
      s += AR(196, 128, 268, 128, BLUE, 2.6) + T(232, 114, c.o2, BLUE, 9.2, 800, 'middle');
      s += B(274, 74, 216, 108, '#f2f9f2', GREEN, 1.6, 8);
      s += T(382, 102, '发酵产物', GREEN, 10.5, 800, 'middle');
      s += T(382, 128, c.prod, GREEN, 9.8, 800, 'middle');
      s += T(382, 154, '代表食品：' + c.food, ORANGE, 9.5, 800, 'middle');
      s += B(50, 196, 440, 34, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += B(56, 203, Math.round(428 * c.rate / 100), 20, k === 0 ? '#d8efd2' : '#ffe6c8', 'none', 0, 3);
      s += T(270, 217, '30℃ 附近活性最高：当前发酵效率约 ' + c.rate + '%', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['条件控制', '杂菌污染会影响品质；家庭制作需清洁容器并控制温度与时间', BLUE, 10],
        ['易错', '酵母菌有氧和无氧产物不同：发面靠 CO₂ 蓬松，酿酒靠无氧产酒精；乳酸菌必须无氧', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['发酵类型', c.name + '，代表食品：' + c.food],
        ['反应产物', c.prod], ['活性', '当前温度 ' + v.temp + '℃，发酵效率约 ' + c.rate + '%（30℃ 附近最适）'],
        ['易错', '乳酸菌为细菌（原核）、酵母菌为真菌（真核）；制酸奶泡菜要密封，酿酒先通气后密封']]);
    }
  });

  /* 58 生物分类 */
  BI({
    id: 'bio-j58', title: '生物分类单位',
    match: ['生物分类', '分类单位', '种', '属', '科', '目', '纲', '门', '界'],
    formula: '分类等级由大到小：界 → 门 → 纲 → 目 → 科 → 属 → 种；「种」是最基本的分类单位',
    hint: '调「分类等级」，看共同特征与生物数量的变化；易错：等级越小，共同特征越多、亲缘关系越近。',
    params: [{ key: 'k', label: '分类等级', min: 0, max: 6, step: 1, def: 6,
      display: function (v) { return ['界', '门', '纲', '目', '科', '属', '种'][Math.round(v)]; } }],
    calc: function (v) {
      var names = ['界', '门', '纲', '目', '科', '属', '种'], k = Math.round(clamp(v.k, 0, 6));
      return { k: k, name: names[k], feature: Math.round(10 + k * 15), kinds: Math.round(1000000 / Math.pow(6, k)) };
    },
    draw: function (v) {
      var c = this.calc(v), names = ['界', '门', '纲', '目', '科', '属', '种'], s = HEAD('生物分类等级：' + c.name, '界 → 门 → 纲 → 目 → 科 → 属 → 种（由大到小）');
      var x = 56, w = 56, gap = 10;
      names.forEach(function (nm, i) {
        var active = i === c.k, h = 44 + i * 17, y = 210 - h;
        s += B(x + i * (w + gap), y, w, h, active ? '#ffe6c8' : '#f2f9f2', active ? ORANGE : GREEN, active ? 2.4 : 1.2, 5);
        s += T(x + i * (w + gap) + w / 2, y + h - 14, nm, active ? ORANGE : GREEN, 12, 800, 'middle');
      });
      s += NOTE(36, 234, 468, 76, [
        ['当前等级', c.name + '：共同特征约 ' + c.feature + '%，包含生物种类约 ' + c.kinds + ' 类（示意）', ORANGE, 10.5],
        ['规律', '等级越大：包含生物越多、共同特征越少、亲缘越远；等级越小则相反', BLUE, 10],
        ['易错', '「种」是最基本的分类单位；同种生物共同特征最多、亲缘关系最近，能自然交配产生可育后代', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前分类等级', c.name + '（共同特征约 ' + c.feature + '%）'],
        ['等级顺序', '界 → 门 → 纲 → 目 → 科 → 属 → 种（由大到小，种最基本）'],
        ['规律', '等级越小，包含生物种类越少、共同特征越多、亲缘关系越近'],
        ['命名', '瑞典林奈创立双名法：属名 + 种加词，用拉丁文斜体书写']]);
    }
  });

  /* 59 从种到界 */
  BI({
    id: 'bio-j59', title: '从种到界：亲缘关系判断',
    match: ['从种到界', '亲缘关系', '共同特征', '猫科', '哺乳纲'],
    formula: '以「猫」为例：猫种 → 猫属 → 猫科 → 食肉目 → 哺乳纲 → 脊索动物门 → 动物界；分类越高共同特征越少',
    hint: '调「比较等级」，看猫与不同动物 shared 的分类等级；易错：同「种」比同「纲」亲缘近得多。',
    params: [{ key: 'k', label: '与猫共同所属的最低等级', min: 0, max: 6, step: 1, def: 4,
      display: function (v) { return ['仅同界', '同门', '同纲', '同目', '同科', '同属', '同种'][Math.round(v)]; } }],
    calc: function (v) {
      var what = ['海绵等（仅同属动物界）', '蝗虫等（同门不同纲）', '龟、蛙等（同纲不同目）', '狼、虎等（同目不同科）',
        '猎豹、狮等（同科不同属）', '家猫、野猫（同属不同种）', '家猫（同种）'][Math.round(clamp(v.k, 0, 6))];
      var rel = ['最远', '较远', '较远', '中等', '较近', '很近', '最近'][Math.round(clamp(v.k, 0, 6))];
      return { k: Math.round(clamp(v.k, 0, 6)), what: what, rel: rel };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('从种到界：分类等级与亲缘关系', '共同所属等级越低（越靠「种」），亲缘关系越近');
      var names = ['界', '门', '纲', '目', '科', '属', '种'];
      for (var i = 0; i < 7; i++) {
        var x = 44 + i * 66, hi = i >= c.k;
        s += B(x, 84, 56, 44, hi ? '#ffe6c8' : '#eef1f6', hi ? ORANGE : '#c3cad6', hi ? 2 : 1, 5);
        s += T(x + 28, 111, names[i], hi ? ORANGE : GRAY, 12, 800, 'middle');
        if (i < 6) s += AR(x + 58, 106, x + 64, 106, ORANGE, 1.8);
      }
      s += C(270, 182, 30, '#dbeaff', BLUE, 1.8) + T(270, 186, '猫', BLUE, 12, 800, 'middle');
      s += AR(310, 182, 372, 182, ORANGE, 2.4) + T(430, 174, c.what, ORANGE, 9.5, 800, 'middle');
      s += T(430, 196, '亲缘关系：' + c.rel, RED, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['判断结论', '与猫共同所属最低等级为「' + names[c.k] + '」，亲缘关系' + c.rel, ORANGE, 10.8],
        ['例子', '虎与猫同属猫科；狼与猫同目不同科；龟与猫同纲不同目', BLUE, 10],
        ['易错', '不能只看外形（蝙蝠会飞但属哺乳纲）；分类依据包括形态结构、生理功能和亲缘关系', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['与猫共同所属最低等级', ['界', '门', '纲', '目', '科', '属', '种'][c.k] + '：' + c.what + '（亲缘' + c.rel + '）'],
        ['猫的分类位置', '动物界 → 脊索动物门 → 哺乳纲 → 食肉目 → 猫科 → 猫属 → 猫种'],
        ['判断规律', '共同分类等级越低，共同特征越多、亲缘关系越近'],
        ['易错', '分类不能仅凭生活环境和外形；同目动物不一定同科，同科动物一定同目']]);
    }
  });

  /* 60 植物无性生殖 */
  BI({
    id: 'bio-j60', title: '植物的无性生殖',
    match: ['无性生殖', '扦插', '嫁接', '压条', '组织培养'],
    formula: '不经过两性生殖细胞融合，由母体直接产生新个体：扦插、嫁接、压条、组织培养；保持母体优良性状',
    hint: '切换繁殖方式，看操作要点；易错：嫁接时接穗与砧木的形成层必须紧密结合。',
    params: [{ key: 'k', label: '繁殖方式', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['扦插', '嫁接', '压条', '组织培养'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '扦插', key: '剪取带芽枝条插入湿润基质，生根成新植株', ex: '月季、葡萄、甘薯', point: '枝条下端斜剪、保留少量叶，遮阴保湿' },
        { name: '嫁接', key: '把接穗接到砧木上，使两者形成层紧密结合', ex: '苹果、梨、桃', point: '接穗决定果实品质，砧木决定抗病抗逆性' },
        { name: '压条', key: '枝条不脱离母体，压入土中生根后再剪离', ex: '桂花、石榴', point: '生根期间仍由母株供给水分养分，成活率高' },
        { name: '组织培养', key: '取茎尖等组织在无菌培养基上诱导成完整植株', ex: '脱毒苗、名贵花卉', point: '利用植物细胞全能性，可快速大量繁殖脱毒苗' }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('植物无性生殖：' + c.name, c.key);
      s += B(36, 68, 468, 160, '#f2fbf3', '#c3cad6', 1.2, 5);
      s += L(36, 196, 504, 196, BROWN, 3);
      if (k === 0) {
        s += L(180, 90, 180, 190, GREEN, 4) + L(180, 128, 220, 108, GREEN, 2.4);
        s += L(180, 152, 142, 132, GREEN, 2.4);
        s += AR(180, 168, 180, 190, ORANGE, 2.2) + T(220, 186, '土壤：生根', ORANGE, 9.5, 800);
      } else if (k === 1) {
        s += L(150, 196, 150, 92, BROWN, 6) + L(350, 196, 350, 120, BROWN, 6);
        s += L(150, 118, 350, 118, GREEN, 3);
        s += B(236, 106, 28, 24, '#ffe6c8', ORANGE, 1.6, 2) + T(250, 96, '形成层对齐', ORANGE, 9.5, 800, 'middle');
        s += T(150, 212, '砧木', BROWN, 9.5, 800, 'middle') + T(350, 212, '接穗', GREEN, 9.5, 800, 'middle');
      } else if (k === 2) {
        s += L(120, 196, 120, 92, GREEN, 4);
        s += PATH('M 120 140 Q 250 140 300 186', 'none', GREEN, 3.5);
        s += B(276, 176, 48, 20, '#e9dfc9', BROWN, 1, 2) + T(300, 166, '压入土中生根', ORANGE, 9.5, 800, 'middle');
        s += AR(340, 178, 400, 178, ORANGE, 2.2);
      } else {
        s += B(130, 112, 100, 62, '#e8f1fb', BLUE, 1.5, 6) + T(180, 148, '无菌培养基', BLUE, 9.5, 800, 'middle');
        s += C(180, 142, 10, '#d8efd2', GREEN, 1.4) + T(180, 100, '茎尖/芽组织', GREEN, 9.5, 800, 'middle');
        s += AR(240, 142, 310, 142, ORANGE, 2.4) + C(360, 142, 22, '#e6f2df', GREEN, 1.6) + T(360, 178, '完整植株', GREEN, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['代表植物', c.ex + '；操作要点：' + c.point, ORANGE, 10],
        ['本质', '无两性生殖细胞结合，遗传物质来自单一母体，属无性生殖', BLUE, 10],
        ['易错', '嫁接成活关键是形成层紧密结合；果实性状随接穗，不随砧木改变', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['繁殖方式', c.name + '：' + c.key],
        ['实例与要点', c.ex + '；' + c.point],
        ['共同特点', '不经过两性生殖细胞结合，由母体直接产生新个体，保持母体优良性状、繁殖快'],
        ['易错', '嫁接接穗与砧木形成层须紧贴；果实表现接穗性状；组织培养利用细胞全能性']]);
    }
  });

  /* 61 植物有性生殖 */
  BI({
    id: 'bio-j61', title: '被子植物有性生殖：开花到结果',
    match: ['有性生殖', '传粉', '受精', '果实发育', '子房', '胚珠'],
    formula: '开花 → 传粉 → 花粉管伸入胚珠 → 精子与卵细胞结合（受精）→ 子房发育成果实、胚珠发育成种子',
    hint: '调「发育阶段」，看花到果实的对应变化；易错：果实由子房发育，种子由胚珠发育，果皮由子房壁发育。',
    params: [{ key: 's', label: '发育阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['开花', '传粉', '受精', '结果'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: ['开花', '传粉', '双受精', '果实与种子形成'][k],
        note: ['花蕊（雄蕊、雌蕊）是花的主要结构', '花粉从花药落到雌蕊柱头上', '花粉管伸入胚珠，精子与卵细胞结合', '子房→果实，胚珠→种子，子房壁→果皮'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('被子植物的一生：' + c.name, c.note);
      s += B(36, 68, 468, 160, '#f2fbf3', '#c3cad6', 1.2, 5);
      s += L(220, 206, 220, 96, GREEN, 3);
      for (var i = 0; i < 5; i++) {
        var a = -Math.PI + i * Math.PI / 4;
        s += EL(220 + Math.cos(a) * 36, 120 + Math.sin(a) * 24, 22, 11, '#fdeaea', RED, 1.2);
      }
      s += EL(220, 120, 18, 32, '#d8efd2', GREEN, 1.6);
      s += T(220, 172, k < 3 ? '雌蕊（子房）' : '子房→果实', GREEN, 9.5, 800, 'middle');
      if (k >= 1) {
        s += C(135, 100, 7, '#f9d26b', ORANGE, 1.2) + AR(142, 100, 214, 110, ORANGE, 2.2);
        s += T(130, 86, '花粉', ORANGE, 9.5, 800, 'middle');
      }
      if (k >= 2) s += PATH('M 220 94 L 220 142', 'none', ORANGE, 2.2) + T(258, 136, '花粉管→胚珠', ORANGE, 9.5, 800);
      if (k === 3) {
        s += EL(340, 154, 42, 50, '#ffe6c8', ORANGE, 2) + T(340, 214, '果实', ORANGE, 10, 800, 'middle');
        for (var j = 0; j < 3; j++) s += EL(330 + j * 10, 148 + (j % 2) * 12, 5, 7, '#f9d26b', BROWN, 1);
        s += AR(265, 154, 295, 154, ORANGE, 2.4);
      }
      s += NOTE(36, 240, 468, 70, [
        ['当前阶段', c.name + '：' + c.note, ORANGE, 10.2],
        ['发育对应', '子房→果实；子房壁→果皮；胚珠→种子；受精卵→胚', GREEN, 10],
        ['易错', '传粉≠受精；双受精是被子植物特有；有性生殖经过两性生殖细胞融合，具双亲遗传特性', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['发育阶段', c.name + '：' + c.note],
        ['过程', '开花 → 传粉（自花/异花）→ 花粉管萌发 → 受精 → 果实和种子形成'],
        ['对应关系', '子房→果实，子房壁→果皮，胚珠→种子，受精卵→胚'],
        ['易错', '花的主要结构是雄蕊和雌蕊；传粉和受精是有性生殖的关键环节']]);
    }
  });

  /* 62 昆虫完全变态 */
  BI({
    id: 'bio-j62', title: '昆虫完全变态发育',
    match: ['完全变态', '家蚕', '蜜蜂', '蝴蝶', '卵幼虫蛹成虫'],
    formula: '完全变态经历 卵 → 幼虫 → 蛹 → 成虫 四个时期，幼虫与成虫形态结构和生活习性差异显著',
    hint: '调「发育阶段」，看四阶段形态；易错：完全变态有「蛹」期，蚕吐丝结茧化蛹。',
    params: [{ key: 's', label: '发育阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['卵', '幼虫', '蛹', '成虫'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: ['卵', '幼虫（蚕）', '蛹（茧中）', '成虫（蚕蛾）'][k],
        ex: ['蚕蛾产卵', '取食桑叶、蜕皮生长、吐丝结茧', '不食不动，体内剧烈重组', '羽化、交配产卵'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('完全变态发育：卵 → 幼虫 → 蛹 → 成虫', c.name + '：' + c.ex);
      s += CHAIN([{ t: '卵', s: '受精卵', c: ORANGE }, { t: '幼虫', s: '取食生长', c: GREEN },
        { t: '蛹', s: '不食不动', c: BROWN }, { t: '成虫', s: '繁殖', c: BLUE }], k, 148);
      s += B(160, 200, 220, 30, '#fff8ea', ORANGE, 1.4, 5);
      s += T(270, 219, c.name + '：' + c.ex, ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['阶段数', '4 个时期：卵、幼虫、蛹、成虫；代表：家蚕、蜜蜂、蝴蝶、蚊、蝇', ORANGE, 10],
        ['养蚕增产', '延长幼虫期（多喂桑叶）可提高吐丝量；吐丝结茧后进入蛹期', GREEN, 10],
        ['易错', '判断完全变态看有没有「蛹」期；幼虫与成虫差异大、食性常不同', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex],
        ['过程', '受精卵 → 幼虫 → 蛹 → 成虫（四个时期）'],
        ['代表动物', '家蚕、蜜蜂、菜粉蝶、蚊、蝇'],
        ['易错', '与不完全变态区别在多了「蛹」期；提高蚕丝产量应延长幼虫期']]);
    }
  });

  /* 63 昆虫不完全变态 */
  BI({
    id: 'bio-j63', title: '昆虫不完全变态发育',
    match: ['不完全变态', '蝗虫', '蟋蟀', '螳螂', '若虫'],
    formula: '不完全变态经历 卵 → 若虫 → 成虫 三个时期，若虫与成虫形态和生活习性相似，只是翅未发育成熟',
    hint: '调「发育阶段」，并与完全变态对比；易错：不完全变态没有「蛹」期，若虫又称跳蝻。',
    params: [{ key: 's', label: '发育阶段', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['卵', '若虫', '成虫'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 2));
      return { k: k, name: ['受精卵', '若虫（跳蝻）', '成虫'][k],
        ex: ['产卵于土中', '外形似成虫、翅未成熟、蜕皮 5 次', '翅发育成熟，能远距离飞、交配产卵'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('不完全变态发育：卵 → 若虫 → 成虫', c.name + '：' + c.ex);
      s += CHAIN([{ t: '卵', s: '受精卵', c: ORANGE }, { t: '若虫', s: '翅未成熟', c: GREEN },
        { t: '成虫', s: '生殖成熟', c: BLUE }], k, 146);
      s += B(100, 194, 340, 34, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += T(270, 215, '对比完全变态：少了「蛹」期，若虫与成虫相似', RED, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['阶段数', '3 个时期：卵、若虫、成虫；代表：蝗虫、蟋蟀、蝼蛄、螳螂、蝉', ORANGE, 10],
        ['防治关键', '蝗虫在若虫期（翅未成熟、群集、跳跃范围小）灭蝗效果最好', GREEN, 10],
        ['易错', '若虫不是幼虫；不完全变态不经过蛹期', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex],
        ['过程', '受精卵 → 若虫 → 成虫（三个时期，无蛹期）'],
        ['代表动物', '蝗虫、蟋蟀、蝼蛄、螳螂、蝉、蜻蜓'],
        ['易错', '若虫与成虫形态习性相似，仅翅和生殖器官未成熟；灭蝗宜在若虫期']]);
    }
  });

  /* 64 两栖动物生殖发育 */
  BI({
    id: 'bio-j64', title: '两栖动物生殖与受精',
    match: ['两栖动物生殖', '抱对', '体外受精', '水中发育'],
    formula: '雌雄抱对促进精子和卵细胞同时排入水中，在水中完成体外受精；受精卵在水中发育成蝌蚪',
    hint: '调「过程步骤」，看抱对与体外受精；易错：抱对不是交配，受精方式为体外受精。',
    params: [{ key: 's', label: '生殖步骤', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['抱对', '排卵排精', '体外受精', '受精卵发育'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: ['雌雄抱对', '精子与卵细胞排入水中', '水中体外受精', '受精卵发育为蝌蚪'][k],
        ex: ['雄蛙鸣叫求偶并抱对，刺激同时排生殖细胞', '提高精卵在水中相遇的概率', '精子与卵细胞在水中结合形成受精卵', '受精卵经细胞分裂、分化发育成蝌蚪'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('青蛙的生殖：体外受精、水中发育', c.name + '：' + c.ex);
      s += B(36, 68, 468, 160, '#eaf4ff', BLUE, 1.2, 5);
      s += L(36, 188, 504, 188, BLUE, 2.4);
      s += EL(150, 176, 34, 18, '#d8efd2', GREEN, 1.5) + EL(210, 176, 34, 18, '#d8efd2', GREEN, 1.5);
      s += T(180, 146, k === 0 ? '抱对' : '雌雄蛙', GREEN, 10, 800, 'middle');
      if (k >= 1) {
        for (var i = 0; i < 6; i++) s += C(256 + i * 12, 174 - (i % 2) * 10, 4, '#f9d26b', ORANGE, 1);
        s += T(295, 148, '精子＋卵细胞排入水中', ORANGE, 9.5, 800, 'middle');
      }
      if (k >= 2) {
        s += AR(360, 162, 420, 162, BLUE, 2.4) + C(445, 162, 14, '#ffe6c8', RED, 1.6);
        s += T(445, 192, '受精卵', RED, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['生殖方式', '有性生殖、体外受精、卵生、变态发育', ORANGE, 10.6],
        ['抱对意义', '促进雌雄同时排出生殖细胞，提高受精率；抱对≠体内交配', GREEN, 10],
        ['易错', '两栖动物生殖和幼体发育都离不开水，这是其不能成为真正陆生脊椎动物的主要原因', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['生殖步骤', c.name + '：' + c.ex],
        ['受精方式', '体外受精（水中）；抱对提高精卵相遇概率'],
        ['发育', '受精卵 → 蝌蚪 → 幼蛙 → 成蛙，变态发育'],
        ['易错', '抱对不是交配；生殖与幼体发育依赖水环境，受精率受水质影响']]);
    }
  });

  /* 65 鸟的繁殖行为 */
  BI({
    id: 'bio-j65', title: '鸟的繁殖行为序列',
    match: ['鸟类繁殖行为', '求偶', '筑巢', '孵卵', '育雏', '体内受精'],
    formula: '鸟类繁殖一般经历 求偶 → 交配（体内受精）→ 筑巢 → 产卵 → 孵卵 → 育雏，提高后代成活率',
    hint: '调「繁殖行为」，看顺序与意义；易错：鸟类是体内受精、卵生，与两栖动物体外受精不同。',
    params: [{ key: 's', label: '繁殖行为', min: 0, max: 5, step: 1, def: 4,
      display: function (v) { return ['求偶', '交配', '筑巢', '产卵', '孵卵', '育雏'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 5));
      var arr = [
        ['求偶', '孔雀开屏、鸟鸣、展示羽色', '吸引异性、识别同种'],
        ['交配', '体内受精', '提高受精成功率，摆脱对水环境依赖'],
        ['筑巢', '衔枝草筑巢', '为产卵、孵卵和育雏提供安全场所'],
        ['产卵', '产出具有坚硬卵壳的鸟卵', '卵壳保护并减少水分散失'],
        ['孵卵', '亲鸟体温孵化', '保证胚胎发育所需温度'],
        ['育雏', '喂食、护雏', '大幅提高雏鸟成活率']
      ];
      return { k: k, name: arr[k][0], ex: arr[k][1], mean: arr[k][2] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('鸟的繁殖行为：' + c.name, c.ex + '；意义：' + c.mean);
      s += CHAIN([{ t: '求偶', s: '', c: ORANGE }, { t: '交配', s: '', c: BLUE }, { t: '筑巢', s: '', c: BROWN },
        { t: '产卵', s: '', c: GOLD }, { t: '孵卵', s: '', c: RED }, { t: '育雏', s: '', c: GREEN }], k, 146);
      s += B(90, 196, 360, 32, '#fff8ea', ORANGE, 1.4, 5);
      s += T(270, 216, c.name + '：' + c.mean, ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['生殖特点', '体内受精、卵生；亲鸟孵卵育雏提高后代成活率', ORANGE, 10.4],
        ['适应性', '坚硬卵壳、体内受精与复杂繁殖行为，使鸟类完全适应陆地繁殖', GREEN, 10],
        ['易错', '所有鸟都有求偶、交配、产卵行为，但并非所有鸟都自行筑巢孵卵（如杜鹃寄生繁殖）', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前行为', c.name + '：' + c.ex + '（意义：' + c.mean + '）'],
        ['一般序列', '求偶 → 交配 → 筑巢 → 产卵 → 孵卵 → 育雏'],
        ['生殖特点', '体内受精、卵生，卵表面有坚硬卵壳'],
        ['易错', '与青蛙（体外受精、水中发育）对比；杜鹃不筑巢不孵卵但仍属鸟类繁殖行为特化']]);
    }
  });

  /* 66 基因控制性状 */
  BI({
    id: 'bio-j66', title: '基因控制生物性状',
    match: ['基因控制性状', 'DNA', '蛋白质', '中心法则', '性状表达'],
    formula: '基因是有遗传效应的 DNA 片段，基因指导蛋白质合成，蛋白质体现生物性状；性状也受环境影响',
    hint: '调「表达强度」，看蛋白质合成量与性状显现；易错：性状＝基因＋环境共同作用的结果。',
    params: [{ key: 'e', label: '基因表达强度 (%)', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) {
      return { e: v.e, protein: Math.round(v.e * 0.8), trait: v.e >= 60 ? '性状明显表现' : v.e >= 20 ? '性状较弱' : '性状不表现' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('基因 → 蛋白质 → 性状', '基因是有遗传效应的 DNA 片段；性状表现还受环境影响');
      s += CHAIN([{ t: 'DNA', s: '遗传信息载体', c: BLUE }, { t: '基因', s: '有遗传效应片段', c: PURPLE },
        { t: '蛋白质', s: '生命活动承担者', c: ORANGE }, { t: '性状', s: '形态/生理/行为', c: GREEN }], 3, 146);
      s += helix3({ x: 70, y: 96, len: 90, turns: 2, amp: 8 });
      s += B(60, 196, 420, 30, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += B(65, 201, Math.round(410 * c.e / 100), 20, '#ffe6c8', 'none', 0, 4);
      s += T(270, 215, '表达强度 ' + c.e + '% → 蛋白质 ' + c.protein + ' → ' + c.trait, ORANGE, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['表达链条', 'DNA 上的基因通过转录、翻译指导蛋白质合成，进而控制性状', BLUE, 10],
        ['实例', '镰刀型细胞贫血症：基因突变→血红蛋白结构改变→红细胞形态改变', GREEN, 10],
        ['易错', '性状是基因型与环境共同作用的结果；一个基因可影响多个性状，一个性状也可受多个基因控制', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['表达强度', c.e + '%：蛋白质相对量 ' + c.protein + '，' + c.trait],
        ['概念关系', '染色体 > DNA > 基因；基因是有遗传效应的 DNA 片段'],
        ['控制途径', '基因指导蛋白质合成（转录＋翻译）→ 直接控制结构蛋白或间接控制酶与代谢 → 表现性状'],
        ['易错', '表现型 = 基因型 + 环境；不能说「基因直接决定性状」而忽略环境']]);
    }
  });

  /* 67 基因在亲子代间传递 */
  BI({
    id: 'bio-j67', title: '基因在亲子代间的传递',
    match: ['基因传递', '染色体', '生殖细胞', '受精卵', '23对染色体'],
    formula: '体细胞染色体成对存在（人 23 对），形成配子时每对分开、配子含 23 条；受精后恢复 23 对',
    hint: '调「传递阶段」，看染色体数目变化；易错：生殖细胞中染色体不成对、数目减半。',
    params: [{ key: 's', label: '传递阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['父/母体细胞', '形成配子', '精卵结合', '子代体细胞'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: ['父/母体细胞（23 对）', '精子/卵细胞（23 条）', '受精作用', '子代体细胞（23 对）'][k],
        cnt: [46, 23, 46, 46][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('基因随染色体在亲子代间传递', c.name + '：染色体 ' + c.cnt + ' 条');
      s += C(105, 140, 36, '#dbeaff', BLUE, 1.8) + T(105, 145, '父 46', BLUE, 10, 800, 'middle');
      s += C(105, 212, 36, '#fdeaea', RED, 1.8) + T(105, 217, '母 46', RED, 10, 800, 'middle');
      s += AR(145, 140, 220, 152, BLUE, 2.2) + AR(145, 212, 220, 200, RED, 2.2);
      s += C(250, 152, 24, '#dbeaff', BLUE, 1.6) + T(250, 156, '精子 23', BLUE, 9, 800, 'middle');
      s += C(250, 200, 24, '#fdeaea', RED, 1.6) + T(250, 204, '卵 23', RED, 9, 800, 'middle');
      s += AR(278, 152, 340, 176, ORANGE, 2.2) + AR(278, 200, 340, 176, ORANGE, 2.2);
      s += C(380, 176, 34, k === 3 ? '#ffe6c8' : '#e6f2df', ORANGE, 2) + T(380, 180, k >= 2 ? '受精卵 46' : '结合', ORANGE, 9.5, 800, 'middle');
      var hi = [0, 1, 2, 3][k];
      if (hi <= 1) s += EL(105, hi === 0 ? 140 : 212, 42, 42, 'none', ORANGE, 2.4);
      else s += EL(380, 176, 40, 40, 'none', ORANGE, 2.4);
      s += NOTE(36, 244, 468, 66, [
        ['当前阶段', c.name + '（' + c.cnt + ' 条染色体）', ORANGE, 10.5],
        ['传递规律', '体细胞 23 对 → 配子 23 条（每对中各取一条）→ 受精卵 23 对（一半来自父方、一半来自母方）', BLUE, 9.8],
        ['易错', '生殖细胞内染色体不成对；基因随染色体传递，不是随性状直接传递', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['传递阶段', c.name + '，' + c.cnt + ' 条染色体'],
        ['数目规律', '体细胞 23 对（46 条）→ 精子/卵细胞 23 条 → 受精卵 23 对'],
        ['染色体内', '基因在染色体上呈线性排列；一条染色体上有多个基因'],
        ['易错', '配子中染色体减半且不成对；子代每对染色体一条来自父方、一条来自母方']]);
    }
  });

  /* 68 显隐性性状 */
  BI({
    id: 'bio-j68', title: '显隐性性状与孟德尔分离',
    match: ['显性性状', '隐性性状', '等位基因', 'DD', 'Dd', 'dd', '分离定律'],
    formula: 'D 为显性基因、d 为隐性基因：DD 与 Dd 表现显性性状，只有 dd 表现隐性性状；Dd×Dd 后代表现型 3:1',
    hint: '切换亲本组合，看棋盘格与表现型比例；易错：表现显性性状的个体可能是 DD 或 Dd。',
    params: [{ key: 'k', label: '亲本组合', min: 0, max: 2, step: 1, def: 2,
      display: function (v) { return ['DD × dd', 'Dd × Dd', 'Dd × dd'][Math.round(v)]; } }],
    calc: function (v) {
      var combos = [
        { g1: 'Dd', g2: 'Dd', lab: 'DD × dd', ph: 'F1 全为高茎（Dd）', ratio: '显性 100% : 隐性 0%' },
        { g1: 'Dd', g2: 'Dd', lab: 'Dd × Dd', ph: 'F2 高茎 : 矮茎 ≈ 3 : 1', ratio: '基因型 DD:Dd:dd = 1:2:1' },
        { g1: 'Dd', g2: 'dd', lab: 'Dd × dd（测交）', ph: '高茎 : 矮茎 ≈ 1 : 1', ratio: '基因型 Dd:dd = 1:1' }
      ];
      var q = combos[Math.round(clamp(v.k, 0, 2))];
      if (q.lab.indexOf('DD × dd') === 0) q.g1 = 'DD';
      return q;
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('显隐性性状：' + c.lab, c.ph + '；' + c.ratio);
      s += PUNNET(c.g1, c.g2, 'D');
      s += NOTE(36, 220, 468, 90, [
        ['基因与性状', 'DD、Dd 表现显性（高茎）；dd 表现隐性（矮茎）', ORANGE, 10.5],
        ['分离定律', '形成配子时成对遗传因子彼此分离，分别进入不同配子', BLUE, 10],
        ['易错', '表现显性性状不一定是纯合子；测交（与隐性纯合子 dd 杂交）可鉴定显性个体基因型', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['亲本组合', c.lab], ['后代表现', c.ph + '；' + c.ratio],
        ['显隐性', '显性基因 D 控制显性性状，隐性基因 d 控制隐性性状；dd 才表现隐性'],
        ['易错', 'Dd 只表现显性性状但携带隐性基因；鉴定显性个体是否为纯合用测交']]);
    }
  });

  /* 69 人的性别决定 */
  BI({
    id: 'bio-j69', title: '人的性别决定',
    match: ['性别决定', '性染色体', 'XX', 'XY', '生男生女'],
    formula: '女性性染色体 XX 只产生 X 卵细胞；男性 XY 产生 X 或 Y 精子（1:1）；受精后 XX 为女、XY 为男',
    hint: '切换受精的精子类型，看后代性别；易错：生男生女取决于父亲提供的精子类型，每次概率各 1/2。',
    params: [{ key: 's', label: '参与受精的精子', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['X 精子', 'Y 精子'][Math.round(v)]; } }],
    calc: function (v) {
      var isY = Math.round(clamp(v.s, 0, 1)) === 1;
      return { isY: isY, sperm: isY ? 'Y' : 'X', child: isY ? 'XY → 男孩' : 'XX → 女孩',
        p: '每次生育男、女概率各为 1/2' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('人的性别决定：由性染色体决定', '母亲 XX（只产 X 卵） × 父亲 XY（产 X、Y 精子各 1/2）');
      for (var i = 0; i < 2; i++) {
        var isY = i === 1, hi = c.isY === isY;
        var x = 70 + i * 230;
        s += B(x, 82, 190, 84, hi ? '#ffe6c8' : '#f7f9fc', hi ? ORANGE : '#c3cad6', hi ? 2.4 : 1.2, 7);
        s += T(x + 95, 112, (isY ? 'Y' : 'X') + ' 精子 + X 卵细胞', hi ? ORANGE : GRAY, 10.5, 800, 'middle');
        s += T(x + 95, 142, isY ? 'XY → 男孩' : 'XX → 女孩', hi ? ORANGE : GRAY, 12, 800, 'middle');
        if (hi) s += AR(x + 95, 170, x + 95, 192, ORANGE, 2.4);
      }
      s += C(270, 210, 26, '#e6f2df', GREEN, 1.8) + T(270, 215, c.child, GREEN, 9.5, 800, 'middle');
      s += NOTE(36, 244, 468, 66, [
        ['当前结果', c.sperm + ' 精子与 X 卵结合：' + c.child, ORANGE, 10.8],
        ['概率', c.p + '，每次生育相互独立', BLUE, 10],
        ['易错', '性别由父亲精子的性染色体决定，不是由母亲或环境温度决定；生男生女机会均等', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['受精组合', c.sperm + ' 精子 + X 卵 → ' + c.child],
        ['染色体组成', '女性体细胞 22 对常染色体 + XX；男性 22 对常染色体 + XY'],
        ['配子', '卵细胞只有 22+X；精子有 22+X 或 22+Y，数量比 1:1'],
        ['易错', '后代性别取决于父方精子类型，每次生男生女概率各 1/2，与「胎次」无关']]);
    }
  });

  /* 70 生物的变异 */
  BI({
    id: 'bio-j70', title: '可遗传变异与不可遗传变异',
    match: ['生物变异', '可遗传变异', '不可遗传变异', '基因突变', '环境变异'],
    formula: '遗传物质改变引起的变异可遗传给后代（基因突变、基因重组、染色体变异）；仅由环境引起、遗传物质未变的变异不可遗传',
    hint: '切换变异类型，看成因与遗传性；易错：判断依据是「遗传物质是否改变」，不是「肉眼是否明显」。',
    params: [{ key: 'k', label: '变异类型', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['可遗传·基因突变', '可遗传·基因重组', '不可遗传·环境'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '基因突变（可遗传）', ex: '镰刀型细胞贫血症、太空育种', why: 'DNA 碱基改变 → 遗传物质改变',
          can: '能遗传给后代', col: ORANGE },
        { name: '基因重组（可遗传）', ex: '「一母生九子，九子各不同」、杂交育种', why: '非同源染色体自由组合或交叉互换 → 基因重新组合',
          can: '能遗传给后代', col: BLUE },
        { name: '环境引起（不可遗传）', ex: '晒黑、断尾、肥水充足使植株高大', why: '外界环境影响表现型，遗传物质未改变',
          can: '不能遗传给后代', col: GREEN }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('生物变异分类：' + c.name, c.why);
      s += B(40, 78, 210, 108, '#f7f9fc', c.col, 1.8, 7);
      s += T(145, 110, '亲代遗传物质', c.col, 10.5, 800, 'middle');
      s += helix3({ x: 72, y: 146, len: 140, turns: 2, amp: 10, shift: k * 1.2 });
      s += AR(258, 132, 312, 132, ORANGE, 2.6);
      s += B(320, 78, 180, 108, k < 2 ? '#ffe6c8' : '#e6f2df', c.col, 1.8, 7);
      s += T(410, 112, c.can, c.col, 11, 800, 'middle');
      s += T(410, 146, c.ex, GRAY, 9.2, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['成因', c.why + '；' + c.can, ORANGE, 10.2],
        ['可遗传来源', '基因突变、基因重组、染色体变异（遗传物质发生改变）', BLUE, 10],
        ['易错', '判断标准看遗传物质是否改变；环境引起的变异不遗传；变异是不定向的，环境只起选择作用', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['变异类型', c.name], ['实例', c.ex], ['成因与遗传性', c.why + '；' + c.can],
        ['易错', '可遗传 ≠ 一定遗传给每个后代；环境变异遗传物质未变故不遗传；变异不定向']]);
    }
  });

  /* 71 生命的起源 */
  BI({
    id: 'bio-j71', title: '生命起源的化学进化假说',
    match: ['生命起源', '米勒实验', '原始大气', '有机小分子', '原始生命'],
    formula: '原始大气（无游离氧）在闪电、紫外线、高温作用下生成有机小分子，逐步形成有机大分子、多分子体系，最终出现原始生命',
    hint: '调「进化阶段」，看从无机物到原始生命的步骤；易错：米勒实验只证明无机物可合成有机小分子，并未合成生命。',
    params: [{ key: 's', label: '化学进化阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['无机小分子', '有机小分子', '有机大分子', '原始生命'][Math.round(v)]; } }],
    calc: function (v) {
      var arr = [
        ['原始大气', '水蒸气、氢气、氨、甲烷、二氧化碳、硫化氢等，无游离氧', '高温、闪电、紫外线提供能量'],
        ['有机小分子', '氨基酸、核苷酸、单糖等（米勒实验证实）', '在原始海洋中积累'],
        ['有机大分子', '蛋白质、核酸等生物大分子', '长期缩合聚合形成'],
        ['原始生命', '具有原始新陈代谢与个体增殖能力', '诞生于原始海洋（最可能场所）']
      ];
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: arr[k][0], ex: arr[k][1], cond: arr[k][2] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生命起源：化学进化四阶段', c.name + '：' + c.ex);
      s += CHAIN([{ t: '无机小分子', s: '原始大气', c: GRAY }, { t: '有机小分子', s: '米勒实验', c: ORANGE },
        { t: '有机大分子', s: '蛋白质/核酸', c: BLUE }, { t: '原始生命', s: '原始海洋', c: GREEN }], c.k, 142);
      s += L(36, 196, 504, 196, BLUE, 2.6) + T(270, 212, c.cond, c.col || ORANGE, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['当前阶段', c.name + '：' + c.cond, ORANGE, 10.2],
        ['米勒实验', '模拟原始大气与闪电，检测到多种氨基酸，证明无机小分子可生成有机小分子', BLUE, 10],
        ['易错', '原始大气不含氧气；米勒实验并未证明「生命」可由无机物直接产生；多数假说认为原始生命诞生于原始海洋', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex + '（' + c.cond + '）'],
        ['四阶段', '无机小分子 → 有机小分子 → 有机大分子 → 原始生命'],
        ['米勒实验', '模拟原始大气（无 O₂）与闪电，合成了氨基酸等有机小分子'],
        ['易错', '米勒实验只验证第一阶段，不等于「制造出生命」；原始生命诞生的场所普遍认为是原始海洋']]);
    }
  });

  /* 72 生物进化历程 */
  BI({
    id: 'bio-j72', title: '生物进化主要历程',
    match: ['生物进化历程', '进化树', '脊椎动物进化', '植物进化'],
    formula: '植物：原始藻类 → 苔藓/蕨类 → 裸子植物 → 被子植物；动物：原始单细胞动物 → 无脊椎动物 → 鱼类 → 两栖类 → 爬行类 → 鸟类/哺乳类',
    hint: '调「演化时间」，看主要类群出现顺序；易错：鸟类与哺乳类都由古代爬行类进化而来，不是鸟由哺乳类进化。',
    params: [{ key: 't', label: '地质年代进程 (%)', min: 0, max: 100, step: 10, def: 70 }],
    calc: function (v) {
      var k = Math.round(clamp(v.t / 20, 0, 5));
      return { t: v.t, k: k,
        animal: ['原始单细胞动物', '腔肠/扁形/线形/环节/软体/节肢动物', '古代鱼类', '两栖类', '爬行类（恐龙时代）', '鸟类与哺乳类（现代）'][k],
        plant: ['原始藻类', '苔藓植物', '蕨类植物', '裸子植物', '裸子植物繁盛', '被子植物繁盛'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生物进化主要历程（时间轴）', '总体规律：由简单到复杂、由低等到高等、由水生到陆生');
      s += B(36, 72, 468, 150, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(60, 147, 480, 147, GRAY, 2.2) + AR(474, 147, 486, 147, GRAY, 2.2);
      var labels = ['单细胞', '无脊椎', '鱼类', '两栖', '爬行', '鸟/哺乳'];
      for (var i = 0; i < 6; i++) {
        var x = 72 + i * 70, on = i <= c.k;
        s += C(x, 147, 9, on ? '#ffe6c8' : '#eef1f6', on ? ORANGE : '#c3cad6', 1.6);
        s += T(x, 130, labels[i], on ? ORANGE : LGRAY, 8.8, 800, 'middle');
      }
      s += T(270, 92, '动物：' + c.animal, BLUE, 10.5, 800, 'middle');
      s += T(270, 204, '植物：' + c.plant, GREEN, 10.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['演化进度', c.t + '%：动物 ' + c.animal + '；植物 ' + c.plant, ORANGE, 10],
        ['证据', '化石是最直接证据；另有比较解剖学、胚胎学、分子生物学（DNA 相似性）证据', BLUE, 10],
        ['易错', '鸟类和哺乳类均由古代爬行类进化而来；进化总体趋势不是「越来越小」而是结构与适应更复杂', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['演化进度', c.t + '%：' + c.animal + ' / ' + c.plant],
        ['动物历程', '原始单细胞动物 → 无脊椎动物 → 鱼类 → 两栖类 → 爬行类 → 鸟类与哺乳类'],
        ['植物历程', '原始藻类 → 苔藓/蕨类 → 裸子植物 → 被子植物'],
        ['趋势与证据', '由简单到复杂、由低等到高等、由水生到陆生；化石为最直接证据']]);
    }
  });

  /* 73 自然选择 */
  BI({
    id: 'bio-j73', title: '自然选择与适应',
    match: ['自然选择', '达尔文', '适者生存', '桦尺蛾', '工业黑化'],
    formula: '过度繁殖 → 生存斗争 → 遗传变异（变异不定向）→ 适者生存（环境定向选择）→ 有利变异逐代积累形成适应',
    hint: '调「污染程度」，看桦尺蛾浅色/深色比例变化；易错：变异先于环境产生且是不定向的，环境只选择不诱导。',
    params: [{ key: 'p', label: '树干黑化程度（污染）(%)', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) {
      var dark = Math.round(clamp(10 + v.p * 0.8, 0, 95));
      return { p: v.p, dark: dark, light: 100 - dark, body: v.p >= 50 ? '树皮变黑，深色蛾不易被发现' : '树干浅色带地衣，浅色蛾不易被发现' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('自然选择：桦尺蛾体色比例随环境改变', c.body);
      var bg = c.p >= 50 ? '#c8c2b6' : '#e8e4d8';
      s += B(36, 70, 468, 148, bg, '#c3cad6', 1.2, 5);
      s += L(180, 70, 180, 218, BROWN, 10) + L(360, 70, 360, 218, BROWN, 10);
      for (var i = 0; i < 8; i++) {
        var x = 60 + i * 58, isDark = (i * 13) % 100 < c.dark;
        s += EL(x, 120 + (i % 2) * 44, 11, 6, isDark ? '#3a3a3a' : '#f7f4e8', isDark ? '#111' : GRAY, 1);
      }
      s += B(60, 194, 200, 16, '#f7f9fc', '#c3cad6', 1, 3);
      s += B(63, 197, Math.round(194 * c.dark / 100), 10, '#3a3a3a', 'none', 0, 2);
      s += T(270, 206, '深色 ' + c.dark + '% / 浅色 ' + c.light + '%', ORANGE, 10, 800);
      s += NOTE(36, 240, 468, 70, [
        ['选择过程', '过度繁殖 → 生存斗争 → 不定向变异 → 环境定向选择 → 适者生存、有利变异积累', ORANGE, 10],
        ['当前环境', c.body + '，深色个体比例约 ' + c.dark + '%', BLUE, 10],
        ['易错', '变异是不定向的、先于环境变化存在；不是「污染使桦尺蛾变黑」，而是环境选择并保留深色变异', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['污染/黑化程度', c.p + '% → 深色桦尺蛾约 ' + c.dark + '%、浅色约 ' + c.light + '%'],
        ['自然选择四点', '过度繁殖、生存斗争、遗传变异、适者生存'],
        ['方向性', '变异是不定向的，自然选择是定向的；有利变异逐代积累形成适应'],
        ['易错', '环境不诱导定向变异；个体被选择，群体基因频率发生改变，进化实质是种群基因频率改变']]);
    }
  });

  /* 74 人类起源 */
  BI({
    id: 'bio-j74', title: '人类起源与进化',
    match: ['人类起源', '森林古猿', '直立行走', '劳动创造人', '古人类'],
    formula: '森林古猿因环境变化由树栖转为下地生活 → 直立行走 → 制造和使用工具 → 用火与语言 → 现代人',
    hint: '调「演化阶段」，看关键特征；易错：人类与类人猿有共同祖先（森林古猿），不是「人由现代猴子进化而来」。',
    params: [{ key: 's', label: '演化阶段', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['森林古猿', '下地直立行走', '制造工具', '用火与语言', '现代人'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 4));
      return { k: k, name: ['森林古猿', '直立行走', '制造和使用工具', '用火、语言与大脑发达', '现代人'][k],
        ex: ['树栖、四肢行走', '解放双手，视野扩大', '的工具与劳动促进脑发育', '改善营养、协作交流', '直立人→智人，适应多种环境'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('从森林古猿到现代人', c.name + '：' + c.ex);
      var poses = [[-28, 0], [-12, 10], [0, 26], [6, 40], [10, 50]];
      var q = poses[k], cx = 170, cy = 180;
      s += B(36, 68, 468, 150, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += C(cx + q[0], cy - 52, 14, '#ffe6c8', BROWN, 1.6);
      s += L(cx, cy - 36, cx + q[1] / 3, cy + 6, BROWN, 4);
      s += L(cx + q[1] / 3, cy + 6, cx - 16, cy + 50, BROWN, 3);
      s += L(cx + q[1] / 3, cy + 6, cx + 20, cy + 50, BROWN, 3);
      s += L(cx - 2, cy - 26, cx - 34, cy + 12, BROWN, 2.6);
      s += L(cx + 2, cy - 26, cx + 34, cy + 12, BROWN, 2.6);
      if (k >= 2) s += AR(cx + 42, cy + 6, cx + 84, cy + 6, ORANGE, 2.2) + T(cx + 90, cy + 10, '制造工具', ORANGE, 9.5, 800);
      if (k >= 3) s += C(cx + 110, cy + 2, 9, '#f9d26b', RED, 1.4) + T(cx + 110, cy + 24, '用火', RED, 9.5, 800, 'middle');
      s += T(360, 120, c.name, ORANGE, 12, 800, 'middle');
      s += T(360, 150, c.ex, GRAY, 9.6, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['关键转折', '直立行走是人类进化史上关键一步，解放双手促进工具制造与大脑发育', ORANGE, 10],
        ['证据', '古人类化石（如「露西」、北京猿人）与石器是重要证据', BLUE, 10],
        ['易错', '人类与现代类人猿有共同祖先森林古猿；不是由现代猴或猩猩进化而来', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['演化阶段', c.name + '：' + c.ex],
        ['主要历程', '森林古猿 → 下地直立行走 → 制造使用工具 → 用火与语言 → 现代人'],
        ['关键证据', '化石（露西、北京人等）、石器与分子生物学证据'],
        ['易错', '人与现代类人猿是「兄弟」关系，共同祖先是森林古猿；直立行走是关键特征']]);
    }
  });

  /* 75 生物多样性保护 */
  BI({
    id: 'bio-j75', title: '生物多样性及其保护',
    match: ['生物多样性', '就地保护', '自然保护区', '迁地保护', '基因库'],
    formula: '生物多样性包括基因（遗传）多样性、物种多样性、生态系统多样性；最有效措施是就地保护（建立自然保护区）',
    hint: '切换保护层次或措施，看对应关系；易错：物种多样性实质是基因多样性，保护栖息地是最根本措施。',
    params: [{ key: 'k', label: '保护层次/措施', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['基因多样性', '物种多样性', '生态系统多样性', '就地保护', '迁地保护'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '基因（遗传）多样性', ex: '同种生物不同品种（如水稻品种、不同人种）', way: '保护野生近缘种与种质资源库', col: BLUE },
        { name: '物种多样性', ex: '地球上形形色色的生物种类', way: '保护物种及其栖息地，严禁滥捕乱猎', col: GREEN },
        { name: '生态系统多样性', ex: '森林、湿地、草原、海洋、农田等', way: '保护各类生态系统及生态过程', col: TEAL },
        { name: '就地保护（最有效）', ex: '建立自然保护区、国家公园', way: '在原生地保护物种与栖息地，最根本最有效', col: ORANGE },
        { name: '迁地保护（补充）', ex: '动物园、植物园、水族馆、种质库', way: '对濒危物种迁出原地繁育，最后回归自然', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('生物多样性：层次与保护：' + c.name, c.ex);
      var names = ['基因多样性', '物种多样性', '生态系统多样性'];
      var cols = [BLUE, GREEN, TEAL];
      for (var i = 0; i < 3; i++) {
        var x = 46 + i * 152, hi = k === i || k === 3;
        s += B(x, 76, 140, 54, hi ? '#ffe6c8' : '#f2f9f2', hi ? ORANGE : cols[i], hi ? 2.2 : 1.4, 6);
        s += T(x + 70, 108, names[i], hi ? ORANGE : cols[i], 10, 800, 'middle');
      }
      s += AR(132, 134, 250, 158, ORANGE, 2) + AR(284, 134, 250, 158, ORANGE, 2) + AR(436, 134, 290, 158, ORANGE, 2);
      s += B(130, 160, 240, 44, k >= 3 ? '#ffe6c8' : '#f7f9fc', k >= 3 ? ORANGE : '#c3cad6', k >= 3 ? 2.2 : 1.2, 6);
      s += T(250, 187, k >= 3 ? c.name : '保护生物多样性', k >= 3 ? ORANGE : GRAY, 10.5, 800, 'middle');
      s += NOTE(36, 238, 468, 72, [
        ['当前内容', c.name + '：' + c.ex + '；' + c.way, c.col, 10],
        ['三个层次', '基因多样性（实质）、物种多样性（直观体现）、生态系统多样性', BLUE, 10],
        ['易错', '就地保护（自然保护区）是最有效措施；物种多样性实质是基因多样性；保护生物多样性不等于禁止一切利用，应合理开发利用', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前层次/措施', c.name + '：' + c.ex],
        ['保护措施', c.way],
        ['三个层次', '基因多样性、物种多样性、生态系统多样性；物种多样性实质是基因多样性'],
        ['易错', '就地保护（建立自然保护区）是最有效措施，迁地保护为补充；应合理开发而非绝对禁止利用']]);
    }
  });

  /* ====================================================================
     四、高中生物（115 个，按必修1/必修2/选必1/选必2/选必3 教材顺序）
     ==================================================================== */

  /* s01 细胞膜流动镶嵌模型 */
  BI({
    id: 'bio-s01', title: '细胞膜流动镶嵌模型',
    match: ['细胞膜', '流动镶嵌', '磷脂双分子层', '糖蛋白', '流动镶嵌模型'],
    formula: '磷脂双分子层构成基本支架，蛋白质分子以不同方式镶嵌其中；磷脂与多数蛋白质可运动，体现结构特点「一定的流动性」',
    hint: '调「温度」，看膜成分运动加剧；易错：糖蛋白只分布在细胞膜外侧，可用于识别细胞内外。',
    params: [{ key: 't', label: '温度 (°C)', min: 0, max: 45, step: 5, def: 25 }],
    calc: function (v) {
      return { t: v.t, fluid: Math.round(clamp((v.t + 10) / 55 * 100, 10, 100)),
        state: v.t >= 35 ? '流动性较强' : v.t <= 10 ? '流动性降低' : '适宜流动性' };
    },
    draw: function (v) {
      var c = this.calc(v), off = (c.fluid - 50) * 0.45, s = HEAD('细胞膜的流动镶嵌模型', '温度 ' + c.t + '℃ → ' + c.state + '（流动镶嵌模型）');
      /* 磷脂头共享光照渐变（立体小球），尾部疏水双线 */
      var ph = gid('ph');
      s += DEFS(radial(ph, [[0, '#ffffff', 0.9], [40, '#8ec5ff', 1], [100, '#2f6fed', 0.8]], 36, 32, 66));
      s += B(36, 72, 468, 128, '#f0f7ff', BLUE, 1.2, 5);
      for (var i = 0; i < 22; i++) {
        var x = 52 + i * 20 + off * (i % 2 ? 1 : -1) * 0.3;
        s += L(x - 3, 123, x - 3, 143, BLUE, 1.2) + L(x + 3, 123, x + 3, 143, BLUE, 1.2);
        s += L(x - 3, 145, x - 3, 126, BLUE, 1.2) + L(x + 3, 145, x + 3, 126, BLUE, 1.2);
        s += C(x, 116, 7, 'url(#' + ph + ')', BLUE, 0.8);
        s += C(x, 152, 7, 'url(#' + ph + ')', BLUE, 0.8);
      }
      s += ellip3(150 + off, 134, 18, 28, '#ffe6c8', ORANGE, 0);
      s += ellip3(315 + off * 0.6, 134, 16, 30, '#e6f2df', GREEN, 0);
      s += ellip3(410, 108, 10, 10, '#fdeaea', RED, 0) + L(410, 117, 410, 128, RED, 2);
      s += T(410, 96, '糖蛋白（仅外侧）', RED, 9.2, 800, 'middle');
      s += AR(40, 68, 40, 202, GRAY, 1.4) + T(46, 88, '细胞外', GRAY, 9, 800) + T(46, 194, '细胞内', GRAY, 9, 800);
      s += NOTE(36, 240, 468, 70, [
        ['膜结构', '磷脂双分子层为基本支架；蛋白质覆盖、镶嵌或贯穿；外侧有糖蛋白（糖被）', ORANGE, 10],
        ['结构特点', '一定的流动性（温度越高流动性越强）；功能特性：选择透过性', BLUE, 10],
        ['易错', '流动性是结构特点，选择透过性是功能特性；糖蛋白位于外侧，癌变时减少', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['温度', c.t + '℃，膜流动性约 ' + c.fluid + '%（' + c.state + '）'],
        ['结构', '磷脂双分子层为基本支架，蛋白质镶嵌/贯穿/覆盖，外侧有糖蛋白'],
        ['结构特点与功能特性', '结构特点：一定的流动性；功能特性：选择透过性'],
        ['易错', '糖蛋白只在外侧，具识别、保护、润滑作用；流动性与温度有关']]);
    }
  });

  /* s02 细胞器分工协作 */
  BI({
    id: 'bio-s02', title: '细胞器分工协作（分泌蛋白）',
    match: ['细胞器分工', '分泌蛋白', '内质网', '高尔基体', '核糖体', '生物膜系统'],
    formula: '分泌蛋白合成与运输：核糖体（合成肽链）→ 粗面内质网（加工）→ 囊泡 → 高尔基体（再加工分类包装）→ 囊泡 → 细胞膜（胞吐）',
    hint: '调「运输阶段」，看各细胞器接力；易错：整个过程所需能量由线粒体提供，核糖体无膜结构。',
    params: [{ key: 's', label: '运输阶段', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['核糖体', '内质网', '高尔基体', '囊泡运输', '胞吐释放'][Math.round(v)]; } }],
    calc: function (v) {
      var arr = [
        ['核糖体', '氨基酸脱水缩合形成肽链', '无膜结构，含 rRNA'],
        ['粗面内质网', '初步加工、折叠、运输', '与核膜相连，膜面积最大'],
        ['高尔基体', '进一步加工、分类、包装', '植物细胞还参与细胞壁形成'],
        ['囊泡', '定向运输到细胞膜', '依赖膜融合与细胞骨架'],
        ['细胞膜', '胞吐释放到细胞外', '体现膜的流动性，耗能']
      ];
      var k = Math.round(clamp(v.s, 0, 4));
      return { k: k, name: arr[k][0], job: arr[k][1], note: arr[k][2] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('分泌蛋白的合成与运输：' + c.name, c.job + '；全程由线粒体供能');
      s += CHAIN([{ t: '核糖体', s: '合成肽链', c: PURPLE }, { t: '内质网', s: '初步加工', c: BLUE },
        { t: '高尔基体', s: '加工包装', c: ORANGE }, { t: '囊泡', s: '运输', c: TEAL }, { t: '细胞膜', s: '胞吐', c: GREEN }], k, 140);
      s += ellip3(470, 206, 28, 16, '#fdeaea', RED, 0) + T(470, 230, '线粒体供能', RED, 9, 800, 'middle');
      s += AR(455, 194, 400, 172, RED, 1.6, true);
      s += NOTE(36, 242, 468, 68, [
        ['当前环节', c.name + '：' + c.job + '（' + c.note + '）', ORANGE, 10],
        ['膜面积变化', '内质网膜面积减小、高尔基体先增后减、细胞膜面积增大', BLUE, 10],
        ['易错', '核糖体无膜结构，不属于生物膜系统；分泌蛋白运输方向不可颠倒，全程需线粒体供能', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前环节', c.name + '：' + c.job + '（' + c.note + '）'],
        ['完整路径', '核糖体 → 粗面内质网 → 囊泡 → 高尔基体 → 囊泡 → 细胞膜 → 细胞外'],
        ['能量与膜', '线粒体供能；依次经过的膜结构体现生物膜系统在结构和功能上联系'],
        ['易错', '核糖体无膜；高尔基体在动物与植物细胞中功能不同']]);
    }
  });

  /* s03 细胞核结构与功能 */
  BI({
    id: 'bio-s03', title: '细胞核结构与功能',
    match: ['细胞核', '核膜', '核孔', '核仁', '染色质'],
    formula: '细胞核由双层核膜（有核孔）、核仁、染色质构成，是遗传信息库与细胞代谢和遗传的控制中心',
    hint: '调「物质通过核孔」，看 mRNA 出核与蛋白质入核；易错：核孔具有选择性，DNA 不能通过核孔出核。',
    params: [{ key: 'k', label: '核质交换方向', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['关闭观察', 'mRNA 出核', '蛋白质入核'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '结构总览', ex: '双层核膜、核孔、核仁、染色质', dir: '' },
        { name: 'mRNA 出核', ex: '转录形成的 mRNA 经核孔进入细胞质指导翻译', dir: 'out' },
        { name: '蛋白质入核', ex: 'DNA 聚合酶等蛋白质经核孔进入细胞核', dir: 'in' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('细胞核的结构：' + c.name, c.ex);
      /* 立体核：双层核膜光照 + 核仁椭球 + 染色质 */
      s += ellip3(180, 146, 82, 78, '#f7f9fc', BLUE, 0);
      s += EL(180, 146, 75, 71, 'none', 'rgba(47,111,237,.5)', 1.2);
      s += ellip3(180, 146, 42, 32, '#f2f9f2', GREEN, 0);
      s += ellip3(168, 136, 18, 15, '#ffe6c8', ORANGE, 0);
      s += T(168, 140, '核仁', ORANGE, 9, 800, 'middle');
      s += PATH('M 196 165 Q 214 150 228 168 Q 208 178 196 165 Z', '#e8e1ff', PURPLE, 1.2);
      s += T(214, 188, '染色质', PURPLE, 9, 800, 'middle');
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        s += B(180 + Math.cos(a) * 78 - 5, 146 + Math.sin(a) * 78 - 4, 10, 8, '#fff', BLUE, 1, 2);
      }
      s += T(180, 58, '核孔（选择性通道）', BLUE, 9.5, 800, 'middle');
      if (c.dir === 'out') s += AR(250, 132, 340, 132, ORANGE, 2.6) + T(345, 136, 'mRNA→细胞质（翻译）', ORANGE, 9.5, 800);
      if (c.dir === 'in') s += AR(340, 160, 250, 160, GREEN, 2.6) + T(345, 164, 'DNA聚合酶等→核内', GREEN, 9.5, 800);
      s += NOTE(36, 240, 468, 70, [
        ['功能', '遗传信息库；细胞代谢和遗传的控制中心', ORANGE, 10.4],
        ['结构对应', '核膜（双层、有核孔）｜核仁（与 rRNA 合成、核糖体形成有关）｜染色质（DNA＋蛋白质）', BLUE, 9.8],
        ['易错', '核孔有选择性，DNA 不出细胞核；染色质与染色体是同一物质在细胞不同时期的两种形态', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['核质交换', c.name + '：' + c.ex],
        ['结构', '双层核膜（有核孔）、核仁、染色质（DNA + 蛋白质）'],
        ['功能', '遗传信息库，细胞代谢和遗传的控制中心'],
        ['易错', '核孔具选择性，mRNA 可出核、蛋白质可入核，DNA 不能出核；核仁与核糖体形成有关']]);
    }
  });

  /* s04 被动运输 */
  BI({
    id: 'bio-s04', title: '被动运输（自由扩散与协助扩散）',
    match: ['被动运输', '自由扩散', '协助扩散', '浓度梯度', '通道蛋白'],
    formula: '被动运输顺浓度梯度进行、不消耗细胞代谢产生的能量：自由扩散直接穿过磷脂双分子层，协助扩散需转运蛋白',
    hint: '切换运输方式与浓度差，看运输速率；易错：协助扩散仍需膜蛋白但不耗能，动力是浓度梯度。',
    params: [
      { key: 'k', label: '方式', min: 0, max: 1, step: 1, def: 1,
        display: function (v) { return ['自由扩散', '协助扩散'][Math.round(v)]; } },
      { key: 'd', label: '膜两侧浓度差', min: 10, max: 100, step: 15, def: 70 }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['自由扩散', '协助扩散'][k],
        ex: ['O₂、CO₂、甘油、乙醇、苯等脂溶性小分子', '水分子（经水通道）、葡萄糖进入红细胞、离子经通道'][k],
        rate: Math.round(v.d * (k === 0 ? 0.7 : 1)) };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('被动运输：' + c.name + '（顺浓度梯度、不耗能）', c.ex);
      s += B(36, 74, 468, 140, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(36, 144, 504, 144, BLUE, 3);
      for (var i = 0; i < 16; i++) s += C(50 + i * 29, 144, 5, '#8ec5ff', BLUE, 0.8);
      if (k === 1) s += B(250, 112, 40, 64, '#e6f2df', GREEN, 1.6, 6) + T(270, 148, '通道', GREEN, 8.5, 800, 'middle');
      for (var j = 0; j < 5; j++) {
        var y = 96 + j * 14;
        s += AR(100 + j * 8, y, k === 1 ? 248 : 280, k === 1 ? y : 144 + (j - 2) * 8, ORANGE, 1.8);
      }
      s += T(110, 86, '高浓度侧', ORANGE, 10, 800) + T(390, 86, '低浓度侧', BLUE, 10, 800);
      s += T(270, 196, '浓度差 ' + v.d + '% → 相对运输速率约 ' + c.rate + '（不消耗 ATP）', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['共同点', '顺浓度梯度、不消耗 ATP；动力来自膜两侧浓度差', ORANGE, 10.4],
        ['区别', '自由扩散不需转运蛋白；协助扩散需通道蛋白或载体蛋白，有饱和现象', BLUE, 10],
        ['易错', '水分子既可自由扩散也可经水通道协助扩散（主要方式）；协助扩散不耗能', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['运输方式', c.name + '，浓度差 ' + v.d + '%，相对速率约 ' + c.rate],
        ['实例', c.ex], ['共同特点', '顺浓度梯度、不消耗能量（ATP）'],
        ['易错', '协助扩散需要转运蛋白但不耗能；载体蛋白有专一性与饱和性']]);
    }
  });

  /* s05 主动运输 */
  BI({
    id: 'bio-s05', title: '主动运输',
    match: ['主动运输', '逆浓度梯度', '载体蛋白', 'ATP', '钠钾泵'],
    formula: '物质在载体蛋白协助下逆浓度梯度运输，需要消耗能量（ATP 水解或离子电化学势能）',
    hint: '调「ATP 供给」，看运输速率变化；易错：主动运输的动力是能量而非浓度梯度，载体蛋白可反复利用。',
    params: [{ key: 'e', label: 'ATP 供给 (%)', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) {
      return { e: v.e, rate: Math.round(v.e * 0.9), state: v.e === 0 ? '能量中断，运输停止' : v.e < 40 ? '供能不足，速率受限' : '正常逆浓度运输' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('主动运输：逆浓度梯度 + 载体 + 能量', c.state);
      s += B(36, 74, 468, 136, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(36, 142, 504, 142, BLUE, 3);
      for (var i = 0; i < 16; i++) s += C(50 + i * 29, 142, 5, '#8ec5ff', BLUE, 0.8);
      s += B(240, 108, 48, 68, '#e6f2df', GREEN, 1.8, 8) + T(264, 146, '载体', GREEN, 9, 800, 'middle');
      s += T(110, 92, '低浓度侧', BLUE, 10, 800) + T(390, 92, '高浓度侧', ORANGE, 10, 800);
      if (c.e > 0) {
        s += AR(150, 126, 236, 126, ORANGE, 2.6) + AR(292, 126, 390, 126, ORANGE, 2.6);
        s += B(98, 172, 120, 26, '#ffe6c8', ORANGE, 1.4, 5) + T(158, 189, 'ATP → ADP + Pi', ORANGE, 9.5, 800, 'middle');
        s += AR(216, 184, 248, 166, RED, 2);
      } else {
        s += L(150, 126, 236, 126, LGRAY, 1.6, true) + L(292, 126, 390, 126, LGRAY, 1.6, true);
      }
      s += T(270, 206, 'ATP 供给 ' + c.e + '% → 运输速率约 ' + c.rate + '%', ORANGE, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['条件', '逆浓度梯度 + 载体蛋白 + 消耗能量（ATP 或协同转运势能）', ORANGE, 10.4],
        ['实例', '小肠上皮吸收葡萄糖/氨基酸、甲状腺滤泡细胞摄取碘、Na⁺-K⁺ 泵、植物根细胞吸收无机盐', BLUE, 9.8],
        ['易错', '载体蛋白具专一性且可重复利用；抑制细胞呼吸会降低主动运输速率', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['ATP 供给', c.e + '% → 速率约 ' + c.rate + '%（' + c.state + '）'],
        ['运输条件', '逆浓度梯度、需载体蛋白、消耗能量'],
        ['实例', '小肠吸收葡萄糖和氨基酸、根吸收无机盐、Na⁺-K⁺ 泵、碘的摄取'],
        ['易错', '主动运输与被动运输的本质区别是是否消耗能量及是否逆浓度梯度']]);
    }
  });

  /* s06 胞吞胞吐 */
  BI({
    id: 'bio-s06', title: '胞吞与胞吐',
    match: ['胞吞', '胞吐', '囊泡', '大分子运输', '膜融合'],
    formula: '大分子或颗粒物质通过膜内陷形成囊泡（胞吞）或囊泡与细胞膜融合释放（胞吐）进出细胞，消耗能量，体现膜的流动性',
    hint: '切换胞吞/胞吐与阶段，看膜形态变化；易错：胞吞胞吐运输大分子，不穿过磷脂分子层但依赖膜流动性。',
    params: [
      { key: 'k', label: '方式', min: 0, max: 1, step: 1, def: 0,
        display: function (v) { return ['胞吞', '胞吐'][Math.round(v)]; } },
      { key: 's', label: '过程阶段', min: 0, max: 2, step: 1, def: 1 }
    ],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1)), s = Math.round(clamp(v.s, 0, 2));
      return { k: k, s: s, name: ['胞吞', '胞吐'][k],
        phase: [['接触并吸附', '膜内陷包裹成囊泡', '囊泡进入细胞'][s], ['囊泡移向细胞膜', '囊泡与膜融合', '内容物释放到细胞外'][s]][k],
        ex: ['变形虫吞噬食物、白细胞吞噬病原体、细胞摄取大分子', '分泌蛋白（胰岛素、消化酶）、神经递质释放'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s0 = c.s, s = HEAD('胞吞与胞吐：' + c.name + '（' + c.phase + '）', c.ex);
      s += B(36, 74, 468, 140, '#f0f7ff', BLUE, 1.2, 5);
      s += PATH('M 36 164 Q 160 164 220 164 Q 270 164 300 164 Q 380 164 504 164', 'none', BLUE, 3.2);
      s += T(44, 94, '细胞外', BLUE, 9.5, 800) + T(44, 196, '细胞内', GRAY, 9.5, 800);
      if (k === 0) {
        s += C(270, 110 - s0 * 14, 12, '#ffe6c8', ORANGE, 1.6);
        if (s0 >= 1) s += PATH('M 220 164 Q 250 120 270 ' + (120 - s0 * 8) + ' Q 290 120 320 164', 'none', BLUE, 3.2);
        if (s0 === 2) s += C(270, 196, 16, '#ffe6c8', ORANGE, 1.6) + AR(270, 140, 270, 178, ORANGE, 2.2);
        else s += AR(270, 96, 270, 140, ORANGE, 2.2);
      } else {
        s += C(270, 196 - s0 * 10, 16, '#e6f2df', GREEN, 1.6);
        if (s0 >= 1) s += PATH('M 220 164 Q 250 140 270 158 Q 290 140 320 164', 'none', BLUE, 3.2);
        if (s0 === 2) s += AR(270, 150, 270, 92, GREEN, 2.4) + T(300, 102, '释放到细胞外', GREEN, 9.5, 800);
        else s += AR(270, 196, 270, 174, GREEN, 2.2);
      }
      s += NOTE(36, 240, 468, 70, [
        ['过程', c.name + '：' + c.phase, ORANGE, 10.4],
        ['特点', '运输大分子或颗粒；消耗能量；依赖生物膜的结构特点——一定的流动性', BLUE, 10],
        ['易错', '胞吞胞吐不经过跨膜运输蛋白，物质没有直接穿过磷脂双分子层；胞吞胞吐前后膜面积会变化', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['方式与阶段', c.name + '：' + c.phase], ['实例', c.ex],
        ['共同特点', '耗能、依赖膜的流动性、运输大分子或颗粒物质'],
        ['易错', '穿过 0 层磷脂分子层；胞吞使细胞膜面积减小，胞吐使细胞膜面积增大']]);
    }
  });

  /* s07 酶的催化作用 */
  BI({
    id: 'bio-s07', title: '酶的催化作用与活化能',
    match: ['酶', '活化能', '催化', '酶促反应', '降低活化能'],
    formula: '酶通过显著降低化学反应所需的活化能来提高反应速率，反应前后酶的性质和数量不变',
    hint: '调「有无酶」，看活化能势垒高低；易错：酶只降低活化能，不提供能量、不改变反应平衡点。',
    params: [{ key: 'e', label: '酶浓度 (%)', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) {
      return { e: v.e, ea: Math.round(100 - v.e * 0.65), rate: Math.round(10 + v.e * 0.9) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('酶降低活化能：加快反应速率', '酶浓度 ' + c.e + '% → 活化能约 ' + c.ea + '，相对速率约 ' + c.rate + '%');
      s += axes(64, 214, 390, 140, '反应进程', '能量');
      var peak = 70 + c.ea * 0.8;
      s += PATH('M 70 190 Q 150 190 190 ' + peak + ' Q 240 190 440 190', 'none', ORANGE, 2.4);
      s += L(70, 190, 440, 190, '#c3cad6', 1, true);
      s += T(196, peak - 10, '活化能 ' + c.ea, ORANGE, 9.5, 800);
      if (c.e > 0) s += PATH('M 70 190 Q 170 190 210 172 Q 250 190 440 190', 'none', GREEN, 2.2);
      s += T(280, 150, '无酶（高活化能）', ORANGE, 9.5, 800) + T(280, 168, '有酶（低活化能）', GREEN, 9.5, 800);
      s += NOTE(36, 240, 468, 70, [
        ['催化机理', '降低化学反应的活化能；酶在反应前后性质和数量不变，可重复利用', ORANGE, 10],
        ['酶的本质', '绝大多数是蛋白质，少数是 RNA；由活细胞产生，具高效性、专一性、作用条件较温和', BLUE, 9.8],
        ['易错', '酶不提供能量、不使不可能的反应发生、不改变化学平衡；高温使酶空间结构破坏失活', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['酶浓度', c.e + '% → 活化能约 ' + c.ea + '、相对速率约 ' + c.rate + '%'],
        ['作用机理', '显著降低化学反应的活化能'],
        ['特性', '高效性、专一性、作用条件较温和（需适宜温度和 pH）'],
        ['易错', '酶不供能、不改变平衡点；高温、过酸过碱使酶失活（空间结构破坏），低温仅抑制活性']]);
    }
  });

  /* s08 酶的专一性 */
  BI({
    id: 'bio-s08', title: '酶的高效性与专一性',
    match: ['专一性', '锁钥模型', '底物', '淀粉酶', '高效性'],
    formula: '一种酶只能催化一种或一类化学反应（专一性）；与无机催化剂相比催化效率更高（高效性）',
    hint: '切换底物类型，看能否与酶的活性部位契合；易错：专一性源于酶活性部位与底物结构互补。',
    params: [{ key: 'k', label: '底物类型', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['淀粉（匹配）', '蔗糖（不匹配）', '蛋白质（不匹配）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 2));
      return { k: k, name: ['淀粉', '蔗糖', '蛋白质'][k], match: k === 0,
        prod: k === 0 ? '水解为麦芽糖（发生反应）' : '不能结合，不发生催化反应' };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('酶的专一性：锁钥模型', '淀粉酶 + ' + c.name + ' → ' + c.prod);
      s += PATH('M 120 94 L 210 94 L 210 122 Q 186 122 186 146 Q 186 170 210 170 L 210 198 L 120 198 Z', '#e6f2df', GREEN, 2);
      s += T(160, 150, '淀粉酶', GREEN, 10.5, 800, 'middle');
      s += T(160, 80, '活性部位（凹口）', GREEN, 9.5, 800, 'middle');
      if (k === 0) {
        s += PATH('M 212 122 Q 236 122 236 146 Q 236 170 212 170 L 280 170 L 280 122 Z', '#ffe6c8', ORANGE, 2);
        s += T(258, 150, '淀粉', ORANGE, 10, 800, 'middle');
        s += AR(292, 146, 350, 146, ORANGE, 2.4) + T(380, 142, '麦芽糖', ORANGE, 10, 800, 'middle');
      } else {
        s += EL(270, 146, 28, 16, k === 1 ? '#dbeaff' : '#fdeaea', k === 1 ? BLUE : RED, 2);
        s += T(270, 150, c.name, k === 1 ? BLUE : RED, 9.5, 800, 'middle');
        s += AR(240, 146, 200, 146, RED, 2.2, true) + T(340, 150, '结构不互补→不催化', RED, 10, 800);
      }
      s += NOTE(36, 240, 468, 70, [
        ['专一性', '酶的活性部位与底物结构互补，一种酶通常只催化一种或一类反应', ORANGE, 10],
        ['高效性', '与无机催化剂相比，酶降低活化能更显著，催化效率高约 10⁷～10¹⁴ 倍', BLUE, 9.8],
        ['易错', '淀粉酶不能催化蔗糖水解（验证时需用斐林试剂而非碘液，因碘液无法检验蔗糖是否水解）', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['底物', c.name + '：' + c.prod],
        ['专一性', '一种酶只催化一种或一类化学反应，源于活性部位与底物结构匹配'],
        ['高效性', '比无机催化剂催化效率高得多'],
        ['易错', '验证淀粉酶专一性用斐林试剂检测还原糖，不能用碘液（无法判断蔗糖是否水解）']]);
    }
  });

  /* s09 ATP 与 ADP 相互转化 */
  BI({
    id: 'bio-s09', title: 'ATP 与 ADP 的相互转化',
    match: ['ATP', 'ADP', '高能磷酸键', '能量通货', 'ATP合成'],
    formula: 'ATP ⇌ ADP + Pi + 能量；远离腺苷的高能磷酸键易水解也易形成，ATP 是细胞的「能量通货」',
    hint: '切换水解/合成方向，看能量来源与去向；易错：ATP 在细胞内含量少但转化极快，不是大量储存的能量物质。',
    params: [{ key: 'k', label: '转化方向', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['ATP 水解（放能）', 'ATP 合成（储能）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['ATP 水解', 'ATP 合成'][k],
        ex: ['为主动运输、肌肉收缩、物质合成等生命活动供能', '能量来自细胞呼吸（有机物氧化分解）和光合作用（光能）'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('ATP 与 ADP 相互转化：' + c.name, c.ex);
      s += B(50, 88, 156, 72, '#ffe6c8', ORANGE, 1.8, 8) + T(128, 116, 'ATP', ORANGE, 13, 800, 'middle');
      s += T(128, 142, 'A—P～P～P', ORANGE, 10, 800, 'middle');
      s += B(334, 88, 156, 72, '#dbeaff', BLUE, 1.8, 8) + T(412, 116, 'ADP + Pi', BLUE, 13, 800, 'middle');
      s += T(412, 142, 'A—P～P + Pi', BLUE, 10, 800, 'middle');
      s += T(270, 92, 'ATP 水解酶', ORANGE, 9.5, 800, 'middle');
      s += T(270, 172, 'ATP 合成酶', BLUE, 9.5, 800, 'middle');
      if (k === 0) {
        s += AR(210, 118, 330, 118, ORANGE, 2.8) + T(270, 138, '释放能量', RED, 10, 800, 'middle');
      } else {
        s += AR(330, 150, 210, 150, BLUE, 2.8) + T(270, 134, '吸收能量', GREEN, 10, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['结构简式', 'A—P～P～P（A 腺苷、P 磷酸基团、～高能磷酸键）；远离 A 的「～」最易水解', ORANGE, 10],
        ['转化特点', 'ATP 与 ADP 转化时刻不停、处于动态平衡；ATP 含量少、周转快', BLUE, 10],
        ['易错', 'ATP 不是细胞中唯一储能物质（脂肪、淀粉/糖原才是储能物质）；ATP 合成可伴随细胞呼吸或光合作用', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['转化方向', c.name + '：' + c.ex],
        ['结构简式', 'A—P～P～P，远离腺苷的高能磷酸键容易水解与重新形成'],
        ['能量来源与去向', '合成能量来自呼吸作用与光合作用；水解释放能量用于各项生命活动'],
        ['易错', 'ATP 含量少但转化迅速，是「能量通货」而非主要储能物质；ATP 与 ADP 转化不是可逆反应（条件与场所不同）']]);
    }
  });

  /* s10 有氧呼吸三阶段 */
  BI({
    id: 'bio-s10', title: '有氧呼吸三阶段',
    match: ['有氧呼吸', '细胞质基质', '线粒体基质', '线粒体内膜', '三阶段'],
    formula: 'C₆H₁₂O₆ + 6O₂ + 6H₂O → 6CO₂ + 12H₂O + 大量能量；第一阶段细胞质基质，第二线粒体基质，第三线粒体内膜',
    hint: '调「呼吸阶段」，看场所、反应物与产物；易错：CO₂ 产生于第二阶段，水生成于第三阶段，O₂ 只在第三阶段参与。',
    params: [{ key: 's', label: '呼吸阶段', min: 1, max: 3, step: 1, def: 3,
      display: function (v) { return ['', '第一阶段', '第二阶段', '第三阶段'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        null,
        { name: '第一阶段（糖酵解）', where: '细胞质基质', rx: '葡萄糖 → 2 丙酮酸 + 4[H] + 少量能量', atp: '少量 ATP' },
        { name: '第二阶段（柠檬酸循环）', where: '线粒体基质', rx: '2 丙酮酸 + 6H₂O → 6CO₂ + 20[H] + 少量能量', atp: '少量 ATP' },
        { name: '第三阶段（氧化磷酸化）', where: '线粒体内膜', rx: '24[H] + 6O₂ → 12H₂O + 大量能量', atp: '大量 ATP' }
      ][Math.round(clamp(v.s, 1, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('有氧呼吸三阶段：' + c.name, '场所：' + c.where + '；' + c.rx);
      s += EL(270, 140, 196, 82, '#fdeaea', RED, 2);
      s += EL(270, 140, 172, 60, 'none', ORANGE, 1.2, true);
      s += T(270, 204, '线粒体', RED, 9, 800, 'middle');
      s += CHAIN([{ t: '葡萄糖', s: '细胞质基质', c: GRAY }, { t: '丙酮酸', s: '线粒体基质', c: ORANGE },
        { t: '[H]+O₂', s: '线粒体内膜', c: BLUE }, { t: 'H₂O+大量ATP', s: '', c: GREEN }],
        Math.round(clamp(v.s, 1, 3)) - 1, 140);
      s += NOTE(36, 240, 468, 70, [
        ['当前阶段', c.name + '｜' + c.where + '｜' + c.atp, ORANGE, 10.2],
        ['总反应', 'C₆H₁₂O₆ + 6O₂ + 6H₂O → 6CO₂ + 12H₂O + 能量（大量储存在 ATP 中）', BLUE, 9.8],
        ['易错', 'CO₂ 在第二阶段产生，O₂ 只在第三阶段参与并生成 H₂O；第一阶段不需氧气，原核生物有氧呼吸在质膜上进行', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.where + '，' + c.rx + '（' + c.atp + '）'],
        ['总反应式', 'C₆H₁₂O₆ + 6O₂ + 6H₂O → 6CO₂ + 12H₂O + 大量能量'],
        ['场所', '一：细胞质基质；二：线粒体基质；三：线粒体内膜'],
        ['易错', 'O₂ 仅参与第三阶段；CO₂ 在第二阶段产生；水既是反应物（二）又是产物（三）']]);
    }
  });

  /* s11 无氧呼吸 */
  BI({
    id: 'bio-s11', title: '无氧呼吸两种类型',
    match: ['无氧呼吸', '酒精发酵', '乳酸发酵', '丙酮酸'],
    formula: '无氧呼吸全过程在细胞质基质中进行：酵母菌/多数植物 → 酒精 + CO₂；动物肌肉/乳酸菌/马铃薯块茎 → 乳酸',
    hint: '切换产物类型，看反应式；易错：无氧呼吸只在第一阶段释放少量能量，大部分能量仍存于酒精或乳酸中。',
    params: [{ key: 'k', label: '产物类型', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['酒精 + CO₂', '乳酸'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['酒精发酵', '乳酸发酵'][k],
        rx: ['C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ + 少量能量', 'C₆H₁₂O₆ → 2C₃H₆O₃ + 少量能量'][k],
        ex: ['酵母菌、多数植物组织（如苹果果实内部）', '动物骨骼肌细胞、乳酸菌、马铃薯块茎、甜菜块根'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('无氧呼吸：' + c.name, c.rx);
      s += CHAIN([{ t: '葡萄糖', s: '细胞质基质', c: GRAY }, { t: '2 丙酮酸 + [H]', s: '第一阶段放少量能量', c: ORANGE },
        { t: k === 0 ? '2 酒精 + 2CO₂' : '2 乳酸', s: '第二阶段不释放能量', c: BLUE }], 2, 142);
      s += B(80, 198, 380, 30, '#fff8ea', ORANGE, 1.4, 5);
      s += T(270, 217, '实例：' + c.ex, ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['场所与能量', '全过程均在细胞质基质；仅第一阶段生成少量 ATP，第二阶段不产生 ATP', ORANGE, 10],
        ['原因', '有机物分解不彻底，大部分能量仍储存在酒精或乳酸中', BLUE, 10],
        ['易错', '产物不同的根本原因是所含酶的种类不同；乳酸发酵不产生 CO₂', RED, 10]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类型', c.name + '：' + c.rx], ['实例', c.ex],
        ['场所与能量', '全过程在细胞质基质，只在第一阶段释放少量能量形成少量 ATP'],
        ['易错', '酒精发酵产生 CO₂，乳酸发酵不产生 CO₂；产物差异由酶的种类决定']]);
    }
  });

  /* s12 光合作用光反应 */
  BI({
    id: 'bio-s12', title: '光合作用光反应',
    match: ['光反应', '类囊体', '水的光解', 'NADPH', 'ATP'],
    formula: '光反应在类囊体薄膜上进行：光解水产生 O₂ 和 [H]（NADPH），ADP + Pi 合成 ATP，将光能转化为活跃化学能',
    hint: '调「光照强度」，看 O₂、ATP、NADPH 生成速率；易错：光反应产生的 O₂ 来自水，不是来自 CO₂。',
    params: [{ key: 'l', label: '光照强度 (%)', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) {
      return { l: v.l, rate: Math.round(v.l), atp: Math.round(v.l * 0.8), o2: Math.round(v.l * 0.6) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('光反应（类囊体薄膜）：光能 → 活跃化学能', '光照 ' + c.l + '% → O₂ 约 ' + c.o2 + '、ATP 约 ' + c.atp);
      s += B(50, 76, 440, 132, '#fffbe8', GOLD, 1.6, 8);
      s += EL(270, 142, 180, 38, '#e6f2df', GREEN, 1.6);
      s += T(270, 146, '类囊体薄膜（含光合色素与酶）', GREEN, 10, 800, 'middle');
      s += AR(90, 64, 150, 116, GOLD, 2.6) + T(96, 62, '光能', GOLD, 9.5, 800);
      s += AR(175, 200, 175, 158, BLUE, 2.2) + T(130, 218, 'H₂O', BLUE, 10, 800);
      if (c.l > 0) {
        s += AR(300, 126, 380, 94, TEAL, 2.4) + T(410, 92, 'O₂ ' + c.o2, TEAL, 10, 800, 'middle');
        s += AR(320, 156, 420, 180, ORANGE, 2.4) + T(450, 198, 'ATP / [H]', ORANGE, 10, 800, 'middle');
      } else {
        s += T(270, 226, '无光：光反应停止，O₂ 与 ATP、[H] 不再生成', RED, 10, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['物质变化', 'H₂O 光解 → O₂ + [H]；ADP + Pi + 能量 → ATP；NADP⁺ + H⁺ + e⁻ → NADPH', ORANGE, 9.8],
        ['能量变化', '光能 → ATP 和 NADPH 中活跃的化学能', BLUE, 10],
        ['易错', 'O₂ 中的氧来自 H₂O（同位素¹⁸O 标记实验证明）；光反应为暗反应提供 ATP 和 [H]', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['光照强度', c.l + '% → 相对速率 ' + c.rate + '%，O₂ 约 ' + c.o2 + '、ATP 约 ' + c.atp],
        ['场所', '叶绿体类囊体薄膜'],
        ['物质与能量', '水光解出 O₂ 与 [H]，合成 ATP；光能→活跃化学能'],
        ['易错', '氧气来自水而非 CO₂；无光时暗反应也不能长期进行']]);
    }
  });

  /* s13 光合作用暗反应 */
  BI({
    id: 'bio-s13', title: '光合作用暗反应（卡尔文循环）',
    match: ['暗反应', '卡尔文循环', 'CO₂固定', 'C3', 'C5', '叶绿体基质'],
    formula: '暗反应在叶绿体基质中进行：CO₂ + C₅ → 2C₃（固定）；C₃ + [H] + ATP → (CH₂O) + C₅（还原）',
    hint: '调「CO₂ 浓度」，看 C₃/C₅ 含量与糖生成；易错：暗反应不需光但有光时才能持续（依赖光反应供 ATP 与 [H]）。',
    params: [{ key: 'c', label: 'CO₂ 浓度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { c: v.c, c3: Math.round(20 + v.c * 0.65), c5: Math.round(80 - v.c * 0.55), sugar: Math.round(v.c * 0.8) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('暗反应（卡尔文循环）：CO₂ → 糖类', 'CO₂ ' + c.c + '% → C₃ 约 ' + c.c3 + '、C₅ 约 ' + c.c5 + '、糖约 ' + c.sugar);
      s += B(36, 74, 468, 148, '#f2fbf3', GREEN, 1.2, 5);
      s += EL(160, 146, 40, 24, '#dbeaff', BLUE, 1.6) + T(160, 150, 'C₅', BLUE, 11, 800, 'middle');
      s += EL(270, 146, 40, 24, '#ffe6c8', ORANGE, 1.6) + T(270, 150, '2C₃', ORANGE, 11, 800, 'middle');
      s += EL(400, 146, 44, 24, '#d8efd2', GREEN, 1.6) + T(400, 150, '(CH₂O)', GREEN, 10.5, 800, 'middle');
      s += AR(120, 104, 196, 132, ORANGE, 2.4) + T(110, 100, 'CO₂（固定）', ORANGE, 9.5, 800);
      s += AR(310, 146, 354, 146, GREEN, 2.4) + T(332, 132, '还原', GREEN, 9, 800, 'middle');
      s += AR(270, 178, 170, 178, BLUE, 2.2) + T(220, 196, 'C₅ 再生（耗 ATP）', BLUE, 9, 800, 'middle');
      s += T(270, 218, '来自光反应：ATP + [H]（NADPH）', PURPLE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['两步反应', 'CO₂ 的固定（C₅ + CO₂ → 2C₃）；C₃ 的还原（需 ATP 和 [H]，生成糖并再生 C₅）', ORANGE, 9.8],
        ['动态变化', 'CO₂ 骤降 → C₃ 减少、C₅ 增多；光照骤降 → ATP/[H] 减少 → C₃ 增多、C₅ 减少', BLUE, 9.8],
        ['易错', '暗反应在叶绿体基质进行，不直接需要光但依赖光反应产物；C₃ 还原既生成糖也再生 C₅', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['CO₂ 浓度', c.c + '% → C₃ 约 ' + c.c3 + '、C₅ 约 ' + c.c5 + '、糖约 ' + c.sugar],
        ['场所', '叶绿体基质'],
        ['过程', 'CO₂ 固定（CO₂+C₅→2C₃）与 C₃ 还原（耗 ATP 和 [H]，生成糖类并再生 C₅）'],
        ['易错', '暗反应不直接需光，但离开光反应提供的 ATP 与 [H] 很快停止']]);
    }
  });

  /* s14 光反应与暗反应联系 */
  BI({
    id: 'bio-s14', title: '光反应与暗反应的联系',
    match: ['光暗反应联系', 'ATP', 'NADPH', 'ADP', 'NADP', '光合作用整体'],
    formula: '光反应为暗反应提供 ATP 和 [H]（NADPH）；暗反应为光反应提供 ADP、Pi 和 NADP⁺，两阶段相互依存',
    hint: '调「光照变化」，看 ATP/[H] 与 C₃/C₅ 的联动；易错：光反应与暗反应不是完全独立，物质循环耦合。',
    params: [{ key: 'k', label: '光照条件', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['光照突然减弱', '光照适宜', '光照突然增强'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 2));
      return { k: k, name: ['光照减弱', '光照稳定', '光照增强'][k],
        atp: [25, 60, 90][k], c3: ['增多', '相对稳定', '减少'][k], c5: ['减少', '相对稳定', '增多'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('光反应 ⇄ 暗反应：物质与能量耦合', c.name + ' → ATP/[H] 约 ' + c.atp + '% → C₃' + c.c3 + '、C₅' + c.c5);
      s += B(46, 82, 184, 108, '#fffbe8', GOLD, 1.8, 7) + T(138, 112, '光反应', GOLD, 12, 800, 'middle');
      s += T(138, 140, '类囊体薄膜', GRAY, 9, 700, 'middle') + T(138, 166, 'ATP/[H] 约 ' + c.atp + '%', ORANGE, 9.5, 800, 'middle');
      s += B(310, 82, 184, 108, '#e6f2df', GREEN, 1.8, 7) + T(402, 112, '暗反应', GREEN, 12, 800, 'middle');
      s += T(402, 140, '叶绿体基质', GRAY, 9, 700, 'middle') + T(402, 166, 'C₃' + c.c3 + ' · C₅' + c.c5, BLUE, 9.5, 800, 'middle');
      s += AR(234, 112, 306, 112, ORANGE, 2.8) + T(270, 100, 'ATP、[H]', ORANGE, 9, 800, 'middle');
      s += AR(306, 162, 234, 162, BLUE, 2.4) + T(270, 180, 'ADP+Pi、NADP⁺', BLUE, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['相互依存', '光反应为暗反应供 ATP 与 [H]；暗反应为光反应回流 ADP、Pi 和 NADP⁺', ORANGE, 10],
        ['联动规律', '光照骤变先影响光反应产物，再引起 C₃、C₅ 变化；CO₂ 骤变先影响 C₃', BLUE, 10],
        ['易错', '光能最终储存在糖类等有机物中稳定的化学能里；暗反应不等于「只在黑暗中进行」', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['光照条件', c.name + '：ATP/[H] 约 ' + c.atp + '%，C₃' + c.c3 + '、C₅' + c.c5],
        ['物质联系', '光反应 → 暗反应：ATP、[H]；暗反应 → 光反应：ADP、Pi、NADP⁺'],
        ['总反应', 'CO₂ + H₂O → (CH₂O) + O₂（需光、叶绿体）'],
        ['易错', '暗反应有光无光都能进行，但依赖光反应产物故不能长期无光']]);
    }
  });

  /* s15 有丝分裂各时期 */
  BI({
    id: 'bio-s15', title: '有丝分裂各时期染色体行为',
    match: ['有丝分裂', '间期', '前期', '中期', '后期', '末期', '染色体行为'],
    formula: '间期 DNA 复制 → 前期膜仁消失现两体 → 中期形定数晰赤道齐 → 后期点裂数加均两极 → 末期两消两现重开始',
    hint: '调「分裂时期」，看染色体行为与数目变化；易错：后期着丝粒分裂使染色体数目暂时加倍。',
    params: [{ key: 's', label: '细胞周期时期', min: 0, max: 4, step: 1, def: 3,
      display: function (v) { return ['间期', '前期', '中期', '后期', '末期'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 4));
      return { k: k, name: ['间期', '前期', '中期', '后期', '末期'][k],
        chr: [4, 4, 4, 8, 4][k], dna: [8, 8, 8, 8, 4][k],
        act: ['DNA 复制和有关蛋白质合成', '膜仁消失现两体（染色体、纺锤体出现）', '着丝粒排列在赤道板上，形态清晰',
          '着丝粒分裂，姐妹染色单体分开移向两极', '染色体解螺旋，核膜核仁重现，细胞质分裂'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('有丝分裂：' + c.name, c.act);
      /* 立体棒状染色体：粗臂 + 端点高光 + 中央着丝粒 */
      function chr3(x, y, ang, len, col) {
        var dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
        return L(x - dx, y - dy, x + dx, y + dy, col, 5) +
          C(x - dx, y - dy, 3, col, '#fff', 0.9) + C(x + dx, y + dy, 3, col, '#fff', 0.9) +
          C(x, y, 2.4, '#fff', col, 1);
      }
      s += cell3({ cx: 270, cy: 146, R: 76, plant: false, cut: false, nucleus: k === 0, orgs: [] });
      if (k !== 0 && k !== 4) s += L(194, 146, 346, 146, '#c3cad6', 1, true);
      if (k === 0) {
        s += PATH('M 240 146 Q 255 130 270 146 Q 285 162 300 146', 'none', PURPLE, 2.4);
        s += T(270, 180, '染色质复制中', PURPLE, 9.5, 800, 'middle');
      } else if (k === 1) {
        s += chr3(248, 146, 1.4, 62, PURPLE) + chr3(292, 146, 1.7, 62, PURPLE);
        s += T(270, 202, '纺锤体形成', ORANGE, 9.5, 800, 'middle');
      } else if (k === 2) {
        for (var i = 0; i < 4; i++) s += chr3(240 + i * 20, 146, Math.PI / 2, 52, PURPLE);
        s += T(270, 198, '赤道板（着丝粒排列）', ORANGE, 9.5, 800, 'middle');
      } else if (k === 3) {
        for (var j = 0; j < 4; j++) {
          s += chr3(232, 116 - j * 3, 0.5, 22, PURPLE) + chr3(308, 176 + j * 3, 0.5, 22, PURPLE);
          s += AR(266, 128 - j * 2, 228, 112 - j * 4, ORANGE, 2) + AR(274, 164 + j * 2, 312, 180 + j * 4, ORANGE, 2);
        }
        s += T(270, 204, '着丝粒分裂→染色体数目加倍', RED, 9.5, 800, 'middle');
      } else {
        s += cell3({ cx: 228, cy: 146, R: 30, plant: false, cut: false, orgs: [] });
        s += cell3({ cx: 312, cy: 146, R: 30, plant: false, cut: false, orgs: [] });
        s += T(270, 200, '形成两个子细胞（染色体数不变）', GREEN, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['时期特征', c.name + '：染色体 ' + c.chr + ' 条、核 DNA ' + c.dna + ' 个（以 2n=4 为例）', ORANGE, 10],
        ['意义', '亲代染色体复制后平均分配到两个子细胞，保持亲子代遗传性状稳定', BLUE, 10],
        ['易错', '后期着丝粒分裂使染色体数加倍（4→8），但 DNA 数不变；赤道板不是真实结构', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前时期', c.name + '：' + c.act],
        ['数目（2n=4 示意）', '染色体 ' + c.chr + ' 条，核 DNA ' + c.dna + ' 个'],
        ['各期口诀', '间期复制；前期膜仁消失现两体；中期形定数晰赤道齐；后期点裂数加均两极；末期两消两现重开始'],
        ['易错', '着丝粒分裂发生在后期（不是纺锤丝牵引导致）；赤道板、细胞板均非细胞器']]);
    }
  });

  /* s16 细胞分化 */
  BI({
    id: 'bio-s16', title: '细胞分化与基因选择性表达',
    match: ['细胞分化', '选择性表达', '组织', '全能性'],
    formula: '细胞分化是基因选择性表达的结果：遗传物质不变，但形态、结构和生理功能发生稳定性差异',
    hint: '调「分化程度」，看细胞类型形成；易错：分化不改变遗传物质，一般是持久、稳定、不可逆的。',
    params: [{ key: 't', label: '分化程度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { t: v.t, types: Math.max(1, Math.round(v.t / 25 + 1)),
        desc: v.t === 0 ? '受精卵（未分化，全能性最高）' : v.t < 50 ? '分裂并初步分化' : '形成不同组织与功能细胞' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞分化：基因选择性表达', '分化程度 ' + c.t + '% → ' + c.desc);
      s += C(110, 146, 30, '#ffe6c8', ORANGE, 1.8) + T(110, 150, '受精卵', ORANGE, 9.5, 800, 'middle');
      s += AR(150, 146, 210, 146, ORANGE, 2.6);
      var cols = [BLUE, GREEN, RED, PURPLE, TEAL], names = ['神经细胞', '肌细胞', '上皮细胞', '红细胞', '腺细胞'];
      for (var i = 0; i < c.types; i++) {
        var x = 250 + (i % 3) * 86, y = 110 + Math.floor(i / 3) * 76;
        s += AR(220, 146, x - 26, y, BLUE, 1.8);
        s += C(x, y, 22, '#f7f9fc', cols[i], 1.8) + T(x, y + 4, names[i].slice(0, 2), cols[i], 9, 800, 'middle');
        s += T(x, y + 32, names[i], cols[i], 8.8, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['实质', '不同细胞中遗传信息执行情况不同（基因选择性表达），遗传物质并未改变', ORANGE, 10],
        ['特点', '持久性、稳定性、一般不可逆性；发生在个体发育全过程，以细胞分裂为基础', BLUE, 10],
        ['易错', '分化程度越高全能性通常越低（植物细胞仍易表现全能性）；分裂增加数量、分化增加种类', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['分化程度', c.t + '%：' + c.desc + '（约 ' + c.types + ' 类细胞）'],
        ['实质', '基因的选择性表达，遗传物质不变'],
        ['特点', '持久、稳定、一般不可逆；是个体发育的基础'],
        ['易错', '细胞分化不改变 DNA；高度分化的植物细胞仍具全能性，动物细胞核具全能性']]);
    }
  });

  /* s17 细胞衰老 */
  BI({
    id: 'bio-s17', title: '细胞衰老的特征',
    match: ['细胞衰老', '水分减少', '酶活性降低', '色素积累', '自由基'],
    formula: '衰老细胞：水分减少、多种酶活性降低、色素逐渐积累、呼吸速率减慢、核体积增大、细胞膜通透性改变',
    hint: '调「衰老程度」，看各项特征变化；易错：个体衰老与细胞衰老不完全同步，细胞分裂次数存在上限（端粒）。',
    params: [{ key: 'a', label: '衰老程度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { a: v.a, water: 100 - Math.round(v.a * 0.3), enz: 100 - Math.round(v.a * 0.65),
        pigment: Math.round(v.a * 0.8), note: v.a >= 60 ? '明显衰老特征' : v.a >= 20 ? '开始出现变化' : '年轻细胞' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞衰老的主要特征', c.note + '：水分 ' + c.water + '%、酶活性 ' + c.enz + '%、色素 ' + c.pigment + '%');
      s += C(150, 146, 58, '#f7f9fc', BLUE, 2);
      s += C(150, 146, 18 + c.a * 0.08, '#e6e0ff', PURPLE, 1.6) + T(150, 150, '核', PURPLE, 9, 800, 'middle');
      for (var i = 0; i < c.pigment / 5; i++) s += C(120 + (i * 17) % 60, 120 + (i * 23) % 52, 3, '#8a6d3b', 'none', 0);
      s += B(250, 84, 250, 28, '#f7f9fc', '#c3cad6', 1, 5) + B(253, 87, Math.round(244 * c.water / 100), 22, '#dbeaff', 'none', 0, 3);
      s += T(375, 102, '水分 ' + c.water + '%', BLUE, 9.5, 800, 'middle');
      s += B(250, 122, 250, 28, '#f7f9fc', '#c3cad6', 1, 5) + B(253, 125, Math.round(244 * c.enz / 100), 22, '#d8efd2', 'none', 0, 3);
      s += T(375, 140, '酶活性 ' + c.enz + '%', GREEN, 9.5, 800, 'middle');
      s += B(250, 160, 250, 28, '#f7f9fc', '#c3cad6', 1, 5) + B(253, 163, Math.round(244 * c.pigment / 100), 22, '#e9dfc9', 'none', 0, 3);
      s += T(375, 178, '色素积累 ' + c.pigment + '%', BROWN, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['主要变化', '一大（核体积增大）一小（细胞体积变小、水分减少）一多（色素增多）一少（酶活性与代谢降低）两慢（呼吸与物质运输减慢）', ORANGE, 9.6],
        ['假说', '自由基学说与端粒学说解释细胞衰老机制', BLUE, 10],
        ['易错', '衰老细胞内水分减少但细胞核体积增大；单细胞生物细胞衰老即个体衰老，多细胞生物二者不同步', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['衰老程度', c.a + '%（' + c.note + '）：水分 ' + c.water + '%、酶活性 ' + c.enz + '%、色素 ' + c.pigment + '%'],
        ['特征', '水分减少、酶活性降低、色素积累、呼吸减慢、核体积增大、膜通透性改变'],
        ['机制假说', '自由基学说、端粒学说'],
        ['易错', '细胞衰老≠个体衰老（多细胞生物不同步）；衰老细胞核变大而细胞变小']]);
    }
  });

  /* s18 细胞凋亡 */
  BI({
    id: 'bio-s18', title: '细胞凋亡（程序性死亡）',
    match: ['细胞凋亡', '程序性死亡', '凋亡小体', '基因决定'],
    formula: '细胞凋亡是由基因所决定的细胞自动结束生命的过程，受严格遗传机制调控，对个体发育与稳态有利',
    hint: '调「凋亡阶段」，看凋亡小体形成与被吞噬；易错：凋亡是主动、有利的，不引发炎症。',
    params: [{ key: 's', label: '凋亡阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['诱导启动', '皱缩凝聚', '形成凋亡小体', '被吞噬清除'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: ['诱导启动', '细胞皱缩、染色质凝聚', '膜内陷形成凋亡小体', '邻近细胞吞噬清除'][k],
        ex: ['凋亡相关基因表达激活', '细胞体积缩小、DNA 有控断裂', '细胞内容物包裹于膜内不外泄', '不引起炎症反应，内容物被回收'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('细胞凋亡：由基因决定的程序性死亡', c.name + '：' + c.ex);
      s += B(36, 72, 468, 150, '#f2fbf3', GREEN, 1.2, 5);
      var r = [50, 40, 32, 0][k];
      if (r > 0) s += C(160, 146, r, '#e6f2df', GREEN, 2);
      if (k >= 1) s += C(160, 146, 14, '#d8c8f0', PURPLE, 1.4);
      if (k >= 2) {
        for (var i = 0; i < 4; i++) {
          var a = i * Math.PI / 2 + 0.4;
          s += C(160 + Math.cos(a) * 38, 146 + Math.sin(a) * 34, 11, '#e6f2df', GREEN, 1.4);
        }
        s += T(160, 206, '凋亡小体（膜完整）', GREEN, 9.5, 800, 'middle');
      }
      if (k === 3) {
        s += B(300, 110, 150, 72, '#dbeaff', BLUE, 1.6, 7) + T(375, 148, '吞噬细胞', BLUE, 11, 800, 'middle');
        s += AR(215, 146, 295, 146, ORANGE, 2.4) + T(255, 132, '吞噬', ORANGE, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['概念', '由基因决定的细胞自动结束生命的过程（细胞编程性死亡），是正常生理过程', ORANGE, 10],
        ['意义', '手指间蹼消失、蝌蚪尾退化、清除衰老/损伤/癌变细胞，维持内部环境稳定', BLUE, 10],
        ['易错', '凋亡不释放细胞内容物、不引起炎症；与细胞坏死（病理性、被动、引发炎症）本质不同', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['凋亡阶段', c.name + '：' + c.ex],
        ['本质', '基因决定的程序性死亡，主动、有序、对机体有利'],
        ['意义', '个体发育（如指间蹼消失）、细胞更新、清除异常细胞'],
        ['易错', '凋亡形成凋亡小体被吞噬，不引发炎症；坏死是外界损伤引起的被动死亡']]);
    }
  });

  /* s19 细胞坏死 */
  BI({
    id: 'bio-s19', title: '细胞坏死与凋亡对比',
    match: ['细胞坏死', '病理性死亡', '炎症', '凋亡与坏死'],
    formula: '细胞坏死由外界不利因素（缺氧、高温、毒物、机械损伤）引起，细胞肿胀破裂、内容物外泄并引发炎症，对机体有害',
    hint: '调「损伤程度」，看细胞膜破裂与内容物外泄；易错：坏死是被动病理性过程，与基因控制的凋亡不同。',
    params: [{ key: 'd', label: '损伤程度 (%)', min: 0, max: 100, step: 20, def: 70 }],
    calc: function (v) {
      return { d: v.d, rupture: v.d >= 60, inflam: Math.round(v.d * 0.9),
        state: v.d >= 60 ? '细胞膜破裂、内容物外泄、引发炎症' : v.d >= 20 ? '细胞肿胀、膜完整性受损' : '轻度损伤、尚可逆' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞坏死：外界损伤引起的被动死亡', c.state);
      s += B(36, 72, 468, 150, '#fff5f3', RED, 1.2, 5);
      var r = 38 + c.d * 0.16;
      if (c.rupture) {
        s += PATH('M ' + (160 - r) + ' 146 Q 160 ' + (146 - r) + ' ' + (160 + r) + ' 146 Q 160 ' + (146 + r) + ' ' + (160 - r) + ' 146 Z',
          '#fdeaea', RED, 2);
        for (var i = 0; i < 6; i++) s += AR(200, 146, 250 + (i % 3) * 30, 100 + i * 18, RED, 1.6);
        s += T(350, 120, '内容物外泄', RED, 10, 800, 'middle') + T(350, 150, '引发周围组织炎症', RED, 10, 800, 'middle');
      } else {
        s += C(160, 146, r, '#fdeaea', RED, 2) + T(160, 150, '肿胀', RED, 10, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['成因', '缺氧、高热、强酸强碱、毒物、机械损伤等不利因素，不受基因程序控制', ORANGE, 10],
        ['对比凋亡', '坏死：被动、有害、膜破裂、引发炎症；凋亡：主动、有利、膜完整、不引发炎症', BLUE, 9.8],
        ['易错', '细胞坏死对机体通常有害；被病原体感染的细胞清除主要靠细胞凋亡（免疫诱导）', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['损伤程度', c.d + '%：' + c.state + '（炎症风险约 ' + c.inflam + '%）'],
        ['成因', '外界不利因素引起的病理性、被动死亡'],
        ['与凋亡区别', '坏死膜破裂、内容物外泄、引发炎症、对机体有害；凋亡由基因决定、不引发炎症'],
        ['易错', '病变、损伤导致的细胞死亡是坏死，不是凋亡']]);
    }
  });

  /* s20 癌细胞特征 */
  BI({
    id: 'bio-s20', title: '癌细胞主要特征',
    match: ['癌细胞', '无限增殖', '糖蛋白减少', '原癌基因', '抑癌基因'],
    formula: '癌细胞能无限增殖、形态结构显著变化、表面糖蛋白等物质减少导致易分散转移；由原癌基因和抑癌基因突变累积引起',
    hint: '调「增殖代数」，看细胞堆积与转移；易错：原癌基因和抑癌基因正常存在于细胞中，突变后才会导致癌变。',
    params: [{ key: 'g', label: '增殖代数', min: 0, max: 10, step: 1, def: 6 }],
    calc: function (v) {
      return { g: v.g, cells: Math.pow(2, v.g), met: v.g >= 6,
        state: v.g >= 6 ? '糖蛋白减少，易扩散转移' : v.g >= 3 ? '形态改变、失控增殖' : '正常细胞突变积累' };
    },
    draw: function (v) {
      var c = this.calc(v), ncell = Math.min(16, Math.max(1, Math.round(c.g * 1.6))), s = HEAD('癌细胞特征：无限增殖与易转移', c.state + '（代数 ' + c.g + '，约 ' + c.cells + ' 个）');
      s += B(36, 72, 468, 150, '#fff5f3', RED, 1.2, 5);
      for (var i = 0; i < ncell; i++) {
        var x = 110 + (i % 6) * 44, y = 108 + Math.floor(i / 6) * 46;
        s += C(x, y, 15, '#fdeaea', RED, 1.4) + C(x, y, 5, '#c0392b', 'none', 0);
      }
      if (c.met) {
        s += AR(330, 160, 440, 112, RED, 2.4) + T(430, 96, '脱离原发灶→转移', RED, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['三大特征', '无限增殖；形态结构显著变化；表面糖蛋白减少、黏着性降低、易分散转移', ORANGE, 10],
        ['致癌机理', '物理/化学/病毒致癌因子使原癌基因和抑癌基因发生突变并累积', BLUE, 9.8],
        ['易错', '原癌基因与抑癌基因是正常基因，分别负责调节细胞周期和抑制异常增殖；癌症不是单一基因突变造成', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['增殖代数', c.g + ' 代（理论 ' + c.cells + ' 个）：' + c.state],
        ['主要特征', '无限增殖、形态结构改变、表面糖蛋白减少易扩散转移'],
        ['致癌因子', '物理（紫外线等）、化学（亚硝胺、黄曲霉毒素等）、病毒（HPV 等）'],
        ['易错', '原癌基因与抑癌基因本就存在，癌变是多个基因突变累积的结果']]);
    }
  });

  /* s21 渗透作用与渗析实验 */
  BI({
    id: 'bio-s21', title: '渗透作用与半透膜渗析',
    match: ['渗透作用', '半透膜', '渗析', '蔗糖溶液', '原生质层'],
    formula: '水分子（或其他溶剂分子）通过半透膜从低浓度溶液向高浓度溶液扩散，称为渗透作用；条件是半透膜与浓度差',
    hint: '调「时间」，看漏斗液面上升与两侧水分子净移动；易错：水分子双向运动，只是净方向由低浓度到高浓度。',
    params: [{ key: 't', label: '渗透时间 (min)', min: 0, max: 60, step: 10, def: 30 }],
    calc: function (v) {
      return { t: v.t, h: Math.round(clamp(v.t * 0.9, 0, 50)), net: v.t === 0 ? '无净移动' : '水净流入蔗糖溶液' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('渗透装置：水分子通过半透膜的净移动', '时间 ' + c.t + ' min → 漏斗液面上升约 ' + c.h + ' mm（' + c.net + '）');
      s += B(130, 74, 220, 128, '#eaf4ff', BLUE, 1.6, 4);
      s += T(240, 184, '清水', BLUE, 10, 800, 'middle');
      s += PATH('M 212 70 L 212 ' + (150 - c.h) + ' L 268 ' + (150 - c.h) + ' L 268 70', 'none', GRAY, 2.2);
      s += B(214, 102, 52, 48 - c.h + 24, '#ffe6c8', ORANGE, 0, 0);
      s += L(210, 160, 270, 160, RED, 3, true) + T(290, 164, '半透膜', RED, 9.5, 800);
      s += AR(180, 145, 210, 145, ORANGE, 2) + AR(270, 145, 300, 145, ORANGE, 2);
      s += T(240, 90, '蔗糖溶液', ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['发生条件', '具有半透膜；半透膜两侧存在浓度差（水分子由低浓度→高浓度净移动）', ORANGE, 10],
        ['装置对应', '成熟植物细胞的原生质层（细胞膜＋液泡膜＋两层间细胞质）相当于半透膜', BLUE, 9.8],
        ['易错', '水分子是双向通过的，只是净移动方向指向高浓度侧；液面上升到静水压平衡时停止', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['渗透时间', c.t + ' min → 液面上升约 ' + c.h + ' mm（' + c.net + '）'],
        ['渗透条件', '半透膜 + 膜两侧浓度差'],
        ['细胞对应', '成熟植物细胞的原生质层相当于半透膜；细胞液与外界溶液存在浓度差'],
        ['易错', '水分子双向运动，净方向为低浓度溶液→高浓度溶液；蔗糖分子不能通过半透膜']]);
    }
  });

  /* s22 质壁分离与复原 */
  BI({
    id: 'bio-s22', title: '质壁分离与复原',
    match: ['质壁分离', '质壁分离复原', '原生质层', '外界溶液浓度'],
    formula: '外界溶液浓度 > 细胞液浓度时细胞失水发生质壁分离；外界溶液浓度 < 细胞液浓度时吸水发生质壁分离复原',
    hint: '调「外界蔗糖浓度」，看液泡与原生质层变化；易错：质壁分离的「质」指原生质层，「壁」指细胞壁，死细胞不发生。',
    params: [{ key: 'c', label: '外界蔗糖浓度 (%)', min: 0, max: 50, step: 5, def: 30 }],
    calc: function (v) {
      var loss = clamp((v.c - 10) / 35, 0, 1);
      return { c: v.c, loss: Math.round(loss * 100), state: loss > 0.5 ? '明显质壁分离（失水）' : loss > 0.05 ? '轻度失水' : v.c < 10 ? '吸水膨胀/复原' : '动态平衡' };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.loss / 100, s = HEAD('质壁分离与复原：外界浓度 ' + c.c + '%', c.state + '（失水程度约 ' + c.loss + '%）');
      s += B(120, 68, 260, 152, '#f7f9fc', BROWN, 4, 6);
      var rx = 118 - k * 52, ry = 70 - k * 30;
      s += EL(250, 144, rx, ry, '#e6f2df', GREEN, 2);
      s += EL(250, 144, Math.max(10, rx - 24), Math.max(10, ry - 20), '#dbeaff', BLUE, 1.6);
      s += T(250, 148, '液泡', BLUE, 10, 800, 'middle');
      if (k > 0.2) s += T(250, 236, '细胞壁与原生质层间隙充满外界蔗糖溶液', ORANGE, 9.5, 800, 'middle');
      if (k > 0.05) s += AR(395, 120, 385, 146, ORANGE, 2.2) + T(420, 116, '失水', ORANGE, 9.5, 800);
      else s += AR(385, 146, 395, 120, BLUE, 2.2) + T(420, 116, '吸水', BLUE, 9.5, 800);
      s += NOTE(36, 244, 468, 66, [
        ['条件', '活的成熟植物细胞（有大液泡、原生质层具选择透过性）、细胞壁伸缩性小于原生质层', ORANGE, 9.6],
        ['浓度关系', '外界浓度 > 细胞液 → 失水质壁分离；外界浓度 < 细胞液 → 吸水质壁分离复原', BLUE, 9.8],
        ['易错', '「质」是原生质层而非细胞质；死细胞或动物细胞无细胞壁，均不能发生质壁分离', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['外界蔗糖浓度', c.c + '% → ' + c.state + '（失水程度约 ' + c.loss + '%）'],
        ['发生条件', '活的成熟植物细胞、半透性原生质层、细胞壁与原生质层伸缩性差异'],
        ['浓度判断', '外界 > 细胞液：质壁分离；外界 < 细胞液：质壁分离复原'],
        ['易错', '质＝原生质层，壁＝细胞壁；间隙内是外界溶液；高浓度尿素/甘油可自动复原']]);
    }
  });

  /* s23 蛋白质结构层次 */
  BI({
    id: 'bio-s23', title: '蛋白质的结构层次',
    match: ['蛋白质结构', '氨基酸', '脱水缩合', '肽键', '多肽链'],
    formula: '氨基酸经脱水缩合形成肽键（—NH—CO—）连接成多肽，多肽盘曲折叠形成具有一定空间结构的蛋白质',
    hint: '调「结构层次」，看氨基酸→肽链→空间结构；易错：蛋白质变性是空间结构改变，肽键一般不断裂。',
    params: [{ key: 's', label: '结构层次', min: 0, max: 3, step: 1, def: 3,
      display: function (v) { return ['氨基酸', '二肽/脱水缩合', '多肽链', '空间结构'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.s, 0, 3));
      return { k: k, name: ['氨基酸', '脱水缩合形成肽键', '多肽链', '蛋白质（特定空间结构）'][k],
        ex: ['至少含 —NH₂ 和 —COOH，R 基决定种类（组成蛋白质的氨基酸约 21 种）', '相邻氨基酸脱去 1 分子水形成 —NH—CO—', '氨基酸数 − 肽链数 = 肽键数 = 脱水数', '空间结构决定功能；高温/强酸碱使其变性'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('蛋白质结构层次：' + c.name, c.ex);
      s += B(36, 76, 468, 146, '#f7f9fc', '#c3cad6', 1.2, 5);
      var cols = [BLUE, ORANGE, GREEN, PURPLE];
      for (var i = 0; i < 5; i++) {
        var x = 90 + i * 74, y = 146 + (k === 3 ? Math.sin(i * 1.4) * 26 : 0);
        s += C(x, y, 18, k === 3 ? '#e8e1ff' : '#dbeaff', cols[Math.min(k, 3)], 1.6);
        s += T(x, y + 4, 'R' + (i + 1), cols[Math.min(k, 3)], 9, 800, 'middle');
        if (i < 4) {
          if (k >= 1) s += L(x + 18, y, x + 56, 146 + (k === 3 ? Math.sin((i + 1) * 1.4) * 26 : 0), ORANGE, 2.4);
          if (k === 1 && i === 0) s += T(x + 36, y - 14, '—NH—CO— + H₂O', ORANGE, 8.8, 800, 'middle');
        }
      }
      s += NOTE(36, 240, 468, 70, [
        ['计算式', '肽键数 = 脱水数 = 氨基酸总数 − 肽链数；蛋白质相对分子质量 = 氨基酸平均相对分子质量 × 氨基酸数 − 18 × 脱水数', ORANGE, 9.4],
        ['多样性', '氨基酸种类、数目、排列顺序不同，肽链盘曲折叠方式不同', BLUE, 9.8],
        ['易错', '高温使蛋白质空间结构破坏而变性（不可逆），但肽键不断裂；盐析不改变空间结构', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['结构层次', c.name + '：' + c.ex],
        ['基本单位', '氨基酸（至少含一个氨基和一个羧基，且连在同一个碳原子上）'],
        ['计算', '肽键数 = 脱去水分子数 = 氨基酸数 − 肽链数'],
        ['易错', '变性破坏空间结构不破坏肽键；盐析可逆、不变性']]);
    }
  });

  /* s24 核酸结构 */
  BI({
    id: 'bio-s24', title: '核酸的基本单位与结构',
    match: ['核酸', '核苷酸', 'DNA', 'RNA', '含氮碱基'],
    formula: '核苷酸 = 磷酸 + 五碳糖 + 含氮碱基；DNA 含脱氧核糖与 A/T/G/C 双链，RNA 含核糖与 A/U/G/C 多为单链',
    hint: '切换 DNA/RNA，看五碳糖与特有碱基；易错：DNA 特有 T 与脱氧核糖，RNA 特有 U 与核糖。',
    params: [{ key: 'k', label: '核酸类型', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['DNA（脱氧核糖核酸）', 'RNA（核糖核酸）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['DNA', 'RNA'][k], sugar: ['脱氧核糖', '核糖'][k],
        base: ['A（腺嘌呤）、T（胸腺嘧啶）、G（鸟嘌呤）、C（胞嘧啶）', 'A（腺嘌呤）、U（尿嘧啶）、G（鸟嘌呤）、C（胞嘧啶）'][k],
        chain: ['通常为双螺旋结构', '通常为单链结构'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('核酸：' + c.name + '（' + c.chain + '）', '五碳糖：' + c.sugar + '；碱基：' + c.base);
      s += B(40, 76, 160, 128, '#f7f9fc', BLUE, 1.4, 6);
      s += ellip3(120, 108, 14, 13, '#ffe6c8', ORANGE, 0) + T(120, 112, '磷酸', ORANGE, 8.8, 800, 'middle');
      s += AR(120, 124, 120, 142, GRAY, 1.8);
      s += ellip3(120, 160, 22, 14, '#dbeaff', BLUE, 0) + T(120, 164, c.sugar.slice(0, 3), BLUE, 8.8, 800, 'middle');
      s += AR(144, 160, 164, 160, GRAY, 1.8) + ellip3(181, 160, 14, 15, '#e6f2df', GREEN, 0) + T(181, 164, '碱基', GREEN, 8.8, 800, 'middle');
      s += T(120, 218, '核苷酸（基本单位）', ORANGE, 9.5, 800, 'middle');
      if (k === 0) {
        s += helix3({ x: 250, y: 142, len: 230, turns: 2.5, amp: 32, shift: 0, nodes: true });
        s += T(365, 206, 'A—T（2 个氢键） · G≡C（3 个氢键）', BLUE, 9.5, 800, 'middle');
      } else {
        s += curve([[250, 142], [300, 118], [350, 158], [400, 126], [450, 152], [480, 138]], RED, 3);
        s += T(365, 204, '单链：A—U、G—C 配对', RED, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['组成差异', 'DNA：脱氧核糖 + A/T/G/C，双链；RNA：核糖 + A/U/G/C，一般单链', ORANGE, 10],
        ['分布', '真核生物 DNA 主要在细胞核（染色体），线粒体/叶绿体也有；RNA 主要在细胞质', BLUE, 9.8],
        ['易错', 'DNA 与 RNA 的区别看五碳糖和特有碱基（T vs U）；核苷酸共 8 种（DNA 4 + RNA 4）', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['核酸类型', c.name + '：' + c.chain + '；五碳糖 ' + c.sugar],
        ['碱基', c.base],
        ['基本单位', '核苷酸 = 磷酸 + 五碳糖 + 含氮碱基'],
        ['易错', 'DNA 含 T 不含 U，RNA 含 U 不含 T；细胞中核苷酸 8 种、碱基 5 种']]);
    }
  });

  /* s25 糖类与脂质 */
  BI({
    id: 'bio-s25', title: '细胞中的糖类与脂质',
    match: ['糖类', '脂质', '脂肪', '磷脂', '固醇', '多糖'],
    formula: '糖类分单糖、二糖、多糖（淀粉/糖原/纤维素）；脂质含脂肪（主要储能）、磷脂（膜成分）、固醇（胆固醇/性激素/维生素D）',
    hint: '切换物质类别，看组成与功能；易错：纤维素是植物细胞壁成分，不是储能物质；磷脂含 P。',
    params: [{ key: 'k', label: '物质类别', min: 0, max: 5, step: 1, def: 0,
      display: function (v) { return ['单糖', '二糖', '多糖', '脂肪', '磷脂', '固醇'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '单糖', ex: '葡萄糖、果糖、半乳糖、核糖、脱氧核糖', fn: '不能水解，细胞主要能源物质（葡萄糖）', col: ORANGE },
        { name: '二糖', ex: '蔗糖、麦芽糖（植物）；乳糖（动物）', fn: '水解为 2 分子单糖', col: GOLD },
        { name: '多糖', ex: '淀粉、纤维素（植物）；糖原（动物）', fn: '淀粉/糖原储能，纤维素构成细胞壁', col: GREEN },
        { name: '脂肪', ex: '甘油 + 3 脂肪酸', fn: '细胞内良好的储能物质，保温、缓冲减压', col: RED },
        { name: '磷脂', ex: '甘油 + 脂肪酸 + 磷酸等', fn: '构成细胞膜及细胞器膜的重要成分', col: BLUE },
        { name: '固醇', ex: '胆固醇、性激素、维生素 D', fn: '构成膜、调节代谢与生殖、促进钙磷吸收', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 5))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞中的糖类与脂质：' + c.name, c.ex + '；' + c.fn);
      var names = ['单糖', '二糖', '多糖', '脂肪', '磷脂', '固醇'];
      for (var i = 0; i < 6; i++) {
        var x = 46 + (i % 3) * 152, y = 76 + Math.floor(i / 3) * 66;
        s += FBOX(x, y, 138, 52, names[i], '', i < 3 ? ORANGE : BLUE, i === Math.round(clamp(v.k, 0, 5)));
      }
      s += NOTE(36, 222, 468, 88, [
        ['当前内容', c.name + '：' + c.ex + '；功能：' + c.fn, c.col, 10.2],
        ['元素组成', '糖类一般 C、H、O；脂肪 C、H、O（H 多 O 少，氧化分解释能多）；磷脂还含 N、P', BLUE, 9.8],
        ['易错', '纤维素是结构物质不是能源；几丁质属多糖；脂肪是「良好储能物质」而非「主要能源物质」', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前类别', c.name + '：' + c.ex], ['主要功能', c.fn],
        ['元素与分类', '糖类（C/H/O）：单糖、二糖、多糖；脂质：脂肪、磷脂（含 P）、固醇'],
        ['易错', '主要能源物质是糖类，良好储能物质是脂肪；纤维素不作为能源']]);
    }
  });

  /* s26 孟德尔分离定律 */
  BI({
    id: 'bio-s26', title: '孟德尔分离定律',
    match: ['分离定律', '孟德尔', '等位基因', 'Dd', '测交'],
    formula: '在杂合子细胞中，成对遗传因子（等位基因）随同源染色体分开而分离，分别进入不同配子，配子只含其中一个',
    hint: '切换亲本杂交组合，看子代表现型比例；易错：分离发生在减数分裂Ⅰ后期，不是受精时。',
    params: [{ key: 'k', label: '杂交组合', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['DD × dd', 'Dd × Dd', 'Dd × dd（测交）'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { g1: 'DD', g2: 'dd', lab: 'DD × dd', ph: '子一代全为显性（Dd）', ratio: '显性 : 隐性 = 1 : 0' },
        { g1: 'Dd', g2: 'Dd', lab: 'Dd × Dd', ph: '子二代显性 : 隐性 ≈ 3 : 1', ratio: 'DD : Dd : dd = 1 : 2 : 1' },
        { g1: 'Dd', g2: 'dd', lab: 'Dd × dd（测交）', ph: '显性 : 隐性 ≈ 1 : 1', ratio: 'Dd : dd = 1 : 1' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('孟德尔分离定律：' + c.lab, c.ph + '；基因型 ' + c.ratio);
      s += PUNNET(c.g1, c.g2, 'D');
      s += NOTE(36, 220, 468, 90, [
        ['假说演绎法', '观察现象（F₂ 3:1）→ 提出假说（成对遗传因子分离）→ 演绎推理（测交预测 1:1）→ 实验验证', ORANGE, 9.8],
        ['细胞学基础', '减数分裂Ⅰ后期同源染色体分离，等位基因随之分离进入不同配子', BLUE, 9.8],
        ['易错', '分离定律适用于真核生物有性生殖的细胞核遗传；3:1 需子代数量足够多且显性完全', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['杂交组合', c.lab], ['子代表现', c.ph + '，基因型 ' + c.ratio],
        ['实质', '杂合子在形成配子时，等位基因随同源染色体分开而分离'],
        ['方法', '假说—演绎法；测交实验用于验证假说与鉴定基因型']]);
    }
  });

  /* s27 孟德尔自由组合定律 */
  BI({
    id: 'bio-s27', title: '孟德尔自由组合定律',
    match: ['自由组合定律', '9:3:3:1', 'YyRr', '非同源染色体', '两对相对性状'],
    formula: 'YyRr 产生 YR、Yr、yR、yr 四种配子（1:1:1:1），雌雄配子随机结合，F₂ 表现型 9:3:3:1',
    hint: '调「表现型类别」，看 9:3:3:1 对应基因型与比例；易错：自由组合发生在减数分裂Ⅰ后期（非同源染色体自由组合）。',
    params: [{ key: 'k', label: 'F₂ 表现型', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['黄圆 (9/16)', '黄皱 (3/16)', '绿圆 (3/16)', '绿皱 (1/16)'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 3));
      return [
        { name: '黄色圆粒', ratio: '9/16', g: 'Y_R_（YYRR、YYRr、YyRR、YyRr）', col: GOLD },
        { name: '黄色皱粒', ratio: '3/16', g: 'Y_rr（YYrr、Yyrr）', col: ORANGE },
        { name: '绿色圆粒', ratio: '3/16', g: 'yyR_（yyRR、yyRr）', col: GREEN },
        { name: '绿色皱粒', ratio: '1/16', g: 'yyrr（双隐性纯合）', col: BROWN }
      ][k];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('自由组合定律：YyRr × YyRr → 9:3:3:1', c.name + '：' + c.ratio + '，基因型 ' + c.g);
      var data = [['黄圆', 9, GOLD], ['黄皱', 3, ORANGE], ['绿圆', 3, GREEN], ['绿皱', 1, BROWN]];
      for (var i = 0; i < 4; i++) {
        var x = 60 + i * 112, h = data[i][1] / 9 * 110;
        s += B(x, 190 - h, 86, h, data[i][2], i === Math.round(clamp(v.k, 0, 3)) ? RED : data[i][2], i === Math.round(clamp(v.k, 0, 3)) ? 2.4 : 1, 3);
        s += T(x + 43, 190 - h - 8, data[i][0] + ' ' + data[i][1], data[i][2], 9.5, 800, 'middle');
        s += T(x + 43, 208, data[i][1] + '/16', data[i][2], 10, 800, 'middle');
      }
      s += T(270, 78, '亲本 YyRr 产生 4 种配子：YR : Yr : yR : yr = 1 : 1 : 1 : 1', BLUE, 10, 800, 'middle');
      s += NOTE(36, 234, 468, 76, [
        ['自由组合实质', '减数分裂Ⅰ后期，等位基因分离的同时非同源染色体上的非等位基因自由组合', ORANGE, 9.8],
        ['分解法', '两对性状分别按分离定律计算再相乘：(3:1) × (3:1) = 9:3:3:1', BLUE, 9.8],
        ['易错', '自由组合定律适用于位于非同源染色体上的非等位基因；同源染色体上的非等位基因连锁，不自由组合', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['F₂ 表现型', c.name + '：' + c.ratio + '（' + c.g + '）'],
        ['F₁ 配子', 'YyRr → YR、Yr、yR、yr 各 1/4'],
        ['F₂ 比例', '表现型 9:3:3:1；纯合子共 4/16，双杂合 4/16'],
        ['易错', '自由组合发生在减数分裂Ⅰ后期，适用于非同源染色体上的非等位基因']]);
    }
  });

  /* s28 减数分裂各时期 */
  BI({
    id: 'bio-s28', title: '减数分裂各时期',
    match: ['减数分裂', '联会', '四分体', '同源染色体', '交叉互换'],
    formula: '减数分裂染色体只复制一次、细胞连续分裂两次：减Ⅰ同源染色体分离（2n→n），减Ⅱ姐妹染色单体分离',
    hint: '调「分裂时期」，看联会、四分体与两次分离；易错：减Ⅰ后期分离的是同源染色体，减Ⅱ后期分离的是姐妹染色单体。',
    params: [{ key: 's', label: '分裂时期', min: 0, max: 5, step: 1, def: 1,
      display: function (v) { return ['减Ⅰ前期', '减Ⅰ中期', '减Ⅰ后期', '减Ⅰ末期', '减Ⅱ中期', '减Ⅱ后期'][Math.round(v)]; } }],
    calc: function (v) {
      var arr = [
        ['减Ⅰ前期', '同源染色体联会成四分体，非姐妹染色单体可交叉互换', 4, 8],
        ['减Ⅰ中期', '四分体排列在赤道板两侧', 4, 8],
        ['减Ⅰ后期', '同源染色体分离，非同源染色体自由组合', 4, 8],
        ['减Ⅰ末期', '形成两个次级性母细胞，染色体数减半', 2, 4],
        ['减Ⅱ中期', '染色体着丝粒排列在赤道板上', 2, 4],
        ['减Ⅱ后期', '着丝粒分裂，姐妹染色单体分开', 4, 4]
      ];
      var k = Math.round(clamp(v.s, 0, 5));
      return { k: k, name: arr[k][0], act: arr[k][1], chr: arr[k][2], dna: arr[k][3] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('减数分裂：' + c.name, c.act);
      function chr3(x, y, ang, len, col) {
        var dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
        return L(x - dx, y - dy, x + dx, y + dy, col, 5) +
          C(x - dx, y - dy, 3, col, '#fff', 0.9) + C(x + dx, y + dy, 3, col, '#fff', 0.9) +
          C(x, y, 2.4, '#fff', col, 1);
      }
      s += cell3({ cx: 270, cy: 144, R: 74, plant: false, cut: false, nucleus: false, orgs: [] });
      if (k <= 2) {
        /* 同源染色体配对（紫/橙），联会时并列 */
        s += chr3(240, 144, 1.5, 58, PURPLE) + chr3(252, 144, 1.5, 58, ORANGE);
        s += chr3(288, 144, 1.6, 58, PURPLE) + chr3(300, 144, 1.6, 58, ORANGE);
        if (k === 0) s += AR(252, 128, 286, 160, RED, 1.8, true) + T(270, 96, '联会·四分体·交叉互换', RED, 9, 800, 'middle');
        if (k === 1) s += L(210, 144, 330, 144, '#c3cad6', 1, true) + T(270, 202, '四分体位于赤道板两侧', ORANGE, 9, 800, 'middle');
        if (k === 2) {
          s += AR(255, 140, 216, 140, PURPLE, 2.4) + AR(285, 148, 324, 148, ORANGE, 2.4);
          s += T(270, 202, '同源染色体分离（减半的关键）', RED, 9, 800, 'middle');
        }
      } else if (k === 3) {
        s += cell3({ cx: 228, cy: 144, R: 30, plant: false, cut: false, nucleus: false, orgs: [] });
        s += cell3({ cx: 312, cy: 144, R: 30, plant: false, cut: false, nucleus: false, orgs: [] });
        s += chr3(228, 144, 1.5, 30, PURPLE) + chr3(312, 144, 1.5, 30, ORANGE);
        s += T(270, 202, '染色体数减半（n），DNA 仍为 2n', GREEN, 9, 800, 'middle');
      } else if (k === 4) {
        for (var i = 0; i < 2; i++) s += chr3(252 + i * 36, 144, Math.PI / 2, 52, PURPLE);
        s += T(270, 202, '减Ⅱ中期：着丝粒排列赤道板', ORANGE, 9, 800, 'middle');
      } else {
        s += chr3(232, 116, 0.5, 22, PURPLE) + chr3(308, 172, 0.5, 22, PURPLE);
        s += AR(266, 130, 226, 112, ORANGE, 2.2) + AR(274, 158, 314, 176, ORANGE, 2.2);
        s += T(270, 202, '着丝粒分裂，姐妹染色单体分开', RED, 9, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['数量变化（2n=4）', '当前：染色体 ' + c.chr + ' 条、核 DNA ' + c.dna + ' 个', ORANGE, 10],
        ['两次分裂', '减Ⅰ：同源染色体分离（2n→n，染色体减半）；减Ⅱ：姐妹染色单体分离（n→n）', BLUE, 9.8],
        ['易错', '染色体减半发生在减Ⅰ末期；减Ⅰ前期联会形成四分体（1 四分体=2 染色体=4 染色单体）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['分裂时期', c.name + '：' + c.act],
        ['数量（2n=4 示意）', '染色体 ' + c.chr + ' 条、核 DNA ' + c.dna + ' 个'],
        ['关键事件', '减Ⅰ前期联会/互换；减Ⅰ后期同源分离；减Ⅱ后期姐妹染色单体分离'],
        ['易错', 'DNA 复制一次、细胞分裂两次；染色体数目减半发生在减数分裂Ⅰ']]);
    }
  });

  /* s29 受精作用 */
  BI({
    id: 'bio-s29', title: '受精作用及意义',
    match: ['受精作用', '精卵融合', '染色体恢复', '减数分裂与受精'],
    formula: '精子与卵细胞识别融合形成受精卵，染色体数目恢复为体细胞水平（n+n=2n），一半来自父方、一半来自母方',
    hint: '调「受精阶段」，看精卵识别与核融合；易错：受精作用使染色体数恢复，但基因重组发生在减数分裂与随机受精中。',
    params: [{ key: 's', label: '受精阶段', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['识别接触', '精子入卵', '雌雄原核融合'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '识别与接触', ex: '精子与卵细胞表面的糖蛋白识别（具有物种特异性）', n: 'n + n' },
        { name: '精子进入卵细胞', ex: '精子的头部进入卵细胞，尾部留在透明带外；防止多精入卵', n: 'n + n' },
        { name: '雌雄原核融合', ex: '精子核与卵细胞核融合形成受精卵，染色体恢复 2n', n: '2n' }
      ][Math.round(clamp(v.s, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 2)), s = HEAD('受精作用：' + c.name, c.ex);
      s += C(175, 146, 62, '#fdeaea', RED, 2) + T(175, 150, '卵细胞 (n)', RED, 10, 800, 'middle');
      s += C(390 - k * 70, 146, 18, '#dbeaff', BLUE, 1.8) + L(408 - k * 70, 146, 470 - k * 60, 146, BLUE, 2.4);
      s += AR(370 - k * 70, 118, 250, 132, BLUE, 2);
      s += T(400, 112, '精子 (n)', BLUE, 9.5, 800, 'middle');
      if (k === 2) {
        s += C(175, 146, 24, '#ffe6c8', ORANGE, 1.8) + T(175, 150, '受精卵 2n', ORANGE, 9, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['过程', '精卵识别（糖蛋白）→ 精子入卵、防止多精入卵 → 雌雄原核融合 → 受精卵开始有丝分裂', ORANGE, 10],
        ['意义', '使染色体数目恢复为 2n；受精卵遗传物质一半来自父方、一半来自母方，增加后代变异', BLUE, 9.8],
        ['易错', '减数分裂与受精作用共同维持生物前后代体细胞染色体数目的恒定', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['受精阶段', c.name + '：' + c.ex + '（' + c.n + '）'],
        ['过程', '识别 → 精子入卵并阻止多精入卵 → 原核融合形成受精卵'],
        ['意义', '恢复体细胞染色体数目 2n，兼具双亲遗传信息，增加后代多样性'],
        ['易错', '细胞质遗传物质主要来自卵细胞，故受精卵细胞质基因几乎全来自母方']]);
    }
  });

  /* s30 基因在染色体上 */
  BI({
    id: 'bio-s30', title: '基因在染色体上（萨顿假说与摩尔根实验）',
    match: ['基因在染色体上', '萨顿', '摩尔根', '果蝇眼色', '类比推理'],
    formula: '萨顿用类比推理提出「基因在染色体上」；摩尔根以果蝇红白眼杂交实验用假说—演绎法提供实验证据',
    hint: '调「实验步骤」，看摩尔根果蝇杂交如何把白眼基因定位到 X 染色体；易错：类比推理不是证明，需实验验证。',
    params: [{ key: 's', label: '实验步骤', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['P 红眼♀×白眼♂', 'F1 全红眼', 'F2 3红:1白(白全♂)', '假说：基因在X上'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: 'P：红眼雌 × 白眼雄', ex: 'XᴡXᴡ × XʷY（纯合红眼雌与白眼雄）', key: '亲本表现型不同' },
        { name: 'F1：全为红眼', ex: '雌 XᴡXʷ、雄 XᴡY，均为红眼', key: '红眼为显性性状' },
        { name: 'F2：红眼 : 白眼 ≈ 3 : 1，白眼全为雄性', ex: '性状表现与性别相关联', key: '提示基因位于性染色体上' },
        { name: '假说与测交验证', ex: '控制眼色的基因位于 X 染色体上，Y 上无等位基因；测交结果吻合', key: '摩尔根首次把一个基因定位在染色体上' }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('基因在染色体上：' + c.name, c.ex);
      s += B(40, 76, 250, 130, '#f7f9fc', BLUE, 1.4, 6);
      s += L(80, 140, 250, 140, BLUE, 3) + L(160, 140, 200, 108, BLUE, 2) + L(160, 140, 200, 172, BLUE, 2);
      s += C(200, 108, 7, '#ffe6c8', ORANGE, 1.6) + T(218, 104, 'W 眼色基因位点', ORANGE, 9, 800);
      s += T(165, 188, 'X 染色体', BLUE, 9.5, 800, 'middle');
      s += EL(390, 140, 42, 24, '#fdeaea', RED, 1.6) + T(390, 144, '果蝇', RED, 10, 800, 'middle');
      if (k === 2) s += T(390, 190, '白眼只出现在雄性', RED, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['结论', c.key + '：' + c.ex, ORANGE, 9.8],
        ['方法对比', '萨顿：类比推理（基因与染色体行为平行）→ 提出假说；摩尔根：假说—演绎法 → 实验证明', BLUE, 9.8],
        ['易错', '基因在染色体上呈线性排列；一条染色体上有许多个基因，并非一个基因对应一条染色体', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['实验步骤', c.name + '：' + c.ex + '（' + c.key + '）'],
        ['萨顿', '类比推理提出基因位于染色体上'],
        ['摩尔根', '果蝇眼色遗传实验，用假说—演绎法证明基因在染色体上'],
        ['易错', '类比推理的结论需实验验证；基因在染色体上呈线性排列']]);
    }
  });

  /* s31 伴性遗传 */
  BI({
    id: 'bio-s31', title: '伴 X 染色体隐性遗传（红绿色盲）',
    match: ['伴性遗传', '红绿色盲', 'X染色体隐性', '交叉遗传', '携带者'],
    formula: '红绿色盲为伴 X 隐性遗传：男性 XᵇY 即患病，女性需 XᵇXᵇ 才患病；具有隔代、交叉遗传与男患者多于女患者的特点',
    hint: '切换母亲基因型，看子女患病概率；易错：女儿患病则父亲一定患病，父亲正常则女儿一定不患病。',
    params: [{ key: 'k', label: '母亲基因型（父亲正常 XᴮY）', min: 0, max: 2, step: 1, def: 1,
      display: function (v) { return ['XᴮXᴮ 正常', 'XᴮXᵇ 携带者', 'XᵇXᵇ 色盲'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { m: 'XᴮXᴮ', risk: '子女均正常', son: '0% 患病', daughter: '0% 患病' },
        { m: 'XᴮXᵇ', risk: '儿子 1/2 患病，女儿均表现正常（1/2 携带）', son: '50% 患病', daughter: '0% 患病 / 50% 携带' },
        { m: 'XᵇXᵇ', risk: '儿子全患病，女儿全为携带者（表现正常）', son: '100% 患病', daughter: '0% 患病 / 100% 携带' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('伴 X 隐性遗传：母亲 ' + c.m + ' × 父亲 XᴮY', c.risk);
      s += B(50, 76, 190, 116, '#fdeaea', RED, 1.6, 7) + T(145, 106, '儿子（XY）', RED, 11, 800, 'middle');
      s += T(145, 138, c.son, RED, 11, 800, 'middle') + T(145, 166, 'X 来自母亲', GRAY, 9, 700, 'middle');
      s += B(300, 76, 190, 116, '#dbeaff', BLUE, 1.6, 7) + T(395, 106, '女儿（XX）', BLUE, 11, 800, 'middle');
      s += T(395, 138, c.daughter, BLUE, 10, 800, 'middle') + T(395, 166, '父亲必给 Xᴮ', GRAY, 9, 700, 'middle');
      s += AR(244, 136, 294, 136, ORANGE, 2.4);
      s += NOTE(36, 240, 468, 70, [
        ['遗传特点', '男性患者多于女性；隔代、交叉遗传（男→女→外孙）；女患者的父亲与儿子必患病', ORANGE, 9.8],
        ['基因型', '女性：XᴮXᴮ 正常、XᴮXᵇ 携带者、XᵇXᵇ 色盲；男性：XᴮY 正常、XᵇY 色盲', BLUE, 9.8],
        ['易错', '父亲正常时女儿一定不患伴 X 隐性病（父亲提供正常 Xᴮ）；「无病」女性可能是携带者', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['亲本', '母 ' + c.m + ' × 父 XᴮY'], ['子代风险', c.risk],
        ['儿子 / 女儿', c.son + '；' + c.daughter],
        ['伴 X 隐性特点', '男多于女、隔代交叉遗传；女病父必病、母病子必病']]);
    }
  });

  /* s32 DNA 分子结构 */
  BI({
    id: 'bio-s32', title: 'DNA 双螺旋结构',
    match: ['DNA结构', '双螺旋', '碱基互补配对', 'A=T', 'G≡C'],
    formula: 'DNA 由两条反向平行的脱氧核苷酸链盘旋成双螺旋；外侧脱氧核糖与磷酸交替连接，内侧碱基互补配对 A=T、G≡C',
    hint: '调「旋转相位」，观察双螺旋与碱基对氢键；易错：A 与 T 之间 2 个氢键，G 与 C 之间 3 个氢键，故 G+C 比例高更稳定。',
    params: [{ key: 'p', label: '螺旋旋转相位 (°)', min: 0, max: 225, step: 45, def: 90 }],
    calc: function (v) {
      return { p: v.p, turns: 2.5, gc: 50, h: 'A=T 2 个氢键；G≡C 3 个氢键' };
    },
    draw: function (v) {
      var c = this.calc(v), sh = c.p * RAD, s = HEAD('DNA 双螺旋结构：反向平行、碱基互补配对', c.h);
      s += helix3({ x: 60, y: 148, len: 410, turns: 2.5, amp: 38, shift: sh, nodes: true });
      var pairs = ['A=T', 'G≡C', 'C≡G', 'T=A', 'A=T', 'G≡C'];
      for (var i = 0; i < 6; i++) {
        var x = 100 + i * 64;
        s += B(x - 16, 206, 32, 20, i % 2 ? '#ffe6c8' : '#dbeaff', i % 2 ? ORANGE : BLUE, 1, 3);
        s += T(x, 220, pairs[i], i % 2 ? ORANGE : BLUE, 9, 800, 'middle');
      }
      s += T(270, 96, '磷酸＋脱氧核糖交替连接（骨架，外侧）', BLUE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['结构特点', '两条链反向平行盘旋成双螺旋；外侧骨架，内侧碱基通过氢键配对', ORANGE, 10],
        ['碱基计算', 'A=T、G=C ⇒ A+G = T+C = 50%；(A+T)/(G+C) 在不同 DNA 中不同', BLUE, 9.8],
        ['易错', 'G≡C 有 3 个氢键比 A=T（2 个）更稳定；DNA 一条链上 A 不一定等于 T', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['旋转相位', c.p + '°（双螺旋示意，2.5 圈）'],
        ['结构', '两条反向平行的脱氧核苷酸链；脱氧核糖与磷酸交替连接在外侧，碱基在内侧互补配对'],
        ['配对规律', c.h + '；A+G = T+C = 50%'],
        ['易错', '氢键只存在于两条链碱基之间；G+C 含量越高 DNA 越耐热']]);
    }
  });

  /* s33 DNA 半保留复制 */
  BI({
    id: 'bio-s33', title: 'DNA 半保留复制',
    match: ['DNA复制', '半保留复制', '解旋', '梅塞尔森', '子链'],
    formula: 'DNA 复制为半保留复制：每条母链都作为模板合成一条子链，每个子代 DNA 含一条母链和一条新合成子链',
    hint: '调「复制进度」，看解旋与子链延伸；易错：复制需要解旋酶、DNA 聚合酶、ATP、4 种脱氧核苷酸，边解旋边复制。',
    params: [{ key: 't', label: '复制进度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { t: v.t, newStrand: Math.round(v.t), oldStrand: 100, dna: v.t >= 100 ? '2 个相同子代 DNA（各含 1 条母链）' : '正在解旋并合成子链' };
    },
    draw: function (v) {
      var c = this.calc(v), t = c.t / 100, s = HEAD('DNA 半保留复制：边解旋边复制', '进度 ' + c.t + '% → ' + c.dna);
      s += B(36, 72, 468, 150, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(60, 126, 190 + t * 60, 126, BLUE, 3) + L(60, 164, 190 + t * 60, 164, RED, 3);
      s += T(62, 112, '母链（旧链）', BLUE, 9, 800);
      for (var i = 0; i < 6; i++) {
        if (60 + i * 34 < 190 + t * 60) s += L(66 + i * 34, 128, 66 + i * 34, 162, '#c3cad6', 1.2, true);
      }
      if (t > 0.1) {
        s += curve([[250, 126], [320, 106], [470, 106]], BLUE, 2.6);
        s += curve([[250, 164], [320, 184], [470, 184]], RED, 2.6);
        s += curve([[250, 126], [320, 146], [470, 146]], ORANGE, 2.2);
        s += curve([[250, 164], [320, 144], [470, 144]], GREEN, 2.2);
        s += AR(300, 130, 300, 140, ORANGE, 1.8) + AR(300, 160, 300, 150, GREEN, 1.8);
        s += T(400, 92, '新合成子链', ORANGE, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['条件', '模板（两条母链）、原料（4 种脱氧核苷酸）、能量（ATP）、酶（解旋酶、DNA 聚合酶等）', ORANGE, 9.6],
        ['特点', '边解旋边复制、半保留复制；复制 n 次得 2ⁿ 个 DNA，含母链的 DNA 始终为 2 个', BLUE, 9.6],
        ['易错', '半保留＝每个子代 DNA 一条旧链＋一条新链；¹⁵N 标记实验（梅塞尔森—斯塔尔）证明半保留', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['复制进度', c.t + '%（' + c.dna + '）'], ['链来源', '母链保留 100% · 新链合成约 ' + c.newStrand + '%'],
        ['复制方式', '半保留复制、边解旋边复制'],
        ['条件', '模板、4 种脱氧核苷酸、ATP、解旋酶与 DNA 聚合酶等']]);
    }
  });

  /* s34 转录过程 */
  BI({
    id: 'bio-s34', title: '转录过程（DNA → RNA）',
    match: ['转录', 'mRNA', '模板链', 'RNA聚合酶', '碱基互补'],
    formula: '以 DNA 的一条链为模板，在 RNA 聚合酶作用下按 A-U、T-A、G-C、C-G 配对合成 RNA',
    hint: '调「转录进度」，看 RNA 链延伸；易错：转录只用 DNA 一条链作模板，RNA 中 U 代替 T。',
    params: [{ key: 't', label: '转录进度 (%)', min: 0, max: 100, step: 25, def: 75 }],
    calc: function (v) {
      return { t: v.t, len: Math.round(v.t / 20), pair: 'DNA A→RNA U；T→A；G→C；C→G' };
    },
    draw: function (v) {
      var c = this.calc(v), len = Math.round(60 + c.t * 2.8), s = HEAD('转录：以 DNA 一条链为模板合成 RNA', c.pair);
      s += B(36, 74, 468, 146, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(60, 110, 460, 110, BLUE, 3) + L(60, 146, 460, 146, BLUE, 3);
      s += T(60, 98, 'DNA 模板链（3′→5′）', BLUE, 9, 800);
      s += EL(160, 128, 24, 18, '#e6f2df', GREEN, 1.6) + T(160, 132, 'RNA聚合酶', GREEN, 8, 800, 'middle');
      s += curve([[160, 146], [220, 184], [len, 184]], ORANGE, 2.6);
      s += T(260 + (len - 260) / 2, 200, 'mRNA（5′→3′ 延伸）', ORANGE, 9.5, 800, 'middle');
      var dna = ['A', 'T', 'G', 'C', 'T', 'A', 'G', 'C'], rna = ['U', 'A', 'C', 'G', 'A', 'U', 'C', 'G'];
      var shown = Math.min(8, Math.max(1, Math.round(c.t / 12.5)));
      for (var i = 0; i < shown; i++) {
        s += T(74 + i * 48, 140, dna[i], BLUE, 10, 800, 'middle');
        s += T(74 + i * 48, 176, rna[i], ORANGE, 10, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['模板与原料', 'DNA 的一条链为模板；原料为 4 种核糖核苷酸；需 RNA 聚合酶与能量', ORANGE, 10],
        ['配对', 'A—U、T—A、G—C、C—G；形成磷酸二酯键连接成 RNA', BLUE, 10],
        ['易错', '转录只转录 DNA 上有遗传效应的片段（基因）的一条链；mRNA 上 U 对应 DNA 模板链上的 A', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['转录进度', c.t + '%'], ['碱基配对', c.pair],
        ['场所与条件', '真核主要在细胞核；模板 DNA 一条链、4 种核糖核苷酸、RNA 聚合酶、ATP'],
        ['易错', 'RNA 含 U 不含 T；转录出的 RNA 需加工（剪接）后才成为成熟 mRNA']]);
    }
  });

  /* s35 翻译过程 */
  BI({
    id: 'bio-s35', title: '翻译过程（mRNA → 蛋白质）',
    match: ['翻译', '核糖体', 'tRNA', '密码子', '反密码子', '肽链'],
    formula: '核糖体沿 mRNA 移动读取密码子，tRNA 以反密码子识别密码子并转运对应氨基酸，氨基酸脱水缩合形成肽链',
    hint: '调「密码子序号」，看核糖体移动与肽链延长；易错：密码子在 mRNA 上，反密码子在 tRNA 上，终止密码子不编码氨基酸。',
    params: [{ key: 'k', label: '读取密码子序号', min: 1, max: 6, step: 1, def: 3 }],
    calc: function (v) {
      var codons = ['AUG(起始/Met)', 'GCU(Ala)', 'UUC(Phe)', 'GGA(Gly)', 'CAU(His)', 'UAA(终止)'];
      var k = Math.round(clamp(v.k, 1, 6));
      return { k: k, codon: codons[k - 1], aa: k === 6 ? '终止，释放肽链' : '已连接 ' + k + ' 个氨基酸', stop: k === 6 };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('翻译：核糖体读取 mRNA 密码子', '第 ' + k + ' 个密码子 ' + c.codon + '：' + c.aa);
      s += B(36, 76, 468, 148, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(60, 152, 480, 152, BLUE, 3);
      var codons = ['AUG', 'GCU', 'UUC', 'GGA', 'CAU', 'UAA'];
      for (var i = 0; i < 6; i++) s += T(86 + i * 66, 176, codons[i], i === c.stop ? RED : BLUE, 9.5, 800, 'middle');
      var rx = 60 + (k - 1) * 66;
      s += EL(rx + 33, 140, 34, 34, '#e6f2df', GREEN, 2) + T(rx + 33, 144, '核糖体', GREEN, 8.5, 800, 'middle');
      s += AR(rx + 33, 110, rx + 33, 146, ORANGE, 2.2) + T(rx + 33, 96, 'tRNA', ORANGE, 8.8, 800, 'middle');
      for (var j = 0; j < Math.min(k, 5); j++) {
        s += C(90 + j * 24, 108, 9, '#ffe6c8', ORANGE, 1.2);
        if (j > 0) s += L(90 + (j - 1) * 24, 108, 90 + j * 24, 108, ORANGE, 1.8);
      }
      s += T(270, 210, c.stop ? '遇终止密码子 UAA：翻译结束，肽链释放' : '核糖体沿 5′→3′ 移动，肽链不断延长',
        c.stop ? RED : ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['密码子与反密码子', '密码子位于 mRNA（64 种，3 个终止密码子）；反密码子位于 tRNA，负责识别密码子', ORANGE, 9.6],
        ['方向', '核糖体沿 mRNA 的 5′→3′ 方向移动；多肽链合成方向 N 端→C 端', BLUE, 9.8],
        ['易错', '起始密码子 AUG 编码甲硫氨酸；终止密码子一般不编码氨基酸；一种氨基酸可对应多种密码子（简并性）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前密码子', '第 ' + c.k + ' 个：' + c.codon + '（' + c.aa + '）'],
        ['参与分子', 'mRNA（模板）、tRNA（转运氨基酸）、核糖体（场所）、氨基酸（原料）、ATP 与酶'],
        ['配对', '密码子与反密码子碱基互补配对（A-U、G-C）'],
        ['易错', '终止密码子不编码氨基酸；密码子有简并性；多个核糖体可同时翻译一条 mRNA（多聚核糖体）']]);
    }
  });

  /* s36 中心法则 */
  BI({
    id: 'bio-s36', title: '中心法则与信息流',
    match: ['中心法则', '逆转录', 'RNA复制', '遗传信息流', 'DNA复制'],
    formula: 'DNA 复制、DNA → RNA（转录）→ 蛋白质（翻译）；少数病毒存在 RNA 复制与逆转录（RNA → DNA）',
    hint: '切换信息流路径，看对应过程与生物类型；易错：逆转录需逆转录酶，常见于 HIV 等逆转录病毒。',
    params: [{ key: 'k', label: '遗传信息流', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['DNA→DNA', 'DNA→RNA', 'RNA→蛋白质', 'RNA→RNA', 'RNA→DNA'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: 'DNA 复制', ex: '绝大多数生物', enzyme: 'DNA 聚合酶、解旋酶', col: BLUE },
        { name: '转录', ex: '绝大多数生物', enzyme: 'RNA 聚合酶', col: ORANGE },
        { name: '翻译', ex: '所有细胞生物', enzyme: '多种酶与 tRNA', col: GREEN },
        { name: 'RNA 复制', ex: '烟草花叶病毒等 RNA 病毒', enzyme: 'RNA 复制酶', col: PURPLE },
        { name: '逆转录', ex: 'HIV 等逆转录病毒', enzyme: '逆转录酶', col: RED }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('中心法则：遗传信息流动', c.name + '｜' + c.ex + '｜' + c.enzyme);
      s += B(50, 86, 120, 46, '#dbeaff', BLUE, 1.6, 7) + T(110, 114, 'DNA', BLUE, 12, 800, 'middle');
      s += B(230, 86, 120, 46, '#ffe6c8', ORANGE, 1.6, 7) + T(290, 114, 'RNA', ORANGE, 12, 800, 'middle');
      s += B(410, 86, 120, 46, '#d8efd2', GREEN, 1.6, 7) + T(470, 114, '蛋白质', GREEN, 11, 800, 'middle');
      s += PATH('M 110 86 C 90 50 130 50 110 86', 'none', k === 0 ? RED : GRAY, k === 0 ? 2.6 : 1.4);
      s += AR(174, 109, 226, 109, k === 1 ? RED : GRAY, k === 1 ? 2.8 : 1.6);
      s += AR(354, 109, 406, 109, k === 2 ? RED : GRAY, k === 2 ? 2.8 : 1.6);
      s += PATH('M 290 132 C 266 172 314 172 290 132', 'none', k === 3 ? RED : GRAY, k === 3 ? 2.6 : 1.4);
      s += AR(226, 142, 174, 142, k === 4 ? RED : GRAY, k === 4 ? 2.8 : 1.6);
      s += T(290, 190, c.name + '（' + c.enzyme + '）', c.col, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['主线', 'DNA 复制、转录、翻译是细胞生物遗传信息传递的一般规律', ORANGE, 10],
        ['补充', 'RNA 病毒发现后补充了 RNA 自我复制和逆转录（RNA→DNA）', BLUE, 10],
        ['易错', '逆转录病毒需先逆转录成 DNA 再整合到宿主基因组；中心法则不表示蛋白质能逆转录回核酸', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['信息流', c.name + '：' + c.ex + '（关键酶：' + c.enzyme + '）'],
        ['基本途径', 'DNA→DNA、DNA→RNA→蛋白质'],
        ['特殊途径', 'RNA→RNA（RNA 复制）、RNA→DNA（逆转录）'],
        ['易错', '遗传信息不能由蛋白质流向核酸；逆转录与 RNA 复制只见于部分病毒']]);
    }
  });

  /* s37 基因突变 */
  BI({
    id: 'bio-s37', title: '基因突变：碱基替换/增添/缺失',
    match: ['基因突变', '碱基替换', '碱基增添', '碱基缺失', '移码突变'],
    formula: 'DNA 分子中碱基对的替换、增添或缺失引起基因碱基序列改变；具有普遍性、随机性、不定向性、低频性与多害少利性',
    hint: '切换突变类型，看密码子与氨基酸序列影响；易错：替换可能不改变氨基酸（简并性），增添/缺失常导致移码。',
    params: [{ key: 'k', label: '突变类型', min: 0, max: 2, step: 1, def: 2,
      display: function (v) { return ['碱基替换', '碱基增添', '碱基缺失'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '碱基替换', dna: 'ATG GAC TTT → ATG GAG TTT', rna: 'AUG GAC UUU → AUG GAG UUU',
          eff: '可能只改变一个氨基酸，也可能因简并性不改变氨基酸', col: ORANGE },
        { name: '碱基增添', dna: 'ATG GAC TTT → ATG GC A CTT T…', rna: 'AUG GAC UUU → AUG GCA CUU U…',
          eff: '插入点之后全部密码子移位（移码），通常改变多个氨基酸', col: RED },
        { name: '碱基缺失', dna: 'ATG GAC TTT → ATG GCT TT…', rna: 'AUG GAC UUU → AUG GCU UU…',
          eff: '缺失点之后发生移码，常导致蛋白质结构严重改变', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('基因突变：' + c.name, c.eff);
      s += B(40, 78, 460, 44, '#f7f9fc', BLUE, 1.2, 5) + T(56, 106, '正常 DNA：ATG GAC TTT', BLUE, 11, 800);
      s += B(40, 132, 460, 44, c.k === 0 ? '#ffe6c8' : '#fdeaea', c.col, 1.8, 5) + T(56, 160, '突变 DNA：' + c.dna.split('→')[1].trim(), c.col, 10.5, 800);
      s += T(270, 202, 'mRNA：' + c.rna + '（对照正常 AUG GAC UUU）', c.col, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['结果', c.eff, c.col, 10],
        ['特点', '普遍性、随机性、不定向性、低频性、多害少利性；可自发或诱发（物理/化学/生物因素）', BLUE, 9.8],
        ['易错', '基因突变产生新基因（新等位基因），是生物变异的根本来源；不一定改变性状（简并性、非编码区、隐性突变）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['突变类型', c.name], ['序列变化', c.dna], ['影响', c.eff],
        ['特点与意义', '普遍、随机、不定向、低频、多害少利；产生新基因，是变异的根本来源']]);
    }
  });

  /* s38 基因重组 */
  BI({
    id: 'bio-s38', title: '基因重组的两种来源',
    match: ['基因重组', '交叉互换', '自由组合', '转基因', '非等位基因'],
    formula: '基因重组发生在减数分裂Ⅰ前期（同源染色体非姐妹染色单体交叉互换）和减Ⅰ后期（非同源染色体自由组合），另含基因工程重组',
    hint: '切换重组方式，看染色体片段交换或非同源组合；易错：基因重组不产生新基因，只产生新基因型。',
    params: [{ key: 'k', label: '重组方式', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['交叉互换（减Ⅰ前期）', '自由组合（减Ⅰ后期）', '基因工程（体外重组）'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '交叉互换', ex: '同源染色体非姐妹染色单体互换对应片段，产生 Ab、aB 等重组配子', when: '减数分裂Ⅰ前期（四分体时期）', col: ORANGE },
        { name: '自由组合', ex: '非同源染色体上的非等位基因自由组合，如 YyRr 产生 4 种配子', when: '减数分裂Ⅰ后期', col: BLUE },
        { name: '基因工程重组', ex: '体外将目的基因与载体拼接导入受体细胞，定向改造性状', when: '体外 DNA 重组技术', col: GREEN }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('基因重组：' + c.name, c.when + '；' + c.ex);
      s += B(36, 74, 468, 148, '#f7f9fc', '#c3cad6', 1.2, 5);
      if (k === 0) {
        s += L(110, 110, 260, 110, BLUE, 4) + L(110, 182, 260, 182, BLUE, 4);
        s += L(280, 110, 430, 110, ORANGE, 4) + L(280, 182, 430, 182, ORANGE, 4);
        s += AR(250, 110, 290, 182, RED, 2.4) + AR(290, 110, 250, 182, RED, 2.4);
        s += T(270, 92, '非姐妹染色单体交叉互换', RED, 9.5, 800, 'middle');
      } else if (k === 1) {
        s += L(140, 100, 210, 170, BLUE, 4) + L(220, 100, 290, 170, ORANGE, 4);
        s += AR(240, 136, 320, 108, ORANGE, 2.4) + AR(240, 136, 320, 166, BLUE, 2.4);
        s += T(380, 110, '配子：AB、ab', ORANGE, 9.5, 800, 'middle') + T(380, 166, '配子：Ab、aB', BLUE, 9.5, 800, 'middle');
      } else {
        s += B(70, 110, 140, 50, '#dbeaff', BLUE, 1.6, 6) + T(140, 140, '目的基因', BLUE, 10, 800, 'middle');
        s += B(330, 110, 140, 50, '#ffe6c8', ORANGE, 1.6, 6) + T(400, 140, '载体（质粒）', ORANGE, 10, 800, 'middle');
        s += AR(214, 135, 326, 135, GREEN, 2.6) + T(270, 120, '限制酶+连接酶', GREEN, 9, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['发生时机', c.when, ORANGE, 10.2],
        ['意义', '产生多样化配子与后代基因型，是生物多样性的重要来源之一，为生物进化提供原材料', BLUE, 9.8],
        ['易错', '基因重组不产生新基因（产生新基因型）；不发生于有丝分裂与受精作用；原核生物自然状态无减数分裂重组', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['重组方式', c.name + '（' + c.when + '）'], ['机制', c.ex],
        ['意义', '形成新的基因组合，增加后代变异类型'],
        ['易错', '基因重组不产生新基因（区别于基因突变）；自然重组发生于减数分裂']]);
    }
  });

  /* s39 染色体结构变异 */
  BI({
    id: 'bio-s39', title: '染色体结构变异四种类型',
    match: ['染色体结构变异', '缺失', '重复', '倒位', '易位'],
    formula: '染色体结构变异包括缺失、重复、倒位、易位，会使排列在染色体上的基因数目或排列顺序改变，多数对生物不利',
    hint: '切换变异类型，看染色体片段变化；易错：易位发生在非同源染色体之间，交叉互换发生在同源染色体之间。',
    params: [{ key: 'k', label: '变异类型', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['缺失', '重复', '倒位', '易位'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '缺失', ex: '染色体片段丢失（如猫叫综合征：5 号染色体部分缺失）', e: 'abcdef → abdef', col: RED },
        { name: '重复', ex: '某一片段重复出现（如果蝇棒状眼）', e: 'abcdef → abcbcdef', col: ORANGE },
        { name: '倒位', ex: '某一片段位置颠倒 180°', e: 'abcdef → abcedf', col: PURPLE },
        { name: '易位', ex: '片段移接到另一条非同源染色体上', e: 'abcdef → abcef + ghij→ghijd', col: BLUE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('染色体结构变异：' + c.name, c.ex);
      s += B(40, 80, 460, 50, '#f7f9fc', BLUE, 1.2, 5) + T(58, 110, '正常：a — b — c — d — e — f', BLUE, 11, 800);
      s += B(40, 142, 460, 50, '#fff5f3', c.col, 1.8, 5) + T(58, 172, '变异：' + c.e, c.col, 11, 800);
      s += NOTE(36, 240, 468, 70, [
        ['本质', '染色体片段的缺失、重复、倒位或易位，导致基因数目或排列顺序改变', ORANGE, 10],
        ['实例', '猫叫综合征（缺失）、果蝇棒状眼（重复）、慢性粒细胞白血病（易位，费城染色体）', BLUE, 9.8],
        ['易错', '易位发生在非同源染色体之间；同源染色体非姐妹染色单体互换属于基因重组，不是染色体变异', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['变异类型', c.name + '：' + c.ex], ['片段示意', c.e],
        ['结果', '基因数目或排列顺序改变，性状变异，多数有害'],
        ['易错', '易位（非同源染色体间）≠ 交叉互换（同源染色体间，属基因重组）']]);
    }
  });

  /* s40 染色体数目变异 */
  BI({
    id: 'bio-s40', title: '染色体数目变异',
    match: ['染色体数目变异', '21三体', '多倍体', '单倍体', '秋水仙素'],
    formula: '染色体数目变异包括个别染色体增减（如 21 三体综合征）和以染色体组为单位的成倍增减（单倍体、多倍体）',
    hint: '切换类型，看染色体组与育种应用；易错：单倍体由配子直接发育而来，可能含多个染色体组（如六倍体小麦的花粉植株含 3 组）。',
    params: [{ key: 'k', label: '数目变异类型', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['21三体（个别增加）', '单体（个别减少）', '多倍体（组加倍）', '单倍体（配子发育）'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '21 三体综合征', ex: '第 21 号染色体多 1 条（2n+1=47）', way: '减数分裂时某对同源染色体或姐妹染色单体未分离', col: RED },
        { name: '单体（2n−1）', ex: '某一对同源染色体少 1 条', way: '配子形成时染色体不分离', col: ORANGE },
        { name: '多倍体', ex: '三倍体无籽西瓜、八倍体小黑麦', way: '秋水仙素抑制纺锤体形成使染色体加倍', col: BLUE },
        { name: '单倍体', ex: '花药离体培养获得的单倍体植株', way: '由配子直接发育；再经染色体加倍可快速获得纯合子', col: GREEN }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('染色体数目变异：' + c.name, c.ex);
      s += B(36, 76, 468, 144, '#f7f9fc', '#c3cad6', 1.2, 5);
      var rows = ['①', '②', '③', '21', '22', '23'];
      for (var i = 0; i < 6; i++) {
        var x = 80 + i * 66, cnt = 2;
        if (k === 0 && i === 3) cnt = 3;
        if (k === 1 && i === 3) cnt = 1;
        if (k === 2) cnt = 3;
        if (k === 3) cnt = 1;
        for (var j = 0; j < cnt; j++) s += L(x + j * 12 - 10, 122, x + j * 12 - 10, 168, cnt === 3 ? RED : BLUE, 3);
        s += T(x, 190, rows[i] + '号', GRAY, 8.8, 700, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['成因', c.way, ORANGE, 10],
        ['育种应用', '多倍体育种（无籽西瓜）、单倍体育种（明显缩短育种年限）、人工诱导染色体加倍', BLUE, 9.8],
        ['易错', '单倍体按「配子发育」定义，不等于只有一个染色体组；秋水仙素作用于前期抑制纺锤体形成', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['变异类型', c.name + '：' + c.ex], ['成因/方法', c.way],
        ['育种', '单倍体育种可明显缩短育种年限；多倍体果实大、营养物质多'],
        ['易错', '单倍体可能含多个染色体组；秋水仙素通过抑制纺锤体形成使染色体加倍']]);
    }
  });

  /* s41 人类遗传病 */
  BI({
    id: 'bio-s41', title: '人类遗传病类型与监测',
    match: ['人类遗传病', '单基因遗传病', '多基因遗传病', '染色体异常', '遗传咨询'],
    formula: '人类遗传病分单基因遗传病、多基因遗传病和染色体异常遗传病；可通过遗传咨询、产前诊断等手段预防',
    hint: '切换遗传病类别，看实例与预防手段；易错：遗传病不一定是出生时就发病，也不一定都遗传给后代（体细胞变异不遗传）。',
    params: [{ key: 'k', label: '遗传病类别', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['单基因遗传病', '多基因遗传病', '染色体异常遗传病'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '单基因遗传病', ex: '显性：多指、并指、软骨发育不全；隐性：白化病、镰刀型贫血、苯丙酮尿症；伴性：红绿色盲、血友病、抗维生素 D 佝偻病',
          way: '受一对等位基因控制，遵循孟德尔遗传规律', col: ORANGE },
        { name: '多基因遗传病', ex: '原发性高血压、冠心病、哮喘、青少年型糖尿病、唇裂',
          way: '受两对以上等位基因控制，易受环境影响，群体发病率较高', col: BLUE },
        { name: '染色体异常遗传病', ex: '21 三体综合征（数目异常）、猫叫综合征（结构异常）、特纳氏综合征（45,XO）',
          way: '染色体数目或结构异常引起，多造成严重缺陷', col: RED }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('人类遗传病：' + c.name, c.way);
      s += B(36, 76, 468, 146, '#f7f9fc', c.col, 1.6, 6);
      s += T(270, 108, c.name, c.col, 13, 800, 'middle');
      s += T(270, 142, c.ex.slice(0, 52), GRAY, 9.4, 700, 'middle');
      if (c.ex.length > 52) s += T(270, 164, c.ex.slice(52), GRAY, 9.4, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['实例与机理', c.ex, c.col, 9.6],
        ['预防手段', '遗传咨询（婚前/孕前）、产前诊断（羊水检查、B 超、基因检测）、适龄生育、禁止近亲结婚', BLUE, 9.8],
        ['易错', '先天性疾病不一定都是遗传病，遗传病也不一定出生即发病；近亲结婚提高隐性遗传病发病率', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类别', c.name + '：' + c.way], ['常见实例', c.ex],
        ['监测与预防', '遗传咨询、产前诊断（羊水检查/B超/基因检测）、禁止近亲结婚'],
        ['易错', '遗传病≠先天性疾病；单基因遗传病受一对等位基因控制而非「一个基因」']]);
    }
  });

  /* s42 自然选择与种群基因频率 */
  BI({
    id: 'bio-s42', title: '自然选择与种群基因频率改变',
    match: ['自然选择', '基因频率', '生物进化实质', '现代生物进化理论', '适应'],
    formula: '种群是生物进化的基本单位，突变和基因重组提供原材料，自然选择使种群基因频率发生定向改变，生殖隔离是新物种形成的标志',
    hint: '调「选择强度」，看有利基因频率逐代上升；易错：生物进化的实质是种群基因频率改变，不是个体发生变化。',
    params: [{ key: 's', label: '选择强度', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { s: v.s, good: Math.round(50 + v.s * 0.45), bad: Math.round(50 - v.s * 0.45),
        rate: Math.round(v.s * 0.5), concl: v.s === 0 ? '无选择：基因频率基本不变（哈代—温伯格平衡）' : '定向选择：有利基因频率逐代升高' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('现代生物进化理论：自然选择决定进化方向', c.concl);
      s += CHAIN([{ t: '突变与重组', s: '不定向原材料', c: PURPLE }, { t: '过度繁殖', s: '生存斗争', c: ORANGE },
        { t: '自然选择', s: '定向保留', c: BLUE }, { t: '基因频率改变', s: '进化实质', c: GREEN }], 2, 140);
      s += B(60, 194, 200, 16, '#f7f9fc', '#c3cad6', 1, 3) + B(63, 197, Math.round(194 * c.good / 100), 10, GREEN, 'none', 0, 2);
      s += T(170, 224, '有利基因频率 ' + c.good + '%', GREEN, 9.5, 800, 'middle');
      s += B(290, 194, 200, 16, '#f7f9fc', '#c3cad6', 1, 3) + B(293, 197, Math.round(194 * c.bad / 100), 10, RED, 'none', 0, 2);
      s += T(390, 224, '不利基因频率 ' + c.bad + '%', RED, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['核心结论', '生物进化的实质是种群基因频率的定向改变；自然选择决定生物进化的方向', ORANGE, 9.8],
        ['物种形成', '突变和基因重组、自然选择及隔离（地理隔离→生殖隔离）是物种形成的三个环节', BLUE, 9.8],
        ['易错', '变异是不定向的、先于环境存在；个体不进化，种群才进化；生殖隔离是新物种形成的标志', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['选择强度', c.s + '% → 有利基因约 ' + c.good + '%、不利基因约 ' + c.bad + '%'],
        ['进化实质', c.concl],
        ['基本单位与原材料', '种群是生物进化的基本单位；突变和基因重组产生进化原材料'],
        ['易错', '环境定向选择不定向变异；生殖隔离是新物种形成的标志，地理隔离不一定导致新物种']]);
    }
  });

  /* s43 检测生物组织中的糖类、脂肪和蛋白质 */
  BI({
    id: 'bio-s43', title: '检测生物组织中的有机物',
    match: ['斐林试剂', '双缩脲试剂', '苏丹III', '还原糖检测', '有机物检测'],
    formula: '还原糖 + 斐林试剂（水浴加热）→ 砖红色沉淀；脂肪 + 苏丹Ⅲ → 橘黄色；蛋白质 + 双缩脲试剂 → 紫色',
    hint: '切换检测对象，看试剂与颜色反应；易错：斐林试剂甲乙液等量混匀现配现用且需水浴加热，双缩脲试剂先加 A 液后加 B 液。',
    params: [{ key: 'k', label: '检测对象', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['还原糖', '脂肪', '蛋白质'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '还原糖（葡萄糖/果糖/麦芽糖）', reagent: '斐林试剂（0.1 g/mL NaOH + 0.05 g/mL CuSO₄ 等量混合）', cond: '50~65℃ 水浴加热', col: '#c0392b', color: '砖红色沉淀', mat: '苹果/梨匀浆（浅色、还原糖丰富）' },
        { name: '脂肪', reagent: '苏丹Ⅲ染液（或苏丹Ⅳ）', cond: '染色后用 50% 酒精洗去浮色', col: '#e8592a', color: '橘黄色（苏丹Ⅳ为红色）', mat: '花生种子切片或匀浆' },
        { name: '蛋白质', reagent: '双缩脲试剂（先 A 液 0.1 g/mL NaOH，后 B 液 0.01 g/mL CuSO₄）', cond: '不需加热，先加 A 液 2 mL 摇匀，再加 B 液 3~4 滴', col: '#7b61ff', color: '紫色', mat: '豆浆、蛋清稀释液' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('有机物检测：' + c.name, '试剂：' + c.reagent);
      s += B(60, 76, 160, 124, '#f7f9fc', BLUE, 1.6, 8);
      s += B(80, 132, 120, 56, c.col, 'none', 0, 4);
      s += T(140, 162, c.color, '#fff', 11, 800, 'middle');
      s += T(140, 110, '实验材料', GRAY, 9.5, 800, 'middle');
      s += AR(226, 138, 296, 138, ORANGE, 2.6) + T(260, 122, '加试剂', ORANGE, 9, 800, 'middle');
      s += B(302, 76, 178, 124, '#fff8ea', c.col, 1.6, 8);
      s += T(391, 110, c.cond, c.col, 9.2, 800, 'middle');
      s += T(391, 152, '材料：' + c.mat, GRAY, 9, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['颜色反应', c.name + ' → ' + c.color + '（' + c.cond + '）', c.col, 9.8],
        ['斐林 vs 双缩脲', '斐林：等量混合、现配现用、水浴加热；双缩脲：先 A 后 B、不需加热、CuSO₄ 浓度更低', BLUE, 9.6],
        ['易错', '蔗糖、淀粉不是还原糖；鉴定蛋白质时 B 液不可过量（蓝色掩盖紫色）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['检测对象', c.name + ' → ' + c.color], ['试剂与条件', c.reagent + '；' + c.cond], ['材料', c.mat],
        ['易错', '斐林试剂现配现用并水浴加热；双缩脲试剂先 A 后 B 不加热']]);
    }
  });

  /* s44 细胞中的水和无机盐 */
  BI({
    id: 'bio-s44', title: '细胞中的水与无机盐',
    match: ['自由水', '结合水', '无机盐', '水的存在形式', '离子'],
    formula: '水以自由水（良好溶剂、参与反应、运输）和结合水（细胞结构成分）存在；无机盐主要以离子形式维持渗透压、酸碱平衡与生命活动',
    hint: '调「自由水比例」，看代谢强度与抗逆性；易错：自由水/结合水比值越高代谢越旺盛、抗寒抗旱能力越弱。',
    params: [{ key: 'f', label: '自由水比例 (%)', min: 20, max: 95, step: 5, def: 80 }],
    calc: function (v) {
      return { f: v.f, bound: 100 - v.f, meta: Math.round(v.f * 0.9), resist: Math.round(100 - v.f * 0.8) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('水的存在形式与代谢强度', '自由水 ' + c.f + '% · 结合水 ' + c.bound + '%');
      s += B(60, 84, 420, 62, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += B(63, 87, Math.round(414 * c.f / 100), 56, '#dbeaff', BLUE, 0, 4);
      s += T(270, 118, '自由水 ' + c.f + '%（溶剂、运输、参与反应）', BLUE, 10, 800, 'middle');
      s += B(60, 158, 420, 46, '#f7f9fc', '#c3cad6', 1.2, 6);
      s += B(63, 161, Math.round(414 * c.bound / 100), 40, '#e9dfc9', BROWN, 0, 4);
      s += T(270, 186, '结合水 ' + c.bound + '%（细胞结构组成成分）', BROWN, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['代谢与抗逆', '代谢强度约 ' + c.meta + '%；抗寒抗旱能力约 ' + c.resist + '%（自由水越多代谢越旺、抗逆性越弱）', ORANGE, 9.8],
        ['无机盐功能', '维持细胞和生物体的生命活动（Ca²⁺ 缺乏抽搐）、维持酸碱平衡与渗透压；是复杂化合物成分（Mg²⁺ 叶绿素、Fe²⁺ 血红蛋白）', BLUE, 9.4],
        ['易错', '种子晒干主要失去自由水，烘干失去结合水（种子死亡）；绝大多数无机盐以离子形式存在', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['自由水 / 结合水', c.f + '% / ' + c.bound + '%'],
        ['代谢与抗逆', '代谢强度约 ' + c.meta + '%、抗逆性约 ' + c.resist + '%'],
        ['水的功能', '自由水：溶剂、参与生化反应、运输；结合水：细胞结构成分'],
        ['无机盐', '多以离子形式存在，维持生命活动、酸碱与渗透压，参与构成化合物']]);
    }
  });

  /* s45 原核细胞与真核细胞 */
  BI({
    id: 'bio-s45', title: '原核细胞与真核细胞比较',
    match: ['原核细胞', '真核细胞', '拟核', '核膜', '蓝细菌'],
    formula: '原核细胞无核膜包被的成形细胞核（只有拟核），仅有核糖体一种细胞器；真核细胞有成形细胞核和多种细胞器',
    hint: '切换细胞类型，看核与细胞器差异；易错：原核生物无叶绿体但有叶绿素和藻蓝素，蓝细菌能进行光合作用；原核无染色体（DNA 裸露）。',
    params: [{ key: 'k', label: '细胞类型', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['原核细胞（细菌/蓝细菌）', '真核细胞（植物/动物）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['原核细胞', '真核细胞'][k],
        nucleus: ['无核膜、核仁，DNA 集中在拟核', '有核膜包被的成形细胞核'][k],
        organ: ['只有核糖体一种细胞器', '有核糖体、线粒体、内质网、高尔基体等多种细胞器'][k],
        ex: ['细菌、蓝细菌、放线菌、支原体', '动物、植物、真菌、原生生物'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('原核细胞 vs 真核细胞：' + c.name, c.nucleus);
      s += B(36, 74, 468, 148, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += EL(180, 148, 110, 58, k === 0 ? '#e6f2df' : '#f2f9f2', k === 0 ? GREEN : BLUE, 2);
      if (k === 0) {
        s += EL(180, 148, 32, 22, '#ffe6c8', ORANGE, 1.4, true) + T(180, 152, '拟核 DNA', ORANGE, 8.5, 800, 'middle');
        for (var i = 0; i < 5; i++) s += C(115 + i * 32, 184, 4, PURPLE, 'none', 0);
        s += T(180, 206, '仅核糖体；无核膜、无膜性细胞器', GREEN, 9, 800, 'middle');
      } else {
        s += C(180, 148, 30, '#e8e1ff', PURPLE, 1.8) + T(180, 152, '细胞核', PURPLE, 9, 800, 'middle');
        s += EL(120, 130, 14, 8, '#fdeaea', RED, 1.4) + T(120, 148, '线粒体', RED, 8, 800, 'middle');
        s += EL(240, 160, 16, 9, '#dbeaff', BLUE, 1.4) + T(240, 180, '内质网', BLUE, 8, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['细胞器', c.organ, ORANGE, 10], ['实例', c.ex, BLUE, 10],
        ['易错', '原核生物没有叶绿体、线粒体，但蓝细菌含叶绿素和藻蓝素及光合酶能光合作用；原核生物也无线粒体但可有有氧呼吸酶', RED, 9.5]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['细胞类型', c.name], ['细胞核', c.nucleus], ['细胞器', c.organ], ['常见实例', c.ex],
        ['易错', '蓝细菌无叶绿体也能光合作用；原核细胞无核膜无染色体，遗传物质为环状 DNA']]);
    }
  });

  /* s46 生物膜系统 */
  BI({
    id: 'bio-s46', title: '生物膜系统的组成与联系',
    match: ['生物膜系统', '细胞膜', '核膜', '细胞器膜', '膜结构联系'],
    formula: '细胞膜、核膜与许多细胞器膜共同构成生物膜系统；它们在结构和功能上相互联系（直接相连或囊泡转化）',
    hint: '调「联系路径」，看直接相连与囊泡转移；易错：核糖体和中心体无膜，不属于生物膜系统。',
    params: [{ key: 'k', label: '膜联系路径', min: 0, max: 2, step: 1, def: 2,
      display: function (v) { return ['核膜↔内质网', '内质网→高尔基体', '高尔基体→细胞膜'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '核膜 ↔ 内质网', ex: '外核膜与粗面内质网直接相连', way: '结构直接联系' },
        { name: '内质网 → 高尔基体', ex: '内质网出芽形成囊泡，与高尔基体膜融合', way: '囊泡间接联系' },
        { name: '高尔基体 → 细胞膜', ex: '高尔基体形成分泌囊泡与细胞膜融合（胞吐）', way: '囊泡间接联系，膜成分更新' }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('生物膜系统：' + c.name, c.ex + '（' + c.way + '）');
      s += CHAIN([{ t: '核膜', s: '双层膜', c: PURPLE }, { t: '内质网', s: '膜面积最大', c: BLUE },
        { t: '高尔基体', s: '加工包装', c: ORANGE }, { t: '细胞膜', s: '边界', c: GREEN }], k + 1, 144);
      s += NOTE(36, 240, 468, 70, [
        ['组成', '细胞膜、核膜以及由膜构成的细胞器（内质网、高尔基体、线粒体、叶绿体、液泡、溶酶体等）', ORANGE, 9.8],
        ['功能意义', '使细胞内部区域化，多种化学反应同时进行互不干扰；膜上附着酶为反应提供场所', BLUE, 9.8],
        ['易错', '核糖体、中心体无膜，不属于生物膜系统；生物膜结构相似但功能各异，取决于膜蛋白种类与数量', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['联系路径', c.name + '：' + c.ex], ['联系方式', c.way],
        ['组成', '细胞膜、核膜、细胞器膜共同构成'],
        ['易错', '核糖体、中心体无膜不属于生物膜系统；囊泡转运体现膜的流动性']]);
    }
  });

  /* s47 光合色素提取与分离 */
  BI({
    id: 'bio-s47', title: '光合色素的提取与分离',
    match: ['色素提取', '纸层析', '叶绿素', '类胡萝卜素', '层析液'],
    formula: '用无水乙醇提取色素、SiO₂ 研磨充分、CaCO₃ 保护色素；纸层析分离后自上而下：胡萝卜素、叶黄素、叶绿素 a、叶绿素 b',
    hint: '调「色素带序号」，看颜色与扩散速度；易错：胡萝卜素溶解度最大跑得最快（最上），叶绿素 b 最慢（最下）。',
    params: [{ key: 'k', label: '色素带（自上而下）', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['胡萝卜素', '叶黄素', '叶绿素a', '叶绿素b'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '胡萝卜素', col: '#e8592a', pos: '最上（扩散最快）', sol: '在层析液中溶解度最大', abs: '主要吸收蓝紫光', w: 14 },
        { name: '叶黄素', col: '#f9d26b', pos: '第二条', sol: '溶解度较大', abs: '主要吸收蓝紫光', w: 18 },
        { name: '叶绿素 a', col: '#4a8f3c', pos: '第三条（最宽、含量最多）', sol: '溶解度较小', abs: '主要吸收红光和蓝紫光', w: 30 },
        { name: '叶绿素 b', col: '#c3d94a', pos: '最下（扩散最慢）', sol: '溶解度最小', abs: '主要吸收红光和蓝紫光', w: 22 }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('纸层析结果：四条色素带（自上而下）', c.name + '：' + c.pos + '；' + c.abs);
      s += B(150, 68, 240, 156, '#fffdf5', '#c3cad6', 1.4, 3);
      s += L(270, 68, 270, 94, GRAY, 1.2, true);
      var bands = [
        { n: '胡萝卜素', col: '#e8592a', y: 100, w: 14 }, { n: '叶黄素', col: '#f9d26b', y: 122, w: 18 },
        { n: '叶绿素 a', col: '#4a8f3c', y: 152, w: 30 }, { n: '叶绿素 b', col: '#c3d94a', y: 190, w: 22 }
      ];
      bands.forEach(function (b, i) {
        var hi = i === Math.round(clamp(v.k, 0, 3));
        s += B(180, b.y, 180, b.w, b.col, hi ? RED : 'none', hi ? 2 : 0, 1);
        s += T(370, b.y + b.w / 2 + 4, b.n, hi ? RED : GRAY, 9.5, hi ? 800 : 700);
      });
      s += AR(120, 210, 120, 96, BLUE, 2.4) + T(120, 224, '层析液向上扩散', BLUE, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['提取试剂', '无水乙醇（溶解色素）；SiO₂ 有助于研磨充分；CaCO₃ 防止叶绿素被破坏', ORANGE, 9.8],
        ['分离原理', '各种色素在层析液中的溶解度不同：溶解度大的随层析液扩散快，反之慢', BLUE, 9.8],
        ['易错', '滤液细线不能触及层析液（否则色素溶解于层析液）；叶绿素 a 带最宽（含量最多）', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['色素带', c.name + '：' + c.pos + '，' + c.sol + '，' + c.abs],
        ['顺序（上→下）', '胡萝卜素、叶黄素、叶绿素 a、叶绿素 b'],
        ['试剂', '无水乙醇提取、层析液分离、SiO₂ 研磨充分、CaCO₃ 保护色素'],
        ['易错', '最宽的是叶绿素 a（含量最多），最窄的是胡萝卜素；滤液细线不可浸入层析液']]);
    }
  });

  /* s48 环境因素对光合作用强度的影响 */
  BI({
    id: 'bio-s48', title: '光照强度与 CO₂ 浓度对光合速率的影响',
    match: ['光补偿点', '光饱和点', 'CO2浓度', '光合速率曲线', '限制因素'],
    formula: '光照弱时光合速率随光强上升；达光补偿点净光合为 0，达光饱和点后受 CO₂ 浓度、温度等限制不再增加',
    hint: '调「光照强度」，看曲线位置与净光合正负；易错：光补偿点时真光合速率＝呼吸速率，并非不进行光合作用。',
    params: [{ key: 'l', label: '光照强度 (相对值)', min: 0, max: 100, step: 10, def: 60 }],
    calc: function (v) {
      var p = Math.min(v.l, 60) * 1.2 - 15;
      return { l: v.l, net: Math.round(p), comp: 13, sat: 60,
        state: v.l < 13 ? '净光合 < 0（消耗有机物）' : v.l === 13 ? '光补偿点：净光合 = 0' : v.l >= 60 ? '已达光饱和点' : '净光合 > 0（积累有机物）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('光照强度—净光合速率曲线', '光强 ' + c.l + ' → 净光合 ' + c.net + '（' + c.state + '）');
      s += axes(70, 210, 400, 136, '光照强度', '净光合速率');
      var pts = [], k;
      for (k = 0; k <= 100; k += 5) pts.push([70 + k * 3.9, 210 - (Math.min(k, 60) * 1.2 - 15) * 1.1]);
      s += curve(pts, GREEN, 2.6);
      s += L(70, 210, 470, 210, '#999', 1.2, true);
      var px = 70 + c.l * 3.9, py = 210 - c.net * 1.1;
      s += C(px, py, 6, ORANGE, RED, 1.6) + L(px, py, px, 210, ORANGE, 1.2, true);
      s += T(70 + c.comp * 3.9, 224, '光补偿点', ORANGE, 9, 800, 'middle');
      s += T(70 + c.sat * 3.9, 224, '光饱和点', BLUE, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['三点含义', '光补偿点：真光合＝呼吸，净光合 0；光饱和点：再增光强光合不再上升；呼吸速率为纵轴负截距', ORANGE, 9.6],
        ['限制因素', '光饱和前主要受光照强度限制；饱和后主要受 CO₂ 浓度、温度、酶与色素含量限制', BLUE, 9.8],
        ['易错', '净光合＝总（真）光合−呼吸；有机物积累看净光合，植物长期生存需日均净光合大于 0', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['光照强度', c.l + ' → 净光合 ' + c.net + '（' + c.state + '）'],
        ['光补偿点 / 饱和点', '约 13 / 60（相对值，示意）'],
        ['限制因素', '饱和前：光照强度；饱和后：CO₂ 浓度、温度、酶活性等'],
        ['易错', '净光合 = 真光合 − 呼吸；光补偿点真光合等于呼吸而非为零']]);
    }
  });

  /* s49 总光合与净光合 */
  BI({
    id: 'bio-s49', title: '总光合速率、净光合速率与呼吸速率',
    match: ['净光合作用', '总光合作用', '呼吸速率', '有机物积累', '氧气释放量'],
    formula: '净光合速率 = 总（真）光合速率 − 呼吸速率；光照下测得的 O₂ 释放/CO₂ 吸收为净光合，黑暗下测得为呼吸速率',
    hint: '调「呼吸速率」，看总光合不变时净光合的变化；易错：「产生 O₂ 量」指总光合，「释放 O₂ 量」指净光合。',
    params: [{ key: 'r', label: '呼吸速率 (相对值)', min: 1, max: 10, step: 1, def: 4 }],
    calc: function (v) {
      return { r: v.r, gross: 16, net: 16 - v.r, ratio: Math.round((16 - v.r) / 16 * 100) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('总光合 = 净光合 + 呼吸', '总光合 16（固定）− 呼吸 ' + c.r + ' = 净光合 ' + c.net + '（积累比例 ' + c.ratio + '%）');
      s += B(50, 88, 440, 40, '#e6f2df', GREEN, 1.6, 6);
      s += B(53, 91, Math.round(434 * c.net / 16), 34, '#d8efd2', 'none', 0, 4);
      s += T(270, 114, '净光合（有机物积累） ' + c.net, GREEN, 10.5, 800, 'middle');
      s += B(50 + Math.round(440 * c.net / 16), 88, Math.round(440 * c.r / 16), 40, '#fdeaea', RED, 1.6, 6);
      s += T(50 + Math.round(440 * c.net / 16) + Math.round(220 * c.r / 16), 114, '呼吸 ' + c.r, RED, 9.5, 800, 'middle');
      s += T(270, 158, '总光合（真光合） ' + c.gross + ' = 净光合 ' + c.net + ' + 呼吸 ' + c.r, ORANGE, 10.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['测量方式', '黑暗下 O₂ 吸收或 CO₂ 释放 = 呼吸速率；光照下 O₂ 释放或 CO₂ 吸收 = 净光合速率', ORANGE, 9.8],
        ['关键词', '「产生/制造/固定」→ 总光合；「释放/吸收/积累」→ 净光合；「黑暗/遮光」→ 呼吸', BLUE, 9.8],
        ['易错', '温度通过影响呼吸与光合酶活性同时改变两者；白天净光合为正才能积累干物质', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['总光合 / 呼吸 / 净光合', c.gross + ' / ' + c.r + ' / ' + c.net],
        ['关系式', '净光合 = 总光合 − 呼吸'],
        ['关键词辨析', '产生 O₂/制造有机物/固定 CO₂ 为总光合；释放 O₂/吸收 CO₂/积累有机物为净光合'],
        ['易错', '黑暗中只有呼吸；光照下光合与呼吸同时进行']]);
    }
  });

  /* s50 细胞呼吸原理的应用 */
  BI({
    id: 'bio-s50', title: '细胞呼吸原理在生产生活中的应用',
    match: ['呼吸应用', '种子储存', '果蔬保鲜', '松土', '酿酒'],
    formula: '通过控制温度、水分、氧气与 CO₂ 浓度调节呼吸强度：储存降低呼吸，促进生长/发酵则调控有氧或无氧条件',
    hint: '切换应用场景，看条件控制与原理；易错：果蔬保鲜需低氧、零上低温，不能无氧（否则无氧呼吸产生酒精腐烂）。',
    params: [{ key: 'k', label: '应用场景', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['粮食储存', '果蔬保鲜', '农田松土', '酿酒', '慢跑与剧烈运动'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '粮食储存', cond: '晒干（低水分）、低温、低氧、高 CO₂', why: '抑制呼吸作用，减少有机物消耗并防霉变', col: ORANGE },
        { name: '果蔬保鲜', cond: '零上低温、低氧、适宜湿度、提高 CO₂', why: '降低有氧呼吸且避免无氧呼吸产生酒精导致腐烂', col: GREEN },
        { name: '农田松土 / 稻田排水', cond: '增加土壤氧气', why: '促进根细胞有氧呼吸，利于主动吸收无机盐；抑制无氧呼吸产酒精烂根', col: BLUE },
        { name: '酿酒 / 制醋', cond: '先通气促酵母繁殖，后密封无氧产酒精；制醋需持续通氧', why: '酵母菌无氧产酒精，醋酸菌有氧将乙醇转为醋酸', col: PURPLE },
        { name: '慢跑与剧烈运动', cond: '慢跑以有氧呼吸为主；剧烈运动部分肌细胞无氧呼吸', why: '有氧供能多且产物为 CO₂ 和水；无氧产乳酸导致肌肉酸胀', col: RED }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('细胞呼吸的应用：' + c.name, c.cond);
      s += B(40, 80, 460, 138, '#f7f9fc', c.col, 1.6, 7);
      s += T(270, 122, '条件控制：' + c.cond, c.col, 10.5, 800, 'middle');
      s += T(270, 162, '原理：' + c.why, GRAY, 10, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['核心思路', '降低呼吸强度利于储存；提高有氧呼吸利于根系吸收；控制无氧条件用于发酵', ORANGE, 10],
        ['当前场景', c.name + '：' + c.why, c.col, 9.8],
        ['易错', '果蔬保鲜不可完全无氧（无氧呼吸产酒精毒害细胞）；零下低温会冻伤果蔬，须「零上低温」', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['应用场景', c.name], ['条件控制', c.cond], ['原理', c.why],
        ['易错', '果蔬保鲜是零上低温、低氧而非无氧；粮食晒干是减少自由水以抑制呼吸']]);
    }
  });

  /* s51 观察根尖有丝分裂实验 */
  BI({
    id: 'bio-s51', title: '观察根尖分生区细胞有丝分裂',
    match: ['根尖实验', '解离', '漂洗', '染色', '制片', '分生区'],
    formula: '装片制作流程：解离（盐酸＋酒精使组织细胞分离）→ 漂洗（洗去解离液）→ 染色（甲紫/醋酸洋红）→ 制片（压片分散）',
    hint: '调「实验步骤」，看操作顺序与目的；易错：解离后细胞已死亡，无法观察到同一个细胞连续分裂的过程。',
    params: [{ key: 's', label: '实验步骤', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['解离', '漂洗', '染色', '制片', '镜检'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '解离', ex: '上午 10~14 时剪根尖 2~3 mm，盐酸+酒精 3~5 min', why: '使组织中的细胞相互分离开来' },
        { name: '漂洗', ex: '清水漂洗约 10 min', why: '洗去药液，防止解离过度并利于染色' },
        { name: '染色', ex: '甲紫溶液或醋酸洋红液 3~5 min', why: '使染色体着色，便于观察' },
        { name: '制片', ex: '载玻片放根尖、弄碎、盖玻片后用铅笔橡皮端轻敲压片', why: '使细胞分散成单层，便于显微观察' },
        { name: '镜检', ex: '先低倍找到分生区（细胞呈正方形、排列紧密），再换高倍', why: '找中期细胞观察染色体形态与数目' }
      ][Math.round(clamp(v.s, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 4)), s = HEAD('根尖有丝分裂装片制作：' + c.name, c.why);
      s += CHAIN([{ t: '解离', s: '分离细胞', c: ORANGE }, { t: '漂洗', s: '洗去药液', c: BLUE },
        { t: '染色', s: '染色体着色', c: PURPLE }, { t: '制片', s: '压片分散', c: GREEN }, { t: '镜检', s: '先低后高', c: TEAL }], k, 146);
      s += B(100, 196, 340, 32, '#fff8ea', ORANGE, 1.4, 5);
      s += T(270, 216, c.ex, ORANGE, 9.2, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['顺序不可颠倒', '解离 → 漂洗 → 染色 → 制片；解离后必须漂洗才可染色', ORANGE, 10],
        ['取材部位', '根尖分生区（细胞正方形、排列紧密）；装片制作后细胞已死亡固定', BLUE, 9.8],
        ['易错', '不能观察一个细胞连续分裂；视野中大多数细胞处于间期（间期时间最长）', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前步骤', c.name + '：' + c.ex], ['目的', c.why],
        ['流程', '解离 → 漂洗 → 染色 → 制片 → 镜检（先低倍后高倍）'],
        ['易错', '解离后细胞已死亡，不能看到动态分裂；多数细胞处于间期']]);
    }
  });

  /* s52 假说—演绎法与测交 */
  BI({
    id: 'bio-s52', title: '假说—演绎法与测交验证',
    match: ['假说演绎法', '测交', '演绎推理', '孟德尔方法'],
    formula: '假说—演绎法：观察现象提出问题 → 提出假说 → 演绎推理（预测测交结果）→ 实验验证 → 得出结论',
    hint: '调「研究步骤」，看孟德尔如何验证分离假说；易错：测交是让 F1 与隐性纯合子杂交，用于测定 F1 基因型与配子种类。',
    params: [{ key: 's', label: '研究步骤', min: 0, max: 4, step: 1, def: 2,
      display: function (v) { return ['观察现象', '提出假说', '演绎推理', '测交实验', '得出结论'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '观察现象', ex: 'F1 全为高茎；F2 高:矮 ≈ 3:1', key: '提出问题：为什么 F2 出现 3:1？' },
        { name: '提出假说', ex: '性状由成对遗传因子决定；F1 产生配子时成对因子分离，配子只含一个', key: '核心假说：成对遗传因子分离' },
        { name: '演绎推理', ex: '若假说成立，F1(Dd) × 矮茎(dd) 应得高:矮 = 1:1', key: '对测交结果作出预测' },
        { name: '测交实验', ex: '实际测得高茎 : 矮茎 ≈ 1 : 1，与预测一致', key: '实验验证假说' },
        { name: '得出结论', ex: '分离定律成立：形成配子时等位基因随同源染色体分离', key: '上升为遗传基本规律' }
      ][Math.round(clamp(v.s, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('孟德尔假说—演绎法：' + c.name, c.key);
      s += CHAIN([{ t: '观察现象', s: '3:1', c: GRAY }, { t: '提出假说', s: '因子分离', c: ORANGE },
        { t: '演绎推理', s: '预测1:1', c: BLUE }, { t: '测交验证', s: '实测1:1', c: GREEN }, { t: '得出结论', s: '分离定律', c: PURPLE }],
        Math.round(clamp(v.s, 0, 4)), 144);
      s += B(100, 196, 340, 32, '#fff8ea', ORANGE, 1.4, 5) + T(270, 216, c.ex, ORANGE, 9.2, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['测交用途', 'F1 与隐性纯合子杂交：测定 F1 基因型、配子种类与比例，验证分离/自由组合假说', ORANGE, 9.8],
        ['演绎与实验', '演绎推理是「若假说成立则应出现何种结果」的逻辑推导，测交是实际实验验证', BLUE, 9.8],
        ['易错', '孟德尔时代尚不知道基因与染色体；「演绎推理」不是实验，测交才是验证实验', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前步骤', c.name + '：' + c.ex], ['要点', c.key],
        ['一般流程', '观察现象→提出假说→演绎推理→实验验证→得出结论'],
        ['易错', '测交验证的是 F1 产生的配子类型与比例；演绎推理属于逻辑推导']]);
    }
  });

  /* s53 性状分离比模拟实验 */
  BI({
    id: 'bio-s53', title: '性状分离比的模拟实验',
    match: ['性状分离比模拟', '彩球', '雌雄配子随机结合', 'Dd', '3:1'],
    formula: '两个小桶分别代表雌雄生殖器官，桶内两种彩球（D、d）各占 1/2 代表配子；随机抓取组合模拟雌雄配子随机结合',
    hint: '调「抓取次数」，看组合比例趋近 1:2:1；易错：两桶彩球数可不等（雌雄配子数量本就不同），但每桶内 D:d 必须为 1:1。',
    params: [{ key: 'n', label: '模拟抓取次数', min: 20, max: 400, step: 20, def: 100 }],
    calc: function (v) {
      var dd = Math.round(v.n * 0.25), Dd = Math.round(v.n * 0.5), DD = v.n - dd - Dd;
      return { n: v.n, DD: DD, Dd: Dd, dd: dd, dom: DD + Dd };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('性状分离比模拟：随机抓取 ' + c.n + ' 次', 'DD ' + c.DD + ' : Dd ' + c.Dd + ' : dd ' + c.dd + ' → 显性:隐性 ≈ ' + c.dom + ':' + c.dd);
      var vals = [['DD', c.DD, ORANGE], ['Dd', c.Dd, GOLD], ['dd', c.dd, BLUE]];
      for (var i = 0; i < 3; i++) {
        var x = 66 + i * 148, h = Math.round(vals[i][1] / c.n * 130);
        s += B(x, 198 - h, 104, h, vals[i][2], 'none', 0, 3);
        s += T(x + 52, 198 - h - 8, vals[i][0] + ' ' + vals[i][1], vals[i][2], 10, 800, 'middle');
        s += T(x + 52, 216, Math.round(vals[i][1] / c.n * 100) + '%', vals[i][2], 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['模拟对应', '小桶=雌/雄生殖器官；彩球=配子（D:d=1:1）；每次抓 1 球组合=受精；抓后放回并摇匀', ORANGE, 9.6],
        ['统计规律', '抓取次数越多，DD:Dd:dd 越接近 1:2:1，显隐性状比越接近 3:1', BLUE, 9.8],
        ['易错', '两个小桶内彩球总数可以不同（雄配子远多于雌配子），但每桶 D 与 d 数量必须相等', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['抓取次数', c.n + ' 次 → DD ' + c.DD + '、Dd ' + c.Dd + '、dd ' + c.dd],
        ['表现型比', '显性约 ' + c.dom + ' : 隐性约 ' + c.dd],
        ['模拟规则', '每桶 D:d=1:1，随机抓取、抓后放回、多次重复'],
        ['易错', '桶间彩球总数可不同，桶内两种彩球必须相等；样本量越大越接近理论比']]);
    }
  });

  /* s54 伴X显性与伴Y遗传 */
  BI({
    id: 'bio-s54', title: '伴 X 显性遗传与伴 Y 遗传',
    match: ['伴X显性', '抗维生素D佝偻病', '伴Y遗传', '外耳道多毛', '伴性遗传特点'],
    formula: '伴 X 显性：女患者多于男患者，男患者的母亲和女儿必患病（代代相传）；伴 Y 遗传：只在男性中传递（父传子、子传孙）',
    hint: '切换遗传方式，看男女患病规律；易错：伴 X 显性「男病母女病」，伴 X 隐性「女病父子病」，不要混淆。',
    params: [{ key: 'k', label: '遗传方式', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['伴 X 显性（抗VD佝偻病）', '伴 Y 遗传（外耳道多毛）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['伴 X 显性遗传', '伴 Y 遗传'][k],
        rule: ['女性患者多于男性，代代相传；男患者的母亲、女儿必患病', '患者全为男性，父传子、子传孙，女性均正常不携带'][k],
        ex: ['抗维生素 D 佝偻病', '外耳道多毛症'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('伴性遗传对比：' + c.name, c.ex + '；' + c.rule);
      s += C(120, 126, 22, '#fdeaea', RED, 1.6) + T(120, 130, '父', RED, 10, 800, 'middle');
      s += C(400, 126, 22, '#dbeaff', BLUE, 1.6) + T(400, 130, '母', BLUE, 10, 800, 'middle');
      s += AR(146, 126, 370, 126, ORANGE, 2.2);
      if (k === 0) {
        s += C(270, 180, 22, '#ffe6c8', ORANGE, 2.2) + T(270, 184, '女儿必病', ORANGE, 9.5, 800, 'middle');
        s += AR(250, 148, 270, 160, ORANGE, 1.8) + AR(300, 190, 400, 148, ORANGE, 1.8, true);
      } else {
        s += C(270, 180, 22, '#ffe6c8', ORANGE, 2.2) + T(270, 184, '儿子必病', ORANGE, 9.5, 800, 'middle');
        s += AR(146, 146, 250, 175, ORANGE, 2) + T(200, 198, 'Y 染色体只传男', ORANGE, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['遗传规律', c.rule, ORANGE, 9.8],
        ['速记口诀', '伴 X 隐：女病父子病，男多于女、隔代交叉；伴 X 显：男病母女病，女多于男、代代相传；伴 Y：父传子', BLUE, 9.4],
        ['易错', '判断伴性遗传关键看「性状表现是否与性别相关联」，不能只看男女患者绝对人数', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['遗传方式', c.name + '（实例：' + c.ex + '）'], ['规律', c.rule],
        ['判读口诀', '伴X隐女病父子病；伴X显男病母女病；伴Y全男且父传子'],
        ['易错', '伴 X 显性男患者女儿必病；伴 X 隐性女患者父亲与儿子必病']]);
    }
  });

  /* s55 镰刀型细胞贫血症 */
  BI({
    id: 'bio-s55', title: '镰刀型细胞贫血症：基因→蛋白质→性状',
    match: ['镰刀型细胞贫血', '基因突变实例', '血红蛋白', '碱基替换'],
    formula: '血红蛋白基因一个碱基对 T—A 替换为 A—T → mRNA 密码子 GAA 变 GUA → 谷氨酸被缬氨酸替换 → 血红蛋白异常、红细胞呈镰刀状',
    hint: '调「突变阶段」，追溯从 DNA 碱基到红细胞形态的因果链；易错：这是碱基替换导致的单基因遗传病（常染色体隐性）。',
    params: [{ key: 's', label: '因果链环节', min: 0, max: 3, step: 1, def: 3,
      display: function (v) { return ['DNA 碱基替换', 'mRNA 密码子变化', '氨基酸替换', '红细胞镰刀化'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: 'DNA：T—A → A—T', ex: '编码链 …GAA… 变为 …GTA…', col: BLUE },
        { name: 'mRNA：GAA → GUA', ex: '转录后密码子由 GAA 变为 GUA', col: ORANGE },
        { name: '蛋白质：谷氨酸 → 缬氨酸', ex: '血红蛋白 β 链第 6 位氨基酸改变', col: PURPLE },
        { name: '性状：红细胞呈镰刀状', ex: '血红蛋白易聚集，红细胞变形、运氧能力下降并堵塞毛细血管', col: RED }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('镰刀型细胞贫血症的分子病因', c.name + '：' + c.ex);
      s += CHAIN([{ t: 'DNA 替换', s: 'T—A→A—T', c: BLUE }, { t: '密码子', s: 'GAA→GUA', c: ORANGE },
        { t: '氨基酸', s: '谷→缬', c: PURPLE }, { t: '红细胞', s: '镰刀状', c: RED }], k, 142);
      s += EL(150, 196, 34, 18, '#e6f2df', GREEN, 1.6) + T(150, 228, '正常（双凹圆盘）', GREEN, 9, 800, 'middle');
      s += AR(210, 196, 290, 196, ORANGE, 2.2);
      s += PATH('M 340 196 Q 360 170 390 186 Q 420 202 440 184 Q 425 210 390 206 Q 360 202 340 196 Z', '#fdeaea', RED, 1.8);
      s += T(390, 228, '镰刀状（缺氧时）', RED, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['归因链条', '基因突变（碱基替换）→ mRNA 密码子改变 → 氨基酸替换 → 蛋白质结构异常 → 性状改变', ORANGE, 9.6],
        ['遗传方式', '常染色体隐性遗传；杂合子（HbA/HbS）一般表现正常，在疟疾流行区有一定选择优势', BLUE, 9.6],
        ['易错', '一个碱基对替换即可改变蛋白质与性状，但并非所有碱基替换都改变氨基酸（密码子简并性）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前环节', c.name + '：' + c.ex],
        ['完整链条', 'DNA 碱基对替换 → 密码子 GAA→GUA → 谷氨酸→缬氨酸 → 血红蛋白异常 → 红细胞镰刀化'],
        ['遗传类型', '常染色体隐性单基因遗传病'],
        ['易错', '基因通过控制蛋白质结构直接控制性状；密码子简并性使部分突变不改变氨基酸']]);
    }
  });

  /* s56 ¹⁵N 同位素实验证明半保留复制 */
  BI({
    id: 'bio-s56', title: '¹⁵N 标记实验与半保留复制',
    match: ['梅塞尔森斯塔尔', '15N', '密度梯度离心', '半保留证明', 'DNA复制实验'],
    formula: '¹⁵N 标记 DNA 转入 ¹⁴N 培养基：复制 1 代全为中带（¹⁵N/¹⁴N），复制 2 代为 1/2 中带 + 1/2 轻带，排除全保留复制',
    hint: '调「复制代数」，看离心管中重带/中带/轻带比例；易错：第 1 代只有中带是区分半保留与全保留的关键证据。',
    params: [{ key: 'g', label: '在 ¹⁴N 中复制代数', min: 0, max: 3, step: 1, def: 1 }],
    calc: function (v) {
      var g = Math.round(clamp(v.g, 0, 3));
      return { g: g, heavy: g === 0 ? 100 : 0, mid: g === 0 ? 0 : Math.round(100 / Math.pow(2, g - 1)),
        light: g === 0 ? 0 : 100 - Math.round(100 / Math.pow(2, g - 1)) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('¹⁵N/¹⁴N 密度梯度离心：证明半保留复制', '复制 ' + c.g + ' 代 → 重带 ' + c.heavy + '% · 中带 ' + c.mid + '% · 轻带 ' + c.light + '%');
      s += PATH('M 150 74 L 150 202 Q 150 214 162 214 Q 174 214 174 202 L 174 74 Z', '#f7f9fc', BLUE, 1.6);
      var bands = [['重带 ¹⁵N/¹⁵N（下）', c.heavy, 190, '#8a6d3b'], ['中带 ¹⁵N/¹⁴N（中）', c.mid, 152, ORANGE], ['轻带 ¹⁴N/¹⁴N（上）', c.light, 114, GREEN]];
      bands.forEach(function (b) {
        if (b[1] > 0) {
          s += B(152, b[2], 20, 10, b[3], 'none', 0, 2);
          s += T(190, b[2] + 9, b[0] + '：' + b[1] + '%', b[3], 9.8, 800);
        }
      });
      s += T(162, 64, '离心管', BLUE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['实验设计', '先在含 ¹⁵NH₄Cl 培养基中培养多代使 DNA 全标记，再转入 ¹⁴N 培养基，按代取样密度梯度离心', ORANGE, 9.6],
        ['预期与结论', '第 0 代全重带；第 1 代全中带（排除全保留）；第 2 代中带:轻带=1:1，与半保留复制吻合', BLUE, 9.6],
        ['易错', '该实验用同位素示踪 + 密度梯度离心；中带 DNA 的一条链含 ¹⁵N、一条链含 ¹⁴N', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['复制代数', c.g + ' 代：重带 ' + c.heavy + '%、中带 ' + c.mid + '%、轻带 ' + c.light + '%'],
        ['方法', '¹⁵N 同位素标记 + 密度梯度离心'],
        ['关键证据', '第 1 代全为中带（排除全保留复制）；第 2 代中带与轻带各半'],
        ['易错', '半保留复制中第 1 代每个 DNA 都是 ¹⁵N/¹⁴N 杂合双链']]);
    }
  });

  /* s57 基因表达与性状控制 */
  BI({
    id: 'bio-s57', title: '基因控制性状的两条途径',
    match: ['基因控制性状途径', '控制酶', '控制结构蛋白', '间接控制', '直接控制'],
    formula: '间接控制：基因控制酶的合成→控制代谢过程→控制性状（白化病、豌豆粒形）；直接控制：基因控制结构蛋白结构直接控制性状（镰刀型贫血、囊性纤维化）',
    hint: '切换控制途径，看中间环节；易错：白化病是酪氨酸酶缺乏导致黑色素不能合成，属间接控制。',
    params: [{ key: 'k', label: '控制途径', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['间接（酶→代谢）', '直接（结构蛋白）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['间接控制（通过控制酶的合成）', '直接控制（通过控制结构蛋白）'][k],
        chain: ['基因 → 酶（酪氨酸酶）→ 代谢（黑色素合成）→ 性状（肤色）', '基因 → 结构蛋白（血红蛋白/CFTR）→ 细胞结构功能 → 性状'][k],
        ex: ['白化病、豌豆圆粒/皱粒（淀粉分支酶）', '镰刀型细胞贫血症、囊性纤维化'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('基因控制性状：' + c.name, c.chain);
      s += CHAIN(k === 0 ?
        [{ t: '基因', s: '', c: BLUE }, { t: '酶', s: '酪氨酸酶', c: ORANGE }, { t: '代谢', s: '黑色素合成', c: PURPLE }, { t: '性状', s: '白化/正常', c: GREEN }] :
        [{ t: '基因', s: '', c: BLUE }, { t: '结构蛋白', s: '血红蛋白', c: ORANGE }, { t: '细胞结构', s: '红细胞形态', c: PURPLE }, { t: '性状', s: '贫血', c: RED }],
        3, 146);
      s += NOTE(36, 240, 468, 70, [
        ['实例', c.ex, ORANGE, 10.2],
        ['共同前提', '基因通过转录、翻译控制蛋白质合成；性状还受环境影响（表现型＝基因型＋环境）', BLUE, 9.8],
        ['易错', '豌豆皱粒是淀粉分支酶基因异常导致淀粉少、蔗糖多、种子失水皱缩，属间接控制', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['控制途径', c.name], ['链条', c.chain], ['实例', c.ex],
        ['易错', '区分「酶→代谢」（间接）与「结构蛋白」（直接）；白化病与豌豆粒形属间接控制']]);
    }
  });

  /* s58 表观遗传 */
  BI({
    id: 'bio-s58', title: '表观遗传：DNA 甲基化与组蛋白修饰',
    match: ['表观遗传', 'DNA甲基化', '组蛋白修饰', '基因表达调控', '柳穿鱼'],
    formula: '表观遗传指基因的碱基序列不变，但 DNA 甲基化或组蛋白修饰等使基因表达发生可遗传变化的现象',
    hint: '调「甲基化程度」，看基因表达被抑制；易错：表观遗传不改变 DNA 碱基序列，但改变的表达状态可遗传给后代。',
    params: [{ key: 'm', label: '启动子甲基化程度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { m: v.m, expr: 100 - v.m, state: v.m >= 60 ? '转录明显受抑制（基因沉默）' : v.m >= 20 ? '表达减弱' : '正常表达' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('表观遗传：碱基序列不变，表达水平改变', '甲基化 ' + c.m + '% → 基因表达约 ' + c.expr + '%（' + c.state + '）');
      s += L(60, 120, 470, 120, BLUE, 3.2) + L(60, 152, 470, 152, BLUE, 3.2);
      s += T(60, 104, 'DNA 双链（碱基序列未变）', BLUE, 9.5, 800);
      var nMe = Math.round(c.m / 10);
      for (var i = 0; i < nMe; i++) s += C(100 + i * 36, 120, 7, '#ffe6c8', ORANGE, 1.4);
      s += T(270, 182, '甲基基团（—CH₃）结合于启动子区域', ORANGE, 9.5, 800, 'middle');
      s += B(60, 196, 420, 26, '#f7f9fc', '#c3cad6', 1, 5) + B(63, 199, Math.round(414 * c.expr / 100), 20, '#d8efd2', 'none', 0, 3);
      s += T(270, 213, '基因表达量约 ' + c.expr + '%', GREEN, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['机制', 'DNA 甲基化、组蛋白修饰、非编码 RNA 等影响基因转录，不改变 DNA 碱基序列', ORANGE, 9.8],
        ['特点', '可遗传（通过细胞分裂或配子传递），可受环境影响，部分可逆', BLUE, 9.8],
        ['实例与易错', '柳穿鱼花形、小鼠毛色（Avy 基因）；表观遗传仍遵循中心法则，不等于基因突变', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['甲基化程度', c.m + '% → 表达约 ' + c.expr + '%（' + c.state + '）'],
        ['定义', '碱基序列不变而基因表达发生可遗传变化'],
        ['机制', 'DNA 甲基化、组蛋白修饰等'],
        ['易错', '表观遗传不改变碱基序列，与基因突变本质不同']]);
    }
  });

  /* s59 低温诱导染色体加倍实验 */
  BI({
    id: 'bio-s59', title: '低温诱导植物细胞染色体数目变化',
    match: ['低温诱导', '染色体加倍', '卡诺氏液', '秋水仙素', '多倍体实验'],
    formula: '低温（4℃）或秋水仙素抑制纺锤体形成，染色体复制后不能移向两极，导致细胞内染色体数目加倍',
    hint: '调「处理阶段」，看纺锤体受抑与染色体加倍；易错：低温作用于有丝分裂前期（纺锤体形成期），并非抑制 DNA 复制。',
    params: [{ key: 's', label: '实验与分析阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['低温培养', '固定与冲洗', '制片观察', '结果分析'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '低温培养（4℃ 36 h）', ex: '洋葱根尖长出约 1 cm 时转入低温', why: '抑制纺锤体形成' },
        { name: '卡诺氏液固定 + 95% 酒精冲洗', ex: '固定细胞形态后冲洗 2 次', why: '保持染色体形态，洗去固定液' },
        { name: '解离→漂洗→染色→制片', ex: '与观察有丝分裂装片步骤相同', why: '使细胞分散并染出染色体' },
        { name: '镜检分析', ex: '视野中既有正常二倍体细胞，也有染色体加倍细胞', why: '并非所有细胞都处于分裂前期' }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('低温诱导染色体加倍：' + c.name, c.why);
      s += CHAIN([{ t: '低温培养', s: '4℃ 36h', c: BLUE }, { t: '卡诺固定', s: '酒精冲洗', c: ORANGE },
        { t: '制片', s: '解离漂洗染色', c: PURPLE }, { t: '镜检', s: '找加倍细胞', c: GREEN }], k, 144);
      if (k >= 3) {
        s += C(160, 198, 16, '#f7f9fc', BLUE, 1.6) + T(160, 224, '正常 2n', BLUE, 9, 800, 'middle');
        s += AR(220, 198, 290, 198, ORANGE, 2.2);
        s += C(350, 198, 16, '#ffe6c8', RED, 2) + T(350, 224, '加倍 4n', RED, 9, 800, 'middle');
      } else s += B(120, 194, 300, 30, '#fff8ea', ORANGE, 1.4, 5) + T(270, 213, c.ex, ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['原理', '低温/秋水仙素在有丝分裂前期抑制纺锤体形成，染色体复制后不能平均移向两极→数目加倍', ORANGE, 9.6],
        ['步骤要点', '低温培养 → 卡诺氏液固定 → 95% 酒精冲洗 → 解离漂洗染色制片 → 镜检', BLUE, 9.6],
        ['易错', '不是抑制 DNA 复制；显微镜下并非所有细胞染色体都加倍（只有处理时正处于分裂期的细胞才可能加倍）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex], ['目的/原理', c.why],
        ['步骤', '低温培养→卡诺固定→酒精冲洗→解离漂洗染色制片→镜检'],
        ['易错', '作用时期是有丝分裂前期（抑制纺锤体），不是抑制 DNA 复制']]);
    }
  });

  /* s60 单倍体育种与多倍体育种 */
  BI({
    id: 'bio-s60', title: '单倍体育种与多倍体育种比较',
    match: ['单倍体育种', '多倍体育种', '花药离体培养', '秋水仙素', '无籽西瓜'],
    formula: '单倍体育种：花药离体培养得单倍体→秋水仙素加倍，明显缩短育种年限；多倍体育种：秋水仙素处理萌发种子/幼苗得多倍体，果实大、营养多',
    hint: '切换育种方式，看步骤与优势；易错：单倍体植株高度不育，必须经染色体加倍才得到可育纯合子。',
    params: [{ key: 'k', label: '育种方式', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['单倍体育种', '多倍体育种'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['单倍体育种', '多倍体育种'][k],
        steps: ['杂交 → 花药离体培养得单倍体幼苗 → 秋水仙素处理使染色体加倍 → 筛选纯合可育植株',
          '秋水仙素处理萌发种子或幼苗 → 获得多倍体（如三倍体无籽西瓜、八倍体小黑麦）'][k],
        adv: ['明显缩短育种年限（后代均为纯合子，性状稳定不再分离）', '茎秆粗壮、叶片果实种子大、糖类蛋白质等营养物质含量高'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD(c.name + '：' + c.adv);
      s += CHAIN(k === 0 ?
        [{ t: '杂交', s: 'F1', c: BLUE }, { t: '花药离体培养', s: '单倍体', c: ORANGE },
          { t: '秋水仙素', s: '加倍', c: PURPLE }, { t: '纯合二倍体', s: '可育', c: GREEN }] :
        [{ t: '二倍体', s: '萌发种子', c: BLUE }, { t: '秋水仙素', s: '抑制纺锤体', c: ORANGE },
          { t: '四倍体', s: '与二倍体杂交', c: PURPLE }, { t: '三倍体无籽', s: '联会紊乱', c: GREEN }],
        3, 144);
      s += NOTE(36, 240, 468, 70, [
        ['操作步骤', c.steps, ORANGE, 9.8],
        ['关键试剂', '秋水仙素作用于有丝分裂前期，抑制纺锤体形成使染色体数目加倍', BLUE, 9.8],
        ['易错', '单倍体高度不育（减数分裂联会紊乱），加倍后成为纯合二倍体；三倍体无籽是联会紊乱不能形成正常配子', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['育种方式', c.name], ['步骤', c.steps], ['优点', c.adv],
        ['易错', '花药离体培养利用植物细胞全能性；秋水仙素抑制纺锤体而非抑制 DNA 复制']]);
    }
  });

  /* s61 协同进化与生物多样性形成 */
  BI({
    id: 'bio-s61', title: '协同进化与生物多样性的形成',
    match: ['协同进化', '共同进化', '生物多样性形成', '猎豹羚羊', '兰花蛾'],
    formula: '不同物种之间、生物与无机环境之间在相互影响中不断进化和发展，即协同进化；长期协同进化形成生物多样性',
    hint: '切换协同关系，看相互选择；易错：协同进化不是「一方进化适应另一方」，而是相互选择、共同改变。',
    params: [{ key: 'k', label: '协同进化实例', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['猎豹与羚羊', '兰花与传粉蛾', '生物与无机环境'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '捕食者与被捕食者', ex: '猎豹奔跑更快 ↔ 羚羊更敏捷；「精明的捕食者」不捕食殆尽', a: '猎豹', b: '羚羊', col: ORANGE },
        { name: '互利共生', ex: '长距兰花 ↔ 长口器传粉蛾，花距与口器相互适应', a: '兰花', b: '传粉蛾', col: PURPLE },
        { name: '生物与无机环境', ex: '光合生物产生 O₂ 改变大气 → 好氧生物出现；臭氧层形成利于陆生生物', a: '生物', b: '无机环境', col: BLUE }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('协同进化：' + c.name, c.ex);
      s += B(50, 88, 170, 82, '#f2f9f2', GREEN, 1.8, 8) + T(135, 132, c.a, GREEN, 12, 800, 'middle');
      s += B(320, 88, 170, 82, '#dbeaff', BLUE, 1.8, 8) + T(405, 132, c.b, BLUE, 12, 800, 'middle');
      s += AR(224, 114, 316, 114, ORANGE, 2.6) + AR(316, 146, 224, 146, RED, 2.6);
      s += T(270, 104, '相互选择', ORANGE, 9, 800, 'middle') + T(270, 166, '共同改变', RED, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['概念', '不同物种之间、生物与无机环境之间在相互影响中不断进化和发展', ORANGE, 10],
        ['结果', '长期协同进化形成基因多样性、物种多样性和生态系统多样性', BLUE, 10],
        ['易错', '协同进化是双向相互选择，不是单向适应；捕食者往往捕食数量多的物种，利于增加物种多样性', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['协同关系', c.name + '：' + c.ex],
        ['定义', '不同物种之间、生物与无机环境之间在相互影响中不断进化和发展'],
        ['意义', '生物多样性是协同进化的结果'],
        ['易错', '协同进化是相互的；捕食者存在通常有利于提高生态系统物种多样性']]);
    }
  });

  /* s62 隔离与物种形成 */
  BI({
    id: 'bio-s62', title: '隔离与物种形成',
    match: ['地理隔离', '生殖隔离', '物种形成', '加拉帕戈斯地雀', '渐变式'],
    formula: '地理隔离使种群基因交流受阻，突变、选择、漂变使基因频率分化，最终出现生殖隔离（新物种形成的标志）',
    hint: '调「分化阶段」，看从地理隔离到生殖隔离；易错：地理隔离不一定导致新物种，生殖隔离才是新物种形成的标志。',
    params: [{ key: 's', label: '物种形成阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['同一物种', '地理隔离', '基因频率分化', '生殖隔离（新物种）'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '同一物种', ex: '种群间可自由交配并产生可育后代', key: '基因交流畅通' },
        { name: '地理隔离', ex: '河流、山脉、海峡阻断基因交流（如地雀分布在不同岛屿）', key: '突变、选择、漂变独立进行' },
        { name: '基因频率分化', ex: '不同环境定向选择，种群基因库差异积累', key: '性状与适应差异加大' },
        { name: '生殖隔离', ex: '再相遇时不能交配或后代不可育，形成不同物种', key: '新物种形成的标志' }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('物种形成：' + c.name, c.key);
      s += B(36, 76, 468, 144, '#f7f9fc', '#c3cad6', 1.2, 5);
      s += L(270, 76, 270, 220, BROWN, k >= 1 ? 5 : 1, k >= 1 ? false : true);
      s += C(150, 148, 26, '#e6f2df', GREEN, 1.8) + T(150, 152, '种群 A', GREEN, 9.5, 800, 'middle');
      s += C(390, 148, 26, k === 3 ? '#ffe6c8' : '#dbeaff', k === 3 ? ORANGE : BLUE, 1.8) + T(390, 152, k === 3 ? '新物种 B' : '种群 B', k === 3 ? ORANGE : BLUE, 9.5, 800, 'middle');
      if (k === 0) s += AR(180, 148, 360, 148, ORANGE, 2.2) + T(270, 134, '基因交流', ORANGE, 9, 800, 'middle');
      if (k >= 2) s += T(150, 196, '基因频率 ' + (50 + k * 12) + '%', GREEN, 9, 800, 'middle') +
        T(390, 196, '基因频率 ' + (50 + k * 12) + '%', ORANGE, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['三个环节', '突变和基因重组（原材料）、自然选择（定向改变基因频率）、隔离（物种形成必要条件）', ORANGE, 9.6],
        ['两种隔离', '地理隔离：空间阻隔、基因不能交流；生殖隔离：不能交配或后代不可育', BLUE, 9.8],
        ['易错', '地理隔离不一定产生新物种；生殖隔离是新物种形成的标志；多倍体形成可不经过地理隔离（爆发式）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['分化阶段', c.name + '：' + c.ex], ['要点', c.key],
        ['物种形成环节', '突变与基因重组、自然选择、隔离'],
        ['易错', '生殖隔离是新物种形成的标志；地理隔离是常见途径但非唯一途径']]);
    }
  });

  /* s63 基因频率与哈代—温伯格平衡 */
  BI({
    id: 'bio-s63', title: '基因频率与哈代—温伯格平衡',
    match: ['基因频率', '基因型频率', '哈代温伯格', '遗传平衡', 'A基因频率'],
    formula: 'p(A)+q(a)=1；理想种群中 p²(AA)+2pq(Aa)+q²(aa)=1；基因频率改变即意味着生物发生进化',
    hint: '调「A 基因频率 p」，看三种基因型频率变化；易错：遗传平衡需种群大、随机交配、无突变/迁移/选择。',
    params: [{ key: 'p', label: 'A 基因频率 p', min: 0.1, max: 0.9, step: 0.1, def: 0.6 }],
    calc: function (v) {
      var p = v.p, q = 1 - p;
      return { p: p, q: q, AA: Math.round(p * p * 100), Aa: Math.round(2 * p * q * 100), aa: Math.round(q * q * 100) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('哈代—温伯格平衡：p² + 2pq + q² = 1', 'p(A)=' + n(c.p, 1) + '，q(a)=' + n(c.q, 1));
      var bars = [['AA = p²', c.AA, BLUE], ['Aa = 2pq', c.Aa, ORANGE], ['aa = q²', c.aa, GREEN]];
      for (var i = 0; i < 3; i++) {
        var x = 70 + i * 145, h = Math.round(bars[i][1] / 100 * 126);
        s += B(x, 202 - h, 110, h, bars[i][2], 'none', 0, 3);
        s += T(x + 55, 202 - h - 8, bars[i][0] + ' ' + bars[i][1] + '%', bars[i][2], 9.5, 800, 'middle');
        s += T(x + 55, 220, '频率 ' + bars[i][1] + '%', bars[i][2], 9, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['计算公式', 'A 基因频率 = (2×AA + Aa) / (2×总个体数)；理想条件下基因型频率 p² : 2pq : q²', ORANGE, 9.6],
        ['进化判断', '种群基因频率发生改变即生物发生进化；自然选择、突变、迁移、遗传漂变均可改变基因频率', BLUE, 9.6],
        ['易错', '遗传平衡成立条件：种群足够大、随机交配、无突变、无迁移、无自然选择；满足时基因频率世代不变', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['基因频率', 'p(A)=' + n(c.p, 1) + '，q(a)=' + n(c.q, 1)],
        ['基因型频率', 'AA ' + c.AA + '%、Aa ' + c.Aa + '%、aa ' + c.aa + '%'],
        ['进化实质', '种群基因频率发生定向改变'],
        ['易错', '哈代—温伯格平衡是理想模型，需随机交配且无突变/迁移/选择/漂变']]);
    }
  });

  /* s64 内环境与稳态 */
  BI({
    id: 'bio-s64', title: '内环境组成与稳态',
    match: ['内环境', '血浆', '组织液', '淋巴液', '稳态'],
    formula: '内环境（细胞外液）包括血浆、组织液和淋巴液等，是细胞直接生活的环境；稳态是理化性质相对稳定的动态平衡',
    hint: '调「物质交换方向」，看血浆↔组织液↔细胞内液与淋巴回流；易错：内环境不包括细胞内液，消化道/呼吸道不属于内环境。',
    params: [{ key: 'k', label: '观察交换路径', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['总体关系', '血浆→组织液', '组织液→淋巴→血浆', '细胞与内环境'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '内环境三种成分', ex: '血浆、组织液、淋巴液共同构成细胞外液（内环境）', col: BLUE },
        { name: '血浆 ⇄ 组织液', ex: '除大分子蛋白质外，水和物质可通过毛细血管壁双向交换', col: ORANGE },
        { name: '组织液 → 淋巴液 → 血浆', ex: '部分组织液进入毛细淋巴管形成淋巴液，经淋巴循环回流入血浆（单向）', col: GREEN },
        { name: '细胞 ⇄ 内环境', ex: '细胞通过内环境获取营养与 O₂，排出代谢废物与 CO₂', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('内环境：' + c.name, c.ex);
      s += B(40, 76, 140, 60, '#fdeaea', RED, 1.6, 8) + T(110, 112, '血浆', RED, 11, 800, 'middle');
      s += B(200, 76, 140, 60, '#dbeaff', BLUE, 1.6, 8) + T(270, 112, '组织液', BLUE, 11, 800, 'middle');
      s += B(360, 76, 140, 60, '#e6f2df', GREEN, 1.6, 8) + T(430, 112, '淋巴液', GREEN, 11, 800, 'middle');
      s += B(200, 166, 140, 46, '#e8e1ff', PURPLE, 1.6, 8) + T(270, 194, '组织细胞（细胞内液）', PURPLE, 9.5, 800, 'middle');
      s += AR(182, 102, 198, 102, ORANGE, k === 1 ? 2.8 : 1.8) + AR(198, 118, 182, 118, ORANGE, k === 1 ? 2.8 : 1.8);
      s += AR(342, 100, 358, 100, GREEN, k === 2 ? 2.8 : 1.8);
      s += AR(430, 140, 110, 140, GREEN, k === 2 ? 2.8 : 1.8);
      s += AR(270, 138, 270, 162, PURPLE, k === 3 ? 2.8 : 1.8) + AR(270, 164, 270, 140, PURPLE, k === 3 ? 2.8 : 1.8);
      s += NOTE(36, 240, 468, 70, [
        ['稳态内容', '温度、pH、渗透压、血糖、O₂/CO₂ 等理化性质保持相对稳定（动态平衡）', ORANGE, 9.8],
        ['调节机制', '目前普遍认为：神经—体液—免疫调节网络是机体维持稳态的主要机制', BLUE, 9.8],
        ['易错', '消化道、呼吸道、膀胱、汗腺导管内的液体不属于内环境；血红蛋白在红细胞内不属于内环境成分', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['观察路径', c.name + '：' + c.ex],
        ['内环境组成', '血浆、组织液、淋巴液（细胞外液）'],
        ['稳态', '理化性质相对稳定的动态平衡；调节机制为神经—体液—免疫调节网络'],
        ['易错', '淋巴循环是单向的（组织液→淋巴→血浆）；细胞内液不属于内环境']]);
    }
  });

  /* s65 兴奋在神经纤维上的传导 */
  BI({
    id: 'bio-s65', title: '兴奋在神经纤维上的传导',
    match: ['静息电位', '动作电位', '神经纤维', '局部电流', 'Na+内流'],
    formula: '静息时 K⁺ 外流形成外正内负；受刺激时 Na⁺ 内流形成外负内正的动作电位，兴奋部位与未兴奋部位间形成局部电流而传导',
    hint: '调「兴奋位置」，看膜内外电荷分布与局部电流方向；易错：离体神经纤维上兴奋双向传导，膜内电流方向与兴奋传导方向一致。',
    params: [{ key: 'x', label: '兴奋部位位置', min: 20, max: 80, step: 10, def: 50 }],
    calc: function (v) {
      return { x: v.x, inNa: 'Na⁺ 内流 → 内正外负', restK: 'K⁺ 外流 → 内负外正',
        dir: '离体神经纤维：向两侧双向传导' };
    },
    draw: function (v) {
      var c = this.calc(v), x = 40 + c.x * 4.2, s = HEAD('兴奋在神经纤维上的传导', c.dir);
      s += B(36, 110, 468, 40, '#fff8ea', ORANGE, 1.6, 4);
      s += L(36, 130, 504, 130, BLUE, 2.6);
      for (var i = 0; i < 22; i++) {
        var px = 48 + i * 21, excited = Math.abs(px - x) < 34;
        s += T(px, 104, excited ? '−' : '+', excited ? RED : BLUE, 12, 800, 'middle');
        s += T(px, 166, excited ? '+' : '−', excited ? RED : BLUE, 12, 800, 'middle');
      }
      s += AR(x - 20, 148, x - 90, 148, ORANGE, 2.4) + AR(x + 20, 148, x + 90, 148, ORANGE, 2.4);
      s += T(270, 192, '兴奋区：' + c.inNa + '；两侧静息区：' + c.restK, ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['电位变化', '静息电位（外正内负，K⁺ 外流）→ 动作电位（外负内正，Na⁺ 内流）→ 恢复静息（Na⁺-K⁺ 泵）', ORANGE, 9.6],
        ['传导方向', '离体神经纤维受中部刺激双向传导；在完整反射弧中因突触单向传递而表现为单向', BLUE, 9.6],
        ['易错', '膜内局部电流方向＝兴奋传导方向；膜外局部电流方向相反；兴奋传导不消耗神经元之间的递质', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['兴奋位置', '神经纤维 ' + c.x + '% 处：' + c.inNa],
        ['静息状态', c.restK],
        ['传导', c.dir + '，依靠局部电流'],
        ['易错', 'Na⁺ 内流形成动作电位（协助扩散）；恢复静息时 K⁺ 外流与钠钾泵耗能']]);
    }
  });

  /* s66 突触与兴奋传递 */
  BI({
    id: 'bio-s66', title: '突触结构与兴奋的单向传递',
    match: ['突触', '神经递质', '突触前膜', '突触后膜', '单向传递'],
    formula: '兴奋到达突触前膜 → Ca²⁺ 内流 → 突触小泡以胞吐释放神经递质 → 扩散通过突触间隙 → 与突触后膜受体结合 → 引发兴奋或抑制',
    hint: '调「递质类型」，看兴奋性/抑制性效应；易错：突触处单向传递是因为递质只由前膜释放、受体只位于后膜。',
    params: [{ key: 'k', label: '神经递质类型', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['兴奋性递质', '抑制性递质'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['兴奋性递质（如乙酰胆碱）', '抑制性递质（如 GABA）'][k],
        ion: ['Na⁺ 内流 → 突触后膜产生动作电位（兴奋）', 'Cl⁻ 内流 → 突触后膜更难兴奋（抑制）'][k],
        dir: '单向：突触前膜 → 突触间隙 → 突触后膜' };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('突触：' + c.name, c.ion);
      s += PATH('M 60 84 L 220 84 Q 244 84 244 112 L 244 152 Q 244 174 220 174 L 60 174 Z', '#f7f9fc', BLUE, 2);
      for (var i = 0; i < 4; i++) s += C(186 + (i % 2) * 32, 116 + Math.floor(i / 2) * 30, 10, '#ffe6c8', ORANGE, 1.3);
      s += L(252, 84, 252, 174, RED, 2.6, true);
      s += L(260, 84, 260, 174, GREEN, 2.6, true);
      s += T(248, 72, '突触前膜', BLUE, 9, 800, 'middle') + T(300, 72, '突触后膜', GREEN, 9, 800, 'middle');
      s += AR(90, 130, 210, 130, ORANGE, 2.4);
      for (var j = 0; j < 4; j++) s += C(274 + j * 16, 122 + (j % 2) * 14, 3.5, k === 0 ? ORANGE : PURPLE, 'none', 0);
      s += AR(270, 132, 380, 132, k === 0 ? ORANGE : PURPLE, 2.4);
      s += B(384, 104, 110, 56, k === 0 ? '#ffe6c8' : '#e8e1ff', k === 0 ? ORANGE : PURPLE, 1.6, 6);
      s += T(439, 136, k === 0 ? '兴奋' : '抑制', k === 0 ? ORANGE : PURPLE, 11, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['传递方向', c.dir + '，耗时较长（突触延搁）', ORANGE, 9.8],
        ['信号转换', '电信号（轴突）→ 化学信号（递质）→ 电信号（突触后膜）；递质释放为胞吐，耗能', BLUE, 9.8],
        ['易错', '递质发挥作用后被酶分解或回收，避免持续作用；突触后膜受体具特异性', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['递质类型', c.name], ['突触后效应', c.ion], ['传递方向', c.dir],
        ['易错', '单向传递的原因是神经递质只由突触前膜释放、特异性受体只分布在突触后膜']]);
    }
  });

  /* s67 反射与反射弧 */
  BI({
    id: 'bio-s67', title: '反射弧结构与反射类型',
    match: ['反射弧', '感受器', '效应器', '非条件反射', '条件反射'],
    formula: '反射弧由感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器五部分组成，反射活动需完整反射弧',
    hint: '调「反射类型」，看非条件反射与条件反射的区别；易错：反射必须有神经系统参与，单细胞生物无反射；反射弧不完整则无反射但可能有感觉。',
    params: [{ key: 'k', label: '反射类型', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['非条件反射（缩手）', '条件反射（望梅止渴）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['非条件反射', '条件反射'][k],
        center: ['脊髓等低级中枢即可完成（先天）', '需要大脑皮层参与（后天学习建立）'][k],
        ex: ['缩手反射、膝跳反射、眨眼反射、排尿反射', '望梅止渴、谈虎色变、铃声引起唾液分泌'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('反射弧：' + c.name + '（' + c.center + '）', c.ex);
      s += CHAIN([{ t: '感受器', s: '感受刺激', c: ORANGE }, { t: '传入神经', s: '→中枢', c: BLUE },
        { t: '神经中枢', s: k === 0 ? '脊髓' : '大脑皮层', c: PURPLE }, { t: '传出神经', s: '→效应器', c: BLUE },
        { t: '效应器', s: '作出反应', c: GREEN }], 2, 142);
      s += NOTE(36, 240, 468, 70, [
        ['五环节', '感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器（传出神经末梢及其支配的肌肉或腺体）', ORANGE, 9.6],
        ['类型区别', '非条件反射先天、中枢可在脊髓；条件反射是后天建立的暂时性神经联系，需大脑皮层参与，可消退', BLUE, 9.6],
        ['易错', '反射弧某环节受损则不能完成反射；若传入神经受损既无感觉也无反应，若传出神经受损有感觉无反应', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['反射类型', c.name + '：' + c.center + '；例：' + c.ex],
        ['反射弧组成', '感受器、传入神经、神经中枢、传出神经、效应器'],
        ['条件反射', '后天建立，需大脑皮层参与，可提高动物适应复杂环境的能力'],
        ['易错', '反射需完整反射弧与神经系统参与；直接刺激传出神经引起反应不属于反射']]);
    }
  });

  /* s68 神经系统分级调节与人脑功能 */
  BI({
    id: 'bio-s68', title: '神经系统分级调节与人脑高级功能',
    match: ['分级调节', '大脑皮层', '小脑', '脑干', '脊髓', '言语区'],
    formula: '脊髓等低级中枢受脑中相应高级中枢调控；大脑皮层是最高级中枢，具有语言、学习、记忆、思维等高级功能',
    hint: '切换神经中枢，看功能分工；易错：排尿反射中枢在脊髓，但受大脑皮层调控（憋尿体现分级调节）。',
    params: [{ key: 'k', label: '神经中枢', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['大脑皮层', '小脑', '脑干', '脊髓'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '大脑皮层', ex: '最高级中枢：感觉、运动、语言（S/W/V/A 区）、学习记忆、情绪与思维', col: PURPLE },
        { name: '小脑', ex: '协调运动、维持身体平衡', col: ORANGE },
        { name: '脑干', ex: '调节呼吸、心血管运动等维持生命必要的中枢', col: RED },
        { name: '脊髓', ex: '低级中枢：排尿、排便、膝跳、缩手反射；并受大脑皮层分级调控', col: BLUE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('神经系统分级调节：' + c.name, c.ex);
      s += PATH('M 175 84 Q 250 66 325 84 L 338 126 Q 330 156 300 160 L 290 216 L 210 216 L 200 160 Q 170 156 162 126 Z', '#f7f9fc', GRAY, 1.8);
      s += EL(250, 108, 62, 32, k === 0 ? '#e8e1ff' : '#eef1f6', k === 0 ? PURPLE : GRAY, 1.8) + T(250, 112, '大脑皮层', k === 0 ? PURPLE : GRAY, 9.5, 800, 'middle');
      s += EL(250, 156, 36, 16, k === 1 ? '#ffe6c8' : '#eef1f6', k === 1 ? ORANGE : GRAY, 1.6) + T(250, 160, '小脑', k === 1 ? ORANGE : GRAY, 8.8, 800, 'middle');
      s += B(236, 174, 28, 24, k === 2 ? '#fdeaea' : '#eef1f6', k === 2 ? RED : GRAY, 1.4, 3) + T(250, 190, '脑干', k === 2 ? RED : GRAY, 8, 800, 'middle');
      s += L(250, 198, 250, 224, k === 3 ? BLUE : GRAY, 4);
      s += T(250, 232, '脊髓', k === 3 ? BLUE : GRAY, 9, 800, 'middle');
      s += AR(340, 110, 410, 110, PURPLE, 2) + T(410, 114, c.name, c.col, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['分级调节', '位于脊髓的低级中枢受脑中相应高级中枢调控（如大脑皮层可有意识控制排尿）', ORANGE, 9.8],
        ['人脑高级功能', '语言（S 区说话、W 区书写、V 区阅读、A 区听懂）、学习、记忆、情绪与思维', BLUE, 9.6],
        ['易错', 'S 区受损不能讲话但能听懂（运动性失语症）；H/A 区受损听不懂话；脑干含呼吸中枢，损伤可危及生命', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前中枢', c.name + '：' + c.ex],
        ['分级调节', '大脑皮层（最高级）→ 脑干/小脑 → 脊髓（低级中枢）'],
        ['言语区', 'S 说话、W 书写、V 阅读、A/H 听懂'],
        ['易错', '排尿反射中枢在脊髓，受大脑皮层控制；呼吸中枢在脑干']]);
    }
  });

  /* s69 自主神经系统 */
  BI({
    id: 'bio-s69', title: '自主神经系统：交感与副交感',
    match: ['自主神经', '交感神经', '副交感神经', '心跳加快', '战斗或逃跑'],
    formula: '自主神经系统包括交感神经和副交感神经，两者对同一器官作用通常相反，使机体精确适应环境；均受大脑皮层等高级中枢调控',
    hint: '切换兴奋状态，看心率、瞳孔、胃肠蠕动变化；易错：自主神经「不受意识支配」不等于完全不受高级中枢调控。',
    params: [{ key: 'k', label: '兴奋的神经', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['交感神经（紧张/运动）', '副交感神经（安静/进食）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['交感神经', '副交感神经'][k],
        heart: ['心跳加快、血压升高', '心跳减慢、血压降低'][k],
        pupil: ['瞳孔扩张', '瞳孔收缩'][k], gut: ['胃肠蠕动减弱、消化腺分泌减少', '胃肠蠕动增强、消化液分泌增加'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('自主神经调节：' + c.name + '占优势', c.heart);
      var organs = [['心脏', c.heart], ['瞳孔', c.pupil], ['胃肠', c.gut]];
      for (var i = 0; i < 3; i++) {
        var x = 46 + i * 152;
        s += FBOX(x, 84, 138, 108, organs[i][0], '', k === 0 ? ORANGE : GREEN, true);
        s += T(x + 69, 146, organs[i][1].slice(0, 12), k === 0 ? ORANGE : GREEN, 8.8, 800, 'middle');
        s += T(x + 69, 164, organs[i][1].slice(12), k === 0 ? ORANGE : GREEN, 8.8, 800, 'middle');
      }
      s += B(120, 202, 300, 26, '#f7f9fc', BLUE, 1.2, 5) + T(270, 219, '高级中枢（下丘脑、大脑皮层）统筹调控', BLUE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['作用特点', '交感和副交感对同一器官作用通常相反（拮抗），共同维持内环境稳态', ORANGE, 9.8],
        ['功能意义', '交感使机体迅速应对紧急/运动状态；副交感利于安静、消化与能量储备', BLUE, 9.8],
        ['易错', '自主神经包括交感与副交感，属传出神经；虽不受意识随意控制，但受下丘脑与大脑皮层调控', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['优势神经', c.name], ['心脏', c.heart], ['瞳孔', c.pupil], ['胃肠', c.gut],
        ['易错', '交感和副交感作用通常相反；受高级中枢调控，不完全独立于意识之外']]);
    }
  });

  /* s70 甲状腺激素分级调节与反馈 */
  BI({
    id: 'bio-s70', title: '甲状腺激素的分级调节与负反馈',
    match: ['甲状腺激素', '分级调节', '负反馈', '促甲状腺激素', 'TRH', 'TSH'],
    formula: '下丘脑分泌 TRH → 垂体分泌 TSH → 甲状腺分泌甲状腺激素；甲状腺激素过量时负反馈抑制下丘脑和垂体',
    hint: '调「甲状腺激素水平」，看负反馈抑制强度；易错：分级调节是「下丘脑→垂体→腺体」，反馈是靶激素反过来抑制上级。',
    params: [{ key: 'h', label: '甲状腺激素水平', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { h: v.h, fb: Math.round(v.h * 0.8), trh: v.h >= 80 ? '明显抑制' : v.h >= 40 ? '适度分泌' : '分泌增强',
        state: v.h >= 80 ? '甲亢倾向：反馈抑制强' : v.h <= 20 ? '激素不足：上级分泌增强' : '动态平衡' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('甲状腺激素：分级调节 + 负反馈', '激素水平 ' + c.h + '% → 负反馈抑制 ' + c.fb + '%（' + c.state + '）');
      s += FBOX(46, 78, 132, 54, '下丘脑', 'TRH', PURPLE, false);
      s += FBOX(204, 78, 132, 54, '垂体', 'TSH', BLUE, false);
      s += FBOX(362, 78, 132, 54, '甲状腺', 'TH', ORANGE, true);
      s += AR(180, 105, 202, 105, ORANGE, 2.6) + AR(338, 105, 360, 105, ORANGE, 2.6);
      s += T(270, 92, '分级促进', ORANGE, 9, 800, 'middle');
      s += PATH('M 428 134 L 428 184 L 112 184 L 112 134', 'none', RED, c.h >= 60 ? 2.6 : 1.4, true);
      s += AR(112, 140, 112, 134, RED, 2.4) + AR(270, 184, 270, 134, RED, 2.4);
      s += T(270, 176, '负反馈抑制（TRH、TSH 分泌↓）', RED, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['分级调节', '下丘脑（TRH）→ 垂体（TSH）→ 甲状腺（甲状腺激素），放大调节效应', ORANGE, 9.8],
        ['反馈调节', '血液中甲状腺激素含量升高到一定水平，会抑制下丘脑和垂体分泌相关激素，维持稳态', BLUE, 9.8],
        ['易错', '缺碘→甲状腺激素合成减少→负反馈减弱→TSH 增多→甲状腺代偿性增生（地方性甲状腺肿）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['甲状腺激素水平', c.h + '% → 负反馈强度约 ' + c.fb + '%（' + c.state + '）'],
        ['TRH 分泌', c.trh],
        ['调节轴', '下丘脑 —TRH→ 垂体 —TSH→ 甲状腺 —TH→ 靶细胞；TH 负反馈抑制上级'],
        ['易错', '反馈抑制是靶激素对下丘脑与垂体的作用；下丘脑兼具神经与内分泌功能']]);
    }
  });

  /* s71 血糖平衡调节 */
  BI({
    id: 'bio-s71', title: '血糖平衡调节',
    match: ['血糖调节', '胰岛素', '胰高血糖素', '肝糖原', '肾上腺素'],
    formula: '血糖升高→胰岛 B 细胞分泌胰岛素降血糖；血糖降低→胰岛 A 细胞分泌胰高血糖素（及肾上腺素）升血糖，两者拮抗',
    hint: '调「血糖浓度」，看胰岛素与胰高血糖素分泌消长；易错：胰高血糖素促进肝糖原分解，不能促进肌糖原直接分解为葡萄糖。',
    params: [{ key: 'g', label: '血糖浓度 (mmol/L)', min: 2.5, max: 11.5, step: 0.5, def: 5.0 }],
    calc: function (v) {
      return { g: v.g, ins: Math.round(clamp((v.g - 3.5) / 7 * 100, 0, 100)),
        gluc: Math.round(clamp((8 - v.g) / 5 * 100, 0, 100)),
        state: v.g > 7.8 ? '血糖偏高：胰岛素占优势' : v.g < 3.9 ? '低血糖：胰高血糖素占优势' : '正常范围 3.9~6.1 mmol/L' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('血糖平衡：胰岛素与胰高血糖素拮抗', '血糖 ' + n(c.g, 1) + ' mmol/L → ' + c.state);
      s += B(60, 78, 180, 60, '#dbeaff', BLUE, 1.6, 7) + T(150, 112, '胰岛 B 细胞 · 胰岛素', BLUE, 9.8, 800, 'middle');
      s += B(300, 78, 180, 60, '#ffe6c8', ORANGE, 1.6, 7) + T(390, 112, '胰岛 A 细胞 · 胰高血糖素', ORANGE, 9.5, 800, 'middle');
      s += B(60, 158, 180, 22, '#f7f9fc', '#c3cad6', 1, 4) + B(63, 161, Math.round(174 * c.ins / 100), 16, BLUE, 'none', 0, 2);
      s += T(150, 195, '胰岛素 ' + c.ins + '%（降血糖）', BLUE, 9, 800, 'middle');
      s += B(300, 158, 180, 22, '#f7f9fc', '#c3cad6', 1, 4) + B(303, 161, Math.round(174 * c.gluc / 100), 16, ORANGE, 'none', 0, 2);
      s += T(390, 195, '胰高血糖素 ' + c.gluc + '%（升血糖）', ORANGE, 9, 800, 'middle');
      s += AR(240, 108, 298, 108, RED, 1.8, true) + AR(298, 128, 240, 128, RED, 1.8, true);
      s += NOTE(36, 240, 468, 70, [
        ['降血糖途径', '胰岛素促进组织细胞摄取、利用、储存葡萄糖（合成糖原、转变为非糖物质），抑制肝糖原分解与非糖物质转化', BLUE, 9.4],
        ['升血糖途径', '胰高血糖素促进肝糖原分解、非糖物质转化为葡萄糖；肾上腺素也参与升血糖', ORANGE, 9.6],
        ['易错', '胰岛素是唯一降血糖激素；肌糖原不能直接分解成葡萄糖补充血糖；糖尿病「三多一少」为多饮多食多尿体重减轻', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['血糖', n(c.g, 1) + ' mmol/L：' + c.state],
        ['胰岛素 / 胰高血糖素', c.ins + '% / ' + c.gluc + '%'],
        ['激素关系', '胰岛素降血糖，胰高血糖素与肾上腺素升血糖，二者相互拮抗'],
        ['易错', '胰高血糖素只促进肝糖原分解；胰岛素是唯一降血糖激素；下丘脑也参与血糖调节']]);
    }
  });

  /* s72 水盐平衡调节 */
  BI({
    id: 'bio-s72', title: '水盐平衡调节',
    match: ['抗利尿激素', 'ADH', '渗透压', '渴觉', '水盐平衡'],
    formula: '细胞外液渗透压升高→下丘脑渗透压感受器兴奋→垂体释放抗利尿激素增多→肾小管和集合管重吸收水增多→尿量减少；大脑皮层产生渴觉',
    hint: '调「细胞外液渗透压」，看 ADH 分泌与尿量变化；易错：抗利尿激素由下丘脑合成、垂体释放，作用于肾小管和集合管。',
    params: [{ key: 'o', label: '细胞外液渗透压', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { o: v.o, adh: Math.round(v.o), urine: Math.round(100 - v.o * 0.8),
        state: v.o >= 70 ? '渗透压高：ADH↑、尿量↓、产生渴觉' : v.o <= 30 ? '渗透压低：ADH↓、尿量↑' : '水盐平衡' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('水盐平衡调节：抗利尿激素（ADH）', c.state);
      s += FBOX(46, 86, 134, 56, '渗透压感受器', '下丘脑', ORANGE, true);
      s += FBOX(210, 86, 130, 56, '垂体', '释放 ADH', PURPLE, false);
      s += FBOX(370, 86, 130, 56, '肾小管/集合管', '重吸收水', BLUE, false);
      s += AR(182, 114, 208, 114, ORANGE, 2.4) + AR(342, 114, 368, 114, ORANGE, 2.4);
      s += B(46, 166, 200, 32, '#f7f9fc', '#c3cad6', 1.2, 5) + T(146, 186, '大脑皮层 → 产生渴觉', RED, 9.5, 800, 'middle');
      s += AR(146, 144, 146, 164, RED, 2);
      s += B(280, 166, 220, 32, '#f7f9fc', '#c3cad6', 1.2, 5) + T(390, 186, 'ADH ' + c.adh + '% → 尿量约 ' + c.urine + '%', BLUE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['调节路径', '细胞外液渗透压↑ → 下丘脑感受器 → 垂体释放 ADH↑ → 肾小管与集合管重吸收水↑ → 尿量↓；大脑皮层产生渴觉', ORANGE, 9.4],
        ['盐平衡', '血钠降低/血钾升高 → 肾上腺皮质分泌醛固酮↑ → 促进肾小管集合管保 Na⁺ 排 K⁺', BLUE, 9.6],
        ['易错', 'ADH 由下丘脑合成、垂体释放；水盐平衡调节既有神经调节又有体液调节，中枢在下丘脑', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['渗透压', c.o + '%：' + c.state], ['ADH / 尿量', c.adh + '% / 约 ' + c.urine + '%'],
        ['醛固酮', '保 Na⁺ 排 K⁺，维持血钠血钾平衡'],
        ['易错', '抗利尿激素下丘脑合成、垂体释放；渴觉在大脑皮层产生']]);
    }
  });

  /* s73 体温调节 */
  BI({
    id: 'bio-s73', title: '体温调节：产热与散热平衡',
    match: ['体温调节', '产热', '散热', '下丘脑体温调节中枢', '出汗'],
    formula: '体温恒定依赖产热（细胞代谢，主要骨骼肌与肝脏）与散热（辐射、传导、对流、蒸发）动态平衡，中枢在下丘脑',
    hint: '调「环境温度」，看寒冷/炎热下的产热散热调节；易错：寒冷时增加产热并减少散热，但散热仍大于零，只是「减少」而非「停止」。',
    params: [{ key: 't', label: '环境温度 (°C)', min: 0, max: 40, step: 5, def: 22 }],
    calc: function (v) {
      return { t: v.t, prod: v.t <= 10 ? 85 : v.t >= 30 ? 45 : 60,
        loss: v.t <= 10 ? 85 : v.t >= 30 ? 45 : 60,
        way: v.t <= 10 ? '寒冷：颤抖产热↑、皮肤血管收缩、汗腺分泌↓' : v.t >= 30 ? '炎热：出汗↑、皮肤血管舒张、产热↓' : '常温：产热≈散热' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('体温调节：产热 = 散热（约 37℃）', '环境 ' + c.t + '℃ → ' + c.way);
      s += B(60, 84, 180, 100, '#ffe6c8', ORANGE, 1.8, 7) + T(150, 122, '产热', ORANGE, 12, 800, 'middle');
      s += T(150, 154, '相对强度 ' + c.prod + '%', ORANGE, 9.8, 800, 'middle');
      s += B(300, 84, 180, 100, '#dbeaff', BLUE, 1.8, 7) + T(390, 122, '散热', BLUE, 12, 800, 'middle');
      s += T(390, 154, '相对强度 ' + c.loss + '%', BLUE, 9.8, 800, 'middle');
      s += AR(242, 134, 296, 134, GREEN, 2.6) + T(270, 118, '平衡', GREEN, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['产热与散热', '产热：主要是骨骼肌和肝脏细胞代谢；散热：皮肤辐射、传导、对流和蒸发（出汗）', ORANGE, 9.6],
        ['调节中枢', '下丘脑体温调节中枢；寒冷时甲状腺激素、肾上腺素分泌增加促进代谢产热', BLUE, 9.6],
        ['易错', '寒冷时散热「减少」并非「停止」；体温相对稳定是产热与散热动态平衡，中暑是散热障碍', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['环境温度', c.t + '℃：' + c.way], ['产热 / 散热', c.prod + '% / ' + c.loss + '%'],
        ['中枢与激素', '下丘脑；甲状腺激素、肾上腺素促进代谢产热'],
        ['易错', '寒冷时散热减少而非停止；蒸发散热在高温（接近体温）时尤为重要']]);
    }
  });

  /* s74 免疫系统组成与三道防线 */
  BI({
    id: 'bio-s74', title: '免疫系统组成与三道防线',
    match: ['免疫系统', '三道防线', '非特异性免疫', '特异性免疫', '免疫器官'],
    formula: '第一道防线（皮肤黏膜）、第二道防线（体液中的杀菌物质和吞噬细胞）属非特异性免疫；第三道防线（体液免疫与细胞免疫）属特异性免疫',
    hint: '调「防线序号」，看组成与免疫类型；易错：非特异性免疫生来就有、针对多种病原体；特异性免疫后天形成、具专一性和记忆性。',
    params: [{ key: 'k', label: '防线', min: 0, max: 2, step: 1, def: 2,
      display: function (v) { return ['第一道防线', '第二道防线', '第三道防线'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '第一道防线', ex: '皮肤、黏膜及其分泌物', type: '非特异性免疫（生来就有）', col: ORANGE },
        { name: '第二道防线', ex: '体液中的杀菌物质（溶菌酶）和吞噬细胞', type: '非特异性免疫（生来就有）', col: BLUE },
        { name: '第三道防线', ex: '免疫器官（胸腺、脾、淋巴结）、免疫细胞（B/T 淋巴细胞）、免疫活性物质（抗体、细胞因子）', type: '特异性免疫（后天形成，具专一性与记忆性）', col: GREEN }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('免疫三道防线：' + c.name, c.type);
      s += B(40, 78, 460, 136, '#f7f9fc', '#c3cad6', 1.2, 5);
      for (var i = 0; i < 3; i++) {
        var x = 56 + i * 148, hi = i === k;
        s += B(x, 96, 132, 92, hi ? '#ffe6c8' : '#eef1f6', hi ? ORANGE : '#c3cad6', hi ? 2.4 : 1.2, 7);
        s += T(x + 66, 128, '第 ' + (i + 1) + ' 道防线', hi ? ORANGE : GRAY, 10.5, 800, 'middle');
        s += T(x + 66, 156, i < 2 ? '非特异性' : '特异性', hi ? ORANGE : LGRAY, 9.2, 800, 'middle');
      }
      s += T(270, 198, c.ex, c.col, 9.4, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['免疫系统组成', '免疫器官（生成/成熟/分布场所）+ 免疫细胞（淋巴细胞、吞噬细胞等）+ 免疫活性物质（抗体、细胞因子、溶菌酶）', ORANGE, 9.4],
        ['三道防线', '皮肤黏膜 → 杀菌物质与吞噬细胞 → 体液免疫与细胞免疫', BLUE, 9.8],
        ['易错', '非特异性免疫针对多种病原体、无记忆性； B 细胞在骨髓成熟、T 细胞在胸腺成熟', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前防线', c.name + '：' + c.ex], ['免疫类型', c.type],
        ['组成', '免疫器官、免疫细胞、免疫活性物质'],
        ['易错', '第一、二道防线属非特异性免疫；第三道防线才有专一性与记忆性']]);
    }
  });

  /* s75 体液免疫 */
  BI({
    id: 'bio-s75', title: '体液免疫过程',
    match: ['体液免疫', '浆细胞', '抗体', '记忆B细胞', '抗原呈递'],
    formula: '抗原被抗原呈递细胞摄取呈递 → 辅助性 T 细胞活化 → B 细胞受抗原与细胞因子双重刺激增殖分化 → 浆细胞分泌抗体、记忆 B 细胞保留',
    hint: '调「免疫阶段」，看 B 细胞活化与抗体产生；易错：能分泌抗体的是浆细胞，B 细胞受抗原刺激后需增殖分化才分泌抗体。',
    params: [{ key: 's', label: '免疫阶段', min: 0, max: 4, step: 1, def: 3,
      display: function (v) { return ['抗原呈递', '辅助T活化', 'B细胞增殖分化', '浆细胞分泌抗体', '二次免疫'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '抗原呈递', ex: '抗原呈递细胞（APC）摄取加工抗原并呈递给辅助性 T 细胞', ab: '几乎无' },
        { name: '辅助性 T 细胞活化', ex: '识别抗原-MHC 复合物后活化，分泌细胞因子', ab: '几乎无' },
        { name: 'B 细胞增殖分化', ex: 'B 细胞接受抗原直接刺激与细胞因子作用，增殖分化为浆细胞和记忆 B 细胞', ab: '开始产生' },
        { name: '浆细胞分泌抗体', ex: '抗体与病原体结合，抑制其增殖或黏附，形成沉淀等被吞噬消化', ab: '大量抗体' },
        { name: '二次免疫应答', ex: '相同抗原再入侵时记忆 B 细胞迅速增殖分化，反应更快、更强、抗体更多', ab: '更快更多' }
      ][Math.round(clamp(v.s, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 4)), s = HEAD('体液免疫：' + c.name, c.ex);
      s += CHAIN([{ t: '抗原呈递细胞', s: '摄取呈递', c: ORANGE }, { t: '辅助性T细胞', s: '分泌细胞因子', c: BLUE },
        { t: 'B细胞', s: '增殖分化', c: PURPLE }, { t: '浆细胞', s: '分泌抗体', c: GREEN }, { t: '抗原清除', s: '抗体结合', c: RED }],
        Math.min(k, 4), 142);
      s += T(270, 198, '抗体水平：' + c.ab + '；记忆 B 细胞在二次免疫中快速响应', ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['两条刺激', 'B 细胞活化通常需要抗原直接刺激 + 辅助性 T 细胞表面的特定分子变化及细胞因子作用', ORANGE, 9.4],
        ['抗体作用', '与病原体或毒素特异性结合，抑制其增殖或对人体细胞的黏附，进一步形成沉淀被吞噬', BLUE, 9.4],
        ['易错', '浆细胞不能识别抗原（无抗原识别受体），能识别抗原的细胞有 B/T 细胞、记忆细胞、吞噬细胞等', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex], ['抗体', c.ab],
        ['主要细胞', '抗原呈递细胞、辅助性 T 细胞、B 细胞、浆细胞、记忆 B 细胞'],
        ['易错', '浆细胞是唯一分泌抗体的细胞但不能识别抗原；二次免疫更快更强']]);
    }
  });

  /* s76 细胞免疫 */
  BI({
    id: 'bio-s76', title: '细胞免疫过程',
    match: ['细胞免疫', '细胞毒性T细胞', '靶细胞', '辅助性T细胞', '记忆T细胞'],
    formula: '靶细胞被细胞毒性 T 细胞识别，在辅助性 T 细胞分泌的细胞因子作用下增殖分化，裂解靶细胞释放抗原，再由体液免疫清除',
    hint: '调「免疫阶段」，看靶细胞裂解与抗原释放；易错：细胞毒性 T 细胞裂解靶细胞后，病原体需由抗体等进一步清除。',
    params: [{ key: 's', label: '免疫阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['识别靶细胞', 'T细胞增殖分化', '裂解靶细胞', '抗原释放清除'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '识别靶细胞', ex: '被同样病原体感染的靶细胞表面发生变化，被细胞毒性 T 细胞识别', col: ORANGE },
        { name: '增殖分化', ex: '辅助性 T 细胞分泌细胞因子促进细胞毒性 T 细胞增殖分化，形成新的细胞毒性 T 细胞与记忆 T 细胞', col: BLUE },
        { name: '裂解靶细胞', ex: '细胞毒性 T 细胞与靶细胞密切接触，使靶细胞裂解死亡', col: RED },
        { name: '释放并清除抗原', ex: '靶细胞裂解后病原体暴露，由抗体结合或吞噬细胞吞噬消灭', col: GREEN }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('细胞免疫：' + c.name, c.ex);
      s += CHAIN([{ t: '靶细胞', s: '被感染', c: ORANGE }, { t: '细胞毒性T', s: '识别活化', c: BLUE },
        { t: '裂解靶细胞', s: '释放抗原', c: RED }, { t: '体液免疫/吞噬', s: '彻底清除', c: GREEN }], k, 144);
      s += C(180, 198, 20, '#fdeaea', RED, 1.8) + T(180, 202, '靶细胞', RED, 8.8, 800, 'middle');
      if (k >= 2) s += AR(205, 198, 290, 198, ORANGE, 2.4) + T(350, 202, '抗原暴露→抗体结合', ORANGE, 9, 800, 'middle');
      else s += AR(205, 198, 290, 198, BLUE, 2.4) + T(350, 202, '细胞毒性 T 细胞靠近', BLUE, 9, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['作用对象', '被病原体侵染的细胞、癌细胞、移植器官的异体细胞等（靶细胞）', ORANGE, 9.8],
        ['与体液免疫配合', '细胞免疫使靶细胞裂解、抗原暴露，再由体液免疫的抗体与吞噬细胞彻底清除', BLUE, 9.6],
        ['易错', '细胞毒性 T 细胞不直接杀死病原体，而是使靶细胞裂解；病毒侵入细胞后需细胞免疫参与清除', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex],
        ['主要细胞', '细胞毒性 T 细胞、辅助性 T 细胞、记忆 T 细胞'],
        ['作用结果', '靶细胞裂解，暴露抗原，再由体液免疫与吞噬细胞清除'],
        ['易错', '细胞免疫不能单独清除胞内病原体，必须与体液免疫配合']]);
    }
  });

  /* s77 免疫失调 */
  BI({
    id: 'bio-s77', title: '免疫失调：过敏、自身免疫与免疫缺陷',
    match: ['过敏反应', '自身免疫病', '免疫缺陷病', '艾滋病', 'HIV'],
    formula: '免疫过强→过敏反应（已免疫机体再接触相同过敏原）或自身免疫病（攻击自身组织）；免疫功能不足→免疫缺陷病（如 HIV 致 AIDS）',
    hint: '切换免疫失调类型，看机理与实例；易错：过敏反应是「再次」接触相同过敏原才发生，首次接触只产生抗体不表现症状。',
    params: [{ key: 'k', label: '免疫失调类型', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['过敏反应', '自身免疫病', '免疫缺陷病'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '过敏反应', ex: '荨麻疹、过敏性鼻炎、哮喘、青霉素过敏', why: '免疫系统对外来过敏原反应过度；抗体吸附在皮肤/呼吸道等细胞表面，再次接触相同过敏原时释放组织胺', col: ORANGE },
        { name: '自身免疫病', ex: '类风湿关节炎、系统性红斑狼疮、重症肌无力', why: '免疫系统异常敏感、反应过度，「敌我不分」地攻击自身物质', col: RED },
        { name: '免疫缺陷病', ex: '先天性免疫缺陷；艾滋病（HIV 攻击辅助性 T 细胞）', why: '免疫功能不足或缺失，HIV 主要侵染辅助性 T 细胞使免疫系统逐渐崩溃', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('免疫失调：' + c.name, c.ex);
      s += B(40, 78, 460, 138, '#f7f9fc', c.col, 1.8, 7);
      s += T(270, 112, '机理：' + c.why.slice(0, 38), c.col, 9.6, 800, 'middle');
      s += T(270, 140, c.why.slice(38), c.col, 9.6, 800, 'middle');
      s += T(270, 180, '常见实例：' + c.ex, GRAY, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['免疫过强', '过敏反应（对外来过敏原过度反应，有发作迅速、反应强烈、消退较快、明显遗传倾向与个体差异）；自身免疫病（攻击自身）', ORANGE, 9.4],
        ['免疫过弱', '免疫缺陷病；HIV 侵染辅助性 T 细胞，传播途径为性接触、血液和母婴，不通过一般接触传播', BLUE, 9.4],
        ['易错', '过敏反应需「再次」接触相同过敏原；艾滋病患者直接死因多为其他病原体感染或恶性肿瘤', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类型', c.name], ['机理', c.why], ['实例', c.ex],
        ['易错', '首次接触过敏原不发生过敏反应；HIV 攻击辅助性 T 细胞，不经握手或蚊虫传播']]);
    }
  });

  /* s78 疫苗与免疫预防 */
  BI({
    id: 'bio-s78', title: '疫苗与免疫预防原理',
    match: ['疫苗', '免疫预防', '记忆细胞', '二次免疫', '接种'],
    formula: '疫苗是减毒/灭活病原体或其抗原成分，接种后诱导机体产生特异性抗体与记忆细胞；再遇相同病原体时发生更快更强的二次免疫',
    hint: '调「接种后时间」，看抗体与记忆细胞变化；易错：疫苗起作用依赖机体产生主动免疫，不是直接输入抗体（输入抗体属被动免疫）。',
    params: [{ key: 't', label: '接种后时间（相对）', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { t: v.t, ab: Math.round(clamp(v.t * 1.1 - Math.max(0, v.t - 60) * 1.4, 0, 100)),
        mem: Math.round(clamp(v.t * 0.9, 0, 90)),
        state: v.t === 0 ? '尚未产生免疫应答' : v.t < 40 ? '初次免疫：抗体逐渐产生' : '形成记忆细胞，具备二次免疫能力' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('疫苗：主动免疫与免疫记忆', '接种进度 ' + c.t + '% → ' + c.state);
      s += FBOX(46, 86, 134, 56, '疫苗（抗原）', '减毒/灭活/组分', ORANGE, true);
      s += FBOX(206, 86, 134, 56, '特异性免疫', 'B/T 细胞活化', BLUE, false);
      s += FBOX(366, 86, 134, 56, '记忆细胞＋抗体', '长期保护', GREEN, false);
      s += AR(182, 114, 204, 114, ORANGE, 2.4) + AR(342, 114, 364, 114, ORANGE, 2.4);
      s += B(60, 170, 420, 20, '#f7f9fc', '#c3cad6', 1, 4) + B(63, 173, Math.round(414 * c.ab / 100), 14, BLUE, 'none', 0, 2);
      s += T(270, 206, '抗体水平约 ' + c.ab + '%；记忆细胞约 ' + c.mem + '%', BLUE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['主动免疫', '接种疫苗使机体自身产生抗体和记忆细胞，维持时间较长；注射抗毒素/免疫球蛋白属被动免疫，见效快但短暂', ORANGE, 9.4],
        ['二次免疫', '相同抗原再入侵，记忆细胞迅速增殖分化，抗体产生更快、浓度更高、维持更久', BLUE, 9.6],
        ['易错', '疫苗通常含抗原而非抗体；部分疫苗需多次接种或加强针以提高抗体与记忆细胞水平', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['接种进度', c.t + '%：' + c.state], ['抗体 / 记忆细胞', c.ab + '% / ' + c.mem + '%'],
        ['本质', '接种抗原诱导主动免疫，产生抗体与记忆细胞'],
        ['易错', '注射抗体是被动免疫；疫苗不能治疗已发病者，主要用于预防']]);
    }
  });

  /* s79 生长素的发现与极性运输 */
  BI({
    id: 'bio-s79', title: '生长素的发现与极性运输',
    match: ['生长素', '胚芽鞘', '尖端', '极性运输', '达尔文', '温特'],
    formula: '生长素主要在芽、幼嫩的叶和发育中的种子中合成，在胚芽鞘/芽/幼叶/幼根中只能从形态学上端向形态学下端极性运输（主动运输）',
    hint: '切换实验处理，看胚芽鞘是否弯曲；易错：感受单侧光的是尖端，发生弯曲的是尖端以下伸长区；极性运输不是横向运输。',
    params: [{ key: 'k', label: '实验处理', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['完整＋单侧光', '尖端遮光＋单侧光', '尖端切除', '云母片阻断向下运输'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '完整胚芽鞘 + 单侧光', ex: '向光弯曲生长：背光侧生长素多、伸长快', bend: 1, grow: true, col: GREEN },
        { name: '尖端用锡箔遮光 + 单侧光', ex: '直立生长：尖端不能感受单侧光，生长素均匀分布', bend: 0, grow: true, col: BLUE },
        { name: '切除尖端', ex: '不生长也不弯曲：无生长素来源', bend: 0, grow: false, col: RED },
        { name: '尖端下部插入云母片', ex: '不生长：生长素不能向下极性运输到伸长区', bend: 0, grow: false, col: ORANGE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('生长素发现实验：' + c.name, c.ex);
      s += B(36, 74, 468, 148, '#f2fbf3', '#c3cad6', 1.2, 5);
      var topX = 220, tipX = topX + c.bend * 34;
      s += PATH('M ' + (topX - 12) + ' 108 Q ' + (topX + 8) + ' 96 ' + (tipX + 10) + ' 108 L ' + (tipX + 6) + ' 122 Q ' + (topX + 8) + ' 114 ' + (topX - 12) + ' 122 Z',
        '#d8efd2', GREEN, 1.6);
      if (k !== 2) {
        var h = c.grow ? 66 : 0;
        s += PATH('M ' + (topX - 10) + ' 122 Q ' + (tipX - 6) + ' 150 ' + (tipX - 4) + ' ' + (122 + h) +
          ' L ' + (tipX + 4) + ' ' + (122 + h) + ' Q ' + (tipX + 8) + ' 150 ' + (topX + 10) + ' 122 Z', '#e6f2df', GREEN, 1.6);
      }
      if (k === 1) s += B(topX - 16, 100, 36, 22, '#c3cad6', GRAY, 1.2, 3);
      if (k === 3) s += L(topX - 14, 140, topX + 14, 140, ORANGE, 4);
      s += AR(420, 88, 350, 108, GOLD, 2.4) + T(435, 86, '单侧光', GOLD, 9.5, 800, 'middle');
      s += T(220, 208, '尖端产生生长素 → 向下极性运输 → 伸长区生长', ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['运输方向', '极性运输：形态学上端 → 下端（主动运输，耗能）；单侧光引起尖端横向运输使背光侧生长素较多', ORANGE, 9.6],
        ['发现历程', '达尔文（尖端受单侧光刺激）→ 詹森（刺激可传递）→ 拜尔（分布不均致弯曲）→ 温特（命名生长素）', BLUE, 9.4],
        ['易错', '感受光刺激的部位是尖端，弯曲部位在尖端以下；生长素化学本质是吲哚乙酸（IAA）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['实验处理', c.name + '：' + c.ex],
        ['运输', '极性运输（形态学上端→下端，主动运输）；单侧光引起尖端横向运输'],
        ['发现者', '达尔文→詹森→拜尔→温特（命名生长素，IAA）'],
        ['易错', '感光部位是尖端，弯曲部位是尖端以下伸长区']]);
    }
  });

  /* s80 生长素作用的两重性 */
  BI({
    id: 'bio-s80', title: '生长素作用的两重性与顶端优势',
    match: ['两重性', '顶端优势', '根的向地性', '生长素浓度', '低促高抑'],
    formula: '生长素作用具有两重性：低浓度促进生长，高浓度抑制生长；不同器官敏感度 根 > 芽 > 茎，顶端优势与根的向地性均体现两重性',
    hint: '调「侧芽生长素浓度」，看顶端优势解除与否；易错：茎的向光性只体现「促进」不体现抑制，不属两重性实例。',
    params: [{ key: 'c', label: '侧芽生长素浓度', min: 0, max: 100, step: 10, def: 80 }],
    calc: function (v) {
      return { c: v.c, eff: Math.round(100 - Math.abs(v.c - 30) * 1.6),
        state: v.c <= 50 ? '促进侧芽生长（顶端优势解除）' : '高浓度抑制侧芽生长（顶端优势明显）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生长素两重性：低浓度促进、高浓度抑制', '侧芽浓度 ' + c.c + ' → ' + c.state);
      s += axes(70, 200, 390, 132, '生长素浓度', '促进↑ / 抑制↓');
      s += L(70, 158, 460, 158, '#999', 1.2, true);
      s += PATH('M 80 198 Q 180 96 260 112 Q 340 152 450 192', 'none', GREEN, 2.6);
      var px = 70 + c.c * 3.9, py = 158 - c.eff * 0.55 + (c.c > 50 ? (c.c - 50) * 1.4 : 0);
      s += C(px, clamp(py, 90, 210), 6, ORANGE, RED, 1.6);
      s += T(270, 220, '敏感度：根 ＞ 芽 ＞ 茎；摘除顶芽后侧芽浓度下降、抑制解除', ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['两重性实例', '顶端优势（顶芽优先生长、侧芽受抑）、根的向地性（近地侧高浓度抑制根生长）', ORANGE, 9.8],
        ['农业生产', '摘心/打顶解除顶端优势（棉花、果树）；高浓度生长素类似物作除草剂；扦插用适宜浓度促生根', BLUE, 9.6],
        ['易错', '茎的向光性与背地性均只体现「促进生长」，不体现高浓度抑制，不能作为两重性的例证', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['侧芽生长素浓度', c.c + '%：' + c.state],
        ['两重性', '低浓度促进、高浓度抑制；器官敏感度根 > 芽 > 茎'],
        ['实例', '顶端优势、根的向地性；打顶可解除顶端优势'],
        ['易错', '茎的向光性不体现两重性（两侧均为促进作用）']]);
    }
  });

  /* ====================================================================
     选择性必修 2《生物与环境》 + 选择性必修 3《生物技术与工程》
     ==================================================================== */

  /* s81 其他植物激素 */
  BI({
    id: 'bio-s81', title: '其他植物激素及相互作用',
    match: ['赤霉素', '细胞分裂素', '脱落酸', '乙烯', '植物激素'],
    formula: '赤霉素促茎伸长与种子萌发；细胞分裂素促细胞分裂、延缓衰老；脱落酸抑制分裂、促进休眠与脱落；乙烯促进果实成熟',
    hint: '切换植物激素，看主要作用与协同/拮抗；易错：乙烯促进「果实成熟」而非「果实发育」，生长素促进果实发育。',
    params: [{ key: 'k', label: '植物激素', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['赤霉素', '细胞分裂素', '脱落酸', '乙烯'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '赤霉素（GA）', ex: '促进细胞伸长引起植株增高；促进种子萌发和果实发育', site: '幼芽、幼根、未成熟种子', col: GREEN },
        { name: '细胞分裂素（CTK）', ex: '促进细胞分裂；促进芽的分化、侧枝发育、叶绿素合成；延缓叶片衰老', site: '主要是根尖', col: BLUE },
        { name: '脱落酸（ABA）', ex: '抑制细胞分裂；促进气孔关闭；促进叶和果实衰老脱落；维持种子休眠', site: '根冠、萎蔫的叶片等', col: ORANGE },
        { name: '乙烯', ex: '促进果实成熟；促进开花与叶、花、果实脱落', site: '植物体各个部位', col: RED }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('植物激素：' + c.name, c.ex);
      s += B(40, 78, 460, 138, '#f7f9fc', c.col, 1.8, 7);
      s += T(270, 112, c.name + '（合成部位：' + c.site + '）', c.col, 11, 800, 'middle');
      s += T(270, 152, c.ex.slice(0, 40), GRAY, 9.8, 700, 'middle');
      if (c.ex.length > 40) s += T(270, 176, c.ex.slice(40), GRAY, 9.8, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['协同与拮抗', '生长素与赤霉素协同促伸长；赤霉素促萌发与脱落酸维持休眠相拮抗；细胞分裂素与脱落酸在衰老上拮抗', ORANGE, 9.4],
        ['调节本质', '植物激素是微量有机物，作为信息分子调节生命活动；多种激素相互作用共同调控', BLUE, 9.6],
        ['易错', '乙烯促进果实「成熟」，生长素/赤霉素促进果实「发育」；植物无专门内分泌腺', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['激素', c.name + '（' + c.site + '）'], ['主要作用', c.ex],
        ['激素间关系', '存在协同（生长素与赤霉素）与拮抗（赤霉素与脱落酸）'],
        ['易错', '果实「发育」靠生长素/赤霉素，果实「成熟」靠乙烯']]);
    }
  });

  /* s82 植物生长发育的整体调控 */
  BI({
    id: 'bio-s82', title: '光敏色素与植物生命活动调节',
    match: ['光敏色素', '光调控', '植物生长发育', '环境因子', '春化'],
    formula: '植物生长发育由基因表达调控、激素调节和环境因素（光、温度、重力）调节共同构成网络；光敏色素主要吸收红光与远红光',
    hint: '调「红光/远红光比例」，看种子萌发与形态建成；易错：光既是能量来源，也是调节植物生长发育的重要信号。',
    params: [{ key: 'r', label: '红光比例 (%)', min: 0, max: 100, step: 20, def: 80 }],
    calc: function (v) {
      return { r: v.r, act: Math.round(v.r), state: v.r >= 60 ? 'Pfr 增多 → 促进需光种子萌发、抑制徒长' : v.r <= 20 ? 'Pr 为主 → 萌发受抑、易徒长' : '光信号中等' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('光敏色素：植物感知光信号', '红光 ' + c.r + '% → 活化型 Pfr 约 ' + c.act + '%（' + c.state + '）');
      s += B(48, 82, 180, 110, '#ffe6c8', ORANGE, 1.6, 7) + T(138, 120, '红光 R', ORANGE, 11, 800, 'middle');
      s += T(138, 158, 'Pr → Pfr（活化）', ORANGE, 9.5, 800, 'middle');
      s += AR(232, 136, 304, 136, ORANGE, 2.6);
      s += B(308, 82, 184, 110, '#e6f2df', GREEN, 1.6, 7) + T(400, 120, '信号转导', GREEN, 11, 800, 'middle');
      s += T(400, 158, '调控基因表达与激素', GREEN, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['整体调控网络', '基因表达调控、植物激素调节、环境因素（光/温度/重力）调节相互作用，共同控制生长发育', ORANGE, 9.6],
        ['光敏色素', '蛋白质（色素—蛋白复合体），主要吸收红光和远红光，在分生组织细胞中较丰富', BLUE, 9.6],
        ['易错', '光不仅为光合作用供能，还作为信号调节种子萌发、开花等；需光种子（如莴苣）受红光促进萌发', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['红光比例', c.r + '% → Pfr 约 ' + c.act + '%（' + c.state + '）'],
        ['光敏色素', '主要吸收红光与远红光，两种构象 Pr / Pfr 相互转化'],
        ['调控网络', '基因表达 + 激素 + 环境因子（光、温度、重力）'],
        ['易错', '光也是重要环境信号；温度（春化）与重力同样参与植物生长发育调节']]);
    }
  });

  /* s83 种群密度调查方法 */
  BI({
    id: 'bio-s83', title: '种群数量特征与种群密度调查',
    match: ['种群密度', '样方法', '标记重捕法', '出生率', '年龄结构'],
    formula: '样方法适用于植物和活动能力弱的动物；标记重捕法适用于活动能力强、活动范围大的动物，N = 初次标记数 M × 再次捕获数 n / 重捕标记数 m',
    hint: '切换调查对象，看方法与估算公式；易错：标记不能影响动物活动与存活，随机取样、样方数量足够多以减小误差。',
    params: [
      { key: 'k', label: '调查对象', min: 0, max: 1, step: 1, def: 1,
        display: function (v) { return ['植物/活动弱动物', '活动强动物'][Math.round(v)]; } },
      { key: 'm', label: '重捕中标记个体数 m', min: 2, max: 20, step: 2, def: 8 }
    ],
    calc: function (v) {
      return { k: Math.round(clamp(v.k, 0, 1)), m: v.m, M: 40, n: 40,
        est: Math.round(40 * 40 / v.m),
        method: ['样方法（随机取样，多样方求平均）', '标记重捕法（N = M×n/m）'][Math.round(clamp(v.k, 0, 1))] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('种群密度调查：' + c.method,
        k === 0 ? '五点取样或等距取样，计数样方内及相邻两边及其夹角个体' : '设 M=40、n=40、m=' + c.m + ' → 估算 N ≈ ' + c.est + ' 只');
      s += B(36, 74, 468, 148, '#f2fbf3', '#c3cad6', 1.2, 5);
      if (k === 0) {
        for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++)
          s += B(80 + i * 100, 98 + j * 38, 90, 32, '#e6f2df', GREEN, 1, 2);
        for (var p = 0; p < 10; p++) s += C(100 + (p * 37) % 360, 112 + (p * 53) % 90, 4, ORANGE, 'none', 0);
        s += T(270, 208, '随机取样 + 多样方求平均值', ORANGE, 9.8, 800, 'middle');
      } else {
        s += T(120, 112, '初次捕获标记 M = 40', BLUE, 10, 800, 'middle');
        s += C(120, 154, 30, '#dbeaff', BLUE, 1.6) + T(120, 158, '放回混合', BLUE, 9, 800, 'middle');
        s += AR(165, 154, 245, 154, ORANGE, 2.4);
        s += T(340, 112, '再次捕获 n = 40，其中标记 m = ' + c.m, ORANGE, 10, 800, 'middle');
        s += C(340, 154, 30, '#ffe6c8', ORANGE, 1.6) + T(340, 158, 'N≈' + c.est, ORANGE, 10, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['种群数量特征', '种群密度（最基本数量特征）、出生率与死亡率、迁入率与迁出率、年龄结构（预测趋势）、性别比例', ORANGE, 9.4],
        ['估算公式', '标记重捕法 N = M（初捕标记数）× n（重捕总数）÷ m（重捕标记数）', BLUE, 9.8],
        ['易错', '样方法计数边界个体遵循「计上不计下、计左不计右」；标记物不能影响动物生存和活动，否则估算偏差', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['方法', c.method],
        ['标记重捕估算', 'M=40、n=40、m=' + c.m + ' → N ≈ ' + c.est + ' 只'],
        ['数量特征', '种群密度、出生/死亡率、迁入/迁出率、年龄结构、性别比例'],
        ['易错', '年龄结构可预测种群数量变化趋势；标记不能影响个体存活与活动']]);
    }
  });

  /* s84 J 形增长 */
  BI({
    id: 'bio-s84', title: '种群 J 形增长',
    match: ['J形增长', 'λ', '理想条件', '指数增长', '种群增长模型'],
    formula: 'Nₜ = N₀ λᵗ（λ 为该种群数量是一年前种群数量的倍数，λ>1 时增长）；在食物和空间充裕、气候适宜、无天敌等理想条件下呈 J 形增长',
    hint: '调「时间 t」，看种群数量指数增长与增长速率持续上升；易错：J 形增长中 λ 不变但增长速率（ΔN/Δt）不断增大。',
    params: [{ key: 't', label: '时间 t', min: 0, max: 8, step: 1, def: 5 }],
    calc: function (v) {
      var N0 = 10, lam = 1.5, Nt = N0 * Math.pow(lam, v.t);
      return { t: v.t, lam: lam, N: Math.round(Nt), rate: Math.round(N0 * Math.pow(lam, v.t) * (lam - 1)) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('种群 J 形增长：Nₜ = N₀ λᵗ', 'λ = ' + c.lam + '，t = ' + c.t + ' → Nₜ ≈ ' + c.N + '，增长速率约 ' + c.rate);
      s += axes(64, 214, 410, 140, '时间 t', '种群数量 N');
      var pts = [], k, px, py;
      for (k = 0; k <= 8; k += 0.5) {
        px = 64 + k / 8 * 390;
        py = 214 - Math.min(10 * Math.pow(1.5, k), 170);
        pts.push([px, clamp(py, 45, 214)]);
      }
      s += curve(pts, RED, 2.6);
      px = 64 + c.t / 8 * 390; py = clamp(214 - Math.min(10 * Math.pow(1.5, c.t), 170), 45, 214);
      s += C(px, py, 6, ORANGE, RED, 1.6) + L(px, py, px, 214, ORANGE, 1.2, true);
      s += NOTE(36, 240, 468, 70, [
        ['前提条件', '食物和空间条件充裕、气候适宜、没有天敌和其他竞争物种等理想条件', ORANGE, 10],
        ['λ 的含义', 'λ = 该种群数量是前一年种群数量的倍数；λ > 1 增长，λ = 1 稳定，0 < λ < 1 衰退', BLUE, 9.6],
        ['易错', 'J 形增长的 λ 保持不变，但增长速率随种群数量增大而不断加快；自然界中通常只在短期内出现', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['时间 t', c.t + ' → Nₜ ≈ ' + c.N + '（N₀=10，λ=' + c.lam + '）'],
        ['瞬时增长量', '约 ' + c.rate + ' 个/单位时间'],
        ['条件', '理想条件：资源空间充足、无天敌与竞争'],
        ['易错', 'λ 不变而增长速率不断增大；公式 Nₜ=N₀λᵗ 中 t 为年数']]);
    }
  });

  /* s85 S 形增长与 K 值 */
  BI({
    id: 'bio-s85', title: '种群 S 形增长与 K 值应用',
    match: ['S形增长', 'K值', '环境容纳量', 'K/2', '种内竞争'],
    formula: '资源有限时种群呈 S 形增长，K 值为环境容纳量；K/2 时增长速率最大，达到 K 值时种内竞争加剧、增长速率为 0',
    hint: '调「种群数量 N/K」，看增长速率峰值；易错：捕捞应维持种群在 K/2 以上（增长最快），害虫防治应在 K/2 之前。',
    params: [{ key: 'p', label: '种群数量占 K 值比例 (%)', min: 5, max: 100, step: 5, def: 50 }],
    calc: function (v) {
      var x = v.p / 100, rate = Math.round(4 * x * (1 - x) * 100);
      return { p: v.p, rate: rate, state: v.p < 50 ? 'K/2 前：增长速率上升' : v.p === 50 ? 'K/2：增长速率最大' : v.p < 100 ? 'K/2 后：增长速率下降' : 'K 值：出生率≈死亡率，增长停止' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('种群 S 形增长：K/2 增长最快', 'N/K = ' + c.p + '% → 相对增长速率 ' + c.rate + '%（' + c.state + '）');
      s += axes(64, 206, 410, 130, '时间', '种群数量 N');
      var pts = [], k;
      for (k = 0; k <= 100; k += 4) {
        var z = k / 100, logistic = 1 / (1 + 19 * Math.exp(-0.12 * k));
        pts.push([64 + z * 390, 206 - logistic * 118]);
      }
      s += curve(pts, GREEN, 2.6);
      s += L(64, 88, 454, 88, ORANGE, 1.4, true) + T(458, 92, 'K', ORANGE, 10, 800);
      s += L(64, 147, 454, 147, BLUE, 1, true) + T(458, 151, 'K/2', BLUE, 9.5, 800);
      var z2 = clamp((Math.log(19 * c.p / (100 - c.p)) / 0.12) / 100, 0, 1);
      var px = 64 + z2 * 390, py = 206 - (c.p / 100) * 118;
      s += C(px, py, 6, ORANGE, RED, 1.6);
      s += NOTE(36, 240, 468, 70, [
        ['K 值含义', '在环境条件不受破坏的情况下，一定空间中所能维持的种群最大数量（环境容纳量），随环境改变而改变', ORANGE, 9.4],
        ['实践应用', '渔业捕捞：种群数量保持在 K/2 以上可获得持续最大产量；害虫防治：K/2 之前控制，并降低其 K 值（清理孳生地）', BLUE, 9.4],
        ['易错', 'K/2 时增长速率最大而非种群数量最大；K 值时种内竞争最激烈、出生率≈死亡率（增长速率为 0）', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['N/K', c.p + '% → 相对增长速率 ' + c.rate + '%（' + c.state + '）'],
        ['K 值', '环境容纳量，随环境条件改变'],
        ['应用', '捕捞维持 K/2 以上；害虫防治在 K/2 前并降低 K 值'],
        ['易错', 'K/2 增长速率最大；K 值增长速率为 0 而非最大']]);
    }
  });

  /* s86 群落物种组成与种间关系 */
  BI({
    id: 'bio-s86', title: '群落物种组成与种间关系',
    match: ['种间关系', '互利共生', '捕食', '寄生', '种间竞争', '丰富度'],
    formula: '群落的物种组成是区别不同群落的重要特征（丰富度＝物种数目）；种间关系包括原始合作、互利共生、捕食、寄生和种间竞争',
    hint: '切换种间关系，看双方利害与数量曲线；易错：互利共生分开后双方不能独立生活，原始合作分开后双方仍可独立生活。',
    params: [{ key: 'k', label: '种间关系', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['互利共生', '原始合作', '捕食', '寄生', '种间竞争'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '互利共生', ex: '豆科植物与根瘤菌、地衣（真菌＋藻类）、白蚁与肠道微生物', eff: '+ / +（彼此有利，分开不能独立生活）', col: GREEN },
        { name: '原始合作', ex: '海葵与寄居蟹、鳄鱼与牙签鸟', eff: '+ / +（双方有利，分开仍能独立生活）', col: TEAL },
        { name: '捕食', ex: '狼捕食兔、瓢虫捕食蚜虫', eff: '+ / −（一方以另一方为食）', col: ORANGE },
        { name: '寄生', ex: '蛔虫与人、菟丝子与大豆、噬菌体与细菌', eff: '+ / −（寄生者依赖宿主，一般不致死）', col: PURPLE },
        { name: '种间竞争', ex: '稻田杂草与水稻、双小核草履虫与大草履虫', eff: '− / −（争夺相同资源与空间）', col: RED }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 4)), s = HEAD('种间关系：' + c.name, c.eff);
      s += C(150, 138, 34, '#e6f2df', GREEN, 1.8) + T(150, 142, '物种 A', GREEN, 10, 800, 'middle');
      s += C(390, 138, 34, '#dbeaff', BLUE, 1.8) + T(390, 142, '物种 B', BLUE, 10, 800, 'middle');
      if (k <= 1) {
        s += AR(188, 126, 350, 126, GREEN, 2.4) + AR(350, 150, 188, 150, GREEN, 2.4);
      } else if (k <= 3) {
        s += AR(188, 138, 350, 138, ORANGE, 2.8) + T(270, 122, k === 2 ? '捕食' : '寄生', ORANGE, 9.5, 800, 'middle');
      } else {
        s += AR(188, 126, 270, 138, RED, 2.2) + AR(350, 126, 270, 138, RED, 2.2);
        s += T(270, 178, '争夺共同资源', RED, 9.5, 800, 'middle');
      }
      s += T(270, 202, c.ex, GRAY, 9.4, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['物种组成', '丰富度＝群落中物种数目；不同群落物种组成不同，是区别群落的重要特征', ORANGE, 9.8],
        ['当前关系', c.name + '：' + c.eff + '；例：' + c.ex, c.col, 9.6],
        ['易错', '互利共生与原始合作都是「+/+"；区别在分开后能否独立生活；捕食一般捕食数量较多者', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['种间关系', c.name + '：' + c.eff], ['实例', c.ex],
        ['物种组成', '丰富度是区别不同群落的重要特征'],
        ['易错', '互利共生分开不能独立生活；原始合作分开仍可独立生活']]);
    }
  });

  /* s87 群落空间结构 */
  BI({
    id: 'bio-s87', title: '群落的垂直结构与水平结构',
    match: ['垂直结构', '水平结构', '分层现象', '群落的空间结构', '林下植物'],
    formula: '垂直结构表现为分层（植物分层与光照有关，动物分层与食物和栖息空间有关）；水平结构表现为镶嵌分布（地形、土壤湿度、光照差异等）',
    hint: '切换空间结构，看成因与意义；易错：植物的垂直分层主要与光的利用有关，动物分层主要依赖植物提供的食物与栖息空间。',
    params: [{ key: 'k', label: '空间结构', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['垂直结构（分层）', '水平结构（镶嵌）'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['垂直结构', '水平结构'][k],
        ex: ['乔木层 → 灌木层 → 草本层；动物也随分层分布', '不同地段种群密度与种类不同，呈镶嵌分布'][k],
        cause: ['植物分层与光的利用有关；动物分层与食物和栖息空间有关', '地形变化、土壤湿度和盐碱度差异、光照强度不同、生物自身生长特点及人与动物影响'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD('群落空间结构：' + c.name, c.ex);
      s += B(36, 74, 468, 146, '#f2fbf3', '#c3cad6', 1.2, 5);
      if (k === 0) {
        s += L(36, 204, 504, 204, BROWN, 3);
        for (var i = 0; i < 3; i++) {
          var x = 110 + i * 130, y = 96 + i * 12;
          s += L(x, 204, x, y, BROWN, 4) + C(x, y, 26, '#d8efd2', GREEN, 1.4);
        }
        s += L(36, 146, 504, 146, '#c3cad6', 1, true) + L(36, 178, 504, 178, '#c3cad6', 1, true);
        s += T(462, 110, '乔木层', GREEN, 9, 800) + T(462, 162, '灌木层', GREEN, 9, 800) + T(462, 194, '草本层', GREEN, 9, 800);
      } else {
        for (var j = 0; j < 6; j++) s += EL(80 + j * 74, 112 + (j % 3) * 30, 30, 18, j % 2 ? '#d8efd2' : '#ffe6c8', j % 2 ? GREEN : ORANGE, 1.2);
        s += T(270, 206, '地形/湿度/光照差异 → 镶嵌分布', ORANGE, 9.8, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['成因', c.cause, ORANGE, 9.6],
        ['意义', '显著提高了群落利用阳光等环境资源的能力，减少种间竞争', BLUE, 9.8],
        ['易错', '垂直分层在植物与动物中都存在；水平结构呈镶嵌分布而非均匀随机', RED, 9.8]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['空间结构', c.name + '：' + c.ex], ['成因', c.cause],
        ['意义', '提高群落利用阳光等环境资源的能力'],
        ['易错', '植物分层与光有关，动物分层取决于食物和栖息空间']]);
    }
  });

  /* s88 群落演替 */
  BI({
    id: 'bio-s88', title: '初生演替与次生演替',
    match: ['群落演替', '初生演替', '次生演替', '裸岩', '弃耕农田'],
    formula: '初生演替在从未有过植被或原有植被彻底消灭的地方发生（裸岩→地衣→苔藓→草本→灌木→森林）；次生演替保留土壤和种子等条件，速度较快',
    hint: '切换演替类型，看起点与速度；易错：人类活动往往使群落演替按照不同于自然演替的速度和方向进行。',
    params: [{ key: 'k', label: '演替类型', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['初生演替', '次生演替'][Math.round(v)]; } }],
    calc: function (v) {
      var k = Math.round(clamp(v.k, 0, 1));
      return { k: k, name: ['初生演替', '次生演替'][k],
        start: ['沙丘、火山岩、冰川泥上（无土壤、无植被繁殖体）', '火灾后的草原、过量砍伐的森林、弃耕农田（保留土壤与种子等）'][k],
        proc: ['裸岩 → 地衣 → 苔藓 → 草本 → 灌木 → 乔木', '一年生草本 → 多年生草本 → 灌木 → 乔木（速度较快）'][k] };
    },
    draw: function (v) {
      var c = this.calc(v), k = c.k, s = HEAD(c.name + '：' + c.start);
      s += CHAIN(k === 0 ?
        [{ t: '裸岩', s: '', c: GRAY }, { t: '地衣', s: '', c: ORANGE }, { t: '苔藓', s: '', c: GREEN },
          { t: '草本', s: '', c: TEAL }, { t: '灌木', s: '', c: BLUE }, { t: '森林', s: '', c: PURPLE }] :
        [{ t: '弃耕农田', s: '', c: GRAY }, { t: '一年生草本', s: '', c: ORANGE }, { t: '多年生草本', s: '', c: GREEN },
          { t: '灌木', s: '', c: TEAL }, { t: '乔木林', s: '', c: PURPLE }],
        4, 144);
      s += NOTE(36, 240, 468, 70, [
        ['演替过程', c.proc, ORANGE, 9.8],
        ['起点与速度', c.start + '；' + (k === 0 ? '历经时间长、速度慢' : '保留土壤条件与繁殖体，速度快'), BLUE, 9.4],
        ['易错', '演替是优势取代而非完全取代，一般不导致原有物种全部消失；人类活动可改变演替的速度和方向', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['演替类型', c.name], ['起点', c.start], ['过程', c.proc],
        ['易错', '演替是「优势取代」；人类活动常改变演替速度与方向']]);
    }
  });

  /* s89 生态系统组成成分 */
  BI({
    id: 'bio-s89', title: '生态系统的组成成分',
    match: ['生态系统成分', '生产者', '消费者', '分解者', '非生物环境'],
    formula: '生态系统由非生物的物质和能量、生产者、消费者、分解者组成；生产者是基石，分解者促进物质循环，食物链只含生产者与消费者',
    hint: '切换组成成分，看作用与实例；易错：食物链中不含分解者和非生物成分；消费者不是生态系统必不可少的成分。',
    params: [{ key: 'k', label: '组成成分', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['非生物环境', '生产者', '消费者', '分解者'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '非生物的物质和能量', ex: '阳光、热能、空气、水、土壤、无机盐等', role: '为生物提供物质和能量基础', col: GOLD },
        { name: '生产者（自养生物）', ex: '绿色植物、蓝细菌、硝化细菌、光合细菌', role: '把无机物合成有机物、把光能/化学能转化为有机物中化学能，是生态系统的基石', col: GREEN },
        { name: '消费者（异养）', ex: '多数动物、寄生生物', role: '加快生态系统物质循环，对植物传粉与种子传播有重要作用', col: BLUE },
        { name: '分解者（异养）', ex: '营腐生生活的细菌、真菌及腐食动物（蚯蚓、蜣螂）', role: '将动植物遗体和动物排遗物中的有机物分解为无机物，保障物质循环顺利进行', col: ORANGE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 3)), s = HEAD('生态系统成分：' + c.name, c.role);
      var names = ['非生物环境', '生产者', '消费者', '分解者'], cols = [GOLD, GREEN, BLUE, ORANGE];
      for (var i = 0; i < 4; i++) s += FBOX(46 + i * 116, 84, 104, 62, names[i], '', cols[i], i === k);
      s += AR(210, 164, 148, 150, ORANGE, 1.8) + AR(326, 164, 264, 150, ORANGE, 1.8);
      s += AR(148, 164, 442, 164, BROWN, 1.8) + AR(442, 164, 90, 164, BROWN, 1.8);
      s += T(270, 198, c.ex, c.col, 9.6, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['当前成分', c.name + '：' + c.role, c.col, 9.6],
        ['必备成分', '生产者与分解者是生态系统必不可少的成分；消费者可加快物质循环但非必需', ORANGE, 9.6],
        ['易错', '食物链只由生产者和消费者构成，不包含分解者与非生物环境；硝化细菌是生产者（化能自养）', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['组成成分', c.name + '：' + c.ex], ['作用', c.role],
        ['结构', '非生物物质和能量 + 生产者 + 消费者 + 分解者'],
        ['易错', '食物链不含分解者；生产者是自养生物，不仅限于绿色植物']]);
    }
  });

  /* s90 食物链与食物网 */
  BI({
    id: 'bio-s90', title: '食物链、食物网与营养级',
    match: ['食物链', '食物网', '营养级', '生物富集', '箭头方向'],
    formula: '食物链起点是生产者，箭头由被捕食者指向捕食者（表示物质和能量流动方向）；同一生物在不同食物链中可占不同营养级',
    hint: '调「营养级」，看能量传递与生物富集；易错：箭头指向捕食者（能量流向），不是「谁吃谁」的捕食方向。',
    params: [{ key: 'k', label: '营养级', min: 1, max: 4, step: 1, def: 3 }],
    calc: function (v) {
      var arr = [null,
        { name: '第一营养级（生产者）', ex: '草', e: 10000, tox: 1 },
        { name: '第二营养级（初级消费者）', ex: '兔 / 鼠', e: 1000, tox: 10 },
        { name: '第三营养级（次级消费者）', ex: '狐 / 蛇', e: 100, tox: 100 },
        { name: '第四营养级（三级消费者）', ex: '鹰', e: 10, tox: 1000 }];
      return arr[Math.round(clamp(v.k, 1, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('食物链：草 → 兔 → 狐 → 鹰（箭头指向捕食者）', c.name + '：' + c.ex + '｜能量约 ' + c.e + '｜难降解有毒物质相对浓度 ' + c.tox);
      s += B(46, 82, 100, 60, '#e6f2df', GREEN, 1.6, 7) + T(96, 118, '草', GREEN, 11, 800, 'middle');
      s += B(176, 82, 100, 60, '#dbeaff', BLUE, 1.6, 7) + T(226, 118, '兔', BLUE, 11, 800, 'middle');
      s += B(306, 82, 100, 60, '#ffe6c8', ORANGE, 1.6, 7) + T(356, 118, '狐', ORANGE, 11, 800, 'middle');
      s += B(436, 82, 68, 60, '#fdeaea', RED, 1.6, 7) + T(470, 118, '鹰', RED, 11, 800, 'middle');
      s += AR(148, 112, 174, 112, ORANGE, 2.4) + AR(278, 112, 304, 112, ORANGE, 2.4) + AR(408, 112, 434, 112, ORANGE, 2.4);
      var bx = [76, 206, 336, 446][Math.round(clamp(v.k, 1, 4)) - 1];
      s += EL(bx + 20, 174, 22, 13, '#ffe6c8', RED, 2) + T(bx + 20, 178, c.e, RED, 9, 800, 'middle');
      s += T(270, 206, '能量逐级递减（10%~20% 传递）；有毒物质沿食物链富集（营养级越高浓度越高）', ORANGE, 9.4, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['书写规范', '起点必须是生产者；箭头指向捕食者（物质和能量流动方向）；不写分解者与非生物成分', ORANGE, 9.8],
        ['食物网', '多条食物链交错连接成食物网；食物网越复杂，生态系统抵抗外界干扰能力通常越强', BLUE, 9.6],
        ['易错', '营养级越高能量越少但难降解有毒物质越多（生物富集）；同一生物在不同食物链中营养级可能不同', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['营养级', c.name + '（' + c.ex + '）'], ['相对能量', c.e + '（按 10% 传递示意）'],
        ['有毒物质相对浓度', c.tox + '（生物富集）'],
        ['易错', '食物链箭头指向捕食者（能量流向）；不含分解者']]);
    }
  });

  /* s91 生态系统能量流动 */
  BI({
    id: 'bio-s91', title: '生态系统能量流动过程',
    match: ['能量流动', '同化量', '呼吸散失', '用于生长发育繁殖', '逐级递减'],
    formula: '某营养级同化量 = 摄入量 − 粪便量 = 呼吸作用散失量 + 用于生长、发育和繁殖的能量；能量单向流动、逐级递减（效率 10%~20%）',
    hint: '调「呼吸散失比例」，看用于生长发育繁殖的能量；易错：粪便中的能量属于上一营养级的同化量，不属于本营养级同化量。',
    params: [{ key: 'r', label: '呼吸散失占同化量比例 (%)', min: 30, max: 90, step: 10, def: 60 }],
    calc: function (v) {
      return { r: v.r, grow: 100 - v.r, next: Math.round((100 - v.r) * 0.15) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('能量流动：同化量的去向', '呼吸散失 ' + c.r + '% + 用于生长发育繁殖 ' + c.grow + '% = 100%');
      s += B(46, 84, 448, 42, '#e6f2df', GREEN, 1.6, 6) + T(270, 110, '本营养级同化量 100%（摄入量 − 粪便量）', GREEN, 10.2, 800, 'middle');
      s += AR(200, 128, 200, 154, RED, 2.4) + AR(340, 128, 340, 154, ORANGE, 2.4);
      s += B(66, 156, 190, 50, '#fdeaea', RED, 1.6, 6) + T(161, 186, '呼吸散失 ' + c.r + '%（热能）', RED, 9.8, 800, 'middle');
      s += B(284, 156, 190, 50, '#ffe6c8', ORANGE, 1.6, 6) + T(379, 186, '生长发育繁殖 ' + c.grow + '%', ORANGE, 9.8, 800, 'middle');
      s += AR(379, 208, 379, 222, ORANGE, 2) + T(379, 232, '流入下一营养级约 ' + c.next + '% / 流向分解者', ORANGE, 9, 800, 'middle');
      s += NOTE(36, 244, 468, 66, [
        ['核心关系', '同化量 = 摄入量 − 粪便量 = 呼吸散失 + 用于生长发育繁殖；后者再分为流入下一营养级、流向分解者与未被利用', ORANGE, 9.4],
        ['特点', '单向流动（不循环）、逐级递减（相邻营养级传递效率 10%~20%，因呼吸散失与未被利用）', BLUE, 9.6],
        ['易错', '粪便量属于上一营养级同化量；能量不能循环利用，物质可以循环', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['呼吸散失 / 生长发育繁殖', c.r + '% / ' + c.grow + '%'],
        ['流入下一营养级', '约 ' + c.next + '%（按 15% 传递示意）'],
        ['关系式', '同化量 = 摄入量 − 粪便量 = 呼吸散失 + 生长发育繁殖'],
        ['特点', '单向流动、逐级递减（10%~20%）；粪便能量归上一营养级']]);
    }
  });

  /* s92 能量传递效率计算 */
  BI({
    id: 'bio-s92', title: '相邻营养级能量传递效率计算',
    match: ['能量传递效率', '10%到20%', '最多最少', '能量计算'],
    formula: '能量传递效率 = 下一营养级同化量 ÷ 上一营养级同化量 × 100%，一般为 10%~20%；求「最多」用 20%，求「最少」用 10%',
    hint: '调「传递效率」，看 1000 kJ 生产者能量传到第三营养级的范围；易错：传递效率用「同化量」计算，不是摄入量。',
    params: [{ key: 'e', label: '传递效率 (%)', min: 10, max: 20, step: 1, def: 10 }],
    calc: function (v) {
      return { e: v.e, lv2: Math.round(1000 * v.e / 100), lv3: Math.round(1000 * Math.pow(v.e / 100, 2)) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('能量传递效率计算（生产者 1000 kJ）', '效率 ' + c.e + '% → 第二营养级 ' + c.lv2 + ' kJ，第三营养级 ' + c.lv3 + ' kJ');
      s += B(46, 90, 120, 66, '#e6f2df', GREEN, 1.6, 6) + T(106, 120, '生产者', GREEN, 10, 800, 'middle') + T(106, 144, '1000 kJ', GREEN, 10, 800, 'middle');
      s += B(210, 90, 120, 66, '#dbeaff', BLUE, 1.6, 6) + T(270, 120, '初级消费者', BLUE, 9.5, 800, 'middle') + T(270, 144, c.lv2 + ' kJ', BLUE, 10, 800, 'middle');
      s += B(374, 90, 120, 66, '#ffe6c8', ORANGE, 1.6, 6) + T(434, 120, '次级消费者', ORANGE, 9.5, 800, 'middle') + T(434, 144, c.lv3 + ' kJ', ORANGE, 10, 800, 'middle');
      s += AR(168, 122, 208, 122, ORANGE, 2.4) + AR(332, 122, 372, 122, ORANGE, 2.4);
      s += T(270, 190, '最高营养级获得「最多」按 20% 连乘，「最少」按 10% 连乘', ORANGE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['公式', '传递效率 = 下一营养级同化量 ÷ 上一营养级同化量 × 100%（范围通常 10%~20%）', ORANGE, 9.8],
        ['范围示例', '生产者 1000 kJ → 第三营养级最少 1000×10%×10% = 10 kJ，最多 1000×20%×20% = 40 kJ', BLUE, 9.6],
        ['易错', '已知「需要多少生产者」时用除法；计算必须用同化量，不能用摄入量或粪便量', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['传递效率', c.e + '%'],
        ['各级能量', '生产者 1000 kJ → 第二 ' + c.lv2 + ' kJ → 第三 ' + c.lv3 + ' kJ'],
        ['求最多/最少', '最多按 20% 连乘，最少按 10% 连乘'],
        ['易错', '效率按同化量计算；正推用乘法，逆推用除法']]);
    }
  });

  /* s93 碳循环 */
  BI({
    id: 'bio-s93', title: '生态系统碳循环',
    match: ['碳循环', 'CO2', '光合作用', '呼吸作用', '化石燃料', '温室效应'],
    formula: '大气 CO₂ 经光合作用/化能合成作用进入生物群落，经生产者与消费者呼吸、分解者分解及化石燃料燃烧返回大气',
    hint: '调「化石燃料燃烧量」，看大气 CO₂ 收支；易错：碳在生物群落与无机环境间主要以 CO₂ 形式循环，在群落内部以含碳有机物形式传递。',
    params: [{ key: 'b', label: '化石燃料燃烧强度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { b: v.b, co2: Math.round(50 + v.b * 0.5), state: v.b >= 60 ? '排放 > 固定，温室效应增强' : v.b <= 20 ? '排放较低，碳收支趋平衡' : '碳循环接近平衡' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('碳循环：光合固定 ⇄ 呼吸与燃烧释放', c.state);
      s += B(42, 84, 130, 52, '#dbeaff', BLUE, 1.6, 7) + T(107, 115, '大气 CO₂', BLUE, 10.5, 800, 'middle');
      s += B(212, 84, 130, 52, '#e6f2df', GREEN, 1.6, 7) + T(277, 115, '生产者', GREEN, 10.5, 800, 'middle');
      s += B(382, 84, 116, 52, '#ffe6c8', ORANGE, 1.6, 7) + T(440, 115, '消费者', ORANGE, 10.5, 800, 'middle');
      s += B(212, 166, 130, 44, '#f7f9fc', BROWN, 1.6, 7) + T(277, 192, '分解者', BROWN, 10, 800, 'middle');
      s += B(382, 166, 116, 44, '#fdeaea', RED, 1.6, 7) + T(440, 192, '化石燃料', RED, 10, 800, 'middle');
      s += AR(176, 102, 210, 102, GREEN, 2.4) + T(194, 92, '光合', GREEN, 8.5, 800, 'middle');
      s += AR(210, 122, 176, 122, BLUE, 2.2) + AR(344, 110, 380, 110, ORANGE, 2.2);
      s += AR(440, 140, 440, 162, BROWN, 1.8) + AR(277, 140, 277, 162, GREEN, 1.8);
      s += AR(380, 188, 176, 188, RED, 1.6 + c.b / 40) + AR(110, 162, 110, 138, RED, 1.6 + c.b / 40);
      s += NOTE(36, 240, 468, 70, [
        ['循环形式', '生物群落 ↔ 无机环境之间主要以 CO₂ 形式循环；群落内部沿食物链以含碳有机物形式传递', ORANGE, 9.4],
        ['平衡与失衡', '大气 CO₂ 相对浓度约 ' + c.co2 + '%：' + c.state + '；碳中和需减少化石燃料燃烧并增加植树造林等碳汇', BLUE, 9.4],
        ['易错', '碳循环具有全球性；物质可循环反复利用，能量不能循环；化石燃料燃烧是额外释放 CO₂ 的主要人为来源', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['燃烧强度', c.b + '% → 大气 CO₂ 相对指数 ' + c.co2 + '%（' + c.state + '）'],
        ['循环途径', '光合固定；呼吸、分解与燃烧释放'],
        ['存在形式', '群落与无机环境间以 CO₂，群落内部以含碳有机物'],
        ['易错', '碳循环具有全球性；物质循环、能量不循环']]);
    }
  });

  /* s94 氮循环与水循环 */
  BI({
    id: 'bio-s94', title: '氮循环与生态系统的物质循环',
    match: ['氮循环', '固氮菌', '硝化细菌', '反硝化细菌', '物质循环'],
    formula: 'N₂ 经生物固氮/高能固氮变为含氮化合物被植物吸收，沿食物链传递，经氨化、硝化与反硝化作用返回 N₂；物质循环具全球性',
    hint: '切换氮转化环节，看微生物作用；易错：固氮菌将 N₂ 转成氨/铵盐，反硝化细菌将硝酸盐还原为 N₂ 返回大气。',
    params: [{ key: 'k', label: '氮转化环节', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['生物固氮', '硝化作用', '氨化作用', '反硝化作用'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '生物固氮', ex: '根瘤菌、固氮菌将 N₂ → NH₃/NH₄⁺', who: '固氮微生物（共生或自生）', col: GREEN },
        { name: '硝化作用', ex: 'NH₄⁺ → NO₂⁻ → NO₃⁻（需氧），供植物吸收', who: '亚硝化细菌、硝化细菌（自养）', col: BLUE },
        { name: '氨化作用', ex: '动植物遗体、排遗物中蛋白质 → NH₃/NH₄⁺', who: '腐生细菌与真菌（分解者）', col: ORANGE },
        { name: '反硝化作用', ex: 'NO₃⁻ → N₂ 返回大气（缺氧条件）', who: '反硝化细菌（厌氧）', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('氮循环关键环节：' + c.name, c.ex + '；执行者：' + c.who);
      s += CHAIN([{ t: 'N₂（大气）', s: '', c: GRAY }, { t: 'NH₄⁺', s: '', c: GREEN },
        { t: 'NO₃⁻', s: '', c: BLUE }, { t: '生物有机氮', s: '', c: ORANGE }, { t: 'N₂', s: '', c: PURPLE }],
        Math.round(clamp(v.k, 0, 3)) + 1, 144);
      s += NOTE(36, 240, 468, 70, [
        ['当前环节', c.name + '：' + c.ex + '（' + c.who + '）', c.col, 9.8],
        ['物质循环特点', '全球性、循环反复利用；水循环、碳循环、氮循环、硫循环相互联系，共同维系生态系统', BLUE, 9.6],
        ['易错', '硝化细菌是自养生物（生产者），固氮根瘤菌与豆科植物互利共生；植物不能直接吸收 N₂', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['氮转化环节', c.name + '：' + c.ex], ['参与生物', c.who],
        ['物质循环特点', '全球性、反复循环利用'],
        ['易错', '硝化细菌属生产者；植物只能吸收铵盐/硝酸盐，不能直接利用 N₂']]);
    }
  });

  /* s95 生态系统的信息传递 */
  BI({
    id: 'bio-s95', title: '生态系统的信息传递',
    match: ['信息传递', '物理信息', '化学信息', '行为信息', '信息素'],
    formula: '信息分物理信息（光、声、温度、磁场）、化学信息（性外激素等）和行为信息（孔雀开屏、蜜蜂舞蹈）；信息传递可调节种间关系、利于生物繁衍',
    hint: '切换信息类型，看实例与作用；易错：信息往往是双向传递的，能量是单向流动，物质是循环往复。',
    params: [{ key: 'k', label: '信息类型', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['物理信息', '化学信息', '行为信息'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '物理信息', ex: '光、声、温度、湿度、磁场（如蝙蝠回声定位、日照长短触发开花）', col: BLUE },
        { name: '化学信息', ex: '性外激素、植物挥发物、告警信息素（如昆虫性引诱剂）', col: ORANGE },
        { name: '行为信息', ex: '孔雀开屏、蜜蜂摆尾舞、雄鸟求偶炫耀', col: GREEN }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生态系统的信息传递：' + c.name, c.ex);
      s += C(140, 140, 32, '#e6f2df', GREEN, 1.8) + T(140, 144, '信息源', GREEN, 10, 800, 'middle');
      s += C(400, 140, 32, '#dbeaff', BLUE, 1.8) + T(400, 144, '接受者', BLUE, 10, 800, 'middle');
      s += AR(176, 128, 362, 128, c.col, 2.8) + AR(362, 154, 176, 154, c.col, 2.2, true);
      s += T(270, 112, c.name + '（常为双向）', c.col, 10, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['作用', '个体生命活动正常进行离不开信息传递；生物种群繁衍离不开信息传递；调节种间关系以维持生态系统稳定', ORANGE, 9.4],
        ['实践应用', '利用昆虫信息素诱捕或警示有害动物（生物防治）；利用声/光信号提高农产品或畜产品产量', BLUE, 9.6],
        ['易错', '信息可来自无机环境也可来自生物；信息传递往往是双向的，与能量单向流动不同', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['信息类型', c.name + '：' + c.ex],
        ['三大作用', '保障个体生命活动、利于种群繁衍、调节种间关系维持稳定'],
        ['应用', '性引诱剂诱杀害虫（生物防治）等'],
        ['易错', '信息传递常为双向，能量单向流动，物质循环往复']]);
    }
  });

  /* s96 生态系统稳定性 */
  BI({
    id: 'bio-s96', title: '抵抗力稳定性与恢复力稳定性',
    match: ['抵抗力稳定性', '恢复力稳定性', '生态系统稳定性', '自我调节能力', '负反馈'],
    formula: '生态系统具有一定的自我调节能力（基础是负反馈调节）；一般组分越多、营养结构越复杂，抵抗力稳定性越高，恢复力稳定性往往越低',
    hint: '调「生态系统复杂程度」，看抵抗力与恢复力变化；易错：恢复力与抵抗力不总是完全相反（如极地苔原两者都低）。',
    params: [{ key: 'c', label: '营养结构复杂程度 (%)', min: 0, max: 100, step: 20, def: 60 }],
    calc: function (v) {
      return { c: v.c, resist: Math.round(v.c), recover: Math.round(100 - v.c * 0.8),
        ex: v.c >= 70 ? '热带雨林：抵抗力高、恢复力较低' : v.c <= 20 ? '北极苔原/荒漠：抵抗力低、恢复力也低' : '草原/农田：居中' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生态系统稳定性：自我调节能力', c.ex);
      s += B(60, 84, 420, 40, '#f7f9fc', '#c3cad6', 1.2, 6) + B(63, 87, Math.round(414 * c.resist / 100), 34, GREEN, 'none', 0, 4);
      s += T(270, 109, '抵抗力稳定性 ' + c.resist + '%（抵抗干扰、保持原状）', GREEN, 9.8, 800, 'middle');
      s += B(60, 140, 420, 40, '#f7f9fc', '#c3cad6', 1.2, 6) + B(63, 143, Math.round(414 * c.recover / 100), 34, BLUE, 'none', 0, 4);
      s += T(270, 165, '恢复力稳定性 ' + c.recover + '%（受破坏后恢复）', BLUE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['基础', '自我调节能力的基础是负反馈调节；调节能力有一定限度，超过限度生态系统会遭到破坏', ORANGE, 9.6],
        ['一般规律', '组分越多、食物网越复杂 → 自我调节能力越强 → 抵抗力稳定性越高；恢复力常相反', BLUE, 9.6],
        ['易错', '抵抗力与恢复力不绝对负相关（如苔原、荒漠两者均低）；提高稳定性应增加生物多样性而非引入随意外来种', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['复杂程度', c.c + '% → 抵抗力 ' + c.resist + '%、恢复力 ' + c.recover + '%'],
        ['典型系统', c.ex], ['基础', '负反馈调节提供自我调节能力，但有一定限度'],
        ['易错', '抵抗力与恢复力不总相反；苔原两者都低']]);
    }
  });

  /* s97 生态平衡与自我调节 */
  BI({
    id: 'bio-s97', title: '生态平衡与负反馈调节实例',
    match: ['生态平衡', '负反馈调节', '捕食者数量', '自我调节', '稳态'],
    formula: '生态平衡是生态系统的结构和功能处于相对稳定的一种状态（动态平衡）；负反馈调节使系统偏离后回归平衡',
    hint: '调「猎物数量扰动」，看捕食者数量滞后响应与负反馈纠偏；易错：生态平衡是动态平衡，不是各成分数量恒定不变。',
    params: [{ key: 'd', label: '猎物初始增加量 (%)', min: 10, max: 80, step: 10, def: 40 }],
    calc: function (v) {
      return { d: v.d, pred: Math.round(v.d * 0.7), final: Math.round(v.d * 0.2),
        chain: '猎物↑ → 食物充足使捕食者↑ → 捕食加强使猎物回落 → 捕食者随之回落' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('负反馈调节实例：捕食者与猎物', c.chain);
      s += B(46, 84, 140, 56, '#e6f2df', GREEN, 1.6, 7) + T(116, 118, '猎物 +' + c.d + '%', GREEN, 10, 800, 'middle');
      s += B(200, 84, 140, 56, '#ffe6c8', ORANGE, 1.6, 7) + T(270, 118, '捕食者 +' + c.pred + '%', ORANGE, 10, 800, 'middle');
      s += AR(188, 112, 198, 112, ORANGE, 2.6);
      s += PATH('M 270 142 L 270 178 L 116 178 L 116 142', 'none', RED, 2.4, true) + AR(116, 144, 116, 142, RED, 2.4);
      s += T(193, 170, '负反馈抑制：猎物回落至 +' + c.final + '%', RED, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['生态平衡特征', '结构平衡（各成分比例协调）、功能平衡（收支相对平衡）、收支平衡；属动态平衡', ORANGE, 9.6],
        ['调节机制', '负反馈调节在生态系统中普遍存在，是自我调节能力的基础；正反馈往往使系统偏离加剧', BLUE, 9.6],
        ['易错', '生态平衡不是数量恒定不变；自我调节能力有限，超过阈值（如过度捕捞、严重污染）会导致平衡崩溃', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['猎物扰动', '+' + c.d + '% → 捕食者约 +' + c.pred + '% → 猎物回落至 +' + c.final + '%'],
        ['调节链', c.chain], ['机制', '负反馈调节'],
        ['易错', '生态平衡是动态平衡，自我调节能力有一定限度']]);
    }
  });

  /* s98 生物多样性的价值与保护 */
  BI({
    id: 'bio-s98', title: '生物多样性的价值与保护策略',
    match: ['直接价值', '间接价值', '潜在价值', '就地保护', '生物多样性价值'],
    formula: '生物多样性价值包括直接价值（食用/药用/工业原料/旅游/科研）、间接价值（生态功能，明显大于直接价值）和潜在价值；保护以就地保护最有效',
    hint: '切换价值类型，看例子；易错：生态调节功能属于「间接价值」，通常远大于直接价值；尚未发现的价值为潜在价值。',
    params: [{ key: 'k', label: '价值或措施', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['直接价值', '间接价值', '潜在价值', '保护措施'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '直接价值', ex: '食用、药用、工业原料、旅游观赏、科学研究、文学艺术创作', col: ORANGE },
        { name: '间接价值（生态功能）', ex: '调节气候、涵养水源、保持水土、防风固沙、维持生态系统稳定，明显大于直接价值', col: GREEN },
        { name: '潜在价值', ex: '目前人类尚不清楚的价值（野生生物可能蕴藏的未来药物或基因资源）', col: PURPLE },
        { name: '保护措施', ex: '就地保护（自然保护区，最有效）、迁地保护（动植物园/种质库）、加强立法执法与宣传教育', col: BLUE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生物多样性：' + c.name, c.ex);
      s += B(40, 80, 460, 136, '#f7f9fc', c.col, 1.8, 7);
      s += T(270, 124, c.name, c.col, 13, 800, 'middle');
      s += T(270, 164, c.ex.slice(0, 42), GRAY, 9.8, 700, 'middle');
      if (c.ex.length > 42) s += T(270, 186, c.ex.slice(42), GRAY, 9.8, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['三个层次', '基因（遗传）多样性、物种多样性、生态系统多样性；物种多样性实质是基因多样性', ORANGE, 9.6],
        ['价值比较', '间接价值（生态功能）明显大于直接价值；潜在价值指尚未认识到的价值', BLUE, 9.8],
        ['易错', '就地保护是保护生物多样性最有效的措施；保护不等于禁止开发利用，应合理可持续利用', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['类别', c.name], ['内容', c.ex],
        ['层次', '基因、物种、生态系统多样性'],
        ['易错', '间接价值通常大于直接价值；就地保护最有效']]);
    }
  });

  /* s99 人口增长与生态足迹 */
  BI({
    id: 'bio-s99', title: '人口增长与生态足迹',
    match: ['生态足迹', '人口增长', '资源消耗', '可持续发展', '承载力'],
    formula: '生态足迹是维持某人口单位生存所需资源和吸纳其废弃物所需的土地及水域面积；生态足迹大于生态承载力时出现生态赤字',
    hint: '调「人均资源消耗」，看生态足迹与承载力对比；易错：生态足迹不只算碳排，还包括食物、住房、交通、用水与废弃物吸纳。',
    params: [{ key: 'c', label: '人均资源消耗指数', min: 20, max: 180, step: 20, def: 100 }],
    calc: function (v) {
      return { c: v.c, foot: Math.round(v.c * 0.9), cap: 90,
        gap: Math.round(v.c * 0.9 - 90), state: v.c * 0.9 > 90 ? '生态赤字（不可持续）' : '生态盈余（可持续范围）' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('生态足迹与生态承载力', '消耗指数 ' + c.c + ' → 足迹约 ' + c.foot + '、承载力 ' + c.cap + '（' + c.state + '）');
      s += B(80, 88, 150, 94, '#ffe6c8', ORANGE, 1.8, 6) + T(155, 126, '生态足迹', ORANGE, 11, 800, 'middle') + T(155, 156, c.foot, ORANGE, 12, 800, 'middle');
      s += B(310, 88, 150, 94, '#e6f2df', GREEN, 1.8, 6) + T(385, 126, '生态承载力', GREEN, 11, 800, 'middle') + T(385, 156, c.cap, GREEN, 12, 800, 'middle');
      s += AR(236, 134, 304, 134, c.gap > 0 ? RED : GREEN, 2.6);
      s += T(270, 206, c.gap > 0 ? '生态赤字约 ' + c.gap + '：需减排、节约资源与保护生态' : '生态盈余约 ' + (-c.gap) + '：处于承载力范围内',
        c.gap > 0 ? RED : GREEN, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['概念', '生态足迹＝维持生存所需资源与吸纳废弃物所需的土地和水域面积；生态承载力＝环境能提供的最大承载', ORANGE, 9.4],
        ['人口规律', '人口增长需与资源、环境相协调；随经济发展人均生态足迹常增大', BLUE, 9.6],
        ['易错', '生态足迹并非只计碳排放；生态足迹超过承载力即出现生态赤字，违背可持续发展原则', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['资源消耗指数', c.c + ' → 生态足迹约 ' + c.foot + '，承载力 ' + c.cap],
        ['盈余/赤字', c.state + '（差值 ' + c.gap + '）'],
        ['概念', '维持资源消耗与吸纳废弃物所需的土地和水域面积'],
        ['易错', '足迹大于承载力为生态赤字；可持续发展要求不超过生态承载力']]);
    }
  });

  /* s100 全球性生态环境问题 */
  BI({
    id: 'bio-s100', title: '全球性生态环境问题',
    match: ['全球变暖', '酸雨', '臭氧层破坏', '土地荒漠化', '生物多样性锐减'],
    formula: '全球性生态环境问题主要包括全球气候变化、水资源短缺、臭氧层破坏、酸雨、土地荒漠化、海洋污染和生物多样性锐减',
    hint: '切换环境问题，看成因与防治；易错：温室效应主要由 CO₂、CH₄ 等温室气体引起，臭氧层破坏主要由氟氯烃等引起。',
    params: [{ key: 'k', label: '环境问题', min: 0, max: 4, step: 1, def: 0,
      display: function (v) { return ['全球变暖', '酸雨', '臭氧层破坏', '土地荒漠化', '海洋污染'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '全球气候变化（变暖）', why: '化石燃料大量燃烧与毁林使大气 CO₂、CH₄ 等温室气体增加', way: '减排、发展清洁能源、植树造林增加碳汇', col: ORANGE },
        { name: '酸雨', why: '燃烧含硫煤与机动车尾气排放 SO₂、氮氧化物形成硫酸/硝酸（pH < 5.6）', way: '燃料脱硫、尾气净化、使用清洁能源', col: RED },
        { name: '臭氧层破坏', why: '氟氯烃（氟利昂）等物质破坏平流层臭氧', way: '禁用氟氯烃、使用无氟替代品', col: PURPLE },
        { name: '土地荒漠化', why: '过度放牧、过度开垦、过度樵采与水资源不合理利用，加上气候干旱', way: '合理载畜、退耕还林还草、防风固沙', col: BROWN },
        { name: '海洋污染', why: '陆源污染物排入、石油泄漏、塑料垃圾与富营养化', way: '控制陆源排放、治理污水、限制一次性塑料', col: BLUE }
      ][Math.round(clamp(v.k, 0, 4))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('全球性生态环境问题：' + c.name, c.why);
      s += B(40, 78, 460, 140, '#f7f9fc', c.col, 1.8, 7);
      s += T(270, 118, '成因：' + c.why.slice(0, 40), c.col, 9.6, 800, 'middle');
      if (c.why.length > 40) s += T(270, 142, c.why.slice(40), c.col, 9.6, 800, 'middle');
      s += T(270, 186, '对策：' + c.way, GREEN, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['主要问题', '全球气候变化、水资源短缺、臭氧层破坏、酸雨、土地荒漠化、海洋污染、生物多样性锐减', ORANGE, 9.4],
        ['当前问题与对策', c.name + '：' + c.way, c.col, 9.6],
        ['易错', '酸雨指 pH < 5.6 的降水，主要由 SO₂ 与氮氧化物导致；温室效应与臭氧层破坏成因不同', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['环境问题', c.name], ['成因', c.why], ['防治对策', c.way],
        ['特点', '全球性、需国际合作；酸雨 pH＜5.6，温室气体主要是 CO₂ 与 CH₄']]);
    }
  });

  /* ====================================================================
     选择性必修 3《生物技术与工程》（s101～s115）
     ==================================================================== */

  /* s101 传统发酵技术 */
  BI({
    id: 'bio-s101', title: '传统发酵技术：果酒、果醋、腐乳、泡菜',
    match: ['果酒', '果醋', '腐乳', '泡菜', '传统发酵'],
    formula: '果酒：酵母菌 18~30℃ 无氧；果醋：醋酸菌 30~35℃ 有氧；泡菜：乳酸菌无氧；腐乳：毛霉等分泌蛋白酶与脂肪酶',
    hint: '切换发酵食品，看菌种、氧气与温度；易错：果酒转果醋需升温并通氧；泡菜坛需水封造成无氧环境。',
    params: [{ key: 'k', label: '发酵食品', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['果酒', '果醋', '腐乳', '泡菜'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '果酒', micro: '酵母菌（真核）', o2: '先通气繁殖，后密封无氧产酒精', t: '18~30℃', rx: 'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂', col: PURPLE },
        { name: '果醋', micro: '醋酸菌（原核）', o2: '始终需充足氧气', t: '30~35℃', rx: '糖→醋酸；缺糖时 C₂H₅OH + O₂ → CH₃COOH + H₂O', col: ORANGE },
        { name: '腐乳', micro: '毛霉等真菌', o2: '需氧', t: '15~18℃', rx: '蛋白酶分解蛋白质为肽和氨基酸，脂肪酶分解脂肪为甘油和脂肪酸', col: BROWN },
        { name: '泡菜', micro: '乳酸菌（原核）', o2: '严格无氧（坛口水封）', t: '室温', rx: 'C₆H₁₂O₆ → 2C₃H₆O₃（乳酸）', col: GREEN }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('传统发酵：' + c.name, '菌种：' + c.micro + '｜' + c.o2 + '｜' + c.t);
      s += B(40, 78, 460, 136, '#f7f9fc', c.col, 1.8, 7);
      s += T(270, 116, c.rx.slice(0, 44), c.col, 10, 800, 'middle');
      if (c.rx.length > 44) s += T(270, 142, c.rx.slice(44), c.col, 10, 800, 'middle');
      s += T(270, 184, '氧气条件：' + c.o2 + '；温度：' + c.t, GRAY, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['发酵条件', c.micro + '：' + c.o2 + '，' + c.t, c.col, 9.8],
        ['操作要点', '果酒装置需留 1/3 空间并定期拧松排气；果醋制作需在果酒基础上通氧升温；泡菜坛水封隔绝空气', ORANGE, 9.4],
        ['易错', '醋酸菌为好氧菌、乳酸菌为厌氧菌；传统发酵多为天然混合菌种，非纯培养', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['食品', c.name + '：' + c.micro], ['条件', c.o2 + '，' + c.t], ['反应/原理', c.rx],
        ['易错', '果酒改果醋需升温并持续通氧；泡菜坛水封保持无氧']]);
    }
  });

  /* s102 微生物培养与无菌技术 */
  BI({
    id: 'bio-s102', title: '无菌技术与微生物培养',
    match: ['无菌技术', '消毒', '灭菌', '接种环', '超净工作台'],
    formula: '消毒使用较温和理化方法杀死物体表面或内部部分微生物（含芽孢除外）；灭菌使用强烈理化方法杀死物体内外所有微生物（含芽孢和孢子）',
    hint: '切换操作对象，看正确的消毒/灭菌方法；易错：培养基用高压蒸汽灭菌，接种环用灼烧灭菌，操作者双手用酒精消毒。',
    params: [{ key: 'k', label: '操作对象', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['培养基', '接种环/涂布器', '玻璃器皿', '操作者双手/台面'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '培养基', way: '高压蒸汽灭菌（湿热灭菌，121℃、约 100 kPa、15~30 min）', type: '灭菌', col: BLUE },
        { name: '接种环/涂布器', way: '灼烧灭菌（酒精灯火焰充分燃烧层灼烧至红热）', type: '灭菌', col: ORANGE },
        { name: '玻璃器皿（吸管/培养皿）', way: '干热灭菌（干热灭菌箱 160~170℃ 加热 2 h）', type: '灭菌', col: PURPLE },
        { name: '双手 / 超净台面', way: '酒精棉球擦拭消毒；台面可用紫外线或化学消毒剂处理', type: '消毒', col: GREEN }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('无菌技术：' + c.name + '（' + c.type + '）', c.way);
      s += B(40, 78, 460, 138, '#f7f9fc', c.col, 1.8, 7);
      s += T(270, 124, c.type + '方法', c.col, 12, 800, 'middle');
      s += T(270, 162, c.way.slice(0, 42), GRAY, 9.6, 700, 'middle');
      if (c.way.length > 42) s += T(270, 184, c.way.slice(42), GRAY, 9.6, 700, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['消毒 vs 灭菌', '消毒杀死部分微生物（不含芽孢和孢子），较温和；灭菌杀死全部微生物（含芽孢和孢子）', ORANGE, 9.6],
        ['无菌操作', '在火焰旁操作、避免已灭菌器具接触污染物、接种前后灼烧接种环、操作在超净工作台进行', BLUE, 9.6],
        ['易错', '培养基不可用干热灭菌（易失水焦化）；接种环灼烧后须冷却再蘸菌液', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['对象', c.name + ' → ' + c.type], ['方法', c.way],
        ['常见灭菌法', '高压蒸汽灭菌（培养基）、干热灭菌（玻璃器皿）、灼烧灭菌（接种工具）'],
        ['易错', '消毒不能杀灭芽孢与孢子；灼烧后需冷却接种环以免烫死菌种']]);
    }
  });

  /* s103 培养基配制与灭菌 */
  BI({
    id: 'bio-s103', title: '培养基的成分与配制流程',
    match: ['培养基', '碳源', '氮源', '琼脂', 'pH'],
    formula: '培养基一般含水、碳源、氮源、无机盐；还需满足微生物对 pH、特殊营养物质及氧气的需求，配制流程为计算→称量→溶化→灭菌→倒平板',
    hint: '调「琼脂含量」，看固体/液体培养基；易错：琼脂是凝固剂一般不作为营养物质，培养基灭菌后再倒平板。',
    params: [{ key: 'a', label: '琼脂含量 (%)', min: 0, max: 2, step: 0.5, def: 1.5 }],
    calc: function (v) {
      return { a: v.a, type: v.a >= 1 ? '固体培养基（可形成菌落）' : '液体培养基（扩大培养/工业发酵）',
        ph: '细菌中性或微碱性；真菌偏酸性' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('培养基配制：' + c.type, '琼脂 ' + n(c.a, 1) + '%｜' + c.ph);
      s += CHAIN([{ t: '计算', s: '', c: GRAY }, { t: '称量', s: '', c: BLUE }, { t: '溶化', s: '', c: ORANGE },
        { t: '灭菌', s: '121℃高压蒸汽', c: RED }, { t: '倒平板', s: '约50℃凝固前', c: GREEN }], 3, 144);
      s += NOTE(36, 240, 468, 70, [
        ['基本成分', '水、碳源、氮源、无机盐；特殊微生物还需生长因子（如维生素、氨基酸）', ORANGE, 9.8],
        ['物理分类', '固体培养基（加琼脂，用于分离鉴定与菌落观察）；液体培养基（用于扩大培养和发酵）', BLUE, 9.6],
        ['易错', '琼脂一般不作为碳源或营养物质；调 pH 应在灭菌前；倒平板需等培养基冷却至约 50℃（不烫手）', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['琼脂', n(c.a, 1) + '% → ' + c.type], ['pH', c.ph],
        ['流程', '计算 → 称量 → 溶化 → 灭菌 → 倒平板'],
        ['易错', '琼脂是凝固剂不是营养成分；灭菌在倒平板之前']]);
    }
  });

  /* s104 微生物接种与活菌计数 */
  BI({
    id: 'bio-s104', title: '微生物接种与活菌计数',
    match: ['平板划线', '稀释涂布平板法', '菌落计数', '血细胞计数板', '30~300'],
    formula: '稀释涂布平板法通过统计菌落数估算活菌：每克样品菌株数 = (C/V) × M（C 菌落数、V 涂布体积、M 稀释倍数）；一般选 30~300 个菌落的平板计数',
    hint: '调「稀释倍数」，看菌落数是否落在可计数范围；易错：一个菌落可能由多个细胞繁殖形成，故活菌计数值偏小；显微镜直接计数包含死菌故偏大。',
    params: [{ key: 'd', label: '稀释倍数指数 (10ⁿ)', min: 3, max: 7, step: 1, def: 5 }],
    calc: function (v) {
      var n = Math.round(clamp(v.d, 3, 7)), C = Math.round(3000 / Math.pow(10, n - 3));
      return { n: n, M: Math.pow(10, n), C: C, ok: C >= 30 && C <= 300,
        est: Math.round(C / 0.1 * Math.pow(10, n)) };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('稀释涂布平板法：10^' + c.n + ' 稀释', c.ok ? '菌落约 ' + c.C + ' 个（30~300 有效）→ 约 ' + c.est + ' 个/g' : '菌落约 ' + c.C + ' 个（超出 30~300，不宜计数）');
      s += C(150, 146, 58, '#f7f9fc', BLUE, 2);
      var dots = Math.min(40, Math.max(2, Math.round(c.C / 8)));
      for (var i = 0; i < dots; i++) {
        var a = i * 2.4, r = 6 + (i * 13) % 44;
        s += C(150 + Math.cos(a) * r, 146 + Math.sin(a) * r, 3, c.ok ? GREEN : ORANGE, 'none', 0);
      }
      s += T(150, 218, '稀释 10^' + c.n + ' → 菌落 ' + c.C + ' 个', c.ok ? GREEN : RED, 9.5, 800, 'middle');
      s += AR(225, 146, 300, 146, ORANGE, 2.4) + T(405, 132, '涂布 0.1 mL', ORANGE, 9.5, 800, 'middle');
      s += T(405, 164, '估算约 ' + c.est + ' 个/g', BLUE, 9.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['接种方法', '平板划线法（连续划线逐步稀释分离单菌落）；稀释涂布平板法（可用于分离和活菌计数）', ORANGE, 9.4],
        ['计数公式', '每克样品菌数 = (平均菌落数 C ÷ 涂布体积 V) × 稀释倍数 M；选菌落 30~300 的平板', BLUE, 9.4],
        ['易错', '一个菌落可能由多个活菌形成，故稀释涂布法统计结果偏小；显微镜直接计数（血细胞计数板）含死菌故偏大', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['稀释倍数', '10^' + c.n + '（M=' + c.M + '）→ 菌落约 ' + c.C + ' 个'],
        ['是否可计数', c.ok ? '在 30~300 范围内，有效' : '超出 30~300 范围，需调整稀释倍数'],
        ['估算活菌数', '约 ' + c.est + ' 个/g（涂布 0.1 mL）'],
        ['易错', '稀释涂布法偏小（多菌成一菌落）；显微镜直接计数偏大（含死菌）']]);
    }
  });

  /* s105 选择培养基与鉴别培养基 */
  BI({
    id: 'bio-s105', title: '选择培养基与鉴别培养基',
    match: ['选择培养基', '鉴别培养基', '刚果红', '尿素分解菌', '伊红美蓝'],
    formula: '选择培养基允许特定种类微生物生长并抑制其他种类；鉴别培养基通过显色反应区分不同微生物（如刚果红透明圈筛纤维素分解菌）',
    hint: '切换培养基用途，看选择压力或鉴别现象；易错：选择培养基用于「筛选」，鉴别培养基用于「区分」，两者功能不同。',
    params: [{ key: 'k', label: '培养基与对象', min: 0, max: 3, step: 1, def: 0,
      display: function (v) { return ['尿素为唯一氮源', '纤维素为唯一碳源', '刚果红染色', '伊红美蓝培养基'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '选择培养基：尿素为唯一氮源', ex: '只有能合成脲酶分解尿素的微生物能生长，筛选尿素分解菌', type: '选择', col: ORANGE },
        { name: '选择培养基：纤维素为唯一碳源', ex: '只有能分泌纤维素酶的微生物能生长，筛选纤维素分解菌', type: '选择', col: GREEN },
        { name: '鉴别培养基：刚果红染色', ex: '纤维素被分解后出现透明圈，透明圈越大说明分解能力越强', type: '鉴别', col: BLUE },
        { name: '鉴别培养基：伊红美蓝', ex: '大肠杆菌代谢产酸与伊红美蓝结合，菌落呈黑色并带金属光泽', type: '鉴别', col: PURPLE }
      ][Math.round(clamp(v.k, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD(c.name, c.ex);
      s += C(150, 146, 58, c.k === 2 ? '#f2e4cd' : '#f7f9fc', c.col, 2);
      if (c.k === 2) s += C(150, 146, 28, '#fffdf5', BLUE, 1.6, true) + T(150, 150, '透明圈', BLUE, 9, 800, 'middle');
      else if (c.k === 3) s += C(150, 146, 20, '#2c2c2c', PURPLE, 1.4) + T(150, 220, '黑色带金属光泽', PURPLE, 9, 800, 'middle');
      else for (var i = 0; i < 5; i++) s += C(126 + (i * 23) % 50, 126 + (i * 31) % 44, 4, c.col, 'none', 0);
      s += AR(220, 146, 300, 146, ORANGE, 2.4) + T(395, 140, c.type + '培养基', c.col, 11, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['选择培养基', '根据微生物特殊营养要求或对某化学物质敏感性配制，只允许特定种类生长（如尿素/纤维素为唯一氮/碳源）', ORANGE, 9.4],
        ['鉴别培养基', '加入某种指示剂或化学药品产生明显特征，用于区分不同微生物（刚果红透明圈、伊红美蓝）', BLUE, 9.4],
        ['易错', '选择是「让谁长」，鉴别是「分出谁」；刚果红透明圈法筛选纤维素分解菌属于鉴别', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['培养基', c.name + '（' + c.type + '）'], ['原理与现象', c.ex],
        ['两类区别', '选择培养基筛选特定微生物；鉴别培养基通过显色区分微生物'],
        ['易错', '刚果红透明圈属鉴别；透明圈/菌落直径比可反映纤维素酶活性']]);
    }
  });

  /* s106 发酵工程基本环节 */
  BI({
    id: 'bio-s106', title: '发酵工程基本环节与发酵罐控制',
    match: ['发酵工程', '发酵罐', '中心环节', '无菌空气', '谷氨酸发酵'],
    formula: '发酵工程一般包括菌种选育、扩大培养和接种、培养基配制与灭菌、接种、发酵罐内发酵（中心环节）、分离提纯等产品获取',
    hint: '调「发酵罐 pH」，看谷氨酸发酵产物变化；易错：谷氨酸发酵 pH 7~8 产谷氨酸，pH 3~4 易生成乙酰谷氨酰胺。',
    params: [{ key: 'p', label: '发酵液 pH', min: 3, max: 9, step: 1, def: 7 }],
    calc: function (v) {
      return { p: v.p, prod: v.p >= 6 && v.p <= 8 ? '谷氨酸（目标产物）' : v.p <= 4 ? '乙酰谷氨酰胺（副产物）' : '产率下降',
        o2: '需持续通入无菌空气并搅拌，控制温度、pH 与溶氧' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('发酵罐：中心环节（条件控制）', 'pH ' + c.p + ' → ' + c.prod + '；' + c.o2);
      s += B(130, 74, 240, 134, '#eaf4ff', BLUE, 2, 12);
      s += L(150, 120, 350, 120, BLUE, 1.2, true);
      s += PATH('M 240 74 L 240 116', 'none', GRAY, 2.4) + EL(240, 128, 22, 8, '#c3cad6', GRAY, 1.2);
      s += AR(130, 100, 90, 100, TEAL, 2.2) + T(72, 96, '无菌空气', TEAL, 9, 800, 'end');
      s += T(250, 172, '搅拌 + 通气 + 温控 + pH 监测', BLUE, 9.5, 800, 'middle');
      s += B(392, 92, 112, 92, c.p >= 6 && c.p <= 8 ? '#e6f2df' : '#fdeaea', c.p >= 6 && c.p <= 8 ? GREEN : RED, 1.8, 7);
      s += T(448, 128, 'pH ' + c.p, c.p >= 6 && c.p <= 8 ? GREEN : RED, 11, 800, 'middle');
      s += T(448, 156, c.prod.slice(0, 6), c.p >= 6 && c.p <= 8 ? GREEN : RED, 8.8, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['基本环节', '菌种选育 → 扩大培养与培养基配制灭菌 → 接种 → 发酵罐内发酵（中心环节）→ 分离提纯获得产品', ORANGE, 9.4],
        ['条件控制', '随时检测微生物数量、产物浓度，严格控制温度、pH、溶氧、通气量与转速；需通入无菌空气并搅拌', BLUE, 9.4],
        ['易错', '谷氨酸发酵 pH 7~8 积累谷氨酸，pH 3~4 生成乙酰谷氨酰胺；发酵工程产品包括代谢物、酶、菌体等', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['pH', c.p + ' → ' + c.prod], ['通气搅拌', c.o2],
        ['中心环节', '发酵罐内发酵'], ['易错', 'pH 影响代谢产物种类；必须通入无菌空气，防止杂菌污染']]);
    }
  });

  /* s107 植物组织培养 */
  BI({
    id: 'bio-s107', title: '植物组织培养与细胞全能性',
    match: ['植物组织培养', '脱分化', '愈伤组织', '再分化', '细胞全能性'],
    formula: '离体植物器官/组织/细胞在无菌与适宜激素条件下，经脱分化形成愈伤组织，再分化形成胚状体或丛芽，发育为完整植株（原理：植物细胞全能性）',
    hint: '调「生长素/细胞分裂素比值」，看生根与生芽；易错：比值高利于生根、低利于生芽，适中促进愈伤组织形成。',
    params: [{ key: 'r', label: '生长素 / 细胞分裂素比值', min: 0.2, max: 2.0, step: 0.2, def: 0.6 }],
    calc: function (v) {
      return { r: v.r, res: v.r >= 1.2 ? '利于生根（形成完整小植株）' : v.r <= 0.6 ? '利于生芽（丛芽分化）' : '促进愈伤组织形成与增殖' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('植物组织培养：' + c.res, '生长素/细胞分裂素 = ' + n(c.r, 1));
      s += CHAIN([{ t: '外植体', s: '离体组织', c: GRAY }, { t: '脱分化', s: '避光', c: ORANGE },
        { t: '愈伤组织', s: '未分化细胞团', c: PURPLE }, { t: '再分化', s: '需光照', c: BLUE }, { t: '完整植株', s: '移栽', c: GREEN }],
        c.r >= 1.2 ? 4 : c.r <= 0.6 ? 3 : 2, 144);
      s += NOTE(36, 240, 468, 70, [
        ['理论基础', '植物细胞具有全能性（已分化细胞仍含完整遗传信息，在适宜条件下可发育成完整个体）', ORANGE, 9.8],
        ['激素调控', '生长素/细胞分裂素比值高→促生根；比值低→促生芽；适中→维持愈伤组织', BLUE, 9.8],
        ['易错', '脱分化通常需避光，再分化需给予适当光照（叶绿素形成）；整个过程必须无菌操作', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['激素比值', n(c.r, 1) + '：' + c.res],
        ['流程', '外植体 → 脱分化 → 愈伤组织 → 再分化 → 胚状体/丛芽 → 完整植株'],
        ['原理', '植物细胞的全能性'],
        ['易错', '比值高促根、低促芽；脱分化避光、再分化需光；全程无菌']]);
    }
  });

  /* s108 植物体细胞杂交 */
  BI({
    id: 'bio-s108', title: '植物体细胞杂交',
    match: ['体细胞杂交', '原生质体', '纤维素酶', '果胶酶', 'PEG'],
    formula: '用纤维素酶和果胶酶去除细胞壁获得原生质体，用物理/化学法（离心、电融合、PEG）诱导融合，再经植物组织培养得到杂种植株',
    hint: '调「融合阶段」，看去壁与原生质体融合；易错：该技术的最大优势是克服远缘杂交不亲和障碍，融合完成的标志是再生出细胞壁。',
    params: [{ key: 's', label: '操作阶段', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['酶解除壁', '诱导原生质体融合', '再生细胞壁', '组织培养成植株'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '酶解除壁', ex: '纤维素酶和果胶酶在等渗溶液中去除细胞壁，获得原生质体', col: ORANGE },
        { name: '诱导融合', ex: '物理法（离心、振动、电激）或化学法（PEG）诱导原生质体融合', col: BLUE },
        { name: '再生细胞壁', ex: '杂种细胞再生出细胞壁，是原生质体融合完成的标志', col: PURPLE },
        { name: '组织培养', ex: '杂种细胞经脱分化、再分化发育为「番茄—马铃薯」等体细胞杂种植株', col: GREEN }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('植物体细胞杂交：' + c.name, c.ex);
      s += B(36, 74, 468, 148, '#f2fbf3', '#c3cad6', 1.2, 5);
      s += C(150, 146, k === 0 ? 34 : 30, '#ffe6c8', ORANGE, k === 0 ? 3 : 1.6);
      s += C(390, 146, k === 0 ? 34 : 30, '#dbeaff', BLUE, k === 0 ? 3 : 1.6);
      if (k >= 1) s += AR(190, 146, 348, 146, ORANGE, 2.4) + AR(350, 162, 192, 162, ORANGE, 1.8, true);
      if (k >= 2) s += C(270, 146, 34, k === 3 ? '#e6f2df' : '#e8e1ff', k === 3 ? GREEN : PURPLE, 2.4);
      s += T(270, 206, k >= 2 ? '杂种细胞（含两亲本全部核遗传物质）' : '原生质体 A + B', PURPLE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['去壁与融合', '纤维素酶＋果胶酶去壁；PEG/电融合等诱导；再生出细胞壁标志融合完成', ORANGE, 9.6],
        ['最大优势', '克服远缘杂交不亲和的障碍，扩大亲本组合范围（如番茄—马铃薯植株）', BLUE, 9.8],
        ['易错', '酶解需在等渗溶液中防止原生质体吸水涨破；体细胞杂交后染色体组数为两亲本之和', RED, 9.6]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex],
        ['去壁酶', '纤维素酶和果胶酶（等渗条件）'], ['诱导方法', 'PEG、离心、电激等'],
        ['意义与易错', '克服远缘杂交不亲和障碍；再生细胞壁是融合完成标志']]);
    }
  });

  /* s109 动物细胞培养 */
  BI({
    id: 'bio-s109', title: '动物细胞培养与接触抑制',
    match: ['动物细胞培养', '胰蛋白酶', '原代培养', '传代培养', '接触抑制'],
    formula: '取动物组织剪碎，用胰蛋白酶或胶原蛋白酶分散成单个细胞，制成细胞悬液进行原代培养，贴壁细胞出现接触抑制后需传代培养',
    hint: '调「培养密度」，看接触抑制；易错：动物细胞培养需 95% 空气＋5% CO₂（CO₂ 维持 pH），10 代以内细胞核型正常，50 代后可能发生癌变。',
    params: [{ key: 'd', label: '细胞铺满比例 (%)', min: 10, max: 100, step: 10, def: 40 }],
    calc: function (v) {
      return { d: v.d, stop: v.d >= 90, state: v.d >= 90 ? '接触抑制：停止分裂，需传代培养' : v.d >= 50 ? '细胞快速增殖中' : '贴壁生长、开始增殖' };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('动物细胞培养：' + c.state, '培养条件：无菌无毒、适宜温 pH、95% 空气 + 5% CO₂');
      s += B(60, 76, 420, 126, '#f7f9fc', BLUE, 1.6, 7);
      var cnt = Math.round(c.d / 7);
      for (var i = 0; i < cnt; i++) s += EL(82 + (i % 10) * 38, 100 + Math.floor(i / 10) * 34, 14, 10,
        c.stop ? '#fdeaea' : '#dbeaff', c.stop ? RED : BLUE, 1.2);
      s += T(270, 216, '铺满比例 ' + c.d + '%' + (c.stop ? ' → 出现接触抑制，须用胰蛋白酶分散后传代' : ' → 贴壁生长、增殖'), c.stop ? RED : BLUE, 9.6, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['分散细胞', '机械剪碎后用胰蛋白酶或胶原蛋白酶处理（破坏细胞间蛋白质），不能用胃蛋白酶（适宜 pH 过酸）', ORANGE, 9.4],
        ['培养条件', '无菌无毒（加抗生素、定期换液）、适宜温度与 pH、营养（葡萄糖/氨基酸/动物血清等）、气体 95% 空气 + 5% CO₂', BLUE, 9.4],
        ['易错', '贴壁细胞有接触抑制（癌细胞失去接触抑制可无限增殖）；通常 10 代内核型正常，50 代后可能发生癌变', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['铺满比例', c.d + '%：' + c.state],
        ['分散酶', '胰蛋白酶或胶原蛋白酶'],
        ['气体条件', '95% 空气 + 5% CO₂（维持培养液 pH）'],
        ['易错', '接触抑制使正常细胞停止分裂；癌细胞失去接触抑制；10 代内核型正常']]);
    }
  });

  /* s110 单克隆抗体制备 */
  BI({
    id: 'bio-s110', title: '动物细胞融合与单克隆抗体',
    match: ['单克隆抗体', '杂交瘤细胞', '骨髓瘤细胞', 'B淋巴细胞', '专一抗体检验'],
    formula: '免疫 B 淋巴细胞与骨髓瘤细胞融合 → 选择培养基筛出杂交瘤细胞 → 专一抗体检验与克隆化培养 → 体外或小鼠腹腔培养制备单克隆抗体',
    hint: '调「筛选阶段」，看两次筛选的不同目的；易错：第一次筛杂交瘤细胞，第二次筛能分泌所需专一抗体的杂交瘤细胞。',
    params: [{ key: 's', label: '制备阶段', min: 0, max: 3, step: 1, def: 2,
      display: function (v) { return ['免疫与融合', '第一次筛选', '第二次筛选', '大量制备'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '免疫接种与细胞融合', ex: '给小鼠注射特定抗原，取脾中已免疫 B 淋巴细胞与骨髓瘤细胞用 PEG/电激融合', key: 'B 细胞产专一抗体但不能无限增殖；骨髓瘤细胞能无限增殖但不产专一抗体', col: ORANGE },
        { name: '第一次筛选（选择培养基）', ex: '筛出既能无限增殖又能产生抗体的杂交瘤细胞，去掉未融合及同种融合细胞', key: '得到杂交瘤细胞', col: BLUE },
        { name: '第二次筛选（专一抗体检验＋克隆化培养）', ex: '用抗原—抗体杂交检测，选出能分泌所需专一抗体的杂交瘤细胞并克隆化', key: '得到分泌目标抗体的单一细胞系', col: PURPLE },
        { name: '体外/腹腔培养提取', ex: '体外培养液或注入小鼠腹腔，从培养液或腹水中提取单克隆抗体', key: '特异性强、灵敏度高、可大量制备', col: GREEN }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('单克隆抗体制备：' + c.name, c.key);
      s += CHAIN([{ t: '免疫B细胞', s: '产专一抗体', c: ORANGE }, { t: '骨髓瘤细胞', s: '无限增殖', c: BLUE },
        { t: '融合与两次筛选', s: '杂交瘤', c: PURPLE }, { t: '单克隆抗体', s: '大量制备', c: GREEN }],
        Math.round(clamp(v.s, 0, 3)), 142);
      s += NOTE(36, 240, 468, 70, [
        ['当前阶段', c.name + '：' + c.ex, c.col, 9.4],
        ['两次筛选', '第一次用特定选择培养基筛出杂交瘤细胞；第二次经专一抗体检测＋克隆化培养筛出分泌目标抗体的细胞', ORANGE, 9.4],
        ['优点与易错', '特异性强、灵敏度高、可大量制备；用于诊断试剂、靶向治疗（生物导弹）。融合诱导还可用灭活病毒（动物细胞特有）', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前阶段', c.name + '：' + c.ex], ['要点', c.key],
        ['两次筛选', '先筛杂交瘤细胞，再筛分泌专一抗体的杂交瘤细胞'],
        ['优点', '特异性强、灵敏度高、可大量制备；灭活病毒可用于诱导动物细胞融合']]);
    }
  });

  /* s111 动物细胞核移植与克隆 */
  BI({
    id: 'bio-s111', title: '动物体细胞核移植与克隆动物',
    match: ['核移植', '克隆羊多莉', '去核卵母细胞', '重构细胞', '体细胞克隆'],
    formula: '将动物体细胞核移入去核的 MⅡ 期卵母细胞中形成重构胚，经早期胚胎培养与胚胎移植发育为克隆动物；细胞核遗传物质来自供核个体',
    hint: '调「重构阶段」，看去核与核移植；易错：克隆动物性状主要像供核亲本，但细胞质基因（线粒体 DNA）来自卵母细胞供体，且受环境影响。',
    params: [{ key: 's', label: '核移植步骤', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['采集与去核', '注入体细胞核', '重构胚激活培养', '胚胎移植产仔'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '采集卵母细胞并去核', ex: '采集 MⅡ 期卵母细胞，显微操作去除细胞核（第一极体附近）', col: ORANGE },
        { name: '注入体细胞核', ex: '将供体体细胞（或细胞核）注入去核卵母细胞，形成重构细胞', col: BLUE },
        { name: '激活并早期胚胎培养', ex: '用物理/化学方法激活重构细胞，培养至桑葚胚或囊胚', col: PURPLE },
        { name: '胚胎移植与妊娠', ex: '移入生理状态相同的代孕母体子宫，发育产出克隆个体（如多莉羊）', col: GREEN }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('体细胞核移植：' + c.name, c.ex);
      s += CHAIN([{ t: '去核卵母细胞', s: 'MⅡ期', c: ORANGE }, { t: '供体细胞核', s: '体细胞', c: BLUE },
        { t: '重构胚', s: '激活培养', c: PURPLE }, { t: '克隆动物', s: '胚胎移植', c: GREEN }], k, 142);
      s += NOTE(36, 240, 468, 70, [
        ['当前步骤', c.name + '：' + c.ex, c.col, 9.8],
        ['遗传来源', '核基因几乎全部来自供核动物；细胞质基因（线粒体 DNA）来自去核卵母细胞供体', ORANGE, 9.6],
        ['易错', '克隆动物不是供核个体的「100% 复制品」（细胞质基因与环境影响性状）；体细胞克隆难度高于胚胎细胞核移植', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前步骤', c.name + '：' + c.ex],
        ['受体细胞', '去核的 MⅡ 期卵母细胞'],
        ['遗传来源', '核遗传物质来自供核个体，细胞质基因来自卵母细胞供体'],
        ['易错', '克隆动物性状不完全等同供体；需激活重构细胞并进行胚胎移植']]);
    }
  });

  /* s112 胚胎工程 */
  BI({
    id: 'bio-s112', title: '体外受精、胚胎移植与胚胎分割',
    match: ['胚胎工程', '体外受精', '胚胎移植', '胚胎分割', '囊胚', '内细胞团'],
    formula: '体外受精→早期胚胎培养（桑葚胚/囊胚）→ 胚胎移植到同种且生理状态相同的受体；胚胎分割须将囊胚内细胞团均等分割',
    hint: '调「胚胎阶段」，看移植与分割要点；易错：胚胎分割选桑葚胚或囊胚，分割囊胚时内细胞团必须均等分割否则影响恢复与进一步发育。',
    params: [{ key: 's', label: '胚胎工程环节', min: 0, max: 3, step: 1, def: 1,
      display: function (v) { return ['体外受精', '早期胚胎培养', '胚胎移植', '胚胎分割'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '体外受精', ex: '获能的精子与成熟的卵子在体外完成受精', key: '精子需先获能处理', col: ORANGE },
        { name: '早期胚胎培养', ex: '受精卵在体外培养至桑葚胚或囊胚阶段（不同动物移植时间不同）', key: '培养液需含无机盐、有机盐、维生素、激素、氨基酸、核苷酸及血清等', col: BLUE },
        { name: '胚胎移植', ex: '移植到同种、生殖周期（生理状态）相同的受体子宫；供体胚胎遗传特性不受受体影响', key: '受体对移入的外来胚胎基本不发生免疫排斥，是移植生理基础', col: PURPLE },
        { name: '胚胎分割', ex: '将桑葚胚或囊胚均等切割成 2/4 等份，获得同卵多胎（分割囊胚须均等分割内细胞团）', key: '可看作无性繁殖或克隆方法之一', col: GREEN }
      ][Math.round(clamp(v.s, 0, 3))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.s, 0, 3)), s = HEAD('胚胎工程：' + c.name, c.key);
      s += CHAIN([{ t: '体外受精', s: '获能精子', c: ORANGE }, { t: '早期培养', s: '桑葚/囊胚', c: BLUE },
        { t: '胚胎移植', s: '同期发情受体', c: PURPLE }, { t: '胚胎分割', s: '同卵多胎', c: GREEN }], k, 142);
      s += NOTE(36, 240, 468, 70, [
        ['当前环节', c.name + '：' + c.ex, c.col, 9.4],
        ['移植生理基础', '供体与受体同期发情处理；受体对外来早期胚胎基本不发生免疫排斥；胚胎遗传特性由供体决定', ORANGE, 9.4],
        ['易错', '胚胎分割选桑葚胚或囊胚，分割囊胚时内细胞团必须均等分割；滋养层细胞可用于性别鉴定', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['当前环节', c.name + '：' + c.ex], ['要点', c.key],
        ['移植条件', '同种、生理状态相同（同期发情）受体，基本无免疫排斥'],
        ['易错', '囊胚分割内细胞团须均等；滋养层可用于性别鉴定']]);
    }
  });

  /* s113 基因工程的基本工具 */
  BI({
    id: 'bio-s113', title: '基因工程的基本工具',
    match: ['限制酶', 'DNA连接酶', '载体', '黏性末端', '质粒'],
    formula: '限制性内切核酸酶识别特定核苷酸序列并切割磷酸二酯键；DNA 连接酶连接互补末端；常用载体为质粒（还有噬菌体、动植物病毒）',
    hint: '切换工具，看功能与识别特点；易错：限制酶切的是磷酸二酯键不是氢键；E. coli DNA 连接酶只能连接黏性末端，T4 连接酶还能连接平末端。',
    params: [{ key: 'k', label: '工具', min: 0, max: 2, step: 1, def: 0,
      display: function (v) { return ['限制性内切核酸酶', 'DNA连接酶', '载体（质粒）'][Math.round(v)]; } }],
    calc: function (v) {
      return [
        { name: '限制性内切核酸酶', ex: '识别双链 DNA 中特定核苷酸序列（回文序列），切开特定部位的磷酸二酯键，产生黏性末端或平末端', col: ORANGE },
        { name: 'DNA 连接酶', ex: '将两个 DNA 片段的磷酸二酯键连接起来；E. coli DNA 连接酶仅连黏性末端，T4 DNA 连接酶可连黏性末端和平末端', col: BLUE },
        { name: '载体', ex: '质粒（最常用的小型环状 DNA，需有复制原点、一个或多个限制酶切位点、标记基因），另有噬菌体和动植物病毒', col: GREEN }
      ][Math.round(clamp(v.k, 0, 2))];
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 2)), s = HEAD('基因工程工具：' + c.name, c.ex.slice(0, 46));
      s += B(36, 78, 468, 140, '#f7f9fc', c.col, 1.8, 7);
      if (k === 0) {
        s += L(100, 144, 230, 144, BLUE, 3) + L(260, 144, 390, 144, BLUE, 3);
        s += L(230, 144, 222, 160, ORANGE, 2) + L(260, 144, 268, 128, ORANGE, 2);
        s += T(245, 182, '特定回文序列切割 → 黏性末端', ORANGE, 9.5, 800, 'middle');
      } else if (k === 1) {
        s += L(100, 144, 230, 144, BLUE, 3) + L(260, 144, 390, 144, BLUE, 3);
        s += L(230, 144, 260, 144, ORANGE, 2.6, true) + T(270, 182, '连接磷酸二酯键，形成重组 DNA', ORANGE, 9.5, 800, 'middle');
      } else {
        s += C(270, 144, 44, 'none', GREEN, 3.6) + T(270, 148, '质粒', GREEN, 10, 800, 'middle');
        s += T(270, 200, '复制原点 + 限制酶切位点 + 标记基因', GREEN, 9.5, 800, 'middle');
      }
      s += NOTE(36, 240, 468, 70, [
        ['三种工具', '限制性内切核酸酶（「剪刀」）、DNA 连接酶（「针线」）、载体（「运输工具」）', ORANGE, 9.8],
        ['作用化学键', '限制酶与 DNA 连接酶作用的都是磷酸二酯键；限制酶识别序列具有专一性（回文序列）', BLUE, 9.6],
        ['易错', '限制酶不切断氢键；质粒作为载体需具备标记基因（如抗生素抗性基因）以便筛选含重组 DNA 的受体细胞', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['工具', c.name], ['功能', c.ex],
        ['化学键', '限制酶切割、DNA 连接酶连接磷酸二酯键'],
        ['载体条件', '复制原点、一个或多个限制酶切位点、标记基因、对受体细胞无害']]);
    }
  });

  /* s114 基因工程操作步骤与 PCR */
  BI({
    id: 'bio-s114', title: '基因工程操作步骤与 PCR 扩增',
    match: ['基因工程步骤', 'PCR', '变性', '复性', '延伸', 'Taq酶', '表达载体'],
    formula: '基因工程四步：目的基因获取 → 基因表达载体构建（核心）→ 导入受体细胞 → 检测与鉴定；PCR 循环：变性（>90℃）→ 复性（约50℃）→ 延伸（约72℃）',
    hint: '调「PCR 循环数 n」，看目的片段理论拷贝数 2ⁿ；易错：PCR 需耐高温 DNA 聚合酶（Taq）与两种引物，引物决定扩增片段边界。',
    params: [{ key: 'n', label: 'PCR 循环数', min: 1, max: 8, step: 1, def: 5 }],
    calc: function (v) {
      return { n: v.n, copies: Math.pow(2, v.n), stage: ['变性：>90℃ 双链解旋', '复性：约 50℃ 引物结合', '延伸：约 72℃ Taq 酶合成子链'][v.n % 3] };
    },
    draw: function (v) {
      var c = this.calc(v), s = HEAD('基因工程核心步骤与 PCR', '循环 ' + c.n + ' 次 → 目的片段约 ' + c.copies + ' 拷贝（' + c.stage + '）');
      s += CHAIN([{ t: '目的基因', s: '获取/PCR', c: ORANGE }, { t: '表达载体', s: '构建（核心）', c: BLUE },
        { t: '导入受体', s: '转化/显微注射', c: PURPLE }, { t: '检测鉴定', s: '抗原抗体等', c: GREEN }], 1, 140);
      s += B(70, 196, 400, 30, '#fff8ea', ORANGE, 1.4, 5);
      s += T(270, 215, 'PCR：92℃ 变性 → 50℃ 复性（引物）→ 72℃ 延伸（Taq 酶），2ⁿ 指数扩增', ORANGE, 9.5, 800, 'middle');
      s += NOTE(36, 240, 468, 70, [
        ['导入方法', '植物：农杆菌转化法、基因枪法、花粉管通道法；动物：显微注射法；微生物：Ca²⁺ 处理成感受态细胞', ORANGE, 9.4],
        ['检测鉴定', 'DNA 分子杂交/PCR 检目的基因是否插入；分子杂交检是否转录；抗原—抗体杂交检是否翻译；个体水平鉴定性状', BLUE, 9.4],
        ['易错', '基因表达载体构建是核心（含启动子、终止子、目的基因、标记基因等）；PCR 不需解旋酶，靠高温变性', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['PCR 循环', c.n + ' 次 → 约 ' + c.copies + ' 拷贝'], ['当前温度阶段', c.stage],
        ['四步流程', '目的基因获取 → 表达载体构建（核心）→ 导入受体细胞 → 检测与鉴定'],
        ['易错', 'PCR 靠高温解链不需解旋酶，需耐高温 Taq 酶与两种引物']]);
    }
  });

  /* s115 蛋白质工程与生物安全 */
  BI({
    id: 'bio-s115', title: '蛋白质工程与转基因生物安全',
    match: ['蛋白质工程', '基因定点突变', '转基因安全', '实质等同', '生物安全'],
    formula: '蛋白质工程从预期功能出发→设计蛋白质结构→推测氨基酸序列→找到并改造相应脱氧核苷酸序列，实质是通过改造/合成基因定向改造蛋白质',
    hint: '切换讨论主题，看设计路线与安全评价；易错：蛋白质工程直接操作的对象仍是基因（DNA），最终产物可以是自然界不存在的新蛋白质。',
    params: [{ key: 'k', label: '主题', min: 0, max: 1, step: 1, def: 0,
      display: function (v) { return ['蛋白质工程流程', '转基因安全评价'][Math.round(v)]; } }],
    calc: function (v) {
      return Math.round(clamp(v.k, 0, 1)) === 0
        ? { name: '蛋白质工程：反向设计路线', ex: '预期蛋白质功能 → 设计结构 → 推测氨基酸序列 → 找到/改造基因序列 → 表达出目标蛋白',
          key: '实例：将胰岛素 B 链第 28 位脯氨酸改为天冬氨酸，获得速效胰岛素类似物', col: BLUE }
        : { name: '转基因生物安全：理性评价', ex: '关注食物安全（毒性/过敏原）、生物安全（基因扩散到近缘种）、环境安全（对非靶标生物与生态系统影响）',
          key: '原则：实质等同性评价、个案评估、严格监管与标识制度，趋利避害而非一概否定', col: ORANGE };
    },
    draw: function (v) {
      var c = this.calc(v), k = Math.round(clamp(v.k, 0, 1)), s = HEAD(c.name, c.key);
      s += B(36, 76, 468, 144, '#f7f9fc', c.col, 1.8, 7);
      if (k === 0) {
        s += CHAIN([{ t: '预期功能', s: '', c: ORANGE }, { t: '设计结构', s: '', c: BLUE },
          { t: '推测氨基酸序列', s: '', c: PURPLE }, { t: '改造/合成基因', s: '', c: GREEN }], 3, 146);
      } else {
        s += FBOX(46, 98, 138, 88, '食物安全', '毒性/过敏原/营养成分', ORANGE, false);
        s += FBOX(201, 98, 138, 88, '生物安全', '外源基因扩散', BLUE, false);
        s += FBOX(356, 98, 138, 88, '环境安全', '非靶标生物与生态', GREEN, false);
      }
      s += NOTE(36, 240, 468, 70, [
        ['当前主题', c.ex, c.col, 9.4],
        ['与基因工程关系', '蛋白质工程以基因工程为基础，通过对基因的修饰或合成实现蛋白质定向改造，可创造自然界没有的蛋白质', ORANGE, 9.4],
        ['易错', '蛋白质工程操作的直接对象仍是 DNA；对转基因技术应基于科学证据个案评价、规范管理，既不能盲目否定也不能放松监管', RED, 9.4]
      ]);
      return SVG(s);
    },
    readouts: function (v) {
      var c = this.calc(v);
      return kvs([['主题', c.name], ['要点', c.ex], ['核心结论', c.key],
        ['易错', '蛋白质工程通过改造基因实现，直接操作对象仍是 DNA；转基因需科学个案评价']]);
    }
  });

  /* 后续模型继续追加 */
})();
