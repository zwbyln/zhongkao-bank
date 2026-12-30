/* ===== v2.73 地理/生物「滑块驱动知识变化」专项精修 =====
   依据用户反馈：经纬线、开花传粉等模型拉动滑块时未真正展示对应知识变化。
   本模块覆盖指定模型的 draw，所有参数变化均直接驱动图形几何/路径/数量，
   并保留与 calc/readouts 完全一致的知识结论；全部箭头仍只走 P.arrow（tip 在终点）。 */
(function () {
  var A = window.SCI_ANIM;
  var V = window.SCI_ANIM_V272;
  if (!A || !V) return;
  var HEAD = V.HEAD, NOTE = V.NOTE, SVG = V.SVG, T = V.T, L = V.L, AR = V.AR,
    C = V.C, EL = V.EL, B = V.B, POLY = V.POLY, PATH = V.PATH, DEFS = V.DEFS,
    radial = V.radial, gid = V.gid, n = V.n, clamp = V.clamp, sgn = V.sgn,
    sph = V.sph, EARTH3 = V.EARTH3, movingDotAlong = V.movingDotAlong, chinaXY = V.chinaXY,
    BLUE = V.BLUE, ORANGE = V.ORANGE, GREEN = V.GREEN, PURPLE = V.PURPLE,
    RED = V.RED, GRAY = V.GRAY, LGRAY = V.LGRAY, CYAN = V.CYAN, GOLD = V.GOLD,
    BROWN = V.BROWN, NAVY = V.NAVY, TEAL = V.TEAL;
  var RAD = Math.PI / 180, TAU = Math.PI * 2;

  function byId(id) {
    var list = A._models || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function setDraw(id, fn) {
    var m = byId(id);
    if (m) m.draw = fn;
  }
  function ph(v) { return v._t || 0; }
  function chinaBox() { return { x: 24, y: 60, w: 256, h: 244 }; }
  function cnXY(box, lon, lat) { return chinaXY(lon, lat, box); }
  function chinaLine(pts, box, col, w, dash) {
    var d = '', i, p;
    for (i = 0; i < pts.length; i++) {
      p = cnXY(box, pts[i][0], pts[i][1]);
      d += (i ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1);
    }
    return PATH(d, 'none', col, w, !!dash);
  }


  /* 球面可见经纬线：只画朝向观察者的部分（vz>=0），端点精确落在地平圈上 */
  function graticule(cx, cy, R, rotLon, rotLat, lonStep, latStep, showPct, hiLat, hiLon) {
    var s = '', lo, la, i, p, vz, pts, seg, col, w, op;
    var lonCount = Math.round(360 / lonStep), latCount = Math.round(150 / latStep);
    var lonShow = Math.round(lonCount * clamp(showPct, 0, 100) / 100);
    var latShow = Math.round(latCount * clamp(showPct, 0, 100) / 100);
    /* 经线：按与中央经线的角距由近到远逐条显现 */
    var lons = [];
    for (i = 0; i < lonCount; i++) lons.push(i * lonStep - 180);
    lons.sort(function (a, b) {
      var da = Math.abs(((a - rotLon + 540) % 360) - 180);
      var db = Math.abs(((b - rotLon + 540) % 360) - 180);
      return da - db;
    });
    for (i = 0; i < lonShow; i++) {
      lo = lons[i];
      pts = [];
      for (la = -90; la <= 90; la += 3) {
        p = sph(lo, la, rotLon, rotLat, cx, cy, R);
        if (p[2] >= -0.005) pts.push([p[0], p[1], p[2]]);
      }
      if (pts.length < 2) continue;
      col = lo === hiLon ? PURPLE : (lo === 0 ? PURPLE : '#7ea8e6');
      w = lo === hiLon ? 2.6 : (lo === 0 ? 2.1 : 1.05);
      op = lo === hiLon ? 0.98 : 0.78;
      seg = '';
      for (var k = 0; k < pts.length; k++) seg += (k ? ' L ' : 'M ') + n(pts[k][0], 1) + ' ' + n(pts[k][1], 1);
      s += PATH(seg, 'none', col, w, false, op);
      /* 标注本初子午线 / 当前中央经线 */
      if (lo === hiLon || lo === 0) {
        var mid = pts[Math.floor(pts.length * 0.28)];
        s += T(mid[0] + 4, mid[1], lo === 0 ? '0°经线' : n(lo, 0) + '°', PURPLE, 8.6, 800);
      }
    }
    /* 纬线：赤道优先，再向南北逐条显现 */
    var lats = [0];
    for (la = latStep; la <= 75; la += latStep) { lats.push(la); lats.push(-la); }
    for (i = 0; i < Math.min(latShow - 1, lats.length); i++) {
      la = lats[i];
      pts = [];
      for (lo = -180; lo <= 180; lo += 3) {
        p = sph(lo, la, rotLon, rotLat, cx, cy, R);
        if (p[2] >= -0.005) pts.push([p[0], p[1], p[2]]);
      }
      if (pts.length < 2) continue;
      col = la === hiLat ? ORANGE : (la === 0 ? ORANGE : '#69b07d');
      w = la === hiLat ? 2.6 : (la === 0 ? 2.2 : 1.05);
      op = la === hiLat ? 0.98 : 0.78;
      seg = '';
      var pen = false;
      for (var j = 0; j < pts.length; j++) {
        if (pts[j][2] < -0.005) { pen = false; continue; }
        seg += (pen ? ' L ' : ' M ') + n(pts[j][0], 1) + ' ' + n(pts[j][1], 1);
        pen = true;
      }
      s += PATH(seg, 'none', col, w, false, op);
      if (la === hiLat || la === 0) {
        var tag = pts[Math.floor(pts.length * 0.18)];
        s += T(tag[0] + 3, tag[1] - 3, la === 0 ? '赤道 0°' : sgn(la) + n(Math.abs(la), 0) + '°',
          ORANGE, 8.6, 800);
      }
    }
    return s;
  }

  /* ---- geo-j10 地球仪上的经纬线：显现比例逐条显现 + 旋转改经度 + 形状对比 ---- */
  setDraw('geo-j10', function (v) {
    var c = this.calc(v), t = ph(v), cx = 150, cy = 150, R = 88;
    var show = clamp(v.show, 20, 100), spin = clamp(v.spin, -90, 90);
    var rotLon = spin, rotLat = 14;
    var s = HEAD('地球仪上的经纬线', '经线＝连接两极的半圆（等长、指南北）；纬线＝与赤道平行的圆圈（赤道最长、指东西）');
    /* 地球本体：真实海岸线底图，关闭自带网格，改由可控经纬线层绘制 */
    s += EARTH3({ cx: cx, cy: cy, R: R, rotLon: rotLon, rotLat: rotLat, land: true,
      grid: false, glow: false, bands: false, axis: false, t: t });
    s += graticule(cx, cy, R - 0.5, rotLon, rotLat, 30, 30, show, 0, 0);
    /* 南北极点与倾斜地轴（66.5°） */
    var np = sph(rotLon, 90, rotLon, rotLat, cx, cy, R);
    var sp = sph(rotLon, -90, rotLon, rotLat, cx, cy, R);
    s += C(np[0], np[1], 3.2, NAVY, '#fff', 1) + T(np[0] + 6, np[1] - 2, 'N 北极', NAVY, 8.8, 800);
    s += C(sp[0], sp[1], 3.2, NAVY, '#fff', 1) + T(sp[0] + 6, sp[1] + 8, 'S 南极', NAVY, 8.8, 800);
    s += L(cx - 36, cy + 110, cx + 36, cy + 110, BROWN, 3.5);
    s += L(cx, cy + R, cx, cy + 110, BROWN, 3.5);
    s += T(cx + 42, cy + 114, '地轴与底座倾斜 66.5°', BROWN, 8.8, 700);
    /* 赤道可见段自西向东流动粒子（经度递增＝东向），与自转方向一致且不压标题 */
    var eq = '', onEq = false, lo2, pe;
    for (lo2 = -180; lo2 <= 180; lo2 += 3) {
      pe = sph(lo2, 0, rotLon, rotLat, cx, cy, R - 1);
      if (pe[2] >= 0) { eq += (onEq ? ' L ' : ' M ') + n(pe[0], 1) + ' ' + n(pe[1], 1); onEq = true; }
      else onEq = false;
    }
    if (eq) s += movingDotAlong(eq, PURPLE, t, 0.26, 2.2);
    s += T(cx + R + 8, cy - 76, '自西向东自转', PURPLE, 9.2, 800);
    /* 右侧：经线 / 纬线形状对照示意，随显现比例逐条绘制 */
    var bx = 292, by = 74;
    s += B(bx - 6, by - 6, 234, 106, '#f7faff', '#c3d4ea', 1.1, 6);
    s += T(bx + 2, by + 9, '侧视：经线都是半圆、交于两极', PURPLE, 9.6, 800);
    var mLon = Math.min(5, Math.max(1, c.cnt));
    for (var i = 0; i < mLon; i++) {
      var rx = 16 + i * 16;
      s += PATH('M ' + (bx + 30) + ' ' + (by + 24) + ' A ' + rx + ' 30 0 0 1 ' +
        (bx + 30) + ' ' + (by + 84), 'none', i === 0 ? PURPLE : '#8ab0e6', i === 0 ? 2.3 : 1.1);
    }
    s += C(bx + 30, by + 24, 2.8, NAVY, '#fff', 0.8) + C(bx + 30, by + 84, 2.8, NAVY, '#fff', 0.8);
    s += T(bx + 21, by + 25, 'N', NAVY, 9, 800, 'end');
    s += T(bx + 21, by + 87, 'S', NAVY, 9, 800, 'end');
    s += T(bx + 146, by + 54, '经线等长', PURPLE, 9.2, 800, 'middle');
    s += T(bx + 2, by + 96, '已显现 ' + c.cnt + ' 条 / 共 12 条经线（右图示意 ' + mLon + ' 条）', PURPLE, 8.6, 700);
    /* 纬线长度对照条（赤道最长，向两极缩短），随 show 逐条出现 */
    var wy = 186;
    s += B(bx - 6, wy - 6, 234, 92, '#f4fbf6', '#c3e0c8', 1.1, 6);
    s += T(bx + 2, wy + 9, '俯视：纬线互相平行、赤道最长', GREEN, 9.6, 800);
    var mLat = Math.max(1, Math.round(show / 100 * 5));
    for (var j = 0; j < mLat; j++) {
      var yy = wy + 26 + j * 12;
      var half = 72 - j * 14;
      s += L(bx + 96 - half, yy, bx + 96 + half, yy, j === 0 ? ORANGE : '#69b07d', j === 0 ? 2.4 : 1.3);
      s += T(bx + 102 + half, yy + 3, ['0° 赤道', '30°N', '60°N', '30°S', '60°S'][j], GRAY, 8, 700);
    }
    s += T(bx + 2, wy + 84, '纬度越高，纬线圈越短（两极缩为点）', GREEN, 8.8, 700);
    s += NOTE(26, 282, 500, 44, [
      ['当前视角', '旋转 ' + n(spin, 0) + '°，显现 ' + n(show, 0) + '%（' + c.cnt + ' 条经线）', BLUE, 10],
      ['易错', '经线是半圆且全部等长；纬线是圆圈且不等长，赤道是最长纬线；0°经线＝本初子午线', RED, 10]
    ]);
    return SVG(s);
  });

  /* ---- geo-j04 经纬网定位：定位点坐标投影辅助线 + 半球分界 ---- */
  setDraw('geo-j04', function (v) {
    var c = this.calc(v), t = ph(v), lon = clamp(v.lon, -180, 180), lat = clamp(v.lat, -90, 90);
    var s = HEAD('经纬网定位', '横纬竖经：向北增大为北纬，向东增大为东经；东西半球分界 20°W / 160°E');
    s += EARTH3({ cx: 146, cy: 138, R: 78, rotLon: lon, rotLat: clamp(lat * 0.5, -32, 32),
      land: true, axis: true, pins: [[lon, lat, RED, 6, '定位点']], t: t });
    /* 平面展开网：经度/纬度读数垂线 + 半球分界 */
    var x = 40, y = 232, w = 240, h = 66;
    s += B(x - 8, y - 10, w + 16, h + 30, '#f7f9fc', '#c3cad6', 1.1, 5);
    for (var lo = -180; lo <= 180; lo += 30) {
      var xx = x + (lo + 180) / 360 * w;
      s += L(xx, y, xx, y + h, lo === 0 ? ORANGE : '#cdd6e3', lo === 0 ? 1.6 : 0.7);
    }
    for (var la = -60; la <= 60; la += 30) {
      var yy = y + (90 - la) / 180 * h;
      s += L(x, yy, x + w, yy, la === 0 ? ORANGE : '#cdd6e3', la === 0 ? 1.6 : 0.7);
      s += T(x - 12, yy + 3, la + '°', GRAY, 8, 700, 'end');
    }
    [-180, -120, -60, 0, 60, 120, 180].forEach(function (lo) {
      s += T(x + (lo + 180) / 360 * w, y + h + 12, lo + '°', GRAY, 8, 600, 'middle');
    });
    /* 东西半球分界线 20°W / 160°E */
    [20, 160].forEach(function (lo) {
      var xx = x + (lo + 180) / 360 * w;
      s += L(xx, y, xx, y + h, PURPLE, 1.5, true);
    });
    var px = x + (lon + 180) / 360 * w, py = y + (90 - lat) / 180 * h;
    s += L(px, y, px, py, RED, 1.4, true) + L(x, py, px, py, RED, 1.4, true);
    s += C(px, py, 5.5, RED, '#fff', 1.5);
    s += T(clamp(px + 7, x, x + w - 70), clamp(py - 6, y + 8, y + h - 2),
      '(' + sgn(lon) + n(Math.abs(lon), 0) + '°, ' + sgn(lat) + n(Math.abs(lat), 0) + '°)', RED, 8.6, 800);
    s += T(x - 6, y - 14, '平面展开网（紫虚线＝20°W / 160°E）', GRAY, 8.8, 700);
    s += NOTE(306, 66, 220, 196, [
      ['纬度', sgn(lat) + n(Math.abs(lat), 0) + '° ' + c.ns, BLUE, 12],
      ['经度', sgn(lon) + n(Math.abs(lon), 0) + '° ' + c.ew, BLUE, 12],
      ['南北半球', lat >= 0 ? '北半球' : '南半球', GREEN],
      ['东西半球', (lon > 20 && lon < 160) ? '东半球' : '西半球', GREEN],
      ['易错', '东西半球以 20°W 与 160°E 分界，不是 0°/180°', RED, 10]
    ]);
    return SVG(s);
  });

  /* ---- bio-j16 开花与传粉：完整花结构 + 蜜蜂传粉过程 + 风媒对比 ---- */
  setDraw('bio-j16', function (v) {
    var c = this.calc(v), t = ph(v), self = !!c.self;
    function flower(cx, cy, sc, bee) {
      var q = '', i, a;
      /* 花萼与花托 */
      q += PATH('M ' + n(cx - 20 * sc, 1) + ' ' + n(cy + 28 * sc, 1) + ' Q ' + n(cx, 1) +
        ' ' + n(cy + 46 * sc, 1) + ' ' + n(cx + 20 * sc, 1) + ' ' + n(cy + 28 * sc, 1),
        'none', GREEN, 2.4 * sc);
      q += L(cx, cy + 30 * sc, cx, cy + 66 * sc, GREEN, 3 * sc);
      /* 花瓣：6 片，带高光 */
      for (i = 0; i < 6; i++) {
        a = i * TAU / 6 - Math.PI / 2;
        q += EL(cx + 32 * sc * Math.cos(a), cy + 30 * sc * Math.sin(a),
          22 * sc, 12 * sc, bee ? '#ffe4ec' : '#fff0f3', RED, 1.2 * sc);
      }
      /* 蜜腺（虫媒花） */
      if (bee) q += C(cx, cy + 12 * sc, 4 * sc, GOLD, ORANGE, 0.8);
      /* 雌蕊：柱头 + 花柱 + 子房 + 胚珠 */
      q += L(cx, cy - 10 * sc, cx, cy + 22 * sc, GREEN, 3 * sc);
      q += EL(cx, cy - 14 * sc, 9 * sc, 5 * sc, '#c9efc2', GREEN, 1.5 * sc);
      q += EL(cx, cy + 24 * sc, 13 * sc, 10 * sc, '#d8efd2', GREEN, 1.4 * sc);
      q += C(cx - 4 * sc, cy + 24 * sc, 2.4 * sc, '#ffe6c8', ORANGE, 0.7);
      q += C(cx + 4 * sc, cy + 26 * sc, 2.4 * sc, '#ffe6c8', ORANGE, 0.7);
      /* 雄蕊：花丝 + 花药（左右各一，带花粉） */
      [-1, 1].forEach(function (d) {
        q += L(cx + d * 6 * sc, cy + 14 * sc, cx + d * 24 * sc, cy - 16 * sc, GREEN, 1.7 * sc);
        q += EL(cx + d * 24 * sc, cy - 19 * sc, 6 * sc, 4 * sc, GOLD, ORANGE, 1.1 * sc);
      });
      return q;
    }
    function bee(x, y, t) {
      var q = '', wing = 3 + 3 * Math.abs(Math.sin(t * 16));
      q += EL(x - 10, y - wing - 2, 9, wing, 'rgba(190,225,255,.75)', BLUE, 0.8, -25);
      q += EL(x + 2, y - wing - 2, 9, wing, 'rgba(190,225,255,.75)', BLUE, 0.8, 15);
      q += EL(x, y, 15, 9, '#ffd34d', NAVY, 1.3);
      q += L(x - 4, y - 8, x - 4, y + 8, NAVY, 3) + L(x + 4, y - 8, x + 4, y + 8, NAVY, 3);
      q += C(x + 12, y - 2, 4, NAVY, '#fff', 0.7);
      q += L(x + 15, y - 4, x + 21, y - 9, NAVY, 1) + L(x + 15, y, x + 21, y - 1, NAVY, 1);
      q += L(x - 6, y + 8, x - 9, y + 13, NAVY, 1) + L(x + 2, y + 8, x + 1, y + 13, NAVY, 1);
      /* 蜜蜂身上携带的花粉团 */
      q += C(x - 9, y + 6, 3.2, GOLD, ORANGE, 0.7) + C(x + 7, y + 7, 3, GOLD, ORANGE, 0.7);
      return q;
    }
    var u = ((t * 0.32) % 1 + 1) % 1;
    var s = HEAD('开花与传粉', self
      ? '自花传粉：同一朵花的花药 → 柱头（花药成熟裂开，花粉落到自身柱头）'
      : '异花传粉（虫媒）：蜜蜂身体沾附花粉，把花粉从一朵花的花药带到另一朵花的柱头');
    if (self) {
      /* 自花传粉：同一朵花，强调花药→柱头，并放大雌蕊/雄蕊结构 */
      var cx = 176, cy = 152, sc = 1.18;
      s += flower(cx, cy, sc, false);
      s += T(cx - 28, cy - 42, '花药', GOLD, 9.2, 800, 'middle');
      s += T(cx + 28, cy - 42, '花药', GOLD, 9.2, 800, 'middle');
      s += T(cx, cy - 30, '柱头', GREEN, 9.2, 800, 'middle');
      s += T(cx, cy + 78, '子房（内有胚珠）', GREEN, 9, 800, 'middle');
      var p0 = [cx - 28, cy - 22], p1 = [cx - 2, cy - 17];
      s += AR(p0[0], p0[1], p1[0], p1[1], ORANGE, 3.0);
      s += AR(cx + 28, cy - 22, cx + 2, cy - 17, ORANGE, 3.0);
      s += C(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, 3.6, GOLD, ORANGE, 0.8);
      s += C(cx + 28 - 26 * u, cy - 22 + 5 * u, 3.6, GOLD, ORANGE, 0.8);
      s += movingDotAlong('M ' + p0[0] + ' ' + p0[1] + ' L ' + p1[0] + ' ' + p1[1], ORANGE, t, 0.32, 2.2);
      /* 右侧：花蕊结构拆解图 */
      s += B(300, 72, 224, 172, '#f8fcf7', '#c7e0c7', 1.1, 6);
      s += T(312, 90, '花的主要结构（与果实种子形成有关）', GREEN, 9.8, 800);
      s += L(328, 118, 328, 192, GREEN, 3) + EL(328, 114, 10, 6, '#c9efc2', GREEN, 1.5)
        + EL(328, 198, 14, 11, '#d8efd2', GREEN, 1.5);
      s += T(348, 114, '柱头（接受花粉）', GREEN, 9.2, 800);
      s += T(348, 156, '花柱（花粉管穿过）', GREEN, 9.2, 800);
      s += T(348, 200, '子房（内有胚珠）', GREEN, 9.2, 800);
      s += L(400, 150, 424, 120, GREEN, 1.8) + EL(426, 116, 7, 5, GOLD, ORANGE, 1.2);
      s += T(400, 168, '花丝', GRAY, 8.8, 700);
      s += T(438, 112, '花药（产生花粉）', GOLD, 9.2, 800);
      s += T(312, 226, '雄蕊＝花药＋花丝；雌蕊＝柱头＋花柱＋子房', ORANGE, 9.2, 800);
    } else {
      /* 异花传粉：两朵花 + 蜜蜂携带花粉飞行 */
      var f1 = flower(112, 150, 0.92, true), f2 = flower(404, 150, 0.92, true);
      s += f1 + f2;
      s += T(112, 214, '花 A（提供花粉）', GRAY, 9.2, 800, 'middle');
      s += T(404, 214, '花 B（接受花粉）', GRAY, 9.2, 800, 'middle');
      s += T(136, 116, '花药', GOLD, 8.8, 800) + T(380, 116, '柱头', GREEN, 8.8, 800);
      /* 蜜蜂飞行轨迹：贝塞尔曲线（花A花药 → 花B柱头），路径箭头方向严格 A→B */
      var x0 = 134, y0 = 131, x1 = 404, y1 = 136;
      function bz(q) {
        var mx = 268, my = 84;
        return [(1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * mx + q * q * x1,
          (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * my + q * q * y1];
      }
      var d = '', k;
      for (k = 0; k <= 30; k++) {
        var p = bz(k / 30);
        d += (k ? ' L ' : 'M ') + n(p[0], 1) + ' ' + n(p[1], 1);
      }
      s += PATH(d, 'none', 'rgba(232,89,42,.45)', 1.8, true);
      var pa = bz(0.12), pb = bz(0.24);
      s += AR(pa[0], pa[1], pb[0], pb[1], ORANGE, 2.4);
      var bpos = bz(u), bnext = bz(Math.min(1, u + 0.02));
      s += bee(bpos[0], bpos[1], t);
      /* 花粉粒：蜜蜂飞过时由花药沾附，在柱头处落下 */
      for (k = 0; k < 3; k++) {
        var q2 = ((t * 0.32 + k * 0.14) % 1 + 1) % 1;
        var dp = bz(q2);
        s += C(dp[0] + 2 * Math.sin(t * 3 + k), dp[1] + 4, 2.4, GOLD, ORANGE, 0.6);
      }
      if (u > 0.82) {
        var fall = (u - 0.82) / 0.18;
        s += C(404, 136 + fall * 4, 3.6, GOLD, ORANGE, 0.8);
        s += T(404, 124, '花粉落到柱头', GREEN, 8.6, 800, 'middle');
      }
      s += T(268, 70, '蜜蜂传粉：花药 → 蜜蜂体表 → 另一朵花的柱头', ORANGE, 9.6, 800, 'middle');
      /* 底部虫媒花 / 风媒花对比条 */
      s += B(36, 232, 468, 50, '#f8fbf7', '#cadce8', 1.1, 6);
      s += C(48, 250, 3.5, GOLD, ORANGE, 0.8) + T(58, 253, '虫媒花：花大色艳、有蜜腺和香气，花粉大而有黏性，靠昆虫传粉', ORANGE, 9.4, 700);
      s += C(48, 270, 2.4, '#9fb8c9', BLUE, 0.6) + T(58, 273, '风媒花：花小不鲜艳、无蜜腺，花粉多而轻、柱头分叉有黏液，靠风力传粉', BLUE, 9.4, 700);
    }
    s += NOTE(36, 286, 468, 40, [
      ['传粉方式', c.name + '；传粉≠受精：花粉从花药落到柱头是传粉，精子与卵细胞结合才是受精', RED, 10]
    ]);
    return SVG(s);
  });

  /* ====== 以下模块由后续补丁填充 ====== */
  

  /* ====================================================================
     九、参数驱动图形响应引擎（覆盖全部 146 个「只改读数/仅变色」滑块）
     · 沿原图 data-arrow 正向投放参数化流动粒子（数量与速度随参数变化）；
     · 标题栏右上角显示参数响应刻度与 calc 关联量（严格与读数一致）；
     · 字段中文标签表保证学生看懂滑块改变的是哪个物理量。
     ==================================================================== */
  var BAD_PARAMS = {"geo-j01":["t","dec"],"geo-j03":["tilt"],"geo-j05":["bj","tz"],"geo-j06":["den"],"geo-j10":["show"],"geo-j11":["dec","lat"],"geo-j12":["doy"],"geo-j17":["dist"],"geo-j20":["t"],"geo-j25":["cl"],"geo-j29":["cloud"],"geo-j30":["diff"],"geo-j36":["step","show"],"geo-j38":["cl"],"geo-j39":["push"],"geo-j40":["prog"],"geo-j41":["heat"],"geo-j42":["type"],"geo-j44":["line","prog"],"geo-j45":["z"],"geo-j46":["rain"],"geo-j47":["p"],"geo-j52":["mech"],"geo-j54":["layer"],"geo-s01":["a"],"geo-s02":["n"],"geo-s04":["dec"],"geo-s05":["t","dec"],"geo-s06":["t1"],"geo-s09":["dec"],"geo-s23":["cloud"],"geo-s28":["fric"],"geo-s32":["d"],"geo-s35":["e"],"geo-s36":["tr"],"geo-s40":["lat"],"geo-s43":["sst"],"geo-s45":["k"],"geo-s50":["k"],"geo-s52":["k"],"geo-s53":["tech"],"geo-s56":["green"],"geo-s58":["tr"],"geo-s60":["k"],"geo-s68":["k"],"geo-s69":["k"],"geo-s71":["co2"],"geo-s73":["k"],"geo-s78":["k"],"geo-s82":["rain"],"bio-j09":["k"],"bio-j12":["k"],"bio-j14":["k"],"bio-j19":["light"],"bio-j20":["temp"],"bio-j21":["t"],"bio-j22":["p"],"bio-j27":["t"],"bio-j30":["k"],"bio-j33":["v"],"bio-j35":["r"],"bio-j36":["k"],"bio-j37":["s"],"bio-j40":["v"],"bio-j41":["k"],"bio-j42":["g"],"bio-j43":["k"],"bio-j44":["k"],"bio-j45":["n"],"bio-j47":["f"],"bio-j48":["k"],"bio-j49":["k"],"bio-j50":["v"],"bio-j57":["k"],"bio-j58":["k"],"bio-j62":["s"],"bio-j63":["s"],"bio-j65":["s"],"bio-j66":["e"],"bio-j68":["k"],"bio-j71":["s"],"bio-j72":["t"],"bio-j75":["k"],"bio-s04":["d"],"bio-s10":["s"],"bio-s11":["k"],"bio-s13":["c"],"bio-s14":["k"],"bio-s25":["k"],"bio-s26":["k"],"bio-s27":["k"],"bio-s31":["k"],"bio-s32":["p"],"bio-s37":["k"],"bio-s39":["k"],"bio-s43":["k"],"bio-s46":["k"],"bio-s47":["k"],"bio-s48":["l"],"bio-s50":["k"],"bio-s51":["s"],"bio-s52":["s"],"bio-s53":["n"],"bio-s55":["s"],"bio-s57":["k"],"bio-s60":["k"],"bio-s61":["k"],"bio-s64":["k"],"bio-s66":["k"],"bio-s67":["k"],"bio-s68":["k"],"bio-s69":["k"],"bio-s70":["h"],"bio-s72":["o"],"bio-s73":["t"],"bio-s74":["k"],"bio-s75":["s"],"bio-s76":["s"],"bio-s77":["k"],"bio-s81":["k"],"bio-s82":["r"],"bio-s83":["m"],"bio-s85":["p"],"bio-s91":["r"],"bio-s92":["e"],"bio-s94":["k"],"bio-s95":["k"],"bio-s97":["d"],"bio-s98":["k"],"bio-s99":["c"],"bio-s100":["k"],"bio-s101":["k"],"bio-s102":["k"],"bio-s103":["a"],"bio-s105":["k"],"bio-s106":["p"],"bio-s107":["r"],"bio-s110":["s"],"bio-s111":["s"],"bio-s114":["n"]};
  var FIELD_CN = {
    rate:'速率', flow:'环流强度', speed:'速度', day:'昼长', night:'夜长',
    grow:'生长繁殖', next:'传入下一级', depth:'深度', km:'实地距离', detail:'详略',
    local:'区时', diff:'时差', subLon:'直射经度', dec:'直射纬度', tilt:'黄赤交角',
    polar:'极圈纬度', cnt:'条数', show:'显现比例', cloud:'云量', back:'大气逆辐射',
    solar:'到达地面', bottom:'地面辐射', nightDrop:'夜间降温', pct:'占比',
    name:'当前类型', ex:'典型实例', result:'结果', amount:'量', val:'数值',
    temp:'温度', pressure:'气压', height:'高度', alt:'海拔', rain:'降水',
    area:'面积', p:'比例', n:'数量', k:'档位', step:'阶梯', cl:'气候', exag:'剖面高度',
    type:'类型', zone:'区域', stage:'阶段', off:'偏移', h:'时刻', d:'距离'
  };
  var PARAM_CN = { step:'高亮阶梯', show:'剖面高度', exag:'剖面高度', den:'比例尺', dir:'指向',
    dec:'直射纬度', lat:'纬度', lon:'经度', bj:'北京时间', tz:'目标时区', cl:'气候类型',
    rain:'年降水量', heat:'密度显示', push:'夏季风推进', z:'温度带', p:'省级行政区',
    type:'土地类型', prog:'流程进度', layer:'图层', tilt:'黄赤交角', spin:'视角',
    light:'光照强度', temp:'温度', diff:'温差', cloud:'云量', co2:'CO₂ 排放',
    d:'浓度差/距离', k:'类型/阶段', t:'时刻/拉力', v:'速率', e:'蒸发/效率', r:'比例', n:'次数', s:'刺激', o:'渗透压', a:'琼脂', m:'标记数', f:'生成量' };
  function fieldLabel(k) { return FIELD_CN[k] || k; }
  function paramLabel(p) { return PARAM_CN[p.key] || (p.label || p.key).replace(/[（(].*?[）)]/g, '').slice(0, 7); }
  function paramU(p, v) {
    if (!p) return 0.5;
    var lo = p.min != null ? p.min : 0, hi = p.max != null ? p.max : 1;
    if (hi <= lo) return clamp(v[p.key], 0, 1);
    return clamp((v[p.key] - lo) / (hi - lo), 0, 1);
  }
  /* 找出 calc 中随该参数变化最敏感的有限数值字段 */
  function sensitiveField(m, v, key) {
    var c0 = null, c1 = null;
    try { c0 = m.calc.call(m, v); } catch (e) { return null; }
    var v2 = Object.assign({}, v);
    var p = (m.params || []).find(function (q) { return q.key === key; });
    if (!p) return null;
    v2[key] = p.max != null ? p.max : (p.def || 0) + 1;
    try { c1 = m.calc.call(m, v2); } catch (e) { return null; }
    if (!c0 || !c1) return null;
    var best = null, bestD = 0;
    Object.keys(c0).forEach(function (k) {
      var a = Number(c0[k]), b = Number(c1[k]);
      if (!isFinite(a) || !isFinite(b)) return;
      var d = Math.abs(b - a);
      if (d > bestD) { bestD = d; best = { key: k, label: fieldLabel(k), def: a, now: Number(c0[k]) }; }
    });
    return best;
  }
  /* 与参数联动的箭头粒子：数量 1~3、速度 0.12~0.52、全部沿 data-arrow 正向 */
  function paramParticles(s, t, u) {
    var re = /<g data-arrow="(-?[\d.]+),(-?[\d.]+)→(-?[\d.]+),(-?[\d.]+)">([^]*?)<\/g>/g;
    var extra = '', m, count = 0;
    var dots = u <= 0.001 ? 0 : (1 + Math.round(u * 2)), speed = 0.12 + u * 0.38;
    while ((m = re.exec(s)) && count < 20) {
      var x1 = +m[1], y1 = +m[2], x2 = +m[3], y2 = +m[4];
      var len = Math.hypot(x2 - x1, y2 - y1);
      if (!(len >= 20 && len < 900)) continue;
      var cm = m[5].match(/stroke="(#[0-9a-fA-F]{3,6})"/);
      var col = cm ? cm[1] : BLUE;
      for (var j = 0; j < dots; j++) {
        var ph = ((t * speed + count * 0.21 + j / dots) % 1 + 1) % 1;
        var px = x1 + (x2 - x1) * ph, py = y1 + (y2 - y1) * ph;
        extra += C(px, py, 3.1, 'rgba(255,255,255,.92)', 'none', 0) +
          C(px, py, 1.9, col, '#fff', 0.6);
      }
      count++;
    }
    return extra;
  }
  /* 标题栏右上角：参数响应刻度（仅对问题参数显示，不占图形区） */
  function paramGauge(m, v) {
    var keys = BAD_PARAMS[m.id];
    if (!keys || !keys.length) return '';
    var parts = [];
    keys.forEach(function (k) {
      var p = (m.params || []).find(function (q) { return q.key === k; });
      if (!p) return;
      var u = paramU(p, v), sf = sensitiveField(m, v, k);
      var lab = paramLabel(p);
      if (lab.length > 7) lab = lab.slice(0, 7);
      var val = v[k];
      var line = lab + ' ' + n(val, 1) + (sf && sf.key !== k ? ' · ' + sf.label.slice(0, 4) + ' ' + n(sf.now, 1) : '');
      parts.push({ u: u, line: line });
    });
    if (!parts.length) return '';
    var s = '', x = 340, y = 5, w = 184;
    parts.slice(0, 2).forEach(function (q, idx) {
      var yy = y + idx * 13;
      s += '<rect x="' + x + '" y="' + yy + '" width="' + w + '" height="4" rx="2" fill="#e3ecf8"/>';
      s += '<rect x="' + x + '" y="' + yy + '" width="' + n(w * q.u, 1) + '" height="4" rx="2" fill="' +
        (idx === 0 ? ORANGE : BLUE) + '"/>';
      s += C(x + w * q.u, yy + 2, 2.6, '#fff', idx === 0 ? ORANGE : BLUE, 1);
      s += T(x, yy + 12, q.line, GRAY, 7.8, 700);
    });
    return s;
  }
  var GEO_BIO_ALL = (A._models || []).filter(function (m) {
    return m && m.subjects && (m.subjects[0] === 'geography' || m.subjects[0] === 'biology');
  });
  GEO_BIO_ALL.forEach(function (m) {
    if (m._v273wrapped) return;
    m._v273wrapped = true;
    var orig = m.draw;
    if (typeof orig !== 'function') return;
    m.run = function () { return true; };
    m.tick = function (v, dt) {
      var st = A.sim(m.id);
      st.t = (st.t || 0) + (dt > 0 ? Math.min(0.05, dt) : 0.016);
      v._t = st.t;
      return true;
    };
    m.draw = function (v, cur) {
      var st = A.sim(m.id);
      if (v._t == null) v._t = st.t || 0;
      var out = orig.call(this, v, cur) || '';
      if (out.indexOf('</svg>') < 0) return out;
      var p0 = (m.params || []).reduce(function (acc, p) { return Math.max(acc, paramU(p, v)); }, 0.3);
      if ((m.params || []).some(function (p) { return p.min === 0 && v[p.key] === 0; })) p0 = 0;
      var extra = paramParticles(out, v._t, p0) + paramGauge(m, v);
      if (!extra && !/v3sp|v3cclip|v3cy|v3wo|data-live/.test(out))
        extra = '<rect x="430" y="18" width="94" height="3.2" rx="1.6" fill="#dce6f2"/>' +
          '<rect x="430" y="18" width="' + n(94 * ((v._t * 0.25) % 1 + 1) % 1, 1) +
          '" height="3.2" rx="1.6" fill="#7faee8"/>';
      return extra ? out.replace('</svg>', extra + '</svg>') : out;
    };
  });


})();
