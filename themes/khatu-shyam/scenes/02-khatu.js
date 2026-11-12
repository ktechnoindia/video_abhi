/* ===== Khatu Shyam Ji : scenes 7-12 ===== */
(function () {
  var LV = window.LV, P = LV.P, S = LV.SP;

  LV.scene('phool-bangla', {
    title: 'Phool bangla - the flower decoration',
    tags: ['mukhda', 'chorus', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#2A1C52'], [0.5, '#5B2F6E'], [1, '#C2521C']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 13 });
      // an arch built entirely of flowers
      var cx = W / 2, ay = H * 0.76, aw = W * 0.24, ah = H * 0.52;
      for (var ring = 0; ring < 4; ring++) {
        var rr = 1 - ring * 0.055;
        for (var i = 0; i <= 44; i++) {
          var u = i / 44;
          var a = Math.PI * u;
          var fx = cx - Math.cos(a) * aw * rr;
          var fy = ay - Math.sin(a) * ah * rr * 0.92;
          if (fy > ay) continue;
          var wob = Math.sin(t * 1.1 + i * 0.4 + ring) * H * 0.003;
          var col = (i + ring) % 4 === 0 ? '#FFF4DC'
                  : (i + ring) % 4 === 1 ? P.marigold
                  : (i + ring) % 4 === 2 ? '#E8491B' : '#FFD24A';
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(fx, fy + wob, Math.min(W, H) * 0.0105, 0, 6.2832); ctx.fill();
        }
      }
      LV.drawShyamShringar(ctx, cx, ay - H * 0.17, Math.min(W, H) * 0.068, t);
      LV.drawMorchhal(ctx, cx - aw * 0.95, ay - H * 0.20, Math.min(W, H) * 0.046, t, 1, { rot: 0.4 });
      LV.drawMorchhal(ctx, cx + aw * 0.95, ay - H * 0.20, Math.min(W, H) * 0.046, t, 5, { rot: -0.4 });
      ctx.fillStyle = LV.vgrad(ctx, 0, ay, H, [[0, '#E8DFCA'], [1, '#B9AC90']]);
      ctx.fillRect(0, ay, W, H - ay);
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.09 + d * 0.083), ay + H * 0.055, Math.min(W, H) * 0.019, t, d * 1.9);
      }
      LV.drawPetals(ctx, W, H, t, 55, { alpha: 0.95 });
      LV.drawPetals(ctx, W, H, t * 1.3 + 4, 30, { alpha: 0.5, colors: ['#FFF4DC', '#FFD978'] });
      LV.vignette(ctx, W, H, 0.34);
    }
  });

  LV.scene('shyam-jagran', {
    title: 'Night jagran at Khatu',
    tags: ['antara', 'mukhda', 'night'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'night', t);
      LV.drawStars(ctx, W, H, t, 120, H * 0.55);
      LV.drawFullMoon(ctx, W * 0.81, H * 0.15, Math.min(W, H) * 0.044, t);
      ctx.fillStyle = 'rgba(22,24,58,0.88)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.52 + Math.sin(x * 0.0031) * H * 0.014);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.globalAlpha = 0.92;
      LV.drawTemple(ctx, W * 0.5, H * 0.545, Math.min(W, H) / 1080 * 0.30, t,
        { stone1: '#2A2C58', stone2: '#1F2246', stone3: '#171935', shikhar: 300, bells: false });
      ctx.restore();
      LV.drawGround(ctx, W, H, H * 0.60, '#2E2C48', '#1D1C30');
      var lg = ctx.createRadialGradient(W * 0.5, H * 0.72, 10, W * 0.5, H * 0.72, W * 0.42);
      lg.addColorStop(0, 'rgba(255,186,80,' + (0.30 + 0.05 * Math.sin(t * 1.9)).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, H * 0.4, W, H * 0.6);
      for (var d = 0; d < 22; d++) {
        var a = (d / 22) * 6.2832;
        LV.drawDiya(ctx, W * 0.5 + Math.cos(a) * W * 0.235, H * 0.735 + Math.sin(a) * H * 0.052,
          Math.min(W, H) * 0.019, t, d * 1.3);
      }
      LV.drawMusician(ctx, W * 0.33, H * 0.80, H * 0.21, t, 'harmonium', { seed: 2, pagdiColor: '#2B4FA8' });
      LV.drawMusician(ctx, W * 0.50, H * 0.815, H * 0.22, t, 'dholak', { seed: 5, pagdiColor: '#F26A1B' });
      LV.drawMusician(ctx, W * 0.67, H * 0.80, H * 0.21, t, 'manjira', { seed: 8, pagdiColor: '#4E79D8' });
      [0.10, 0.19, 0.80, 0.90].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, H * 0.79, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: i % 2 ? 'clap' : 'namaste', seed: 20 + i });
      });
      LV.drawNishan(ctx, W * 0.09, H * 0.70, Math.min(W, H) * 0.017, t, 2,
        { poleLen: 8.5, len: 3.2, drop: 2.1 });
      LV.drawNishan(ctx, W * 0.91, H * 0.70, Math.min(W, H) * 0.017, t, 6,
        { poleLen: 8.5, len: 3.2, drop: 2.1, flip: true, color: P.saffron, color2: S.blue });
      for (var e = 0; e < 26; e++) {
        var life = ((t * 0.22 + LV.h(e, 131)) % 1);
        ctx.globalAlpha = (1 - life) * 0.65;
        ctx.fillStyle = e % 3 ? '#FFC65A' : '#FFE9A8';
        ctx.beginPath();
        ctx.arc(W * (0.12 + LV.h(e, 132) * 0.76) + Math.sin(life * 7 + e) * W * 0.02,
          H * 0.74 - life * H * 0.42, (1.4 + LV.h(e, 133) * 2.2) * (Math.min(W, H) / 1080), 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      LV.vignette(ctx, W, H, 0.46);
    }
  });

  LV.scene('hare-ka-sahara', {
    title: 'Haare ka sahara',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#121C44'], [0.42, '#2B4FA8'], [0.78, '#C9743A'], [1, '#FFD9A0']]);
      ctx.fillRect(0, 0, W, H);
      LV.drawSun(ctx, W * 0.5, H * 0.46, Math.min(W, H) * 0.10, t, { rays: 24 });
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.44, { n: 15 });
      LV.drawDunes(ctx, W, H, t, 3, H * 0.62);
      LV.drawGround(ctx, W, H, H * 0.76, '#9A7A52', '#6E5638');
      // one devotee, arms raised, alone in the light
      var gy = H * 0.80, hh = H * 0.26;
      var glow = ctx.createRadialGradient(W * 0.5, gy - hh * 0.55, 10, W * 0.5, gy - hh * 0.55, W * 0.22);
      glow.addColorStop(0, 'rgba(255,226,150,0.30)');
      glow.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      LV.drawHuman(ctx, W * 0.5, gy, hh, t,
        { sex: 'm', pose: 'dance', seed: 4, kurta: '#FFF6E6', dhoti: '#FFF6E6',
          sash: '#2B4FA8', pagdiColor: '#F26A1B', speed: 0.8 });
      // long shadow
      ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#3A2A18';
      ctx.beginPath(); ctx.ellipse(W * 0.5, gy + H * 0.012, W * 0.09, H * 0.013, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
      LV.drawNishan(ctx, W * 0.18, gy, Math.min(W, H) * 0.018, t, 1,
        { poleLen: 9, len: 3.4, drop: 2.2 });
      LV.drawNishan(ctx, W * 0.82, gy, Math.min(W, H) * 0.018, t, 5,
        { poleLen: 9, len: 3.4, drop: 2.2, flip: true, color: P.saffron, color2: S.blue });
      LV.drawDust(ctx, W, H, t, 45, H * 0.66, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('morchhal-seva', {
    title: 'Morchhal seva',
    tags: ['mukhda', 'antara', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#17275E'], [0.6, '#2E4E9C'], [1, '#6B4A86']]);
      ctx.fillRect(0, 0, W, H);
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.42, 10, W * 0.5, H * 0.42, W * 0.36);
      hg.addColorStop(0, 'rgba(255,232,165,' + (0.34 + 0.08 * Math.sin(t * 1.2)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      // three big morchhal fanning across the frame
      LV.drawMorchhal(ctx, W * 0.30, H * 0.52, Math.min(W, H) * 0.095, t, 1, { rot: 0.30, n: 13 });
      LV.drawMorchhal(ctx, W * 0.70, H * 0.52, Math.min(W, H) * 0.095, t, 4, { rot: -0.30, n: 13 });
      LV.drawMorchhal(ctx, W * 0.50, H * 0.44, Math.min(W, H) * 0.115, t, 7, { rot: 0, n: 15 });
      ctx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.5, H * 0.135, Math.min(W, H) * 0.058, '#FFE7B0');
      ctx.globalAlpha = 1;
      ctx.fillStyle = LV.vgrad(ctx, 0, H * 0.78, H, [[0, '#E8DFCA'], [1, '#B9AC90']]);
      ctx.fillRect(0, H * 0.78, W, H * 0.22);
      for (var d = 0; d < 9; d++) {
        LV.drawDiya(ctx, W * (0.11 + d * 0.097), H * 0.825, Math.min(W, H) * 0.021, t, d * 2.2);
      }
      LV.drawSmoke(ctx, W * 0.20, H * 0.78, t, H * 0.42, 1, { alpha: 0.15, n: 12 });
      LV.drawSmoke(ctx, W * 0.80, H * 0.78, t + 2.3, H * 0.42, 2, { alpha: 0.15, n: 12 });
      LV.drawPetals(ctx, W, H, t, 34, { alpha: 0.85, colors: ['#FFD978', '#9FC2F0', '#FFF0C0', '#FFB300'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('chhappan-bhog', {
    title: 'Chhappan bhog and itra',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#4A1430'], [0.5, '#8C2340'], [1, '#D97A2E']]);
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 7; i++) {
        var x = (W / 7) * i + W / 14;
        ctx.strokeStyle = 'rgba(232,178,58,0.26)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, H * 0.18, W / 22, Math.PI, 0); ctx.stroke();
      }
      // a long offering table
      var ty = H * 0.62;
      ctx.fillStyle = '#A81B1B'; ctx.fillRect(0, ty, W, H * 0.07);
      ctx.strokeStyle = P.goldL; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, ty + 4); ctx.lineTo(W, ty + 4); ctx.stroke();
      ctx.fillStyle = LV.vgrad(ctx, 0, ty + H * 0.07, H, [[0, '#E8DFCA'], [1, '#BBAE92']]);
      ctx.fillRect(0, ty + H * 0.07, W, H);
      // thalis of sweets
      for (var k = 0; k < 9; k++) {
        var tx = W * (0.07 + k * 0.1075);
        var r = Math.min(W, H) * 0.070 * (k % 2 ? 0.86 : 1);
        ctx.fillStyle = P.goldD;
        ctx.beginPath(); ctx.ellipse(tx, ty - r * 0.16, r, r * 0.30, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = P.goldL;
        ctx.beginPath(); ctx.ellipse(tx, ty - r * 0.22, r * 0.92, r * 0.26, 0, 0, 6.2832); ctx.fill();
        for (var b = 0; b < 9; b++) {
          var ba = (b / 9) * 6.2832;
          var cols = ['#F2C14E', '#E8793A', '#FFF0C0', '#D94F3D', '#F6E7B2', '#C9742E'];
          ctx.fillStyle = cols[(k + b) % cols.length];
          ctx.beginPath();
          ctx.arc(tx + Math.cos(ba) * r * 0.48, ty - r * 0.34 + Math.sin(ba) * r * 0.15,
            r * 0.20, 0, 6.2832);
          ctx.fill();
        }
        // a heaped middle
        ctx.fillStyle = '#F6E0A6';
        ctx.beginPath(); ctx.arc(tx, ty - r * 0.46, r * 0.26, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#C2181B';
        ctx.beginPath(); ctx.arc(tx, ty - r * 0.52, r * 0.09, 0, 6.2832); ctx.fill();
        if (k % 2 === 0) LV.drawDiya(ctx, tx, ty + H * 0.055, Math.min(W, H) * 0.017, t, k * 2.1);
      }
      LV.drawKalash(ctx, W * 0.5, ty - H * 0.095, Math.min(W, H) * 0.030, t, 2);
      LV.drawShankh(ctx, W * 0.17, ty - H * 0.055, Math.min(W, H) * 0.034, -0.3 + Math.sin(t * 0.7) * 0.06);
      LV.drawMorchhal(ctx, W * 0.84, ty - H * 0.085, Math.min(W, H) * 0.040, t, 3, { rot: -0.2, n: 9 });
      LV.drawSmoke(ctx, W * 0.30, ty - H * 0.02, t, H * 0.34, 1, { alpha: 0.16, n: 12 });
      LV.drawSmoke(ctx, W * 0.70, ty - H * 0.02, t + 1.7, H * 0.34, 3, { alpha: 0.16, n: 12 });
      LV.drawToran(ctx, W, t, -8, { spans: 7, sag: H * 0.046, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 26, { alpha: 0.8 });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('jai-shree-shyam', {
    title: 'Closing - Jai Shree Shyam',
    tags: ['outro', 'credits'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#101C46'], [0.42, '#27409A'], [0.78, '#C2521C'], [1, '#FFD98A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.14, { n: 17 });
      ctx.save(); ctx.globalAlpha = 0.9;
      LV.drawTemple(ctx, W * 0.5, H * 0.70, Math.min(W, H) / 1080 * 0.34, t,
        { stone1: '#2A2C58', stone2: '#20224A', stone3: '#171936', shikhar: 310, bells: true });
      ctx.restore();
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.40, 10, W * 0.5, H * 0.40, W * 0.26);
      hg.addColorStop(0, 'rgba(255,226,150,' + (0.36 + 0.08 * Math.sin(t * 1.1)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.08), H * 0.745, Math.min(W, H) * 0.019, t, d * 1.9);
      }
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var size = Math.min(W, H) * 0.105;
      ctx.font = '800 ' + size + 'px "LVMukta","LVNotoSans",sans-serif';
      var tg = ctx.createLinearGradient(0, H * 0.30 - size, 0, H * 0.30 + size);
      tg.addColorStop(0, '#FFF6DC'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#D79A1E');
      ctx.shadowColor = 'rgba(10,20,60,0.8)'; ctx.shadowBlur = size * 0.3;
      ctx.fillStyle = tg;
      ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 1.2);
      ctx.fillText('जय श्री श्याम', W / 2, H * 0.30);
      ctx.restore();
      LV.drawNishan(ctx, W * 0.14, H * 0.76, Math.min(W, H) * 0.018, t, 2,
        { poleLen: 9, len: 3.4, drop: 2.2 });
      LV.drawNishan(ctx, W * 0.86, H * 0.76, Math.min(W, H) * 0.018, t, 5,
        { poleLen: 9, len: 3.4, drop: 2.2, flip: true, color: P.saffron, color2: S.blue });
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.75, colors: ['#FFD978', '#9FC2F0', '#FFF0C0'] });
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });
})();
