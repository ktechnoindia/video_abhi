/* ===== Khatu Shyam Ji : scenes 1-6 ===== */
(function () {
  var LV = window.LV, P = LV.P, S = LV.SP;

  LV.scene('khatu-dham', {
    title: 'Khatu Dham at dawn',
    tags: ['intro', 'mukhda', 'outro'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.30, Math.min(W, H) * 0.072, t);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.29, { n: 12 });
      ctx.fillStyle = 'rgba(70,90,150,0.26)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 16) ctx.lineTo(x, H * 0.555 + Math.sin(x * 0.0026) * H * 0.016);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      LV.drawGround(ctx, W, H, H * 0.60, '#D8CBB0', '#B2A184');
      LV.drawKhatuTemple(ctx, W * 0.5, H * 0.63, Math.min(W, H) / 1080 * 0.80, t, { shikhar: 330 });
      // marble courtyard
      ctx.fillStyle = LV.vgrad(ctx, 0, H * 0.70, H, [[0, '#E6DCC6'], [1, '#C7B99C']]);
      ctx.fillRect(0, H * 0.70, W, H * 0.30);
      ctx.strokeStyle = 'rgba(150,135,110,0.35)'; ctx.lineWidth = 2;
      for (var i = -7; i <= 7; i++) {
        ctx.beginPath(); ctx.moveTo(W / 2 + i * W * 0.08, H * 0.70);
        ctx.lineTo(W / 2 + i * W * 0.24, H); ctx.stroke();
      }
      var hs = H * 0.115;
      [0.12, 0.21, 0.30, 0.71, 0.80, 0.89].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, H * 0.735, hs * (0.92 + LV.h(i, 71) * 0.16), t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 3 });
      });
      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.052, r: Math.min(W, H) * 0.014 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  LV.scene('nishan-yatra', {
    title: 'Nishan yatra to Khatu',
    tags: ['antara', 'mukhda', 'chorus'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H * 0.6,
        [[0, 'rgba(90,120,200,0.18)'], [1, 'rgba(255,220,170,0.45)']]);
      ctx.fillRect(0, 0, W, H * 0.6);
      LV.drawSun(ctx, W * 0.78, H * 0.16, Math.min(W, H) * 0.055, t, { rays: 16 });
      ctx.save(); ctx.globalAlpha = 0.5;
      LV.drawKhatuTemple(ctx, W * 0.5, H * 0.565, Math.min(W, H) / 1080 * 0.18, t,
        { shikhar: 300, bells: false });
      ctx.restore();
      LV.drawDunes(ctx, W, H, t, 3, H * 0.57);
      LV.drawGround(ctx, W, H, H * 0.74, '#C9B894', '#9E8C6C');
      // the road
      ctx.fillStyle = '#A99778';
      ctx.beginPath(); ctx.moveTo(W * 0.46, H * 0.60); ctx.lineTo(W * 0.54, H * 0.60);
      ctx.lineTo(W * 0.95, H); ctx.lineTo(W * 0.05, H); ctx.closePath(); ctx.fill();

      var march = (t * 0.012) % 1;
      var hs = H * 0.125;
      for (var i = 0; i < 11; i++) {
        var u = ((i / 11) + march) % 1.12 - 0.06;
        var x = u * W;
        var y = H * (0.735 + Math.sin(i) * 0.012);
        var h = hs * (0.9 + LV.h(i, 81) * 0.2);
        if (i % 3 === 0) {
          LV.drawHuman(ctx, x, y, h, t, { sex: 'm', pose: 'walk', seed: i + 2 });
          LV.drawNishan(ctx, x + h * 0.11, y, h * 0.1, t, i,
            { poleLen: 9.5, len: 3.8, drop: 2.4,
              color: i % 2 ? S.blue : P.saffron, color2: i % 2 ? P.saffron : S.blue });
        } else {
          LV.drawHuman(ctx, x, y, h, t,
            { sex: i % 2 ? 'f' : 'm', pose: i % 4 === 1 ? 'carryHead' : 'walk', seed: i + 11 });
        }
      }
      LV.drawDust(ctx, W, H, t, 60, H * 0.62, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.30);
    }
  });

  LV.scene('shyam-kund', {
    title: 'Shyam Kund',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.14, Math.min(W, H) * 0.05, t, { rays: 14 });
      LV.drawGround(ctx, W, H, H * 0.30, '#D8C49C', '#B8A077');
      // steps down into the kund, narrowing as they go
      var levels = 12;
      for (var i = 0; i < levels; i++) {
        var u = i / (levels - 1);
        var inset = W * 0.10 + u * W * 0.22;
        var y = H * 0.335 + u * H * 0.38;
        var hgt = H * 0.034 * (1 - u * 0.4);
        ctx.fillStyle = i % 2 ? '#E2D2B0' : '#CFBE99';
        ctx.fillRect(inset, y, W - inset * 2, hgt);
        ctx.fillStyle = 'rgba(120,102,74,0.38)';
        ctx.fillRect(inset, y + hgt - 3, W - inset * 2, 3);
        // the side walls of the tank
        ctx.fillStyle = '#B49C73';
        ctx.fillRect(inset - W * 0.018, y, W * 0.018, hgt + H * 0.034);
        ctx.fillRect(W - inset, y, W * 0.018, hgt + H * 0.034);
      }
      // arched colonnade behind
      for (var c = 0; c < 11; c++) {
        var ax = (W / 11) * c + W / 22;
        ctx.fillStyle = '#C6AE84';
        ctx.fillRect(ax - W * 0.016, H * 0.17, W * 0.032, H * 0.17);
        ctx.fillStyle = '#8C7450';
        ctx.beginPath(); ctx.arc(ax, H * 0.20, W * 0.021, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#A88E64';
        ctx.fillRect(ax - W * 0.021, H * 0.165, W * 0.042, H * 0.012);
      }
      LV.drawWater(ctx, W, t, H * 0.775, H * 0.95,
        { c0: '#5E8FC4', c1: '#3C6AA2', c2: '#21406E', glintX: W * 0.5, glintColor: '#FFE6B0' });
      LV.drawRipples(ctx, W * 0.5, H * 0.845, t, 4, { r: W * 0.13, alpha: 0.35 });
      // nishan at the corners
      [-1, 1].forEach(function (sg) {
        LV.drawNishan(ctx, W * (0.5 + sg * 0.42), H * 0.34, Math.min(W, H) * 0.016, t, sg * 3,
          { poleLen: 8, len: 3.0, drop: 2.0, flip: sg < 0,
            color: sg > 0 ? S.blue : P.saffron, color2: sg > 0 ? P.saffron : S.blue });
      });
      LV.drawHuman(ctx, W * 0.26, H * 0.52, H * 0.115, t, { sex: 'f', pose: 'carryHead', seed: 3, speed: 0 });
      LV.drawHuman(ctx, W * 0.70, H * 0.58, H * 0.115, t, { sex: 'm', pose: 'namaste', seed: 7 });
      LV.drawHuman(ctx, W * 0.42, H * 0.655, H * 0.125, t, { sex: 'f', pose: 'namaste', seed: 11 });
      LV.drawHuman(ctx, W * 0.60, H * 0.715, H * 0.135, t, { sex: 'm', pose: 'namaste', seed: 13 });
      LV.drawToran(ctx, W, t, -8, { spans: 7, sag: H * 0.042, r: Math.min(W, H) * 0.012 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  LV.scene('shyam-darbar', {
    title: 'Shyam darbar',
    tags: ['mukhda', 'antara', 'hook'],
    draw: function (ctx, W, H, t) {
      // blue-and-gold sanctum
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#15255C'], [0.55, '#24408C'], [1, '#152A5E']]);
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 9; i++) {
        var x = (W / 9) * i + W / 18;
        ctx.strokeStyle = 'rgba(232,178,58,0.32)'; ctx.lineWidth = 3;
        ctx.strokeRect(x - W / 26, H * 0.12, W / 13, H * 0.52);
        ctx.strokeStyle = 'rgba(232,178,58,0.16)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, H * 0.12, W / 26, Math.PI, 0); ctx.stroke();
      }
      // gold arch
      var cx = W / 2, ay = H * 0.72, aw = W * 0.20, ah = H * 0.48;
      ctx.fillStyle = '#101E46';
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

      LV.drawShyamShringar(ctx, cx, ay - H * 0.20, Math.min(W, H) * 0.072, t);
      // morchhal waved on both sides
      LV.drawMorchhal(ctx, cx - aw * 1.25, ay - H * 0.21, Math.min(W, H) * 0.052, t, 1, { rot: 0.35 });
      LV.drawMorchhal(ctx, cx + aw * 1.25, ay - H * 0.21, Math.min(W, H) * 0.052, t, 4, { rot: -0.35 });
      // marble floor
      ctx.fillStyle = LV.vgrad(ctx, 0, ay, H, [[0, '#E8DFCA'], [1, '#C3B79C']]);
      ctx.fillRect(0, ay, W, H - ay);
      for (var d = 0; d < 13; d++) {
        LV.drawDiya(ctx, W * (0.07 + d * 0.072), ay + H * 0.075, Math.min(W, H) * 0.021, t, d * 1.7);
      }
      LV.drawSmoke(ctx, W * 0.22, ay - H * 0.01, t, H * 0.40, 1, { alpha: 0.16, n: 12 });
      LV.drawSmoke(ctx, W * 0.78, ay - H * 0.01, t + 2.1, H * 0.40, 2, { alpha: 0.16, n: 12 });
      [0.10, 0.18, 0.82, 0.90].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, ay + H * 0.085, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12 });
      });
      LV.drawBell(ctx, W * 0.16, H * 0.06, Math.min(W, H) * 0.028, t, 1.2);
      LV.drawBell(ctx, W * 0.84, H * 0.06, Math.min(W, H) * 0.028, t, 2.6);
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.05, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 34, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('teen-baan', {
    title: 'The three arrows',
    tags: ['break', 'antara', 'transition'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#101C46'], [0.4, '#23408E'], [0.75, '#6E5BA8'], [1, '#F0A95E']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 15 });
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.44, 10, W * 0.5, H * 0.44, W * 0.32);
      hg.addColorStop(0, 'rgba(255,230,160,' + (0.34 + 0.08 * Math.sin(t * 1.3)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawTeenBaan(ctx, W * 0.5, H * 0.42, Math.min(W, H) * 0.175, t);
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.16, H * 0.42, Math.min(W, H) * 0.085, '#FFE7B0');
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1 + 2);
      LV.drawSwastik(ctx, W * 0.84, H * 0.42, Math.min(W, H) * 0.045, '#FFE7B0');
      ctx.globalAlpha = 1;
      LV.drawMorchhal(ctx, W * 0.17, H * 0.70, Math.min(W, H) * 0.050, t, 2, { n: 7, rot: 0.3 });
      LV.drawMorchhal(ctx, W * 0.83, H * 0.70, Math.min(W, H) * 0.050, t, 6, { n: 7, rot: -0.3 });
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.7, colors: ['#FFD978', '#9FC2F0', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('falgun-mela', {
    title: 'Falgun mela',
    tags: ['chorus', 'mukhda', 'antara'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = 'rgba(255,205,140,0.26)'; ctx.fillRect(0, 0, W, H * 0.62);
      LV.drawSun(ctx, W * 0.14, H * 0.14, Math.min(W, H) * 0.05, t, { rays: 14 });
      ctx.fillStyle = 'rgba(150,140,170,0.30)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.46 + Math.sin(x * 0.003) * H * 0.012);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      LV.drawKhatuTemple(ctx, W * 0.5, H * 0.52, Math.min(W, H) / 1080 * 0.36, t,
        { shikhar: 320, bells: false });
      // a forest of nishan over the crowd
      for (var f = 0; f < 24; f++) {
        var fx = W * (0.02 + LV.h(f, 121) * 0.96);
        var fy = H * (0.56 + LV.h(f, 122) * 0.16);
        var fs = Math.min(W, H) * (0.012 + LV.h(f, 123) * 0.009);
        LV.drawNishan(ctx, fx, fy, fs, t, f,
          { poleLen: 7 + LV.h(f, 124) * 3, len: 3.2, drop: 2.1, flip: f % 2 === 0,
            color: f % 3 === 0 ? S.blue : (f % 3 === 1 ? P.saffron : S.blueL),
            color2: f % 3 === 0 ? P.saffron : S.blueD });
      }
      LV.drawCrowd(ctx, W, H, t, H * 0.60, 3, 11, {
        depth: H * 0.11, h0: H * 0.075, dh: H * 0.045, fade: true,
        poses: ['namaste', 'dance', 'clap', 'walk', 'namaste']
      });
      LV.drawCrowd(ctx, W, H, t + 3, H * 0.735, 2, 8, {
        depth: H * 0.09, h0: H * 0.135, dh: H * 0.05, poses: ['dance', 'namaste', 'clap']
      });
      LV.drawToran(ctx, W, t, -8, { spans: 8, sag: H * 0.045, r: Math.min(W, H) * 0.012 });
      LV.drawPetals(ctx, W, H, t, 26, { alpha: 0.75 });
      LV.drawDust(ctx, W, H, t, 50, H * 0.62, { alpha: 0.8 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });
})();
