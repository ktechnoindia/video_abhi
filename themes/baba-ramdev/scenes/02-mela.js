/* ===== baba-ramdev : mela, the cloth horse, night bhajan, bawdi ===== */
(function () {
  var LV = window.LV, P = LV.P;

  /* 5. Bhadrapad mela - the great fair, a sea of flags */
  LV.scene('bhadrapad-mela', {
    title: 'Bhadrapad mela - crowd with flags',
    tags: ['antara', 'mukhda', 'chorus'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      LV.drawSun(ctx, W * 0.14, H * 0.14, Math.min(W, H) * 0.05, t, { rays: 14 });
      ctx.fillStyle = 'rgba(190,140,90,0.30)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.47 + Math.sin(x * 0.003) * H * 0.012);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // the temple rising behind the fair
      LV.drawTemple(ctx, W * 0.5, H * 0.52, Math.min(W, H) / 1080 * 0.38, t, { shikhar: 320, bells: false });

      // stalls with striped canopies
      for (var s = 0; s < 7; s++) {
        var sx = W * (0.04 + s * 0.152), sy = H * 0.545, sw = W * 0.095, sh = H * 0.055;
        ctx.fillStyle = '#8A5A2B'; ctx.fillRect(sx - 2, sy, 4, sh);
        ctx.fillStyle = '#8A5A2B'; ctx.fillRect(sx + sw - 2, sy, 4, sh);
        for (var q = 0; q < 6; q++) {
          ctx.fillStyle = q % 2 ? '#E8491B' : '#FFD24A';
          ctx.beginPath();
          ctx.moveTo(sx + (sw / 6) * q, sy);
          ctx.lineTo(sx + (sw / 6) * (q + 1), sy);
          ctx.lineTo(sx + (sw / 6) * (q + 1), sy - H * 0.012 + Math.sin(t * 2 + q + s) * H * 0.003);
          ctx.lineTo(sx + (sw / 6) * q, sy - H * 0.012 + Math.sin(t * 2 + q + s - 0.5) * H * 0.003);
          ctx.closePath(); ctx.fill();
        }
      }

      // a forest of neja flags above the crowd
      for (var f = 0; f < 26; f++) {
        var fx = W * (0.02 + LV.h(f, 121) * 0.96);
        var fy = H * (0.56 + LV.h(f, 122) * 0.16);
        var fs = Math.min(W, H) * (0.017 + LV.h(f, 123) * 0.013);
        var cols = ['#F26A1B', '#B91C1C', '#FFB300', '#D81B60', '#E8491B'];
        LV.drawFlag(ctx, fx, fy, fs, t, f, {
          poleLen: 5.5 + LV.h(f, 124) * 3, w: 1.9, h: 1.0,
          color: cols[f % cols.length], color2: '#7F1D1D'
        });
      }

      // dense crowd, several rows deep
      LV.drawCrowd(ctx, W, H, t, H * 0.60, 3, 11, {
        depth: H * 0.11, h0: H * 0.075, dh: H * 0.045, fade: true,
        poses: ['namaste', 'dance', 'clap', 'walk', 'namaste']
      });
      LV.drawCrowd(ctx, W, H, t + 3, H * 0.735, 2, 8, {
        depth: H * 0.09, h0: H * 0.135, dh: H * 0.05,
        poses: ['dance', 'namaste', 'clap']
      });
      LV.drawToran(ctx, W, t, -8, { spans: 8, sag: H * 0.045, r: Math.min(W, H) * 0.012 });
      LV.drawDust(ctx, W, H, t, 60, H * 0.62, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  /* 6. The cloth horse - kapde ka ghoda, the famous offering */
  LV.scene('kapde-ka-ghoda', {
    title: 'The cloth horse offering',
    tags: ['antara', 'story'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.82, H * 0.22, Math.min(W, H) * 0.06, t, { rays: 16 });
      LV.drawDunes(ctx, W, H, t, 3, H * 0.56);
      LV.drawGround(ctx, W, H, H * 0.70, '#CFA268', '#A8763F');

      // a low shrine platform with saffron canopy
      var px = W * 0.5, py = H * 0.70;
      ctx.fillStyle = '#C08B52'; ctx.fillRect(px - W * 0.17, py - H * 0.015, W * 0.34, H * 0.03);
      ctx.fillStyle = '#A8763F'; ctx.fillRect(px - W * 0.18, py + H * 0.012, W * 0.36, H * 0.018);
      // canopy posts
      [-1, 1].forEach(function (sg) {
        ctx.fillStyle = '#7A4A22';
        ctx.fillRect(px + sg * W * 0.155 - 3, py - H * 0.20, 6, H * 0.19);
      });
      for (var q = 0; q < 8; q++) {
        ctx.fillStyle = q % 2 ? '#F26A1B' : '#FFD24A';
        var cw = W * 0.32 / 8;
        ctx.beginPath();
        ctx.moveTo(px - W * 0.16 + q * cw, py - H * 0.20);
        ctx.lineTo(px - W * 0.16 + (q + 1) * cw, py - H * 0.20);
        ctx.lineTo(px - W * 0.16 + (q + 1) * cw, py - H * 0.185 + Math.sin(t * 2 + q) * H * 0.004);
        ctx.lineTo(px - W * 0.16 + q * cw, py - H * 0.185 + Math.sin(t * 2 + q - 0.6) * H * 0.004);
        ctx.closePath(); ctx.fill();
      }
      // the offered cloth horses, standing in a row on the platform
      var top = py - H * 0.015;
      var big = Math.min(W, H) * 0.0016;
      LV.drawClothHorse(ctx, px - W * 0.112, top, big * 1.15, t, 4);
      LV.drawClothHorse(ctx, px + W * 0.115, top, big * 1.10, t, 5);
      LV.drawClothHorse(ctx, px - W * 0.058, top + H * 0.004, big * 1.45, t, 2);
      LV.drawClothHorse(ctx, px + W * 0.060, top + H * 0.004, big * 1.40, t, 3);
      LV.drawClothHorse(ctx, px, top + H * 0.009, big * 1.95, t, 1);
      // diyas and petals on the platform
      for (var d = 0; d < 7; d++) LV.drawDiya(ctx, px - W * 0.14 + d * W * 0.047, py + H * 0.004, Math.min(W, H) * 0.016, t, d * 2.2);

      // a devotee arriving with a new cloth horse, another bowing
      LV.drawClothHorseCarrier(ctx, W * (0.08 + ((t * 0.02) % 1) * 0.28), H * 0.745, H * 0.145, t, { seed: 6 });
      LV.drawHuman(ctx, W * 0.80, H * 0.75, H * 0.15, t, { sex: 'f', pose: 'namaste', seed: 8 });
      LV.drawHuman(ctx, W * 0.885, H * 0.755, H * 0.145, t, { sex: 'm', pose: 'namaste', seed: 9 });
      LV.drawSmoke(ctx, px, py - H * 0.01, t, H * 0.3, 4, { alpha: 0.14, n: 10 });
      LV.drawPetals(ctx, W, H, t, 22, { alpha: 0.8 });
      LV.drawDust(ctx, W, H, t, 30, H * 0.62, { alpha: 0.6 });
      LV.vignette(ctx, W, H, 0.33);
    }
  });

  /* 7. Bhajan sandhya / jamma - night jagran with musicians */
  LV.scene('bhajan-sandhya', {
    title: 'Night bhajan sandhya (jagran)',
    tags: ['antara', 'mukhda', 'night'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'night', t);
      LV.drawStars(ctx, W, H, t, 120, H * 0.55);
      // FULL moon - deliberately never a crescent
      LV.drawFullMoon(ctx, W * 0.80, H * 0.16, Math.min(W, H) * 0.045, t);
      ctx.fillStyle = 'rgba(30,18,50,0.85)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.52 + Math.sin(x * 0.0031) * H * 0.014);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      // silhouetted temple
      ctx.save(); ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#17102A';
      LV.drawTemple(ctx, W * 0.5, H * 0.545, Math.min(W, H) / 1080 * 0.30, t, {
        stone1: '#241A3C', stone2: '#1C1430', stone3: '#140E24', shikhar: 300, bells: false
      });
      ctx.restore();
      LV.drawGround(ctx, W, H, H * 0.60, '#3A2A3E', '#241A2A');

      // the warm pool of light from the diyas
      var lg = ctx.createRadialGradient(W * 0.5, H * 0.72, 10, W * 0.5, H * 0.72, W * 0.42);
      lg.addColorStop(0, 'rgba(255,186,80,' + (0.30 + 0.05 * Math.sin(t * 1.9)).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, H * 0.4, W, H * 0.6);

      // a mandala of diyas on the ground
      for (var d = 0; d < 22; d++) {
        var a = (d / 22) * 6.2832;
        LV.drawDiya(ctx, W * 0.5 + Math.cos(a) * W * 0.235, H * 0.735 + Math.sin(a) * H * 0.052,
          Math.min(W, H) * 0.019, t, d * 1.3);
      }
      LV.drawDiya(ctx, W * 0.5, H * 0.735, Math.min(W, H) * 0.028, t, 0.5);

      // the singers: harmonium, dholak, manjira
      LV.drawMusician(ctx, W * 0.33, H * 0.80, H * 0.21, t, 'harmonium', { seed: 2, pagdiColor: '#FFB300' });
      LV.drawMusician(ctx, W * 0.50, H * 0.815, H * 0.22, t, 'dholak', { seed: 5, pagdiColor: '#E8491B' });
      LV.drawMusician(ctx, W * 0.67, H * 0.80, H * 0.21, t, 'manjira', { seed: 8, pagdiColor: '#D81B60' });

      // listeners, clapping, seated around
      [0.10, 0.19, 0.80, 0.90].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, H * 0.79, H * 0.165, t, {
          sex: i % 2 ? 'f' : 'm', pose: i % 2 ? 'clap' : 'namaste', seed: 20 + i
        });
      });
      // fireflies / embers drifting up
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

  /* 8. Parcha Bawdi - the stepwell */
  LV.scene('parcha-bawdi', {
    title: 'Parcha Bawdi stepwell',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.12, Math.min(W, H) * 0.05, t, { rays: 14 });
      LV.drawGround(ctx, W, H, H * 0.34, '#E2C291', '#CBA468');
      // receding flights of steps into the well
      var topY = H * 0.355, levels = 11;
      for (var i = 0; i < levels; i++) {
        var u = i / (levels - 1);
        var inset = W * 0.055 + u * W * 0.145;
        var y = topY + u * H * 0.40;
        var hgt = H * 0.038 * (1 - u * 0.45);
        ctx.fillStyle = i % 2 ? '#DEBD8A' : '#CBA86F';
        ctx.fillRect(inset, y, W - inset * 2, hgt);
        ctx.fillStyle = 'rgba(120,88,52,0.35)';
        ctx.fillRect(inset, y + hgt - 3, W - inset * 2, 3);
        // side walls
        ctx.fillStyle = '#B98F58';
        ctx.fillRect(inset - W * 0.013, y, W * 0.013, hgt + H * 0.04);
        ctx.fillRect(W - inset, y, W * 0.013, hgt + H * 0.04);
      }
      // water at the bottom of the well
      LV.drawWater(ctx, W, t, H * 0.775, H * 0.93, { c0: '#5E97B4', c1: '#3C7592', c2: '#214E66', glintX: W * 0.5 });
      LV.drawRipples(ctx, W * 0.5, H * 0.845, t, 4, { r: W * 0.13, alpha: 0.35 });

      // corner pavilions with small shikhars
      [-1, 1].forEach(function (sg) {
        var x = W * (0.5 + sg * 0.42);
        ctx.fillStyle = '#E8D0A6'; ctx.fillRect(x - W * 0.045, H * 0.21, W * 0.09, H * 0.145);
        for (var k = 0; k < 7; k++) {
          var uu = k / 7, uu2 = (k + 1) / 7;
          var w0 = W * 0.045 * Math.pow(1 - uu, 0.7) + 4, w1 = W * 0.045 * Math.pow(1 - uu2, 0.7) + 4;
          ctx.fillStyle = k % 2 ? '#D9BC8A' : '#EFD9B2';
          ctx.beginPath();
          ctx.moveTo(x - w0, H * 0.21 - uu * H * 0.10); ctx.lineTo(x + w0, H * 0.21 - uu * H * 0.10);
          ctx.lineTo(x + w1, H * 0.21 - uu2 * H * 0.10); ctx.lineTo(x - w1, H * 0.21 - uu2 * H * 0.10);
          ctx.closePath(); ctx.fill();
        }
        LV.drawKalash(ctx, x, H * 0.105, Math.min(W, H) * 0.012, t, sg);
        LV.drawFlag(ctx, x + W * 0.03, H * 0.21, Math.min(W, H) * 0.016, t, sg * 3,
          { poleLen: 5, w: 1.8, h: 0.95, color: P.saffron, color2: P.red });
      });

      // devotees on the steps, one filling a kalash at the water
      LV.drawHuman(ctx, W * 0.25, H * 0.50, H * 0.115, t, { sex: 'f', pose: 'carryHead', seed: 3, speed: 0 });
      LV.drawHuman(ctx, W * 0.72, H * 0.565, H * 0.115, t, { sex: 'm', pose: 'namaste', seed: 7 });
      LV.drawHuman(ctx, W * 0.42, H * 0.645, H * 0.125, t, { sex: 'f', pose: 'stand', seed: 11 });
      LV.drawHuman(ctx, W * 0.60, H * 0.715, H * 0.135, t, { sex: 'm', pose: 'namaste', seed: 13 });
      LV.drawToran(ctx, W, t, -8, { spans: 7, sag: H * 0.042, r: Math.min(W, H) * 0.012 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });
})();
