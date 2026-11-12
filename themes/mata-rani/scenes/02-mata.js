/* ===== Mata Rani : scenes 7-12 ===== */
(function () {
  var LV = window.LV, P = LV.P, M = LV.MP;

  LV.scene('sher-savari', {
    title: 'Her lion',
    tags: ['mukhda', 'chorus', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#3A0A16'], [0.38, '#8E1524'], [0.72, '#D9742A'], [1, '#FFD79A']]);
      ctx.fillRect(0, 0, W, H);
      LV.drawSun(ctx, W * 0.24, H * 0.36, Math.min(W, H) * 0.085, t, { rays: 20 });
      LV.godRays(ctx, W, H, t, W * 0.24, H * 0.35, { n: 13 });
      ctx.fillStyle = 'rgba(70,30,40,0.40)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 20) ctx.lineTo(x, H * 0.60 + Math.sin(x * 0.0028) * H * 0.02);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      LV.drawGround(ctx, W, H, H * 0.72, '#9A6E4E', '#6B4A34');
      // the lion striding across
      var ride = ((t * 0.035) % 1.3) - 0.15;
      LV.drawLion(ctx, ride * W, H * 0.80, H * 0.32, t, { walk: true, seed: 1 });
      LV.drawTrishul(ctx, W * 0.86, H * 0.80, Math.min(W, H) * 0.044, t, { seed: 2 });
      LV.drawChunri(ctx, W * 0.5, H * 0.09, W * 0.46, H * 0.062, t, 4);
      LV.drawDust(ctx, W, H, t, 50, H * 0.74, { alpha: 1.1 });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('bhavan-aarti', {
    title: 'Aarti in the bhavan',
    tags: ['mukhda', 'antara'],
    draw: function (ctx, W, H, t) {
      // cave-like red interior
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#3E0810'], [0.5, '#7E1220'], [1, '#4A0A12']]);
      ctx.fillRect(0, 0, W, H);
      // rough arched rock mouth
      var cx = W / 2, ay = H * 0.74, aw = W * 0.26, ah = H * 0.52;
      ctx.fillStyle = '#2A0509';
      ctx.beginPath();
      ctx.moveTo(cx - aw, ay);
      for (var k = 0; k <= 14; k++) {
        var u = k / 14;
        var a = Math.PI * u;
        var rr = 1 + Math.sin(u * 9) * 0.035;
        ctx.lineTo(cx - Math.cos(a) * aw * rr, ay - Math.sin(a) * ah * rr);
      }
      ctx.lineTo(cx + aw, ay); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.goldL; ctx.lineWidth = Math.max(5, W * 0.0045); ctx.stroke();

      LV.drawMataShringar(ctx, cx, ay - H * 0.22, Math.min(W, H) * 0.066, t);
      LV.drawJyot(ctx, cx - aw * 0.55, ay - H * 0.055, Math.min(W, H) * 0.022, t, 1);
      LV.drawJyot(ctx, cx + aw * 0.55, ay - H * 0.055, Math.min(W, H) * 0.022, t, 4);
      ctx.fillStyle = LV.vgrad(ctx, 0, ay, H, [[0, '#E2CCA8'], [1, '#AE9070']]);
      ctx.fillRect(0, ay, W, H - ay);
      // pujari with the aarti thali
      LV.drawHuman(ctx, W * 0.33, ay + H * 0.055, H * 0.185, t, {
        sex: 'm', pose: 'aarti', seed: 4, kurta: '#FFF6E6', dhoti: '#FFF6E6',
        sash: '#B3121B', pagdiColor: '#D9262E'
      });
      LV.drawAartiThali(ctx, W * 0.395, ay - H * 0.055, Math.min(W, H) * 0.040, t);
      LV.drawBell(ctx, W * 0.275, ay - H * 0.055, Math.min(W, H) * 0.024, t, 3, 0.30);
      [0.11, 0.19, 0.80, 0.89].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, ay + H * 0.072, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12,
            odhni: '#B3121B', lehenga: '#8E1537' });
      });
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.08 + d * 0.084), ay + H * 0.105, Math.min(W, H) * 0.019, t, d * 1.8);
      }
      LV.drawSmoke(ctx, W * 0.22, ay - H * 0.01, t, H * 0.40, 1, { alpha: 0.18, n: 13 });
      LV.drawSmoke(ctx, W * 0.78, ay - H * 0.01, t + 2.1, H * 0.40, 2, { alpha: 0.18, n: 13 });
      LV.drawBell(ctx, W * 0.14, H * 0.07, Math.min(W, H) * 0.030, t, 1.2);
      LV.drawBell(ctx, W * 0.86, H * 0.07, Math.min(W, H) * 0.030, t, 2.6);
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.05, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 32, { alpha: 0.9, colors: ['#D9262E', '#FFB300', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.40);
    }
  });

  LV.scene('kalash-sthapana', {
    title: 'Kalash sthapana',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#4A0A14'], [0.55, '#9A1A28'], [1, '#E09A46']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 13 });
      // a low red platform
      var ty = H * 0.68;
      ctx.fillStyle = '#A81B1B'; ctx.fillRect(0, ty, W, H * 0.055);
      ctx.strokeStyle = P.goldL; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, ty + 4); ctx.lineTo(W, ty + 4); ctx.stroke();
      ctx.fillStyle = LV.vgrad(ctx, 0, ty + H * 0.055, H, [[0, '#E2CCA8'], [1, '#B29572']]);
      ctx.fillRect(0, ty + H * 0.055, W, H);
      // the kalash in the middle, flanked by jyot and trishul
      LV.drawKalash(ctx, W * 0.5, ty - H * 0.012, Math.min(W, H) * 0.055, t, 2);
      LV.drawJyot(ctx, W * 0.31, ty - H * 0.008, Math.min(W, H) * 0.026, t, 1);
      LV.drawJyot(ctx, W * 0.69, ty - H * 0.008, Math.min(W, H) * 0.026, t, 5);
      LV.drawTrishul(ctx, W * 0.17, ty - H * 0.09, Math.min(W, H) * 0.036, t, { seed: 3 });
      LV.drawTrishul(ctx, W * 0.83, ty - H * 0.09, Math.min(W, H) * 0.036, t, { seed: 7 });
      LV.drawShankh(ctx, W * 0.40, ty - H * 0.012, Math.min(W, H) * 0.030, -0.3);
      // a plate of flowers
      ctx.fillStyle = P.goldD;
      ctx.beginPath(); ctx.ellipse(W * 0.60, ty - H * 0.006, Math.min(W, H) * 0.040, Math.min(W, H) * 0.012, 0, 0, 6.2832); ctx.fill();
      for (var b = 0; b < 9; b++) {
        ctx.fillStyle = b % 2 ? P.marigold : '#D9262E';
        ctx.beginPath();
        ctx.arc(W * 0.60 + Math.cos(b) * Math.min(W, H) * 0.024,
          ty - H * 0.014 + Math.sin(b) * Math.min(W, H) * 0.007, Math.min(W, H) * 0.010, 0, 6.2832);
        ctx.fill();
      }
      LV.drawChunri(ctx, W * 0.5, H * 0.10, W * 0.44, H * 0.06, t, 3);
      LV.drawSmoke(ctx, W * 0.26, ty - H * 0.02, t, H * 0.36, 1, { alpha: 0.16, n: 12 });
      LV.drawSmoke(ctx, W * 0.74, ty - H * 0.02, t + 1.7, H * 0.36, 3, { alpha: 0.16, n: 12 });
      for (var d = 0; d < 9; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.10), ty + H * 0.085, Math.min(W, H) * 0.018, t, d * 2.1);
      }
      LV.drawPetals(ctx, W, H, t, 26, { alpha: 0.8, colors: ['#D9262E', '#FFB300', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('trishul-dhwaja', {
    title: 'Trishul and dhwaja',
    tags: ['break', 'antara', 'transition'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#2E0610'], [0.42, '#7E1020'], [1, '#E09A46']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 15 });
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.46, 10, W * 0.5, H * 0.46, W * 0.30);
      hg.addColorStop(0, 'rgba(255,230,160,' + (0.32 + 0.08 * Math.sin(t * 1.3)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawTrishul(ctx, W * 0.5, H * 0.52, Math.min(W, H) * 0.115, t, { seed: 0 });
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.17, H * 0.40, Math.min(W, H) * 0.085, '#FFE7B0');
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1 + 2);
      LV.drawSwastik(ctx, W * 0.83, H * 0.40, Math.min(W, H) * 0.045, '#FFE7B0');
      ctx.globalAlpha = 1;
      LV.drawFlag(ctx, W * 0.26, H * 0.80, Math.min(W, H) * 0.034, t, 2,
        { poleLen: 8.5, w: 2.0, h: 1.05, color: M.red, color2: P.goldL });
      LV.drawFlag(ctx, W * 0.74, H * 0.80, Math.min(W, H) * 0.034, t, 6,
        { poleLen: 8.5, w: 2.0, h: 1.05, color: M.red, color2: P.goldL, flip: true });
      LV.drawJyot(ctx, W * 0.5, H * 0.845, Math.min(W, H) * 0.026, t, 3);
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.78, colors: ['#D9262E', '#FFD978', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('phool-shringar', {
    title: 'Floral shringar',
    tags: ['mukhda', 'chorus'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#3A0812'], [0.5, '#8A1524'], [1, '#D9742A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 13 });
      var cx = W / 2, ay = H * 0.76, aw = W * 0.25, ah = H * 0.52;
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
                  : (i + ring) % 4 === 1 ? '#D9262E'
                  : (i + ring) % 4 === 2 ? P.marigold : '#FFD24A';
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(fx, fy + wob, Math.min(W, H) * 0.0105, 0, 6.2832); ctx.fill();
        }
      }
      LV.drawMataShringar(ctx, cx, ay - H * 0.18, Math.min(W, H) * 0.066, t);
      LV.drawTrishul(ctx, cx - aw * 1.08, ay - H * 0.12, Math.min(W, H) * 0.038, t, { seed: 2 });
      LV.drawJyot(ctx, cx + aw * 1.08, ay - H * 0.045, Math.min(W, H) * 0.024, t, 5);
      ctx.fillStyle = LV.vgrad(ctx, 0, ay, H, [[0, '#E2CCA8'], [1, '#B29572']]);
      ctx.fillRect(0, ay, W, H - ay);
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.09 + d * 0.083), ay + H * 0.055, Math.min(W, H) * 0.019, t, d * 1.9);
      }
      LV.drawPetals(ctx, W, H, t, 55, { alpha: 0.95, colors: ['#D9262E', '#FFB300', '#FFF0C0', '#E8491B'] });
      LV.vignette(ctx, W, H, 0.34);
    }
  });

  LV.scene('jai-mata-di', {
    title: 'Closing - Jai Mata Di',
    tags: ['outro', 'credits'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#2E0610'], [0.42, '#8A1222'], [0.78, '#D9742A'], [1, '#FFD98A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.14, { n: 17 });
      ctx.save(); ctx.globalAlpha = 0.9;
      LV.drawTemple(ctx, W * 0.5, H * 0.70, Math.min(W, H) / 1080 * 0.34, t,
        { stone1: '#5A2018', stone2: '#4A1812', stone3: '#3A120C', shikhar: 310, bells: true });
      ctx.restore();
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.40, 10, W * 0.5, H * 0.40, W * 0.26);
      hg.addColorStop(0, 'rgba(255,226,150,' + (0.38 + 0.08 * Math.sin(t * 1.1)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.08), H * 0.745, Math.min(W, H) * 0.019, t, d * 1.9);
      }
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var size = Math.min(W, H) * 0.115;
      ctx.font = '800 ' + size + 'px "LVMukta","LVNotoSans",sans-serif';
      var tg = ctx.createLinearGradient(0, H * 0.30 - size, 0, H * 0.30 + size);
      tg.addColorStop(0, '#FFF6DC'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#D79A1E');
      ctx.shadowColor = 'rgba(50,6,12,0.8)'; ctx.shadowBlur = size * 0.3;
      ctx.fillStyle = tg;
      ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 1.2);
      ctx.fillText('जय माता दी', W / 2, H * 0.30);
      ctx.restore();
      LV.drawTrishul(ctx, W * 0.15, H * 0.72, Math.min(W, H) * 0.040, t, { seed: 2 });
      LV.drawTrishul(ctx, W * 0.85, H * 0.72, Math.min(W, H) * 0.040, t, { seed: 6 });
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.78, colors: ['#D9262E', '#FFD978', '#FFF0C0'] });
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });
})();
