/* ===== Mata Rani : scenes 1-6 ===== */
(function () {
  var LV = window.LV, P = LV.P, M = LV.MP;

  /* mountains, used by several scenes */
  function ranges(ctx, W, H, t, baseY) {
    var cols = ['#6B5A7A', '#5A4A68', '#463A54'];
    for (var L = 0; L < 3; L++) {
      var u = L / 2;
      ctx.fillStyle = cols[L];
      ctx.beginPath(); ctx.moveTo(-10, H);
      for (var x = -10; x <= W + 10; x += 22) {
        var y = baseY + u * H * 0.06
          + Math.sin((x + L * 300) * 0.0032 + L) * H * (0.075 - u * 0.03)
          + Math.sin((x + L * 120) * 0.0091) * H * 0.018;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 10, H); ctx.closePath(); ctx.fill();
      // snow on the far ridge
      if (L === 0) {
        ctx.fillStyle = 'rgba(255,245,225,0.5)';
        ctx.beginPath(); ctx.moveTo(-10, baseY + H * 0.03);
        for (var x2 = -10; x2 <= W + 10; x2 += 22) {
          var y2 = baseY + Math.sin(x2 * 0.0032) * H * 0.075 + Math.sin(x2 * 0.0091) * H * 0.018;
          ctx.lineTo(x2, y2);
        }
        ctx.lineTo(W + 10, baseY + H * 0.03); ctx.closePath(); ctx.fill();
      }
    }
  }

  LV.scene('parvat-mandir', {
    title: 'The mountain temple at dawn',
    tags: ['intro', 'mukhda', 'outro'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.26, Math.min(W, H) * 0.07, t);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.25, { n: 12 });
      ranges(ctx, W, H, t, H * 0.40);
      LV.drawGround(ctx, W, H, H * 0.64, '#7A5A52', '#53393A');
      // steps climbing to the temple
      for (var i = 0; i < 9; i++) {
        var u = i / 8;
        var wdt = W * (0.30 - u * 0.17);
        ctx.fillStyle = i % 2 ? '#C8A684' : '#B08C68';
        ctx.fillRect(W / 2 - wdt / 2, H * (0.955 - u * 0.10), wdt, H * 0.016);
      }
      LV.drawTemple(ctx, W * 0.5, H * 0.645, Math.min(W, H) / 1080 * 0.62, t, {
        stone1: '#F2D9C0', stone2: '#D9B396', stone3: '#B98E70', shikhar: 330
      });
      LV.drawChunri(ctx, W * 0.5, H * 0.345, W * 0.17, H * 0.05, t, 1);
      LV.drawTrishul(ctx, W * 0.665, H * 0.60, Math.min(W, H) * 0.030, t, { seed: 1 });
      LV.drawTrishul(ctx, W * 0.335, H * 0.60, Math.min(W, H) * 0.030, t, { seed: 3 });
      var hs = H * 0.105;
      [0.16, 0.25, 0.75, 0.84].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, H * 0.80, hs, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 3,
            odhni: '#B3121B', lehenga: '#8E1537' });
      });
      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.05, r: Math.min(W, H) * 0.014 });
      LV.vignette(ctx, W, H, 0.33);
    }
  });

  LV.scene('sherawali-darbar', {
    title: 'Sherawali darbar',
    tags: ['mukhda', 'antara', 'hook'],
    draw: function (ctx, W, H, t) {
      var a = LV.drawShrineInterior(ctx, W, H, t);
      ctx.fillStyle = LV.vgrad(ctx, 0, a.ay, H, [[0, '#E8D3B6'], [1, '#C0A07E']]);
      ctx.fillRect(0, a.ay, W, H - a.ay);
      // chunri hanging across the arch
      LV.drawChunri(ctx, W * 0.5, a.ay - a.ah * 1.20, W * 0.34, H * 0.055, t, 2);
      LV.drawMataShringar(ctx, W * 0.5, a.ay - H * 0.21, Math.min(W, H) * 0.070, t);
      LV.drawTrishul(ctx, W * 0.5 - a.aw * 1.05, a.ay - H * 0.14, Math.min(W, H) * 0.040, t, { seed: 2 });
      LV.drawJyot(ctx, W * 0.5 + a.aw * 1.05, a.ay - H * 0.055, Math.min(W, H) * 0.024, t, 1);
      for (var d = 0; d < 13; d++) {
        LV.drawDiya(ctx, W * (0.07 + d * 0.072), a.ay + H * 0.085, Math.min(W, H) * 0.021, t, d * 1.7);
      }
      LV.drawSmoke(ctx, W * 0.21, a.ay - H * 0.01, t, H * 0.42, 1, { alpha: 0.17, n: 13 });
      LV.drawSmoke(ctx, W * 0.79, a.ay - H * 0.01, t + 2.1, H * 0.42, 2, { alpha: 0.17, n: 13 });
      [0.11, 0.19, 0.81, 0.89].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, a.ay + H * 0.078, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12,
            odhni: '#B3121B', lehenga: '#8E1537' });
      });
      LV.drawBell(ctx, W * 0.17, H * 0.06, Math.min(W, H) * 0.028, t, 1.2);
      LV.drawBell(ctx, W * 0.83, H * 0.06, Math.min(W, H) * 0.028, t, 2.6);
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.05, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 34, { alpha: 0.9, colors: ['#D9262E', '#FFB300', '#FFF0C0', '#E8491B'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('akhand-jyot', {
    title: 'The akhand jyot',
    tags: ['break', 'antara', 'transition'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#2A0610'], [0.5, '#6E0F1C'], [1, '#C96A20']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.12, { n: 14 });
      LV.drawJyot(ctx, W * 0.5, H * 0.60, Math.min(W, H) * 0.085, t, 0);
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.17, H * 0.40, Math.min(W, H) * 0.085, '#FFE7B0');
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1 + 2);
      LV.drawSwastik(ctx, W * 0.83, H * 0.40, Math.min(W, H) * 0.045, '#FFE7B0');
      ctx.globalAlpha = 1;
      LV.drawTrishul(ctx, W * 0.30, H * 0.52, Math.min(W, H) * 0.040, t, { seed: 5 });
      LV.drawTrishul(ctx, W * 0.70, H * 0.52, Math.min(W, H) * 0.040, t, { seed: 9 });
      LV.drawChunri(ctx, W * 0.5, H * 0.14, W * 0.42, H * 0.06, t, 3);
      LV.drawPetals(ctx, W, H, t, 32, { alpha: 0.8, colors: ['#D9262E', '#FFD978', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('chunri-chadhava', {
    title: 'Offering the chunri',
    tags: ['antara', 'mukhda'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#450A14'], [0.55, '#8E1524'], [1, '#D98A3A']]);
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 9; i++) {
        var x = (W / 9) * i + W / 18;
        ctx.strokeStyle = 'rgba(232,178,58,0.30)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, H * 0.16, W / 24, Math.PI, 0); ctx.stroke();
      }
      // a line of chunris hung up as offerings
      for (var c = 0; c < 6; c++) {
        LV.drawChunri(ctx, W * (0.09 + c * 0.165), H * 0.24, W * 0.13, H * 0.26, t, c,
          { color: c % 2 ? M.red : M.redL, color2: c % 2 ? M.redL : '#E8491B' });
      }
      ctx.fillStyle = LV.vgrad(ctx, 0, H * 0.70, H, [[0, '#E2CCA8'], [1, '#B59878']]);
      ctx.fillRect(0, H * 0.70, W, H * 0.30);
      LV.drawJyot(ctx, W * 0.5, H * 0.73, Math.min(W, H) * 0.030, t, 2);
      var hs = H * 0.16;
      LV.drawHuman(ctx, W * 0.30, H * 0.80, hs, t,
        { sex: 'f', pose: 'namaste', seed: 4, odhni: '#B3121B', lehenga: '#7A0A12' });
      LV.drawHuman(ctx, W * 0.70, H * 0.80, hs, t,
        { sex: 'f', pose: 'namaste', seed: 9, odhni: '#D9262E', lehenga: '#8E1537' });
      LV.drawHuman(ctx, W * 0.14, H * 0.81, hs * 0.95, t,
        { sex: 'm', pose: 'namaste', seed: 6, pagdiColor: '#B3121B' });
      LV.drawHuman(ctx, W * 0.86, H * 0.81, hs * 0.95, t,
        { sex: 'm', pose: 'namaste', seed: 11, pagdiColor: '#E8491B' });
      for (var d = 0; d < 9; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.10), H * 0.745, Math.min(W, H) * 0.018, t, d * 2.1);
      }
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.85, colors: ['#D9262E', '#FFB300', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('garba-raat', {
    title: 'Garba night',
    tags: ['chorus', 'mukhda', 'night'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'night', t);
      LV.drawStars(ctx, W, H, t, 110, H * 0.5);
      LV.drawFullMoon(ctx, W * 0.83, H * 0.14, Math.min(W, H) * 0.042, t);
      ranges(ctx, W, H, t, H * 0.42);
      ctx.fillStyle = 'rgba(26,12,24,0.8)'; ctx.fillRect(0, H * 0.52, W, H * 0.48);
      LV.drawGround(ctx, W, H, H * 0.60, '#3A2030', '#24121E');
      // the lit circle in the middle
      var lg = ctx.createRadialGradient(W * 0.5, H * 0.70, 10, W * 0.5, H * 0.70, W * 0.44);
      lg.addColorStop(0, 'rgba(255,170,70,' + (0.34 + 0.06 * Math.sin(t * 1.9)).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, H * 0.36, W, H * 0.64);
      // the jyot at the centre, with a ring of diyas
      LV.drawJyot(ctx, W * 0.5, H * 0.665, Math.min(W, H) * 0.034, t, 0);
      for (var d = 0; d < 20; d++) {
        var a = (d / 20) * 6.2832;
        LV.drawDiya(ctx, W * 0.5 + Math.cos(a) * W * 0.20, H * 0.70 + Math.sin(a) * H * 0.042,
          Math.min(W, H) * 0.016, t, d * 1.3);
      }
      // dancers in a ring around it
      var n = 10;
      for (var i = 0; i < n; i++) {
        var aa = (i / n) * 6.2832 + t * 0.06;
        var dx = W * 0.5 + Math.cos(aa) * W * 0.335;
        var dy = H * 0.745 + Math.sin(aa) * H * 0.085;
        var sc = 0.80 + (Math.sin(aa) + 1) * 0.16;
        LV.drawHuman(ctx, dx, dy, H * 0.17 * sc, t, {
          sex: i % 2 ? 'f' : 'm', pose: 'dance', seed: i * 3 + 2,
          odhni: i % 3 === 0 ? '#D9262E' : (i % 3 === 1 ? '#FFB300' : '#8E1537'),
          lehenga: i % 2 ? '#B3121B' : '#C2185B'
        });
      }
      LV.drawToran(ctx, W, t, -8, { spans: 8, sag: H * 0.042, r: Math.min(W, H) * 0.012 });
      LV.vignette(ctx, W, H, 0.44);
    }
  });

  LV.scene('yatra-pahad', {
    title: 'Climbing to the bhavan',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H * 0.6,
        [[0, 'rgba(120,90,150,0.20)'], [1, 'rgba(255,220,180,0.45)']]);
      ctx.fillRect(0, 0, W, H * 0.6);
      LV.drawSun(ctx, W * 0.78, H * 0.15, Math.min(W, H) * 0.052, t, { rays: 16 });
      ranges(ctx, W, H, t, H * 0.34);
      ctx.save(); ctx.globalAlpha = 0.65;
      LV.drawTemple(ctx, W * 0.72, H * 0.405, Math.min(W, H) / 1080 * 0.16, t,
        { stone1: '#F2D9C0', stone2: '#D9B396', stone3: '#B98E70', shikhar: 300, bells: false });
      ctx.restore();
      LV.drawGround(ctx, W, H, H * 0.62, '#7E5F52', '#58403A');
      // a winding path
      ctx.fillStyle = '#A3836C';
      ctx.beginPath();
      ctx.moveTo(W * 0.70, H * 0.615); ctx.lineTo(W * 0.76, H * 0.615);
      ctx.quadraticCurveTo(W * 0.56, H * 0.80, W * 0.92, H);
      ctx.lineTo(W * 0.40, H);
      ctx.quadraticCurveTo(W * 0.40, H * 0.80, W * 0.70, H * 0.615);
      ctx.closePath(); ctx.fill();
      // pilgrims climbing, smaller as they go
      var march = (t * 0.016) % 1;
      for (var i = 0; i < 8; i++) {
        var u = ((i / 8) + march) % 1;
        var sc = 1 - u * 0.68;
        // follow the bend of the path instead of stacking in a column
        var px = W * (0.52 + 0.26 * u) + Math.sin(u * 3.0 + 0.6) * W * 0.17 * (1 - u * 0.6);
        var py = LV.lerp(H * 0.99, H * 0.628, u);
        LV.drawHuman(ctx, px, py, H * 0.165 * sc, t, {
          sex: i % 2 ? 'f' : 'm', pose: 'walk', seed: i + 5, speed: 2.2,
          odhni: '#B3121B', lehenga: '#8E1537', pagdiColor: '#D9262E'
        });
        if (i % 3 === 0) {
          LV.drawFlag(ctx, px + H * 0.018 * sc, py, H * 0.016 * sc, t, i,
            { poleLen: 8, w: 1.8, h: 0.95, color: M.red, color2: P.goldL });
        }
      }
      LV.drawDust(ctx, W, H, t, 40, H * 0.66, { alpha: 0.7 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });
})();
