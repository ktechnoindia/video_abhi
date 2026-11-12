/* ============================================================
   LyricVideo art library - hand-coded Rajasthani folk drawing
   primitives. Everything is DETERMINISTIC: nothing uses
   Math.random(), so frame N always looks identical. Motion is
   a pure function of time t (seconds).
   ============================================================ */
(function (global) {
  'use strict';
  var LV = global.LV = global.LV || {};

  /* ---------- deterministic pseudo-random ---------- */
  LV.prng = function (seed) {
    var a = (seed * 2654435761) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // stable "random" number for an index, in [0,1)
  LV.h = function (i, salt) {
    var x = Math.sin((i + 1) * 127.1 + (salt || 0) * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  LV.lerp = function (a, b, u) { return a + (b - a) * u; };
  LV.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  LV.ease = function (u) { u = LV.clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Hindu devotional palette (no green-dominant,
       no crescent; saffron / red / gold / marigold / cream) ---------- */
  LV.P = {
    saffron:   '#F26A1B', saffronD: '#C2410C', saffronL: '#FF9A4D',
    red:       '#B91C1C', redD:     '#7F1D1D', redL:     '#DC2626',
    gold:      '#E8B23A', goldL:    '#FFD978', goldD:    '#A97A16',
    marigold:  '#FFB300', marigoldD:'#E08900',
    cream:     '#FFF4DC', creamD:   '#F0DFBC',
    sand:      '#E4B778', sandD:    '#C6924F', sandDD:   '#9C6B35',
    maroon:    '#5B1A1A',
    brown:     '#6B4226', brownD:   '#4A2C17',
    white:     '#FFFFFF', offwhite: '#FAF3E6',
    skin:      '#C98A5B', skinD:    '#A66B40',
    leaf:      '#3E7A3A', leafD:    '#2C5A2A',  // accent only, never dominant
    night:     '#1B1033', nightD:   '#0D0820',
    ink:       '#2A1608'
  };

  /* ---------- gradients & sky ---------- */
  function vgrad(ctx, x, y0, y1, stops) {
    var g = ctx.createLinearGradient(x, y0, x, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  LV.vgrad = vgrad;

  /* mode: 'dawn' | 'dusk' | 'day' | 'night' | 'temple'
     NIGHT = full moon or plain stars. Never a crescent. */
  LV.drawSky = function (ctx, W, H, mode, t) {
    var s;
    if (mode === 'dawn')      s = [[0,'#2E1B4D'],[0.28,'#8A3B6B'],[0.52,'#E2663B'],[0.74,'#F9A341'],[1,'#FFE0A8']];
    else if (mode === 'dusk') s = [[0,'#3A1540'],[0.30,'#8E2F4A'],[0.55,'#D8542A'],[0.78,'#F08A2E'],[1,'#FFD08A']];
    else if (mode === 'night')s = [[0,'#0B0620'],[0.45,'#1B1038'],[0.8,'#33204F'],[1,'#5A3356']];
    else                      s = [[0,'#2F7FA8'],[0.30,'#78AFC9'],[0.58,'#C8C9B4'],[0.80,'#F2CE94'],[1,'#FFE6B8']];
    ctx.fillStyle = vgrad(ctx, 0, 0, H, s);
    ctx.fillRect(0, 0, W, H);
  };

  LV.drawStars = function (ctx, W, H, t, n, maxY) {
    maxY = maxY || H * 0.62; n = n || 90;
    for (var i = 0; i < n; i++) {
      var x = LV.h(i, 1) * W, y = LV.h(i, 2) * maxY;
      var tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.7 + LV.h(i, 3) * 1.6) + i));
      var r = 0.9 + LV.h(i, 4) * 1.7;
      ctx.globalAlpha = tw * 0.95;
      ctx.fillStyle = i % 7 === 0 ? LV.P.goldL : '#FFFFFF';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* rising sun with rotating rays - behind the shikhar */
  LV.drawSun = function (ctx, x, y, r, t, opt) {
    opt = opt || {};
    var rays = opt.rays === undefined ? 24 : opt.rays;
    var col = opt.color || LV.P.goldL, col2 = opt.color2 || LV.P.marigold;
    ctx.save();
    if (rays) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.05);
      for (var i = 0; i < rays; i++) {
        var a = (i / rays) * 6.2832;
        var len = r * (2.0 + 0.5 * Math.sin(t * 1.1 + i * 1.7));
        ctx.globalAlpha = 0.16 + 0.07 * Math.sin(t * 0.9 + i);
        ctx.fillStyle = col2;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.035) * len, Math.sin(a - 0.035) * len);
        ctx.lineTo(Math.cos(a + 0.035) * len, Math.sin(a + 0.035) * len);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    var g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.4);
    g.addColorStop(0, 'rgba(255,220,150,0.85)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 6.2832); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    ctx.restore();
  };

  /* FULL moon only - deliberately never a crescent */
  LV.drawFullMoon = function (ctx, x, y, r, t) {
    var g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3);
    g.addColorStop(0, 'rgba(255,248,220,0.55)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#FFF6DC'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(225,210,175,0.5)';
    [[-0.3,-0.2,0.22],[0.25,0.1,0.17],[0.05,0.38,0.13],[-0.12,0.22,0.1]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(x + c[0] * r, y + c[1] * r, c[2] * r, 0, 6.2832); ctx.fill();
    });
  };

  /* ---------- desert dunes ---------- */
  LV.drawDunes = function (ctx, W, H, t, layers, baseY) {
    layers = layers || 4; baseY = baseY === undefined ? H * 0.60 : baseY;
    var cols = ['#D9A86A', '#CE9757', '#BE8347', '#A96E36', '#8E5A2B'];
    for (var L = 0; L < layers; L++) {
      var u = L / Math.max(1, layers - 1);
      var y0 = LV.lerp(baseY, H * 0.96, u);
      var amp = LV.lerp(H * 0.045, H * 0.02, u);
      var drift = t * (2 + L * 1.5);
      ctx.fillStyle = cols[Math.min(cols.length - 1, L)];
      ctx.beginPath(); ctx.moveTo(-10, H + 10);
      for (var x = -10; x <= W + 10; x += 12) {
        var y = y0
          + Math.sin((x + drift) * 0.0022 + L * 2.1) * amp
          + Math.sin((x + drift) * 0.0061 + L * 0.7) * amp * 0.38;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 10, H + 10); ctx.closePath(); ctx.fill();
      // sunlit crest line
      ctx.strokeStyle = 'rgba(255,235,190,' + (0.30 - u * 0.16).toFixed(3) + ')';
      ctx.lineWidth = 2.2; ctx.beginPath();
      for (var x2 = -10; x2 <= W + 10; x2 += 12) {
        var y2 = y0 + Math.sin((x2 + drift) * 0.0022 + L * 2.1) * amp
          + Math.sin((x2 + drift) * 0.0061 + L * 0.7) * amp * 0.38;
        if (x2 === -10) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    }
  };

  LV.duneY = function (W, H, t, L, layers, baseY) {
    layers = layers || 4; baseY = baseY === undefined ? H * 0.60 : baseY;
    var u = L / Math.max(1, layers - 1);
    var y0 = LV.lerp(baseY, H * 0.96, u);
    var amp = LV.lerp(H * 0.045, H * 0.02, u);
    return function (x) {
      var drift = t * (2 + L * 1.5);
      return y0 + Math.sin((x + drift) * 0.0022 + L * 2.1) * amp
        + Math.sin((x + drift) * 0.0061 + L * 0.7) * amp * 0.38;
    };
  };

  /* ---------- khejri tree (Rajasthan's state tree) ----------
     Short trunk, a wide sparse umbrella crown of many thin drooping
     branches with tiny leaflets - NOT a palm. */
  LV.drawKhejri = function (ctx, x, y, s, t, seed) {
    seed = seed || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var sway = Math.sin(t * 0.8 + seed) * 0.022;
    // trunk, slightly crooked
    ctx.strokeStyle = '#6B5136'; ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4 * Math.sin(seed), -26, 2 * Math.sin(seed * 2), -48);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,68,44,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-1, -6); ctx.lineTo(1, -40); ctx.stroke();
    var bx = 2 * Math.sin(seed * 2), by = -48;

    // main limbs fan out sideways, then arch over
    var limbs = 7;
    for (var i = 0; i < limbs; i++) {
      var u = (i / (limbs - 1)) - 0.5;                 // -0.5 .. 0.5
      var a = -Math.PI / 2 + u * 2.25 + sway * 2;
      var len = 30 + (1 - Math.abs(u) * 1.25) * 20 + LV.h(i, seed) * 7;
      var ex = bx + Math.cos(a) * len;
      var ey = by + Math.sin(a) * len * 0.78;
      ctx.strokeStyle = '#7A5E3E'; ctx.lineWidth = 3.4 - Math.abs(u) * 1.2;
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.5, by + Math.sin(a) * len * 0.45, ex, ey);
      ctx.stroke();
      // drooping twigs with tiny paired leaflets
      var twigs = 5;
      for (var k = 0; k < twigs; k++) {
        var tu = 0.42 + k * 0.145;
        var tx = bx + Math.cos(a) * len * tu;
        var ty = by + Math.sin(a) * len * 0.78 * tu;
        var droop = 0.5 + LV.h(i * 9 + k, seed) * 0.7;
        var tlen = 13 + LV.h(k, seed + i) * 9;
        var wob = Math.sin(t * 1.9 + k * 1.3 + i) * 1.6;
        var txe = tx + (u >= 0 ? 1 : -1) * tlen * 0.55 + wob;
        var tye = ty + tlen * droop;
        ctx.strokeStyle = 'rgba(110,88,58,0.75)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + (txe - tx) * 0.4, ty + (tye - ty) * 0.75, txe, tye);
        ctx.stroke();
        // leaflets in pairs along the twig
        for (var L = 1; L <= 5; L++) {
          var lu = L / 5.4;
          var lx = LV.lerp(tx, txe, lu), ly = LV.lerp(ty, tye, lu * 0.95);
          ctx.fillStyle = (L + i) % 2 ? '#6E8A48' : '#5B7A3C';
          ctx.beginPath(); ctx.ellipse(lx - 1.6, ly, 1.9, 1.05, 0.3, 0, 6.2832); ctx.fill();
          ctx.beginPath(); ctx.ellipse(lx + 1.6, ly, 1.9, 1.05, -0.3, 0, 6.2832); ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  /* ---------- ground / stone floor ---------- */
  LV.drawGround = function (ctx, W, H, y, c1, c2) {
    ctx.fillStyle = vgrad(ctx, 0, y, H, [[0, c1 || LV.P.sandD], [1, c2 || LV.P.sandDD]]);
    ctx.fillRect(0, y, W, H - y);
  };
})(typeof window !== 'undefined' ? window : globalThis);
