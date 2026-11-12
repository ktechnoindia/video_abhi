/* ===== baba-ramdev : Runicha / Ramdevra scenes ===== */
(function () {
  var LV = window.LV, P = LV.P;

  /* 1. Runicha Dham at dawn */
  LV.scene('runicha-dawn', {
    title: 'Runicha Dham at dawn',
    tags: ['intro', 'mukhda', 'outro'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      // rising sun behind the shikhar
      LV.drawSun(ctx, W * 0.5, H * 0.30, Math.min(W, H) * 0.075, t);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.30, { n: 11 });
      // far dune silhouette
      ctx.fillStyle = 'rgba(120,70,40,0.35)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 16) {
        ctx.lineTo(x, H * 0.555 + Math.sin(x * 0.0026 + 1.2) * H * 0.018 + Math.sin(x * 0.0071) * H * 0.008);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      // birds
      for (var b = 0; b < 7; b++) {
        var bx = ((t * (26 + b * 7) + LV.h(b, 61) * W * 1.4) % (W + 160)) - 80;
        var by = H * (0.13 + LV.h(b, 62) * 0.12);
        var fl = Math.sin(t * 7 + b * 1.7) * 6;
        ctx.strokeStyle = 'rgba(70,40,25,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx - 9, by + fl); ctx.quadraticCurveTo(bx, by - 3, bx + 9, by + fl); ctx.stroke();
      }
      // temple grounds
      LV.drawGround(ctx, W, H, H * 0.60, '#D9B27C', '#B5864F');
      var ts = Math.min(W, H) / 1080 * 0.78;
      LV.drawTemple(ctx, W * 0.5, H * 0.615, ts, t, { shikhar: 310 });

      // Ram Sarovar pond in the foreground
      LV.drawWater(ctx, W, t, H * 0.735, H * 0.93, { glintX: W * 0.5 });
      // reflection of the temple, wobbling.
      // (Deliberately no ctx.filter blur here - canvas blur costs ~2 seconds
      //  per frame. Low alpha plus the ripple lines reads the same.)
      ctx.save();
      ctx.globalAlpha = 0.17;
      ctx.translate(W * 0.5, H * 0.735 * 2 + H * 0.01);
      ctx.scale(1, -0.82);
      ctx.translate(-W * 0.5, 0);
      LV.drawTemple(ctx, W * 0.5 + Math.sin(t * 1.3) * 5, H * 0.615, ts * 0.98, t,
        { shikhar: 310, bells: false, stone1: '#CBB89A', stone2: '#B8A184', stone3: '#9E8769' });
      ctx.restore();
      // broken-up water surface over the reflection
      ctx.save(); ctx.globalAlpha = 0.5;
      for (var rl = 0; rl < 22; rl++) {
        var ry = H * 0.74 + rl * H * 0.0088;
        ctx.strokeStyle = 'rgba(120,170,195,0.5)'; ctx.lineWidth = H * 0.004;
        ctx.beginPath();
        for (var rx = 0; rx <= W; rx += 26) {
          var yv = ry + Math.sin(rx * 0.011 + t * (1.2 + rl * 0.1) + rl) * H * 0.0035;
          if (rx === 0) ctx.moveTo(rx, yv); else ctx.lineTo(rx, yv);
        }
        ctx.stroke();
      }
      ctx.restore();
      LV.drawRipples(ctx, W * 0.34, H * 0.80, t, 3, { r: W * 0.09, alpha: 0.3 });
      LV.drawRipples(ctx, W * 0.70, H * 0.86, t + 1.4, 3, { r: W * 0.07, alpha: 0.25 });

      // ghat steps
      ctx.fillStyle = '#C79A64'; ctx.fillRect(0, H * 0.70, W, H * 0.038);
      ctx.fillStyle = '#B2854F'; ctx.fillRect(0, H * 0.722, W, H * 0.016);

      // devotees at the water, hands folded
      var hs = H * 0.115;
      [0.14, 0.235, 0.33, 0.70, 0.80, 0.885].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, H * 0.712, hs * (0.92 + LV.h(i, 71) * 0.16), t, {
          sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 3
        });
      });
      // kalash-bearing woman walking along the ghat
      LV.drawHuman(ctx, W * (0.04 + ((t * 0.016) % 1) * 0.5), H * 0.70, hs * 1.02, t, {
        sex: 'f', pose: 'carryHead', seed: 9, speed: 2.1
      });

      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.055, r: Math.min(W, H) * 0.014 });
      LV.drawDust(ctx, W, H, t, 30, H * 0.60, { alpha: 0.5 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  /* 2. Jatru / yatra across the dunes */
  LV.scene('jatru-yatra', {
    title: 'Jatru - pilgrims crossing the dunes',
    tags: ['antara', 'mukhda'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      // warm desert haze - keeps the palette saffron/sand, not cold blue
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H * 0.62,
        [[0, 'rgba(255,180,90,0.16)'], [0.55, 'rgba(255,205,140,0.34)'], [1, 'rgba(255,228,180,0.60)']]);
      ctx.fillRect(0, 0, W, H * 0.62);
      LV.drawSun(ctx, W * 0.80, H * 0.17, Math.min(W, H) * 0.058, t, { rays: 18 });
      // tiny temple far away on the horizon
      ctx.save(); ctx.globalAlpha = 0.5;
      LV.drawTemple(ctx, W * 0.50, H * 0.565, Math.min(W, H) / 1080 * 0.17, t, { shikhar: 300, bells: false });
      ctx.restore();

      LV.drawDunes(ctx, W, H, t, 4, H * 0.555);
      // khejri trees
      LV.drawKhejri(ctx, W * 0.09, H * 0.665, Math.min(W, H) * 0.0022 * 1.1, t, 2);
      LV.drawKhejri(ctx, W * 0.88, H * 0.70, Math.min(W, H) * 0.0026, t, 5);
      LV.drawKhejri(ctx, W * 0.63, H * 0.625, Math.min(W, H) * 0.0014, t, 8);

      // the walking procession - loops across the frame
      var march = (t * 0.012) % 1;
      var hs = H * 0.125;
      var group = [
        { u: 0.10, kind: 'flag', sex: 'm', c: '#F26A1B' },
        { u: 0.19, kind: 'kalash', sex: 'f' },
        { u: 0.27, kind: 'walk', sex: 'm' },
        { u: 0.36, kind: 'horse', sex: 'm' },
        { u: 0.45, kind: 'kalash', sex: 'f' },
        { u: 0.54, kind: 'flag', sex: 'm', c: '#D81B60' },
        { u: 0.63, kind: 'walk', sex: 'f' },
        { u: 0.72, kind: 'flag', sex: 'm', c: '#FFB300' },
        { u: 0.81, kind: 'kalash', sex: 'f' },
        { u: 0.90, kind: 'walk', sex: 'm' }
      ];
      var gy = LV.duneY(W, H, t, 1, 4, H * 0.555);
      group.forEach(function (g, i) {
        var u = (g.u + march) % 1.12 - 0.06;
        var x = u * W;
        var y = gy(x) + H * 0.035;
        var h = hs * (0.9 + LV.h(i, 81) * 0.2);
        if (g.kind === 'flag') LV.drawFlagBearer(ctx, x, y, h, t, { seed: i + 2, flagColor: g.c });
        else if (g.kind === 'kalash') LV.drawHuman(ctx, x, y, h, t, { sex: 'f', pose: 'carryHead', seed: i + 5, speed: 2.2 });
        else if (g.kind === 'horse') LV.drawClothHorseCarrier(ctx, x, y, h, t, { seed: i + 7 });
        else LV.drawHuman(ctx, x, y, h, t, { sex: g.sex, pose: 'walk', seed: i + 11, speed: 2.3 });
      });

      // footprints left behind
      ctx.fillStyle = 'rgba(150,100,55,0.25)';
      for (var f = 0; f < 26; f++) {
        var fx = (f / 26) * W + Math.sin(f) * 10;
        ctx.beginPath(); ctx.ellipse(fx, gy(fx) + H * 0.045, W * 0.004, H * 0.004, 0, 0, 6.2832); ctx.fill();
      }
      LV.drawDust(ctx, W, H, t, 80, H * 0.58, { alpha: 1.1 });
      LV.vignette(ctx, W, H, 0.30);
    }
  });

  /* 3. Aarti inside the shrine */
  LV.scene('aarti', {
    title: 'Aarti at the charan paduka',
    tags: ['mukhda', 'antara'],
    draw: function (ctx, W, H, t) {
      var a = LV.drawShrineInterior(ctx, W, H, t);
      // marble floor
      ctx.fillStyle = LV.vgrad(ctx, 0, a.ay, H, [[0, '#E6D3B0'], [1, '#C2A478']]);
      ctx.fillRect(0, a.ay, W, H - a.ay);
      ctx.strokeStyle = 'rgba(140,105,70,0.35)'; ctx.lineWidth = 2;
      for (var i = -6; i <= 6; i++) {
        ctx.beginPath(); ctx.moveTo(W / 2 + i * W * 0.1, a.ay); ctx.lineTo(W / 2 + i * W * 0.26, H); ctx.stroke();
      }
      // the charan paduka on red cloth, inside the arch
      LV.drawPaduka(ctx, W * 0.5, a.ay - H * 0.02, Math.min(W, H) * 0.055, t);
      // golden glow from the shrine
      var gg = ctx.createRadialGradient(W * 0.5, a.ay - H * 0.09, 10, W * 0.5, a.ay - H * 0.09, W * 0.33);
      gg.addColorStop(0, 'rgba(255,214,120,' + (0.26 + 0.07 * Math.sin(t * 1.5)).toFixed(3) + ')');
      gg.addColorStop(1, 'rgba(255,190,70,0)');
      ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);

      // row of diyas along the front edge
      for (var d = 0; d < 13; d++) {
        LV.drawDiya(ctx, W * (0.07 + d * 0.072), a.ay + H * 0.085, Math.min(W, H) * 0.022, t, d * 1.7);
      }
      // dhoop smoke from both sides
      LV.drawSmoke(ctx, W * 0.21, a.ay - H * 0.01, t, H * 0.42, 1, { alpha: 0.18, n: 14 });
      LV.drawSmoke(ctx, W * 0.79, a.ay - H * 0.01, t + 2.1, H * 0.42, 2, { alpha: 0.18, n: 14 });

      // pujari waving the aarti thali + ringing a bell
      var ph = H * 0.19;
      LV.drawHuman(ctx, W * 0.335, a.ay + H * 0.055, ph, t, {
        sex: 'm', pose: 'aarti', seed: 4, kurta: '#FFF6E6', dhoti: '#FFF6E6',
        sash: '#C2181B', pagdiColor: '#F26A1B'
      });
      LV.drawAartiThali(ctx, W * 0.40, a.ay - H * 0.055, Math.min(W, H) * 0.040, t);
      LV.drawBell(ctx, W * 0.275, a.ay - H * 0.055, Math.min(W, H) * 0.024, t, 3, 0.30);

      // devotees with folded hands on both sides
      [0.11, 0.185, 0.80, 0.875, 0.945].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, a.ay + H * 0.075, H * 0.165 * (0.92 + LV.h(i, 91) * 0.14), t, {
          sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12
        });
      });
      // hanging bells and toran
      LV.drawBell(ctx, W * 0.17, H * 0.06, Math.min(W, H) * 0.028, t, 1.2);
      LV.drawBell(ctx, W * 0.83, H * 0.06, Math.min(W, H) * 0.028, t, 2.6);
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.05, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 34, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  /* 4. Baba Ramdev Ji riding Lila at sunset */
  LV.scene('baba-lila', {
    title: 'Baba Ramdev Ji on Lila at sunset',
    tags: ['mukhda', 'antara', 'hook'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dusk', t);
      LV.drawSun(ctx, W * 0.22, H * 0.40, Math.min(W, H) * 0.095, t, { rays: 20 });
      // soft sunset clouds
      for (var c = 0; c < 6; c++) {
        var cx = ((t * (4 + c * 2.5) + LV.h(c, 101) * W * 1.7) % (W + 520)) - 260;
        var cy = H * (0.10 + LV.h(c, 102) * 0.20);
        var cw = W * (0.10 + LV.h(c, 103) * 0.09);
        var ch = H * (0.016 + LV.h(c, 104) * 0.012);
        var cg = ctx.createLinearGradient(0, cy - ch, 0, cy + ch);
        cg.addColorStop(0, 'rgba(255,205,150,0.40)');
        cg.addColorStop(1, 'rgba(200,110,70,0.16)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(cx - cw, cy + ch * 0.5);
        for (var k = 0; k <= 6; k++) {
          var u = k / 6;
          var bump = ch * (1.0 + 0.75 * Math.sin(u * 7.0 + c * 2.1));
          ctx.quadraticCurveTo(cx - cw + (u - 0.08) * cw * 2, cy - bump,
                               cx - cw + u * cw * 2, cy + ch * 0.35);
        }
        ctx.lineTo(cx + cw, cy + ch * 0.6);
        ctx.quadraticCurveTo(cx, cy + ch * 1.0, cx - cw, cy + ch * 0.5);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      LV.drawDunes(ctx, W, H, t, 4, H * 0.58);
      LV.drawKhejri(ctx, W * 0.93, H * 0.72, Math.min(W, H) * 0.0028, t, 3);
      LV.drawKhejri(ctx, W * 0.06, H * 0.69, Math.min(W, H) * 0.0019, t, 6);

      // Baba on the white horse, galloping right across the frame
      var ride = ((t * 0.045) % 1.3) - 0.15;
      var gy = LV.duneY(W, H, t, 1, 4, H * 0.58);
      var bx = ride * W;
      LV.drawDust(ctx, W, H, t, 50, H * 0.64, { alpha: 1.4 });
      LV.drawBabaOnHorse(ctx, bx, gy(bx) + H * 0.055, H * 0.30, t, { seed: 1, speed: 3.2 });
      // kicked-up sand behind him
      for (var s = 0; s < 16; s++) {
        var life = ((t * 1.3 + s / 16) % 1);
        ctx.globalAlpha = (1 - life) * 0.3;
        ctx.fillStyle = '#D9B07A';
        ctx.beginPath();
        ctx.arc(bx - life * W * 0.08 - W * 0.03, gy(bx) + H * 0.05 - life * H * 0.03 + LV.h(s, 111) * H * 0.02,
          (3 + life * 16) * (Math.min(W, H) / 1080), 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      LV.drawDust(ctx, W, H, t, 40, H * 0.60, { alpha: 0.8 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });
})();
