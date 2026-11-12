/* ===== Shiv / Bholenath : 12 scenes ===== */
(function () {
  var LV = window.LV, P = LV.P, S = LV.SHP;

  LV.scene('kailash-bhor', {
    title: 'Kailash at first light',
    tags: ['intro', 'mukhda', 'outro'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#121E3E'], [0.35, '#2E4E82'], [0.68, '#8E86B4'], [1, '#F2C98E']]);
      ctx.fillRect(0, 0, W, H);
      LV.drawStars(ctx, W, H, t, 70, H * 0.34);
      LV.drawFullMoon(ctx, W * 0.80, H * 0.15, Math.min(W, H) * 0.040, t);
      LV.drawSun(ctx, W * 0.5, H * 0.33, Math.min(W, H) * 0.055, t, { rays: 18 });
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.32, { n: 12 });
      LV.drawKailash(ctx, W, H, t, H * 0.40);
      LV.drawGround(ctx, W, H, H * 0.72, '#7E8698', '#575F70');
      LV.drawShivling(ctx, W * 0.5, H * 0.90, Math.min(W, H) * 0.048, t, { abhishek: false });
      LV.drawNandi(ctx, W * 0.26, H * 0.90, Math.min(W, H) * 0.030, t, {});
      LV.drawTrishul(ctx, W * 0.75, H * 0.90, Math.min(W, H) * 0.040, t, { seed: 1 });
      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });

  LV.scene('shivling-abhishek', {
    title: 'Abhishek',
    tags: ['mukhda', 'antara', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#17243F'], [0.55, '#2F4B74'], [1, '#1A2436']]);
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 9; i++) {
        var x = (W / 9) * i + W / 18;
        ctx.strokeStyle = 'rgba(200,220,240,0.22)'; ctx.lineWidth = 3;
        ctx.strokeRect(x - W / 26, H * 0.12, W / 13, H * 0.50);
      }
      var cx = W / 2, ay = H * 0.74, aw = W * 0.20, ah = H * 0.46;
      ctx.fillStyle = '#101A2E';
      ctx.beginPath();
      ctx.moveTo(cx - aw, ay); ctx.lineTo(cx - aw, ay - ah * 0.55);
      ctx.quadraticCurveTo(cx, ay - ah * 1.25, cx + aw, ay - ah * 0.55);
      ctx.lineTo(cx + aw, ay); ctx.closePath(); ctx.fill();
      var ag = ctx.createLinearGradient(cx - aw, 0, cx + aw, 0);
      ag.addColorStop(0, P.goldD); ag.addColorStop(0.5, P.goldL); ag.addColorStop(1, P.goldD);
      ctx.strokeStyle = ag; ctx.lineWidth = Math.max(6, W * 0.0055);
      ctx.beginPath();
      ctx.moveTo(cx - aw, ay); ctx.lineTo(cx - aw, ay - ah * 0.55);
      ctx.quadraticCurveTo(cx, ay - ah * 1.25, cx + aw, ay - ah * 0.55);
      ctx.lineTo(cx + aw, ay); ctx.stroke();
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 1.6);
      LV.drawOm(ctx, cx, ay - ah * 1.02, W * 0.05, '#FFD978');
      ctx.globalAlpha = 1;
      ctx.fillStyle = LV.vgrad(ctx, 0, ay, H, [[0, '#D8DEE6'], [1, '#A8B2C0']]);
      ctx.fillRect(0, ay, W, H - ay);
      LV.drawShivling(ctx, cx, ay - H * 0.012, Math.min(W, H) * 0.062, t, {});
      LV.drawNandi(ctx, cx - aw * 1.6, ay + H * 0.02, Math.min(W, H) * 0.028, t, {});
      LV.drawTrishul(ctx, cx + aw * 1.5, ay - H * 0.02, Math.min(W, H) * 0.040, t, { seed: 2 });
      LV.drawDamru(ctx, cx + aw * 1.5 + W * 0.035, ay - H * 0.145, Math.min(W, H) * 0.024, t, 1);
      for (var d = 0; d < 13; d++) {
        LV.drawDiya(ctx, W * (0.07 + d * 0.072), ay + H * 0.085, Math.min(W, H) * 0.020, t, d * 1.7);
      }
      LV.drawSmoke(ctx, W * 0.21, ay - H * 0.01, t, H * 0.42, 1, { alpha: 0.18, n: 13 });
      LV.drawSmoke(ctx, W * 0.79, ay - H * 0.01, t + 2.1, H * 0.42, 2, { alpha: 0.18, n: 13 });
      [0.11, 0.19, 0.81, 0.89].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, ay + H * 0.078, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12,
            kurta: '#F2F0E8', pagdiColor: '#F26A1B', odhni: '#E8732A' });
      });
      LV.drawBell(ctx, W * 0.17, H * 0.06, Math.min(W, H) * 0.028, t, 1.2);
      LV.drawBell(ctx, W * 0.83, H * 0.06, Math.min(W, H) * 0.028, t, 2.6);
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.85, colors: ['#FFF4DC', '#E8E2C8', '#9FD88A'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('trishul-damru', {
    title: 'Trishul and damru',
    tags: ['break', 'antara', 'transition'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#0E1730'], [0.45, '#2B4A7E'], [1, '#D99A52']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 14 });
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.46, 10, W * 0.5, H * 0.46, W * 0.30);
      hg.addColorStop(0, 'rgba(210,235,255,' + (0.30 + 0.08 * Math.sin(t * 1.3)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(160,200,245,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawTrishul(ctx, W * 0.5, H * 0.52, Math.min(W, H) * 0.115, t, { seed: 0 });
      LV.drawDamru(ctx, W * 0.5, H * 0.48, Math.min(W, H) * 0.040, t, 0);
      LV.drawMala(ctx, W * 0.5, H * 0.46, Math.min(W, H) * 0.19, t, 1);
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.16, H * 0.40, Math.min(W, H) * 0.088, '#DCEAF8');
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1 + 2);
      LV.drawSwastik(ctx, W * 0.84, H * 0.40, Math.min(W, H) * 0.046, '#DCEAF8');
      ctx.globalAlpha = 1;
      LV.drawPetals(ctx, W, H, t, 28, { alpha: 0.7, colors: ['#DCEAF8', '#9FD88A', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('ganga-dhara', {
    title: 'Ganga from His hair',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#101B3A'], [0.4, '#2C4C80'], [1, '#7FA8C8']]);
      ctx.fillRect(0, 0, W, H);
      LV.drawStars(ctx, W, H, t, 70, H * 0.36);
      LV.drawFullMoon(ctx, W * 0.76, H * 0.14, Math.min(W, H) * 0.042, t);
      LV.drawKailash(ctx, W, H, t, H * 0.30);
      // the river coming down the mountain
      for (var s = 0; s < 5; s++) {
        var off = s * 0.02;
        ctx.strokeStyle = 'rgba(' + (s % 2 ? '190,228,246' : '140,200,230') + ',' + (0.55 - s * 0.07) + ')';
        ctx.lineWidth = Math.max(2, W * (0.012 - s * 0.0018));
        ctx.beginPath();
        for (var k = 0; k <= 30; k++) {
          var u = k / 30;
          var x = W * (0.5 + off) + Math.sin(u * 7 + t * 1.2 + s) * W * (0.03 + u * 0.06);
          var y = LV.lerp(H * 0.38, H * 0.92, u);
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      LV.drawWater(ctx, W, t, H * 0.80, H * 0.99,
        { c0: '#A6D4E8', c1: '#5E9CC4', c2: '#2E5A86', glintX: W * 0.5, glintColor: '#EAF6FF' });
      LV.drawRipples(ctx, W * 0.5, H * 0.87, t, 4, { r: W * 0.14, alpha: 0.4 });
      LV.drawShivling(ctx, W * 0.5, H * 0.805, Math.min(W, H) * 0.040, t, { abhishek: false });
      for (var d = 0; d < 16; d++) {
        var u2 = LV.h(d, 151);
        var dx = ((u2 + t * 0.010 * (0.5 + u2)) % 1.1 - 0.05) * W;
        LV.drawDiya(ctx, dx, H * (0.84 + LV.h(d, 152) * 0.12), Math.min(W, H) * 0.014, t, d * 2.3);
      }
      LV.vignette(ctx, W, H, 0.40);
    }
  });

  LV.scene('kanwar-yatra', {
    title: 'Kanwar yatra',
    tags: ['antara', 'chorus', 'mukhda'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = 'rgba(255,205,140,0.22)'; ctx.fillRect(0, 0, W, H * 0.62);
      LV.drawSun(ctx, W * 0.80, H * 0.16, Math.min(W, H) * 0.055, t, { rays: 16 });
      LV.drawKailash(ctx, W, H, t, H * 0.44);
      LV.drawGround(ctx, W, H, H * 0.70, '#9A8C72', '#6E6250');
      ctx.fillStyle = '#857866';
      ctx.beginPath(); ctx.moveTo(W * 0.44, H * 0.695); ctx.lineTo(W * 0.56, H * 0.695);
      ctx.lineTo(W * 0.96, H); ctx.lineTo(W * 0.04, H); ctx.closePath(); ctx.fill();
      var march = (t * 0.013) % 1;
      for (var i = 0; i < 10; i++) {
        var u = ((i / 10) + march) % 1.12 - 0.06;
        var x = u * W, y = H * (0.80 + Math.sin(i) * 0.012), hh = H * 0.145;
        LV.drawHuman(ctx, x, y, hh, t, {
          sex: 'm', pose: 'walk', seed: i + 3, speed: 2.2,
          kurta: '#F26A1B', dhoti: '#F26A1B', sash: '#C2181B', pagdiColor: '#E8491B'
        });
        // the kanwar across the shoulders, a pot at each end
        ctx.save();
        ctx.translate(x, y - hh * 0.80);
        ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = Math.max(2, hh * 0.028);
        ctx.beginPath(); ctx.moveTo(-hh * 0.34, 0); ctx.lineTo(hh * 0.34, 0); ctx.stroke();
        [-1, 1].forEach(function (sg) {
          var sw = Math.sin(t * 2.4 + i + sg) * hh * 0.02;
          ctx.strokeStyle = '#C2181B'; ctx.lineWidth = Math.max(1.4, hh * 0.016);
          ctx.beginPath(); ctx.moveTo(sg * hh * 0.30, 0); ctx.lineTo(sg * hh * 0.30 + sw, hh * 0.17); ctx.stroke();
          ctx.fillStyle = '#B8651F';
          ctx.beginPath(); ctx.ellipse(sg * hh * 0.30 + sw, hh * 0.22, hh * 0.075, hh * 0.085, 0, 0, 6.2832); ctx.fill();
          ctx.fillStyle = '#E8732A';
          ctx.beginPath(); ctx.ellipse(sg * hh * 0.30 + sw, hh * 0.165, hh * 0.058, hh * 0.022, 0, 0, 6.2832); ctx.fill();
        });
        ctx.restore();
      }
      LV.drawDust(ctx, W, H, t, 50, H * 0.72, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  LV.scene('nandi-darshan', {
    title: 'Nandi before the shrine',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#1A2742'], [0.5, '#3E5E88'], [1, '#C9A87E']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.12, { n: 12 });
      LV.drawKailash(ctx, W, H, t, H * 0.36);
      ctx.fillStyle = LV.vgrad(ctx, 0, H * 0.66, H, [[0, '#D6CBB4'], [1, '#A89B82']]);
      ctx.fillRect(0, H * 0.66, W, H * 0.34);
      ctx.strokeStyle = 'rgba(130,120,100,0.35)'; ctx.lineWidth = 2;
      for (var i = -6; i <= 6; i++) {
        ctx.beginPath(); ctx.moveTo(W / 2 + i * W * 0.1, H * 0.66);
        ctx.lineTo(W / 2 + i * W * 0.26, H); ctx.stroke();
      }
      LV.drawTemple(ctx, W * 0.5, H * 0.68, Math.min(W, H) / 1080 * 0.42, t,
        { stone1: '#E2DAC8', stone2: '#C6BBA4', stone3: '#A2957C', shikhar: 310, bells: true });
      LV.drawNandi(ctx, W * 0.5, H * 0.92, Math.min(W, H) * 0.048, t, {});
      LV.drawTrishul(ctx, W * 0.21, H * 0.92, Math.min(W, H) * 0.042, t, { seed: 3 });
      LV.drawTrishul(ctx, W * 0.79, H * 0.92, Math.min(W, H) * 0.042, t, { seed: 6 });
      for (var d = 0; d < 9; d++) {
        LV.drawDiya(ctx, W * (0.12 + d * 0.095), H * 0.955, Math.min(W, H) * 0.017, t, d * 2.1);
      }
      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });

  LV.scene('shiv-ratri', {
    title: 'Shivratri night',
    tags: ['mukhda', 'antara', 'night'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'night', t);
      LV.drawStars(ctx, W, H, t, 130, H * 0.56);
      LV.drawFullMoon(ctx, W * 0.80, H * 0.14, Math.min(W, H) * 0.046, t);
      LV.drawKailash(ctx, W, H, t, H * 0.42);
      LV.drawGround(ctx, W, H, H * 0.62, '#2C3450', '#1A2034');
      var lg = ctx.createRadialGradient(W * 0.5, H * 0.74, 10, W * 0.5, H * 0.74, W * 0.42);
      lg.addColorStop(0, 'rgba(255,190,90,' + (0.30 + 0.05 * Math.sin(t * 1.9)).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, H * 0.42, W, H * 0.58);
      LV.drawShivling(ctx, W * 0.5, H * 0.80, Math.min(W, H) * 0.045, t, {});
      for (var d = 0; d < 20; d++) {
        var a = (d / 20) * 6.2832;
        LV.drawDiya(ctx, W * 0.5 + Math.cos(a) * W * 0.215, H * 0.80 + Math.sin(a) * H * 0.048,
          Math.min(W, H) * 0.017, t, d * 1.3);
      }
      LV.drawMusician(ctx, W * 0.19, H * 0.86, H * 0.19, t, 'dholak', { seed: 5, pagdiColor: '#F26A1B' });
      LV.drawMusician(ctx, W * 0.81, H * 0.86, H * 0.19, t, 'manjira', { seed: 8, pagdiColor: '#E8491B' });
      [0.31, 0.69].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, H * 0.88, H * 0.17, t,
          { sex: i ? 'f' : 'm', pose: 'namaste', seed: 20 + i, kurta: '#F2F0E8', odhni: '#E8732A' });
      });
      for (var e = 0; e < 24; e++) {
        var life = ((t * 0.22 + LV.h(e, 131)) % 1);
        ctx.globalAlpha = (1 - life) * 0.6;
        ctx.fillStyle = e % 3 ? '#FFC65A' : '#FFE9A8';
        ctx.beginPath();
        ctx.arc(W * (0.14 + LV.h(e, 132) * 0.72) + Math.sin(life * 7 + e) * W * 0.02,
          H * 0.78 - life * H * 0.44, (1.4 + LV.h(e, 133) * 2.0) * (Math.min(W, H) / 1080), 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      LV.vignette(ctx, W, H, 0.46);
    }
  });

  LV.scene('bel-patra', {
    title: 'Bel patra and rudraksha',
    tags: ['break', 'antara'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#152338'], [0.5, '#2F4A62'], [1, '#7E8E72']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 12 });
      var ty = H * 0.68;
      ctx.fillStyle = '#5E4A32'; ctx.fillRect(0, ty, W, H * 0.05);
      ctx.fillStyle = LV.vgrad(ctx, 0, ty + H * 0.05, H, [[0, '#CBBFA4'], [1, '#9A8E76']]);
      ctx.fillRect(0, ty + H * 0.05, W, H);
      LV.drawShivling(ctx, W * 0.5, ty, Math.min(W, H) * 0.055, t, { abhishek: true });
      // heaps of bel patra on either side
      for (var k = 0; k < 18; k++) {
        var side = k % 2 ? 1 : -1;
        var bx = W * (0.5 + side * (0.17 + (k % 9) * 0.028));
        var by = ty - H * 0.004 - (k % 3) * H * 0.012;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(k) * 0.6);
        for (var l = -1; l <= 1; l++) {
          ctx.save(); ctx.rotate(l * 0.62);
          ctx.fillStyle = k % 2 ? '#4E8C3A' : '#3E7A2E';
          ctx.beginPath();
          ctx.ellipse(0, -Math.min(W, H) * 0.016, Math.min(W, H) * 0.007, Math.min(W, H) * 0.017, 0, 0, 6.2832);
          ctx.fill(); ctx.restore();
        }
        ctx.restore();
      }
      LV.drawMala(ctx, W * 0.22, ty - H * 0.10, Math.min(W, H) * 0.075, t, 1);
      LV.drawDamru(ctx, W * 0.78, ty - H * 0.10, Math.min(W, H) * 0.030, t, 2);
      for (var d = 0; d < 9; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.10), ty + H * 0.085, Math.min(W, H) * 0.018, t, d * 2.1);
      }
      LV.drawSmoke(ctx, W * 0.30, ty - H * 0.02, t, H * 0.34, 1, { alpha: 0.16, n: 12 });
      LV.drawSmoke(ctx, W * 0.70, ty - H * 0.02, t + 1.7, H * 0.34, 3, { alpha: 0.16, n: 12 });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('tandav-light', {
    title: 'The dance of Shiv',
    tags: ['chorus', 'mukhda', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#0C1430'], [0.42, '#2B3F7E'], [1, '#C96A20']]);
      ctx.fillRect(0, 0, W, H);
      // a ring of fire, turning
      var cx = W * 0.5, cy = H * 0.46, R = Math.min(W, H) * 0.30;
      // tongues of flame licking outwards around the ring
      for (var i = 0; i < 54; i++) {
        var a = (i / 54) * 6.2832 + t * 0.22;
        var fl = 1 + 0.42 * Math.sin(t * 7 + i * 1.3) + 0.2 * Math.sin(t * 13 + i);
        var x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.92;
        var len = Math.min(W, H) * 0.075 * fl;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
        var fg = ctx.createLinearGradient(0, 0, 0, -len);
        fg.addColorStop(0, 'rgba(255,90,20,0.85)');
        fg.addColorStop(0.45, 'rgba(255,165,50,0.70)');
        fg.addColorStop(1, 'rgba(255,235,170,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(-len * 0.26, 0);
        ctx.quadraticCurveTo(-len * 0.18, -len * 0.55, Math.sin(t * 4 + i) * len * 0.12, -len);
        ctx.quadraticCurveTo(len * 0.18, -len * 0.55, len * 0.26, 0);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      // the glowing core of the ring
      ctx.save();
      ctx.strokeStyle = 'rgba(255,190,90,0.5)';
      ctx.lineWidth = Math.min(W, H) * 0.012;
      ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.92, 0, 0, 6.2832); ctx.stroke();
      ctx.restore();
      var hg = ctx.createRadialGradient(cx, cy, 10, cx, cy, R * 0.9);
      hg.addColorStop(0, 'rgba(220,240,255,' + (0.30 + 0.08 * Math.sin(t * 1.4)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(160,200,245,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawDamru(ctx, cx, cy - R * 0.22, Math.min(W, H) * 0.046, t, 0);
      LV.drawTrishul(ctx, cx, cy + R * 0.30, Math.min(W, H) * 0.070, t, { seed: 2 });
      ctx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 1.2);
      LV.drawOm(ctx, cx, H * 0.86, Math.min(W, H) * 0.062, '#FFE7B0');
      ctx.globalAlpha = 1;
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.7, colors: ['#FFD978', '#DCEAF8', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.40);
    }
  });

  LV.scene('shiv-parvat-path', {
    title: 'The path to the shrine',
    tags: ['intro', 'break', 'antara'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.42, Math.min(W, H) * 0.08, t, { rays: 20 });
      LV.drawKailash(ctx, W, H, t, H * 0.38);
      LV.drawGround(ctx, W, H, H * 0.68, '#8E8470', '#625A4C');
      ctx.fillStyle = '#A1957E';
      ctx.beginPath();
      ctx.moveTo(W * 0.48, H * 0.675); ctx.lineTo(W * 0.52, H * 0.675);
      ctx.lineTo(W * 0.82, H); ctx.lineTo(W * 0.18, H); ctx.closePath(); ctx.fill();
      var away = ((t * 0.018) % 1), sc = 1 - away * 0.70;
      LV.drawHuman(ctx, W * (0.5 - 0.03 * sc), H * (0.99 - away * 0.30), H * 0.165 * sc, t,
        { sex: 'm', pose: 'walk', seed: 3, speed: 2.1, kurta: '#F26A1B', dhoti: '#F26A1B' });
      var away2 = ((t * 0.018 + 0.45) % 1), sc2 = 1 - away2 * 0.70;
      LV.drawHuman(ctx, W * (0.5 + 0.045 * sc2), H * (0.99 - away2 * 0.30), H * 0.16 * sc2, t,
        { sex: 'f', pose: 'walk', seed: 8, speed: 2.3, odhni: '#E8732A', lehenga: '#C2181B' });
      LV.drawTrishul(ctx, W * 0.13, H * 0.92, Math.min(W, H) * 0.040, t, { seed: 4 });
      LV.drawTrishul(ctx, W * 0.87, H * 0.92, Math.min(W, H) * 0.040, t, { seed: 9 });
      LV.drawDust(ctx, W, H, t, 45, H * 0.70, { alpha: 0.8 });
      LV.vignette(ctx, W, H, 0.33);
    }
  });

  LV.scene('shiv-aarti', {
    title: 'Aarti at the shrine',
    tags: ['mukhda', 'antara'],
    draw: function (ctx, W, H, t) {
      var a = LV.drawShrineInterior(ctx, W, H, t);
      ctx.fillStyle = LV.vgrad(ctx, 0, a.ay, H, [[0, '#D8DEE6'], [1, '#A8B2C0']]);
      ctx.fillRect(0, a.ay, W, H - a.ay);
      LV.drawShivling(ctx, W * 0.5, a.ay - H * 0.012, Math.min(W, H) * 0.058, t, {});
      LV.drawHuman(ctx, W * 0.335, a.ay + H * 0.055, H * 0.19, t, {
        sex: 'm', pose: 'aarti', seed: 4, kurta: '#FFF6E6', dhoti: '#FFF6E6',
        sash: '#C2181B', pagdiColor: '#F26A1B'
      });
      LV.drawAartiThali(ctx, W * 0.40, a.ay - H * 0.055, Math.min(W, H) * 0.040, t);
      LV.drawBell(ctx, W * 0.275, a.ay - H * 0.055, Math.min(W, H) * 0.024, t, 3, 0.30);
      LV.drawNandi(ctx, W * 0.72, a.ay + H * 0.03, Math.min(W, H) * 0.026, t, { flip: true });
      [0.11, 0.185, 0.88, 0.945].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, a.ay + H * 0.075, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12,
            kurta: '#F2F0E8', odhni: '#E8732A' });
      });
      for (var d = 0; d < 13; d++) {
        LV.drawDiya(ctx, W * (0.07 + d * 0.072), a.ay + H * 0.085, Math.min(W, H) * 0.020, t, d * 1.7);
      }
      LV.drawSmoke(ctx, W * 0.21, a.ay - H * 0.01, t, H * 0.42, 1, { alpha: 0.18, n: 14 });
      LV.drawSmoke(ctx, W * 0.79, a.ay - H * 0.01, t + 2.1, H * 0.42, 2, { alpha: 0.18, n: 14 });
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.05, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.85, colors: ['#FFF4DC', '#9FD88A', '#E8E2C8'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('har-har-mahadev', {
    title: 'Closing - Har Har Mahadev',
    tags: ['outro', 'credits'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#0E1730'], [0.42, '#2B4A7E'], [0.78, '#C2752C'], [1, '#FFD98A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.14, { n: 17 });
      LV.drawKailash(ctx, W, H, t, H * 0.46);
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.40, 10, W * 0.5, H * 0.40, W * 0.26);
      hg.addColorStop(0, 'rgba(226,240,255,' + (0.34 + 0.08 * Math.sin(t * 1.1)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(180,215,245,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawShivling(ctx, W * 0.5, H * 0.80, Math.min(W, H) * 0.044, t, { abhishek: false });
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.08), H * 0.84, Math.min(W, H) * 0.018, t, d * 1.9);
      }
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var size = Math.min(W, H) * 0.095;
      ctx.font = '800 ' + size + 'px "LVMukta","LVNotoSans",sans-serif';
      var tg = ctx.createLinearGradient(0, H * 0.28 - size, 0, H * 0.28 + size);
      tg.addColorStop(0, '#FFF6DC'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#D79A1E');
      ctx.shadowColor = 'rgba(10,20,50,0.8)'; ctx.shadowBlur = size * 0.3;
      ctx.fillStyle = tg;
      ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 1.2);
      ctx.fillText('हर हर महादेव', W / 2, H * 0.28);
      ctx.restore();
      LV.drawTrishul(ctx, W * 0.15, H * 0.78, Math.min(W, H) * 0.042, t, { seed: 2 });
      LV.drawTrishul(ctx, W * 0.85, H * 0.78, Math.min(W, H) * 0.042, t, { seed: 6 });
      LV.drawPetals(ctx, W, H, t, 28, { alpha: 0.72, colors: ['#DCEAF8', '#FFD978', '#FFF0C0'] });
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });
})();
