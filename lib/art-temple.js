/* Temple architecture, ritual objects and Hindu symbols.
   Strictly Nagara-style (tall curved shikhar) - no domes. */
(function (global) {
  'use strict';
  var LV = global.LV, P = LV.P;

  /* ---- Om ---- */
  LV.drawOm = function (ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = col || P.gold;
    ctx.font = '700 ' + (s * 1.0).toFixed(1) + 'px LVNotoSerif, LVNotoSans, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ॐ', 0, 0);
    ctx.restore();
  };

  /* ---- Swastik (Hindu auspicious mark) ---- */
  LV.drawSwastik = function (ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = col || P.red; ctx.lineWidth = s * 0.17;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.moveTo(0, -s); ctx.lineTo(0, s);
    ctx.moveTo(s, 0); ctx.lineTo(s, s * 0.62);
    ctx.moveTo(-s, 0); ctx.lineTo(-s, -s * 0.62);
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.62, -s);
    ctx.moveTo(0, s); ctx.lineTo(-s * 0.62, s);
    ctx.stroke();
    for (var i = 0; i < 4; i++) {
      var a = i * 1.5708;
      ctx.fillStyle = P.gold;
      ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5, s * 0.07, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };

  /* ---- shankh (conch) ---- */
  LV.drawShankh = function (ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || -0.4); ctx.scale(s, s);
    var g = ctx.createLinearGradient(-1, -1, 1, 1);
    g.addColorStop(0, '#FFFDF4'); g.addColorStop(0.55, '#F2E6CC'); g.addColorStop(1, '#D9C49A');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-1.1, 0.25);
    ctx.quadraticCurveTo(-0.5, -0.95, 0.45, -0.55);
    ctx.quadraticCurveTo(1.25, -0.2, 1.0, 0.5);
    ctx.quadraticCurveTo(0.3, 1.0, -0.45, 0.78);
    ctx.quadraticCurveTo(-1.0, 0.65, -1.1, 0.25);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,120,80,0.6)'; ctx.lineWidth = 0.055;
    for (var i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.9 + i * 0.12, 0.35 - i * 0.1);
      ctx.quadraticCurveTo(-0.1 + i * 0.18, -0.55 + i * 0.12, 0.85 - i * 0.1, 0.1 + i * 0.08);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ---- trishul ---- */
  LV.drawTrishul = function (ctx, x, y, s, t, opt) {
    opt = opt || {};
    var shimmer = 0.75 + 0.25 * Math.sin(t * 1.5 + (opt.seed || 0));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var g = ctx.createLinearGradient(-0.3, 0, 0.3, 0);
    g.addColorStop(0, P.goldD); g.addColorStop(0.45, P.goldL); g.addColorStop(1, P.gold);
    // staff
    ctx.strokeStyle = g; ctx.lineWidth = 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 3.6); ctx.lineTo(0, -1.1); ctx.stroke();
    // the three prongs
    ctx.fillStyle = g;
    function prong(px, curve) {
      ctx.beginPath();
      ctx.moveTo(px, -1.0);
      ctx.quadraticCurveTo(px + curve * 1.5, -1.75, px + curve * 0.9, -3.1);
      ctx.lineTo(px + curve * 1.32, -2.95);
      ctx.quadraticCurveTo(px + curve * 1.9, -1.7, px + 0.17, -0.95);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-0.1, -1.2); ctx.lineTo(0.1, -1.2); ctx.lineTo(0.1, -3.5);
    ctx.lineTo(0, -3.9); ctx.lineTo(-0.1, -3.5); ctx.closePath(); ctx.fill();
    prong(-0.75, -0.42);
    prong(0.75, 0.42);
    // the cross-bar they rise from
    ctx.fillStyle = P.goldD;
    ctx.fillRect(-0.95, -1.18, 1.9, 0.2);
    // a red thread tied below
    ctx.strokeStyle = P.red; ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.moveTo(-0.3, -0.6); ctx.quadraticCurveTo(0, -0.42, 0.3, -0.6); ctx.stroke();
    // a soft gleam
    var gg = ctx.createRadialGradient(0, -2.2, 0.1, 0, -2.2, 2.6);
    gg.addColorStop(0, 'rgba(255,230,160,' + (0.25 * shimmer).toFixed(3) + ')');
    gg.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(0, -2.2, 2.6, 0, 6.2832); ctx.fill();
    ctx.restore();
  };

  /* ---- kalash with mango leaves + coconut ---- */
  LV.drawKalash = function (ctx, x, y, s, t, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var sh = Math.sin(t * 1.3 + (seed || 0)) * 0.02;
    ctx.rotate(sh);
    // pot
    var g = ctx.createLinearGradient(-1, 0, 1, 0);
    g.addColorStop(0, P.goldD); g.addColorStop(0.35, P.goldL); g.addColorStop(0.7, P.gold); g.addColorStop(1, P.goldD);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-0.52, 0);
    ctx.quadraticCurveTo(-1.05, -0.5, -0.62, -1.06);
    ctx.lineTo(0.62, -1.06);
    ctx.quadraticCurveTo(1.05, -0.5, 0.52, 0);
    ctx.closePath(); ctx.fill();
    // neck + rim
    ctx.fillStyle = P.goldD; ctx.fillRect(-0.68, -1.22, 1.36, 0.17);
    ctx.fillStyle = P.goldL; ctx.fillRect(-0.74, -1.33, 1.48, 0.12);
    // red thread
    ctx.strokeStyle = P.red; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(-0.85, -0.72); ctx.quadraticCurveTo(0, -0.58, 0.85, -0.72); ctx.stroke();
    // 5 mango leaves
    for (var i = 0; i < 5; i++) {
      var a = -1.5708 + (i - 2) * 0.46 + Math.sin(t * 1.6 + i) * 0.04;
      ctx.save(); ctx.translate(0, -1.3); ctx.rotate(a + 1.5708);
      ctx.fillStyle = i % 2 ? '#3E7A3A' : '#4C8C40';
      ctx.beginPath(); ctx.ellipse(0, -0.42, 0.14, 0.44, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#2C5A2A'; ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.moveTo(0, -0.04); ctx.lineTo(0, -0.8); ctx.stroke();
      ctx.restore();
    }
    // coconut
    ctx.fillStyle = '#8A5A2B';
    ctx.beginPath(); ctx.ellipse(0, -1.62, 0.3, 0.34, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,180,0.35)';
    ctx.beginPath(); ctx.ellipse(-0.09, -1.72, 0.11, 0.13, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
  };

  /* ---- diya with flickering flame ---- */
  LV.drawDiya = function (ctx, x, y, s, t, seed) {
    seed = seed || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // glow
    var bp = LV.B ? LV.B.pulse : 0;
    var fl = 1 + 0.16 * Math.sin(t * 7.3 + seed * 2.1) + 0.09 * Math.sin(t * 13.7 + seed)
           + 0.20 * bp;
    var gg = ctx.createRadialGradient(0, -0.95, 0.1, 0, -0.95, 2.6 * fl);
    gg.addColorStop(0, 'rgba(255,200,90,0.55)'); gg.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -0.95, 2.6 * fl, 0, 6.2832); ctx.fill();
    // clay bowl
    var g = ctx.createLinearGradient(0, -0.4, 0, 0.3);
    g.addColorStop(0, '#C1744A'); g.addColorStop(1, '#8A4A28');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-1, -0.32);
    ctx.quadraticCurveTo(0, 0.5, 1, -0.32);
    ctx.quadraticCurveTo(0, -0.1, -1, -0.32); ctx.fill();
    ctx.fillStyle = '#D98C5C';
    ctx.beginPath(); ctx.ellipse(0, -0.34, 1, 0.19, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#6E3A1E';
    ctx.beginPath(); ctx.ellipse(0, -0.34, 0.78, 0.13, 0, 0, 6.2832); ctx.fill();
    // ghee
    ctx.fillStyle = 'rgba(255,220,140,0.9)';
    ctx.beginPath(); ctx.ellipse(0, -0.35, 0.68, 0.1, 0, 0, 6.2832); ctx.fill();
    // wick + flame
    ctx.strokeStyle = '#3A2410'; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(0, -0.4); ctx.lineTo(0.03, -0.62); ctx.stroke();
    var lean = Math.sin(t * 3.1 + seed * 3) * 0.1;
    ctx.save(); ctx.translate(0.03, -0.6);
    ctx.fillStyle = 'rgba(255,120,20,0.95)';
    ctx.beginPath(); ctx.moveTo(-0.2, 0);
    ctx.quadraticCurveTo(-0.22 + lean, -0.5 * fl, lean * 1.4, -1.0 * fl);
    ctx.quadraticCurveTo(0.22 + lean, -0.5 * fl, 0.2, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,120,0.98)';
    ctx.beginPath(); ctx.moveTo(-0.1, 0);
    ctx.quadraticCurveTo(-0.11 + lean, -0.3 * fl, lean * 1.2, -0.62 * fl);
    ctx.quadraticCurveTo(0.11 + lean, -0.3 * fl, 0.1, 0); ctx.fill();
    ctx.restore(); ctx.restore();
  };

  /* ---- marigold toran (hanging garland across the top) ---- */
  LV.drawToran = function (ctx, W, t, y0, opt) {
    opt = opt || {};
    var spanN = opt.spans || 6, sag = opt.sag || 56, r = opt.r || 13;
    ctx.save();
    for (var sIdx = 0; sIdx < spanN; sIdx++) {
      var x0 = (W / spanN) * sIdx, x1 = (W / spanN) * (sIdx + 1);
      var breath = Math.sin(t * 1.0 + sIdx * 0.9) * 7 - (LV.B ? LV.B.pulse * 5 : 0);
      var steps = Math.max(10, Math.round((x1 - x0) / 20));
      for (var i = 0; i <= steps; i++) {
        var u = i / steps, x = LV.lerp(x0, x1, u);
        var y = y0 + Math.sin(u * Math.PI) * (sag + breath);
        var alt = (sIdx * 100 + i) % 3;
        var col = alt === 0 ? P.marigold : alt === 1 ? P.saffron : '#FFD24A';
        // flower = ring of petals
        ctx.fillStyle = col;
        for (var p = 0; p < 6; p++) {
          var a = (p / 6) * 6.2832 + u * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, r * 0.46, r * 0.36, a, 0, 6.2832);
          ctx.fill();
        }
        ctx.fillStyle = alt === 1 ? '#C2410C' : P.marigoldD;
        ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, 6.2832); ctx.fill();
        // occasional mango-leaf accent
        if (i % 5 === 2) {
          ctx.fillStyle = '#3E7A3A';
          ctx.beginPath(); ctx.ellipse(x, y + r * 1.1, r * 0.22, r * 0.52, 0, 0, 6.2832); ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  /* ---- temple bell that swings ---- */
  LV.drawBell = function (ctx, x, y, s, t, seed, swingAmp) {
    seed = seed || 0;
    var amp = swingAmp === undefined ? 0.17 : swingAmp;
    var B = LV.B;
    var a = B ? Math.sin((B.index + B.phase) * Math.PI + seed * 1.3) * amp * (0.8 + 0.5 * B.pulse)
              : Math.sin(t * 1.9 + seed * 1.3) * amp;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = P.goldD; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(0, -1.5); ctx.lineTo(0, -1.05); ctx.stroke();
    ctx.rotate(a);
    var g = ctx.createLinearGradient(-1, 0, 1, 0);
    g.addColorStop(0, P.goldD); g.addColorStop(0.4, P.goldL); g.addColorStop(1, P.goldD);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -1.02, 0.16, 0, 6.2832); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.2, -0.95);
    ctx.quadraticCurveTo(-0.92, -0.5, -0.78, 0.18);
    ctx.lineTo(0.78, 0.18);
    ctx.quadraticCurveTo(0.92, -0.5, 0.2, -0.95);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.gold;
    ctx.beginPath(); ctx.ellipse(0, 0.2, 0.84, 0.15, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = P.goldD;
    ctx.beginPath(); ctx.ellipse(0, 0.38 + a * 0.26, 0.12, 0.17, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
  };

  /* ---- saffron dhwaja / neja flag, cloth waving ---- */
  LV.drawFlag = function (ctx, x, y, s, t, seed, opt) {
    opt = opt || {}; seed = seed || 0;
    var w = opt.w || 1.6, h = opt.h || 0.95;
    var col = opt.color || P.saffron, col2 = opt.color2 || P.red;
    var dir = opt.flip ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (opt.pole !== false) {
      ctx.strokeStyle = opt.poleColor || '#7A4A22'; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -(opt.poleLen || 3.2)); ctx.stroke();
      ctx.fillStyle = P.goldL;
      ctx.beginPath(); ctx.arc(0, -(opt.poleLen || 3.2) - 0.1, 0.11, 0, 6.2832); ctx.fill();
    }
    var top = -(opt.poleLen || 3.2) + 0.12;
    // cloth as a strip of vertical slices with travelling wave
    var N = 22;
    for (var i = 0; i < N; i++) {
      var u0 = i / N, u1 = (i + 1) / N;
      var bk = LV.B ? LV.B.pulse : 0;
      function wav(u) {
        return Math.sin(t * 4.0 + u * 7.2 + seed * 2.0) * 0.16 * u
             + Math.sin(t * 2.3 + u * 3.1) * 0.07 * u
             + bk * 0.09 * u;
      }
      var y0 = top + wav(u0), y1 = top + wav(u1);
      ctx.fillStyle = (i % 6 < 3) ? col : col2;
      if (opt.solid) ctx.fillStyle = col;
      var shade = 0.82 + 0.18 * Math.cos(t * 4.0 + u0 * 7.2 + seed * 2.0);
      ctx.globalAlpha = shade;
      ctx.beginPath();
      ctx.moveTo(dir * u0 * w, y0);
      ctx.lineTo(dir * u1 * w, y1);
      ctx.lineTo(dir * u1 * w, y1 + h * (1 + 0.1 * Math.sin(u1 * 6 + t * 3)));
      ctx.lineTo(dir * u0 * w, y0 + h * (1 + 0.1 * Math.sin(u0 * 6 + t * 3)));
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
  };

  /* ---- Nagara temple with tall curved shikhar, kalash, dhwaja ---- */
  LV.drawTemple = function (ctx, x, baseY, s, t, opt) {
    opt = opt || {};
    ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
    var stone1 = opt.stone1 || '#F2DCB4', stone2 = opt.stone2 || '#D9BC8A', stone3 = opt.stone3 || '#BE9A66';

    // plinth
    ctx.fillStyle = stone3; ctx.fillRect(-150, -34, 300, 34);
    ctx.fillStyle = stone2; ctx.fillRect(-138, -52, 276, 20);
    ctx.fillStyle = stone1; ctx.fillRect(-128, -64, 256, 14);

    // main hall (mandap)
    ctx.fillStyle = stone2; ctx.fillRect(-120, -190, 240, 128);
    // pillars
    for (var i = -3; i <= 3; i++) {
      ctx.fillStyle = stone1; ctx.fillRect(i * 34 - 7, -180, 14, 116);
      ctx.fillStyle = stone3; ctx.fillRect(i * 34 - 10, -186, 20, 8);
      ctx.fillStyle = stone3; ctx.fillRect(i * 34 - 10, -72, 20, 8);
    }
    // doorway with arch + Om
    ctx.fillStyle = '#5B1A1A';
    ctx.beginPath();
    ctx.moveTo(-28, -64); ctx.lineTo(-28, -132);
    ctx.quadraticCurveTo(0, -166, 28, -132); ctx.lineTo(28, -64); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-32, -64); ctx.lineTo(-32, -134);
    ctx.quadraticCurveTo(0, -172, 32, -134); ctx.lineTo(32, -64); ctx.stroke();
    LV.drawOm(ctx, 0, -112, 42, P.goldL);
    // lintel band
    ctx.fillStyle = P.red; ctx.fillRect(-120, -200, 240, 12);
    ctx.fillStyle = P.gold; ctx.fillRect(-120, -204, 240, 5);

    // shikhar: stacked curved tiers (Nagara) - tall, NOT a dome
    var H0 = opt.shikhar || 300;
    var tiers = 16;
    for (var k = 0; k < tiers; k++) {
      var u = k / tiers, u2 = (k + 1) / tiers;
      // curvilinear taper
      var w0 = 104 * Math.pow(1 - u, 0.72) + 7;
      var w1 = 104 * Math.pow(1 - u2, 0.72) + 7;
      var y0 = -204 - u * H0, y1 = -204 - u2 * H0;
      ctx.fillStyle = (k % 2) ? stone2 : stone1;
      ctx.beginPath();
      ctx.moveTo(-w0, y0); ctx.lineTo(w0, y0); ctx.lineTo(w1, y1); ctx.lineTo(-w1, y1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,105,65,0.45)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-w0, y0); ctx.lineTo(w0, y0); ctx.stroke();
      // vertical lata ribs
      if (k % 2 === 0) {
        ctx.strokeStyle = 'rgba(150,110,70,0.3)'; ctx.lineWidth = 2;
        for (var r = -2; r <= 2; r++) {
          ctx.beginPath();
          ctx.moveTo(r * w0 * 0.38, y0); ctx.lineTo(r * w1 * 0.38, y1); ctx.stroke();
        }
      }
    }
    var topY = -204 - H0;
    // amalaka (ribbed disc) + kalash + dhwaja
    ctx.fillStyle = stone3;
    ctx.beginPath(); ctx.ellipse(0, topY, 26, 10, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = stone1;
    ctx.beginPath(); ctx.ellipse(0, topY - 9, 20, 9, 0, 0, 6.2832); ctx.fill();
    LV.drawKalash(ctx, 0, topY - 14, 17, t, 3);
    LV.drawFlag(ctx, 26, topY - 20, 15, t, 2, { poleLen: 2.6, w: 1.7, h: 0.8, color: P.saffron, color2: P.saffronD });

    // side sub-shrines (urushringa)
    [-1, 1].forEach(function (sg) {
      var sx = sg * 108;
      ctx.fillStyle = stone2; ctx.fillRect(sx - 34, -176, 68, 112);
      for (var k2 = 0; k2 < 9; k2++) {
        var uu = k2 / 9, uu2 = (k2 + 1) / 9;
        var ww0 = 32 * Math.pow(1 - uu, 0.75) + 5, ww1 = 32 * Math.pow(1 - uu2, 0.75) + 5;
        var yy0 = -176 - uu * 120, yy1 = -176 - uu2 * 120;
        ctx.fillStyle = (k2 % 2) ? stone1 : stone2;
        ctx.beginPath(); ctx.moveTo(sx - ww0, yy0); ctx.lineTo(sx + ww0, yy0);
        ctx.lineTo(sx + ww1, yy1); ctx.lineTo(sx - ww1, yy1); ctx.closePath(); ctx.fill();
      }
      LV.drawKalash(ctx, sx, -176 - 120 - 4, 10, t, sg * 2 + 5);
    });

    // hanging bells at the porch
    if (opt.bells !== false) {
      LV.drawBell(ctx, -62, -196, 15, t, 1);
      LV.drawBell(ctx, 62, -196, 15, t, 2.4);
    }
    ctx.restore();
  };

  /* ---- red-and-gold temple interior wall with gold arch + Om ---- */
  LV.drawShrineInterior = function (ctx, W, H, t) {
    ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#5E1414'], [0.55, '#8C1F1F'], [1, '#5A1010']]);
    ctx.fillRect(0, 0, W, H);
    // gold wall panels
    for (var i = 0; i < 9; i++) {
      var x = (W / 9) * i + W / 18;
      ctx.strokeStyle = 'rgba(232,178,58,0.35)'; ctx.lineWidth = 3;
      ctx.strokeRect(x - W / 26, H * 0.12, W / 13, H * 0.52);
      ctx.strokeStyle = 'rgba(232,178,58,0.18)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, H * 0.12, W / 26, Math.PI, 0); ctx.stroke();
    }
    // central gold arch
    var cx = W / 2, ay = H * 0.70, aw = W * 0.19, ah = H * 0.46;
    ctx.fillStyle = '#4A0E0E';
    ctx.beginPath();
    ctx.moveTo(cx - aw, ay); ctx.lineTo(cx - aw, ay - ah * 0.55);
    ctx.quadraticCurveTo(cx, ay - ah * 1.25, cx + aw, ay - ah * 0.55);
    ctx.lineTo(cx + aw, ay); ctx.closePath(); ctx.fill();
    var ag = ctx.createLinearGradient(cx - aw, 0, cx + aw, 0);
    ag.addColorStop(0, P.goldD); ag.addColorStop(0.5, P.goldL); ag.addColorStop(1, P.goldD);
    ctx.strokeStyle = ag; ctx.lineWidth = Math.max(6, W * 0.006);
    ctx.beginPath();
    ctx.moveTo(cx - aw, ay); ctx.lineTo(cx - aw, ay - ah * 0.55);
    ctx.quadraticCurveTo(cx, ay - ah * 1.25, cx + aw, ay - ah * 0.55);
    ctx.lineTo(cx + aw, ay); ctx.stroke();
    var glow = 0.75 + 0.25 * Math.sin(t * 1.6);
    ctx.globalAlpha = glow;
    LV.drawOm(ctx, cx, ay - ah * 1.02, W * 0.055, P.goldL);
    ctx.globalAlpha = 1;
    return { cx: cx, ay: ay, aw: aw, ah: ah };
  };

  /* ---- charan paduka (paglya) on red cloth - Baba's footprints ---- */
  LV.drawPaduka = function (ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // red cloth
    ctx.fillStyle = '#A81B1B';
    ctx.beginPath();
    ctx.moveTo(-2.3, 0); ctx.lineTo(2.3, 0);
    ctx.lineTo(2.0, 1.1 + Math.sin(t * 1.2) * 0.04); ctx.lineTo(-2.0, 1.1 - Math.sin(t * 1.2) * 0.04);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.08; ctx.stroke();
    // marble slab
    ctx.fillStyle = '#F6EEDC';
    ctx.beginPath(); ctx.ellipse(0, -0.25, 1.75, 0.62, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = P.goldD; ctx.lineWidth = 0.07; ctx.stroke();
    // two silver footprints
    [-0.62, 0.62].forEach(function (fx, i) {
      ctx.fillStyle = '#C9CCD4';
      ctx.beginPath(); ctx.ellipse(fx, -0.3, 0.2, 0.42, (i ? 0.08 : -0.08), 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#AFB3BC';
      for (var k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.ellipse(fx - 0.14 + k * 0.07, -0.72, 0.035 + (k === 0 ? 0.02 : 0), 0.05, 0, 0, 6.2832); ctx.fill();
      }
    });
    // marigold petals on slab
    for (var p = 0; p < 9; p++) {
      ctx.fillStyle = p % 2 ? P.marigold : P.saffron;
      ctx.beginPath();
      ctx.ellipse(-1.5 + p * 0.37, -0.08 + Math.sin(p * 2.1) * 0.08, 0.1, 0.06, p, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };

  /* ---- aarti thali, waved in circles ---- */
  LV.drawAartiThali = function (ctx, x, y, s, t) {
    var a = t * 2.2;
    var ox = Math.cos(a) * s * 0.9, oy = Math.sin(a) * s * 0.55;
    ctx.save(); ctx.translate(x + ox, y + oy); ctx.scale(s, s);
    var gg = ctx.createRadialGradient(0, -0.3, 0.05, 0, -0.3, 2.4);
    gg.addColorStop(0, 'rgba(255,210,110,0.6)'); gg.addColorStop(1, 'rgba(255,170,50,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -0.3, 2.4, 0, 6.2832); ctx.fill();
    ctx.fillStyle = P.gold;
    ctx.beginPath(); ctx.ellipse(0, 0, 1, 0.26, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = P.goldD;
    ctx.beginPath(); ctx.ellipse(0, 0.06, 1, 0.22, 0, 0, 6.2832); ctx.fill();
    for (var i = 0; i < 5; i++) {
      var fx = -0.6 + i * 0.3;
      var fl = 1 + 0.2 * Math.sin(t * 9 + i * 2);
      ctx.fillStyle = 'rgba(255,140,30,0.95)';
      ctx.beginPath(); ctx.moveTo(fx - 0.08, -0.08);
      ctx.quadraticCurveTo(fx, -0.5 * fl, fx + 0.08, -0.08); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,170,0.95)';
      ctx.beginPath(); ctx.moveTo(fx - 0.04, -0.08);
      ctx.quadraticCurveTo(fx, -0.3 * fl, fx + 0.04, -0.08); ctx.fill();
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
