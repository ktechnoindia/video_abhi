/* ===== Krishna / Shyam of Vrindavan : 12 scenes ===== */
(function () {
  var LV = window.LV, P = LV.P, K = LV.KP;

  function grove(ctx, W, H, t, baseY, n) {
    for (var i = 0; i < (n || 5); i++) {
      var u = (i + 0.5) / (n || 5);
      LV.drawKadamb(ctx, W * (0.06 + u * 0.88), baseY + Math.sin(i * 2.1) * H * 0.012,
        Math.min(W, H) * (0.0022 + LV.h(i, 31) * 0.0012), t, i + 1);
    }
  }

  LV.scene('vrindavan-bhor', {
    title: 'Vrindavan at dawn',
    tags: ['intro', 'mukhda', 'outro'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.29, Math.min(W, H) * 0.068, t);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.28, { n: 12 });
      ctx.fillStyle = 'rgba(46,110,70,0.30)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.555 + Math.sin(x * 0.0028) * H * 0.016);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      LV.drawGround(ctx, W, H, H * 0.62, '#6E9A52', '#4A6E38');
      grove(ctx, W, H, t, H * 0.68, 5);
      LV.drawCow(ctx, W * 0.24, H * 0.86, H * 0.16, t, { graze: true, seed: 1 });
      LV.drawCow(ctx, W * 0.72, H * 0.88, H * 0.165, t, { graze: true, seed: 4, flip: true });
      LV.drawMorPankh(ctx, W * 0.5, H * 0.74, Math.min(W, H) * 0.055, t, 2, { rot: 0 });
      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.05, r: Math.min(W, H) * 0.014 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  LV.scene('bansuri-dhun', {
    title: 'The flute',
    tags: ['break', 'antara', 'transition', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#15325E'], [0.45, '#2E6B8C'], [1, '#F2C06A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 14 });
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.45, 10, W * 0.5, H * 0.45, W * 0.32);
      hg.addColorStop(0, 'rgba(255,230,160,' + (0.36 + 0.08 * Math.sin(t * 1.3)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawBansuri(ctx, W * 0.5, H * 0.45 + Math.sin(t * 0.8) * H * 0.012, Math.min(W, H) * 0.42, t, {});
      LV.drawMorPankh(ctx, W * 0.5, H * 0.26, Math.min(W, H) * 0.075, t, 1, { rot: 0 });
      LV.drawMorPankh(ctx, W * 0.40, H * 0.29, Math.min(W, H) * 0.055, t, 3, { rot: -0.42 });
      LV.drawMorPankh(ctx, W * 0.60, H * 0.29, Math.min(W, H) * 0.055, t, 5, { rot: 0.42 });
      // notes drifting away from the flute
      for (var i = 0; i < 14; i++) {
        var life = ((t * 0.30 + LV.h(i, 41)) % 1);
        ctx.globalAlpha = (1 - life) * 0.55;
        ctx.fillStyle = i % 2 ? '#FFE9B0' : '#CDE8F2';
        var nx = W * (0.56 + life * 0.30) + Math.sin(life * 6 + i) * W * 0.03;
        var ny = H * 0.44 - life * H * 0.22;
        ctx.beginPath(); ctx.ellipse(nx, ny, Math.min(W, H) * 0.008, Math.min(W, H) * 0.006, 0.5, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      LV.drawPetals(ctx, W, H, t, 28, { alpha: 0.7, colors: ['#FFD978', '#9FD0E8', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('gau-charan', {
    title: 'With the cows',
    tags: ['antara', 'mukhda'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = 'rgba(255,215,150,0.22)'; ctx.fillRect(0, 0, W, H * 0.6);
      LV.drawSun(ctx, W * 0.80, H * 0.16, Math.min(W, H) * 0.052, t, { rays: 16 });
      ctx.fillStyle = 'rgba(46,110,70,0.35)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.52 + Math.sin(x * 0.0031) * H * 0.016);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      LV.drawGround(ctx, W, H, H * 0.60, '#79A85A', '#52753C');
      grove(ctx, W, H, t, H * 0.635, 4);
      var walk = (t * 0.010) % 1;
      for (var i = 0; i < 6; i++) {
        var u = ((i / 6) + walk) % 1.1 - 0.05;
        LV.drawCow(ctx, u * W, H * (0.80 + (i % 3) * 0.045), H * (0.15 + (i % 3) * 0.012), t,
          { graze: i % 2 === 0, walk: i % 2 === 1, seed: i + 2, flip: i % 3 === 0 });
      }
      LV.drawMorPankh(ctx, W * 0.5, H * 0.50, Math.min(W, H) * 0.045, t, 2, { rot: 0 });
      LV.drawBansuri(ctx, W * 0.5, H * 0.565, Math.min(W, H) * 0.16, t, {});
      LV.drawDust(ctx, W, H, t, 30, H * 0.66, { alpha: 0.5 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  LV.scene('yamuna-sandhya', {
    title: 'Yamuna at dusk',
    tags: ['antara', 'break', 'outro'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dusk', t);
      LV.drawSun(ctx, W * 0.26, H * 0.40, Math.min(W, H) * 0.085, t, { rays: 20 });
      ctx.fillStyle = 'rgba(30,80,60,0.45)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.47 + Math.sin(x * 0.003) * H * 0.014);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      grove(ctx, W, H, t, H * 0.50, 4);
      LV.drawWater(ctx, W, t, H * 0.52, H * 0.99,
        { c0: '#7FA8C8', c1: '#4E7E9E', c2: '#2A4A66', glintX: W * 0.26, glintColor: '#FFD9A0' });
      LV.drawRipples(ctx, W * 0.5, H * 0.80, t, 4, { r: W * 0.14, alpha: 0.32 });
      // lamps floating on the river
      for (var d = 0; d < 18; d++) {
        var u2 = LV.h(d, 151);
        var dx = ((u2 + t * 0.009 * (0.5 + u2)) % 1.1 - 0.05) * W;
        var dy = H * (0.60 + LV.h(d, 152) * 0.34);
        LV.drawDiya(ctx, dx, dy, Math.min(W, H) * (0.011 + (dy / H - 0.5) * 0.035), t, d * 2.3);
      }
      LV.drawMorPankh(ctx, W * 0.80, H * 0.30, Math.min(W, H) * 0.055, t, 4, { rot: 0.2 });
      LV.vignette(ctx, W, H, 0.40);
    }
  });

  LV.scene('govardhan', {
    title: 'Govardhan lifted',
    tags: ['mukhda', 'chorus', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#1C2E56'], [0.45, '#3E5E86'], [1, '#E8A860']]);
      ctx.fillRect(0, 0, W, H);
      // rain clouds above
      for (var c = 0; c < 7; c++) {
        var cx = ((t * (4 + c * 2) + LV.h(c, 101) * W * 1.6) % (W + 460)) - 230;
        var cy = H * (0.07 + LV.h(c, 102) * 0.10);
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = c % 2 ? '#4A5676' : '#3A4660';
        for (var k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.ellipse(cx + k * W * 0.032, cy + Math.sin(k) * H * 0.008, W * 0.045, H * 0.019, 0, 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      // rain
      for (var r = 0; r < 90; r++) {
        var rx = (LV.h(r, 61) * W + t * 40) % W;
        var ry = ((LV.h(r, 62) * H + t * 420) % (H * 0.45));
        ctx.strokeStyle = 'rgba(190,220,245,0.3)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + H * 0.028); ctx.stroke();
      }
      // the hill: a craggy mass, not a smooth dome
      var hx = W * 0.5, hy = H * 0.50;
      ctx.fillStyle = '#48544A';
      ctx.beginPath();
      ctx.moveTo(hx - W * 0.32, hy);
      var pk = [[-0.26, 0.10], [-0.19, 0.17], [-0.11, 0.13], [-0.04, 0.24],
                [0.03, 0.19], [0.11, 0.26], [0.18, 0.15], [0.25, 0.18], [0.32, 0.0]];
      for (var q = 0; q < pk.length; q++) {
        ctx.lineTo(hx + W * pk[q][0], hy - H * pk[q][1]);
      }
      ctx.closePath(); ctx.fill();
      // lit faces and shadowed clefts
      ctx.fillStyle = 'rgba(255,220,150,0.16)';
      for (var q2 = 0; q2 < pk.length - 1; q2 += 2) {
        ctx.beginPath();
        ctx.moveTo(hx + W * pk[q2][0], hy - H * pk[q2][1]);
        ctx.lineTo(hx + W * pk[q2 + 1][0], hy - H * pk[q2 + 1][1]);
        ctx.lineTo(hx + W * pk[q2 + 1][0], hy);
        ctx.closePath(); ctx.fill();
      }
      // trees clinging to the slopes
      ctx.fillStyle = '#3E7A3A';
      for (var g = 0; g < 14; g++) {
        var gu = g / 13;
        var gx = hx - W * 0.28 + gu * W * 0.56;
        var gy = hy - H * 0.02 - Math.sin(gu * Math.PI) * H * 0.17 - LV.h(g, 9) * H * 0.02;
        ctx.beginPath(); ctx.ellipse(gx, gy, W * 0.022, H * 0.014, 0, 0, 6.2832); ctx.fill();
      }
      // the shaft of light holding it up
      var lgp = ctx.createLinearGradient(hx, hy, hx, H * 0.80);
      lgp.addColorStop(0, 'rgba(255,230,160,0.45)');
      lgp.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = lgp;
      ctx.beginPath();
      ctx.moveTo(hx - W * 0.012, hy);
      ctx.lineTo(hx + W * 0.012, hy);
      ctx.lineTo(hx + W * 0.05, H * 0.80);
      ctx.lineTo(hx - W * 0.05, H * 0.80);
      ctx.closePath(); ctx.fill();
      // the light beneath it, where everyone shelters
      var ug = ctx.createRadialGradient(hx, hy + H * 0.10, 10, hx, hy + H * 0.10, W * 0.30);
      ug.addColorStop(0, 'rgba(255,214,130,0.42)');
      ug.addColorStop(1, 'rgba(255,180,70,0)');
      ctx.fillStyle = ug; ctx.fillRect(0, hy, W, H - hy);
      LV.drawGround(ctx, W, H, H * 0.74, '#7E8E60', '#56623E');
      LV.drawCow(ctx, W * 0.30, H * 0.86, H * 0.135, t, { seed: 2 });
      LV.drawCow(ctx, W * 0.68, H * 0.88, H * 0.14, t, { seed: 5, flip: true });
      LV.drawCrowd(ctx, W, H, t, H * 0.90, 1, 7, { h0: H * 0.13, dh: 0, poses: ['namaste'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('makhan-matki', {
    title: 'The butter pot',
    tags: ['antara', 'break'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#2E1A4E'], [0.5, '#7E3A5E'], [1, '#E8A860']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.08, { n: 12 });
      // a beam across the top the pots hang from
      ctx.fillStyle = '#6B4A2A'; ctx.fillRect(0, H * 0.10, W, H * 0.028);
      for (var i = 0; i < 5; i++) {
        LV.drawMatki(ctx, W * (0.14 + i * 0.18), H * 0.128, Math.min(W, H) * 0.052, t, i);
      }
      LV.drawGround(ctx, W, H, H * 0.70, '#9A7A52', '#6B5436');
      LV.drawMorPankh(ctx, W * 0.5, H * 0.52, Math.min(W, H) * 0.055, t, 2, { rot: 0 });
      LV.drawBansuri(ctx, W * 0.5, H * 0.59, Math.min(W, H) * 0.19, t, {});
      LV.drawCrowd(ctx, W, H, t, H * 0.84, 1, 6, { h0: H * 0.15, dh: 0, poses: ['dance', 'clap', 'namaste'] });
      for (var d = 0; d < 9; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.10), H * 0.745, Math.min(W, H) * 0.018, t, d * 2.1);
      }
      LV.drawPetals(ctx, W, H, t, 26, { alpha: 0.8, colors: ['#FFD978', '#9FD0E8', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  LV.scene('jhula', {
    title: 'The flower swing',
    tags: ['mukhda', 'antara'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#1E3A66'], [0.5, '#4E7E9E'], [1, '#F2C98E']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.08, { n: 12 });
      grove(ctx, W, H, t, H * 0.60, 3);
      LV.drawGround(ctx, W, H, H * 0.70, '#6E9A52', '#4A6E38');
      // the swing frame
      var sx = W * 0.5, topY = H * 0.14;
      ctx.strokeStyle = '#6B4A2A'; ctx.lineWidth = Math.max(5, W * 0.006);
      ctx.beginPath(); ctx.moveTo(sx - W * 0.20, topY); ctx.lineTo(sx + W * 0.20, topY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - W * 0.20, topY); ctx.lineTo(sx - W * 0.22, H * 0.72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + W * 0.20, topY); ctx.lineTo(sx + W * 0.22, H * 0.72); ctx.stroke();
      // the swing itself, moving
      var ang = Math.sin(t * 0.8) * 0.14;
      ctx.save();
      ctx.translate(sx, topY); ctx.rotate(ang);
      ctx.strokeStyle = '#C2181B'; ctx.lineWidth = Math.max(3, W * 0.0032);
      ctx.beginPath(); ctx.moveTo(-W * 0.085, 0); ctx.lineTo(-W * 0.085, H * 0.36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W * 0.085, 0); ctx.lineTo(W * 0.085, H * 0.36); ctx.stroke();
      // the seat: a carved plank with a flowered back
      ctx.fillStyle = '#7A4A22';
      ctx.fillRect(-W * 0.105, H * 0.360, W * 0.21, H * 0.026);
      ctx.fillStyle = '#9A6436';
      ctx.fillRect(-W * 0.105, H * 0.360, W * 0.21, H * 0.008);
      // backrest
      ctx.strokeStyle = '#7A4A22'; ctx.lineWidth = Math.max(3, W * 0.004);
      ctx.beginPath();
      ctx.moveTo(-W * 0.09, H * 0.360); ctx.lineTo(-W * 0.09, H * 0.300);
      ctx.lineTo(W * 0.09, H * 0.300); ctx.lineTo(W * 0.09, H * 0.360);
      ctx.stroke();
      // flowers heaped over the seat and backrest
      for (var f = 0; f <= 26; f++) {
        var u = f / 26;
        ctx.fillStyle = f % 3 === 0 ? '#FFF4DC' : (f % 3 === 1 ? P.marigold : '#E8491B');
        ctx.beginPath();
        ctx.arc(-W * 0.105 + u * W * 0.21,
          H * 0.356 + Math.sin(u * 9 + t) * H * 0.004, Math.min(W, H) * 0.011, 0, 6.2832);
        ctx.fill();
        if (f % 2 === 0) {
          ctx.beginPath();
          ctx.arc(-W * 0.09 + u * W * 0.18, H * 0.300 + Math.sin(u * 7) * H * 0.004,
            Math.min(W, H) * 0.009, 0, 6.2832);
          ctx.fill();
        }
      }
      // flower garlands down the ropes
      [-1, 1].forEach(function (sg) {
        for (var g2 = 0; g2 < 11; g2++) {
          var gu = g2 / 10;
          ctx.fillStyle = g2 % 2 ? P.marigold : '#FFF4DC';
          ctx.beginPath();
          ctx.arc(sg * W * 0.085, H * 0.03 + gu * H * 0.33, Math.min(W, H) * 0.0085, 0, 6.2832);
          ctx.fill();
        }
      });
      LV.drawMorPankh(ctx, 0, H * 0.30, Math.min(W, H) * 0.048, t, 2, { rot: 0 });
      ctx.restore();
      LV.drawToran(ctx, W, t, -6, { spans: 7, sag: H * 0.05, r: Math.min(W, H) * 0.014 });
      LV.drawPetals(ctx, W, H, t, 36, { alpha: 0.85 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });

  LV.scene('raas-mandal', {
    title: 'Raas under the full moon',
    tags: ['chorus', 'mukhda', 'night'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'night', t);
      LV.drawStars(ctx, W, H, t, 120, H * 0.52);
      LV.drawFullMoon(ctx, W * 0.5, H * 0.20, Math.min(W, H) * 0.058, t);
      ctx.fillStyle = 'rgba(16,30,36,0.82)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 18) ctx.lineTo(x, H * 0.52 + Math.sin(x * 0.0031) * H * 0.014);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      grove(ctx, W, H, t, H * 0.58, 3);
      LV.drawGround(ctx, W, H, H * 0.62, '#223C38', '#152622');
      var lg = ctx.createRadialGradient(W * 0.5, H * 0.74, 10, W * 0.5, H * 0.74, W * 0.42);
      lg.addColorStop(0, 'rgba(255,200,110,' + (0.28 + 0.05 * Math.sin(t * 1.9)).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, H * 0.4, W, H * 0.6);
      LV.drawMorPankh(ctx, W * 0.5, H * 0.60, Math.min(W, H) * 0.050, t, 1, { rot: 0 });
      LV.drawBansuri(ctx, W * 0.5, H * 0.665, Math.min(W, H) * 0.15, t, {});
      for (var d = 0; d < 18; d++) {
        var a = (d / 18) * 6.2832;
        LV.drawDiya(ctx, W * 0.5 + Math.cos(a) * W * 0.185, H * 0.735 + Math.sin(a) * H * 0.040,
          Math.min(W, H) * 0.015, t, d * 1.3);
      }
      var n = 10;
      for (var i = 0; i < n; i++) {
        var aa = (i / n) * 6.2832 + t * 0.055;
        var dx = W * 0.5 + Math.cos(aa) * W * 0.335;
        var dy = H * 0.775 + Math.sin(aa) * H * 0.080;
        var sc = 0.80 + (Math.sin(aa) + 1) * 0.16;
        LV.drawHuman(ctx, dx, dy, H * 0.165 * sc, t, {
          sex: i % 2 ? 'f' : 'm', pose: 'dance', seed: i * 3 + 2,
          odhni: i % 3 === 0 ? '#F2B01E' : (i % 3 === 1 ? '#2E5FA8' : '#E8491B'),
          lehenga: i % 2 ? '#C2185B' : '#1E8C84',
          kurta: '#F8E8C0', pagdiColor: '#2E5FA8'
        });
      }
      LV.vignette(ctx, W, H, 0.44);
    }
  });

  LV.scene('mor-pankh', {
    title: 'Mor pankh',
    tags: ['break', 'antara', 'transition'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#0E2A44'], [0.5, '#1E6B6E'], [1, '#E8B35E']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.1, { n: 14 });
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.44, 10, W * 0.5, H * 0.44, W * 0.34);
      hg.addColorStop(0, 'rgba(255,232,165,' + (0.32 + 0.08 * Math.sin(t * 1.2)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawMorPankh(ctx, W * 0.5, H * 0.42, Math.min(W, H) * 0.165, t, 0, { rot: 0 });
      LV.drawMorPankh(ctx, W * 0.30, H * 0.48, Math.min(W, H) * 0.115, t, 3, { rot: -0.38 });
      LV.drawMorPankh(ctx, W * 0.70, H * 0.48, Math.min(W, H) * 0.115, t, 6, { rot: 0.38 });
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.14, H * 0.38, Math.min(W, H) * 0.080, '#FFE7B0');
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 1.1 + 2);
      LV.drawSwastik(ctx, W * 0.86, H * 0.38, Math.min(W, H) * 0.044, '#FFE7B0');
      ctx.globalAlpha = 1;
      LV.drawBansuri(ctx, W * 0.5, H * 0.80, Math.min(W, H) * 0.26, t, {});
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.75, colors: ['#FFD978', '#9FD0E8', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('dahi-handi', {
    title: 'Dahi handi',
    tags: ['chorus', 'antara'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = 'rgba(255,205,140,0.24)'; ctx.fillRect(0, 0, W, H * 0.62);
      LV.drawSun(ctx, W * 0.16, H * 0.14, Math.min(W, H) * 0.05, t, { rays: 14 });
      LV.drawGround(ctx, W, H, H * 0.70, '#9A7A52', '#6B5436');
      // the pot high on a rope
      ctx.fillStyle = '#6B4A2A'; ctx.fillRect(0, H * 0.09, W, H * 0.022);
      LV.drawMatki(ctx, W * 0.5, H * 0.112, Math.min(W, H) * 0.070, t, 1);
      // a human pyramid reaching for it
      var rows = [[0.5], [0.44, 0.56], [0.38, 0.5, 0.62], [0.30, 0.42, 0.58, 0.70]];
      for (var r = 0; r < rows.length; r++) {
        var y = H * (0.86 - (rows.length - 1 - r) * 0.00);
        var level = rows.length - 1 - r;
        for (var c = 0; c < rows[r].length; c++) {
          LV.drawHuman(ctx, W * rows[r][c], H * 0.86 - level * H * 0.125, H * 0.135, t, {
            sex: 'm', pose: level === 0 ? 'namaste' : 'stand', seed: r * 7 + c,
            kurta: '#F8E8C0', dhoti: '#F8E8C0', sash: '#2E5FA8', pagdiColor: '#F2B01E'
          });
        }
      }
      LV.drawCrowd(ctx, W, H, t, H * 0.955, 1, 8, { h0: H * 0.10, dh: 0, poses: ['clap', 'dance'] });
      LV.drawToran(ctx, W, t, -8, { spans: 8, sag: H * 0.04, r: Math.min(W, H) * 0.012 });
      LV.drawPetals(ctx, W, H, t, 28, { alpha: 0.8 });
      LV.vignette(ctx, W, H, 0.32);
    }
  });

  LV.scene('krishna-darbar', {
    title: 'Krishna darbar',
    tags: ['mukhda', 'antara', 'hook'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#13304E'], [0.55, '#1E6B6E'], [1, '#15364E']]);
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 9; i++) {
        var x = (W / 9) * i + W / 18;
        ctx.strokeStyle = 'rgba(232,178,58,0.30)'; ctx.lineWidth = 3;
        ctx.strokeRect(x - W / 26, H * 0.12, W / 13, H * 0.52);
      }
      var cx = W / 2, ay = H * 0.73, aw = W * 0.21, ah = H * 0.48;
      ctx.fillStyle = '#0E2436';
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
      LV.drawKrishnaShringar(ctx, cx, ay - H * 0.20, Math.min(W, H) * 0.070, t);
      LV.drawMorPankh(ctx, cx - aw * 1.20, ay - H * 0.20, Math.min(W, H) * 0.055, t, 1, { rot: 0.36 });
      LV.drawMorPankh(ctx, cx + aw * 1.20, ay - H * 0.20, Math.min(W, H) * 0.055, t, 4, { rot: -0.36 });
      ctx.fillStyle = LV.vgrad(ctx, 0, ay, H, [[0, '#E8DFCA'], [1, '#B9AC90']]);
      ctx.fillRect(0, ay, W, H - ay);
      for (var d = 0; d < 13; d++) {
        LV.drawDiya(ctx, W * (0.07 + d * 0.072), ay + H * 0.085, Math.min(W, H) * 0.021, t, d * 1.7);
      }
      LV.drawSmoke(ctx, W * 0.21, ay - H * 0.01, t, H * 0.42, 1, { alpha: 0.17, n: 13 });
      LV.drawSmoke(ctx, W * 0.79, ay - H * 0.01, t + 2.1, H * 0.42, 2, { alpha: 0.17, n: 13 });
      [0.11, 0.19, 0.81, 0.89].forEach(function (u, i) {
        LV.drawHuman(ctx, W * u, ay + H * 0.078, H * 0.165, t,
          { sex: i % 2 ? 'f' : 'm', pose: 'namaste', seed: i + 12,
            odhni: '#F2B01E', lehenga: '#1E8C84', kurta: '#F8E8C0', pagdiColor: '#2E5FA8' });
      });
      LV.drawBell(ctx, W * 0.17, H * 0.06, Math.min(W, H) * 0.028, t, 1.2);
      LV.drawBell(ctx, W * 0.83, H * 0.06, Math.min(W, H) * 0.028, t, 2.6);
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.05, r: Math.min(W, H) * 0.013 });
      LV.drawPetals(ctx, W, H, t, 34, { alpha: 0.9 });
      LV.vignette(ctx, W, H, 0.38);
    }
  });

  LV.scene('jai-shree-krishna', {
    title: 'Closing - Jai Shree Krishna',
    tags: ['outro', 'credits'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H,
        [[0, '#0E2A44'], [0.42, '#1E6B6E'], [0.78, '#C2752C'], [1, '#FFD98A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.14, { n: 17 });
      grove(ctx, W, H, t, H * 0.66, 3);
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.42, 10, W * 0.5, H * 0.42, W * 0.26);
      hg.addColorStop(0, 'rgba(255,226,150,' + (0.36 + 0.08 * Math.sin(t * 1.1)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      LV.drawMorPankh(ctx, W * 0.5, H * 0.56, Math.min(W, H) * 0.085, t, 1, { rot: 0 });
      LV.drawBansuri(ctx, W * 0.5, H * 0.66, Math.min(W, H) * 0.24, t, {});
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.08), H * 0.80, Math.min(W, H) * 0.019, t, d * 1.9);
      }
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var size = Math.min(W, H) * 0.098;
      ctx.font = '800 ' + size + 'px "LVMukta","LVNotoSans",sans-serif';
      var tg = ctx.createLinearGradient(0, H * 0.27 - size, 0, H * 0.27 + size);
      tg.addColorStop(0, '#FFF6DC'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#D79A1E');
      ctx.shadowColor = 'rgba(8,30,45,0.8)'; ctx.shadowBlur = size * 0.3;
      ctx.fillStyle = tg;
      ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 1.2);
      ctx.fillText('जय श्री कृष्ण', W / 2, H * 0.27);
      ctx.restore();
      LV.drawPetals(ctx, W, H, t, 30, { alpha: 0.78, colors: ['#FFD978', '#9FD0E8', '#FFF0C0'] });
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });
})();
