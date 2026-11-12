/* ===== baba-ramdev : flower shower, Dwarkadhish, dance, closing ===== */
(function () {
  var LV = window.LV, P = LV.P;

  /* 9. Pushp varsha - flower shower over the temple */
  LV.scene('pushp-varsha', {
    title: 'Flower shower over the temple',
    tags: ['chorus', 'mukhda', 'hook'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dawn', t);
      LV.drawSun(ctx, W * 0.5, H * 0.24, Math.min(W, H) * 0.07, t, { rays: 22 });
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.22, { n: 13 });
      LV.drawGround(ctx, W, H, H * 0.645, '#D7B07A', '#B2854E');
      LV.drawTemple(ctx, W * 0.5, H * 0.66, Math.min(W, H) / 1080 * 0.82, t, { shikhar: 330 });
      // thick shower of petals, three depths
      LV.drawPetals(ctx, W, H, t, 60, { alpha: 0.95 });
      LV.drawPetals(ctx, W, H, t * 1.35 + 5, 40, { alpha: 0.6, colors: ['#FFD24A', '#FFB300', '#FF8A4C'] });
      LV.drawPetals(ctx, W, H, t * 0.75 + 11, 26, { alpha: 0.45, colors: ['#FFF0C0', '#FFD978'] });
      // petals heaped on the ground
      ctx.fillStyle = 'rgba(255,170,40,0.35)';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 14) ctx.lineTo(x, H * 0.675 + Math.sin(x * 0.01) * H * 0.006);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      LV.drawCrowd(ctx, W, H, t, H * 0.735, 2, 9, {
        depth: H * 0.065, h0: H * 0.11, dh: H * 0.035, poses: ['namaste', 'dance', 'namaste']
      });
      LV.drawToran(ctx, W, t, -8, { spans: 7, sag: H * 0.05, r: Math.min(W, H) * 0.014 });
      LV.vignette(ctx, W, H, 0.30);
    }
  });

  /* 10. Dwarkadhish connection - Krishna's flute and peacock feather */
  LV.scene('dwarkadhish', {
    title: 'Dwarkadhish - the Krishna connection',
    tags: ['break', 'antara', 'transition'],
    draw: function (ctx, W, H, t) {
      // soft saffron-to-cream devotional wash
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#4A1530'], [0.35, '#A8324A'], [0.7, '#E8762F'], [1, '#FFE3AE']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.08, { n: 15 });
      // large soft halo in the centre
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.40, 10, W * 0.5, H * 0.40, W * 0.30);
      hg.addColorStop(0, 'rgba(255,228,150,' + (0.40 + 0.08 * Math.sin(t * 1.3)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);

      // bansuri (flute) floating, slowly turning
      ctx.save();
      ctx.translate(W * 0.5, H * 0.40 + Math.sin(t * 0.8) * H * 0.012);
      ctx.rotate(-0.26 + Math.sin(t * 0.35) * 0.05);
      var fl = Math.min(W, H) * 0.30;
      var fg = ctx.createLinearGradient(-fl / 2, 0, fl / 2, 0);
      fg.addColorStop(0, '#C98A42'); fg.addColorStop(0.5, '#E8B96E'); fg.addColorStop(1, '#A86C2C');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-fl / 2, -fl * 0.028, fl, fl * 0.056, fl * 0.028)
        : ctx.rect(-fl / 2, -fl * 0.028, fl, fl * 0.056);
      ctx.fill();
      ctx.fillStyle = '#5B3A18';
      for (var i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.arc(-fl * 0.28 + i * fl * 0.085, 0, fl * 0.014, 0, 6.2832); ctx.fill();
      }
      ctx.strokeStyle = P.goldL; ctx.lineWidth = fl * 0.012;
      ctx.beginPath(); ctx.moveTo(-fl * 0.44, -fl * 0.03); ctx.lineTo(-fl * 0.44, fl * 0.03); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fl * 0.44, -fl * 0.03); ctx.lineTo(fl * 0.44, fl * 0.03); ctx.stroke();
      ctx.restore();

      // mor pankh (peacock feather) above the flute
      function feather(cx, cy, s, rot, tt) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot + Math.sin(tt * 0.9) * 0.05); ctx.scale(s, s);
        ctx.strokeStyle = '#2E6B4A'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.moveTo(0, 1.6); ctx.lineTo(0, -0.5); ctx.stroke();
        for (var k = 0; k < 26; k++) {
          var u = k / 25, side = k % 2 ? 1 : -1;
          ctx.strokeStyle = 'rgba(46,120,86,0.55)'; ctx.lineWidth = 0.022;
          ctx.beginPath(); ctx.moveTo(0, 1.5 - u * 1.7);
          ctx.quadraticCurveTo(side * 0.22, 1.4 - u * 1.75, side * 0.42 * (1 - u * 0.3), 1.2 - u * 1.8);
          ctx.stroke();
        }
        // the eye
        var g1 = ctx.createRadialGradient(0, -0.62, 0.02, 0, -0.62, 0.52);
        g1.addColorStop(0, '#1B3A6B'); g1.addColorStop(0.42, '#2E6B8F');
        g1.addColorStop(0.68, '#2E7A52'); g1.addColorStop(1, 'rgba(180,140,60,0.9)');
        ctx.fillStyle = g1;
        ctx.beginPath(); ctx.ellipse(0, -0.62, 0.40, 0.52, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#132C57';
        ctx.beginPath(); ctx.ellipse(0, -0.66, 0.17, 0.25, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#6FA8C9';
        ctx.beginPath(); ctx.ellipse(-0.05, -0.74, 0.06, 0.09, 0, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
      var fs = Math.min(W, H) * 0.115;
      feather(W * 0.5, H * 0.235, fs, 0, t);
      feather(W * 0.405, H * 0.265, fs * 0.72, -0.42, t + 1.1);
      feather(W * 0.595, H * 0.265, fs * 0.72, 0.42, t + 2.2);

      // Om on the left, swastik on the right, breathing gently
      ctx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 1.1);
      LV.drawOm(ctx, W * 0.17, H * 0.40, Math.min(W, H) * 0.095, '#FFE7B0');
      ctx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 1.1 + 2);
      LV.drawSwastik(ctx, W * 0.83, H * 0.40, Math.min(W, H) * 0.048, '#FFE7B0');
      ctx.globalAlpha = 1;

      // shankh at the base
      ctx.save();
      ctx.shadowColor = 'rgba(90,30,0,0.55)'; ctx.shadowBlur = Math.min(W, H) * 0.03;
      LV.drawShankh(ctx, W * 0.5, H * 0.605, Math.min(W, H) * 0.085, -0.32 + Math.sin(t * 0.7) * 0.06);
      ctx.restore();
      LV.drawPetals(ctx, W, H, t, 34, { alpha: 0.75, colors: ['#FFD978', '#FFB300', '#FFF0C0'] });
      LV.vignette(ctx, W, H, 0.36);
    }
  });

  /* 11. Devotees dancing with flags */
  LV.scene('dhwaja-nritya', {
    title: 'Dancing with the saffron flags',
    tags: ['chorus', 'mukhda', 'hook'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dusk', t);
      LV.drawSun(ctx, W * 0.5, H * 0.44, Math.min(W, H) * 0.115, t, { rays: 26 });
      // everything in front is warmly backlit
      ctx.fillStyle = 'rgba(180,70,20,0.18)'; ctx.fillRect(0, 0, W, H);
      LV.drawDunes(ctx, W, H, t, 3, H * 0.60);
      LV.drawGround(ctx, W, H, H * 0.72, '#A4703A', '#7E5228');

      // big waving flags behind the dancers
      for (var f = 0; f < 9; f++) {
        var fx = W * (0.06 + f * 0.112);
        LV.drawFlag(ctx, fx, H * 0.735, Math.min(W, H) * 0.042, t, f * 1.7, {
          poleLen: 5.2 + LV.h(f, 141) * 1.6, w: 2.0, h: 1.05,
          color: f % 3 === 0 ? '#F26A1B' : f % 3 === 1 ? '#B91C1C' : '#FFB300', color2: '#8E1537'
        });
      }
      // the dancers, in a line, moving
      var n = 7;
      for (var i = 0; i < n; i++) {
        var u = (i + 0.5) / n;
        var sway = Math.sin(t * 2.1 + i * 0.9) * W * 0.012;
        LV.drawHuman(ctx, W * u + sway, H * 0.80 + Math.abs(Math.sin(t * 3.2 + i)) * -H * 0.004,
          H * 0.215 * (0.94 + LV.h(i, 142) * 0.12), t, {
            sex: i % 2 ? 'f' : 'm', pose: 'dance', seed: i * 3 + 2
          });
      }
      LV.drawDust(ctx, W, H, t, 55, H * 0.72, { alpha: 1.2 });
      LV.drawPetals(ctx, W, H, t, 18, { alpha: 0.6 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });

  /* 12. Ram Sarovar at dusk, floating diyas */
  LV.scene('sarovar-diya', {
    title: 'Floating diyas on Ram Sarovar',
    tags: ['break', 'outro', 'antara'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'dusk', t);
      LV.drawFullMoon(ctx, W * 0.17, H * 0.14, Math.min(W, H) * 0.032, t);
      LV.drawStars(ctx, W, H, t, 60, H * 0.30);
      // far bank with the temple silhouette
      ctx.fillStyle = 'rgba(70,32,46,0.75)';
      ctx.fillRect(0, H * 0.455, W, H * 0.055);
      LV.drawTemple(ctx, W * 0.72, H * 0.50, Math.min(W, H) / 1080 * 0.22, t, {
        stone1: '#5B2D3E', stone2: '#4A2232', stone3: '#3A1A28', shikhar: 300, bells: false
      });
      LV.drawWater(ctx, W, t, H * 0.505, H * 0.98, { c0: '#8E5A6E', c1: '#5B3A58', c2: '#2E1C38', glintX: W * 0.42, glintColor: '#FFC98A' });
      // floating diyas drifting slowly across
      for (var d = 0; d < 20; d++) {
        var u = LV.h(d, 151);
        var dx = ((u + t * 0.008 * (0.5 + u)) % 1.1 - 0.05) * W;
        var dy = H * (0.56 + LV.h(d, 152) * 0.38);
        var bobY = Math.sin(t * 1.6 + d) * H * 0.004;
        var sc = Math.min(W, H) * (0.012 + (dy / H - 0.5) * 0.045);
        LV.drawDiya(ctx, dx, dy + bobY, sc, t, d * 2.3);
        // reflection
        ctx.save(); ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#FFBE5A';
        ctx.beginPath(); ctx.ellipse(dx, dy + sc * 1.6, sc * 0.6, sc * 1.9, 0, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
      LV.vignette(ctx, W, H, 0.42);
    }
  });

  /* 13. Golden-hour desert path to Runicha */
  LV.scene('khejri-path', {
    title: 'The desert path at golden hour',
    tags: ['intro', 'break', 'antara'],
    draw: function (ctx, W, H, t) {
      LV.drawSky(ctx, W, H, 'day', t);
      ctx.fillStyle = 'rgba(255,190,90,0.22)'; ctx.fillRect(0, 0, W, H);
      LV.drawSun(ctx, W * 0.5, H * 0.46, Math.min(W, H) * 0.085, t, { rays: 20 });
      LV.drawDunes(ctx, W, H, t, 4, H * 0.52);
      // the path, widening towards the camera
      ctx.fillStyle = '#C79A5E';
      ctx.beginPath();
      ctx.moveTo(W * 0.48, H * 0.545); ctx.lineTo(W * 0.52, H * 0.545);
      ctx.lineTo(W * 0.80, H); ctx.lineTo(W * 0.20, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(150,105,60,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(W * 0.485, H * 0.55); ctx.lineTo(W * 0.24, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W * 0.515, H * 0.55); ctx.lineTo(W * 0.76, H); ctx.stroke();
      // khejri trees either side, nearer ones bigger
      var k = Math.min(W, H);
      LV.drawKhejri(ctx, W * 0.13, H * 0.72, k * 0.0034, t, 1);
      LV.drawKhejri(ctx, W * 0.86, H * 0.76, k * 0.0040, t, 4);
      LV.drawKhejri(ctx, W * 0.27, H * 0.63, k * 0.0020, t, 7);
      LV.drawKhejri(ctx, W * 0.73, H * 0.645, k * 0.0022, t, 9);
      LV.drawKhejri(ctx, W * 0.40, H * 0.575, k * 0.0011, t, 12);
      // small pilgrim group walking away, up the path
      var away = ((t * 0.02) % 1);
      var sc = 1 - away * 0.72;
      var px = W * (0.5 + (0.0 + Math.sin(away * 3) * 0.02));
      var py = H * (0.99 - away * 0.44);
      LV.drawHuman(ctx, px - W * 0.03 * sc, py, H * 0.17 * sc, t, { sex: 'f', pose: 'carryHead', seed: 3, speed: 2.2 });
      LV.drawFlagBearer(ctx, px + W * 0.03 * sc, py, H * 0.175 * sc, t, { seed: 5, flagColor: '#F26A1B' });
      // a second pair further along
      var away2 = ((t * 0.02 + 0.45) % 1), sc2 = 1 - away2 * 0.72;
      LV.drawHuman(ctx, W * 0.5 + W * 0.055 * sc2, H * (0.99 - away2 * 0.44), H * 0.165 * sc2, t,
        { sex: 'm', pose: 'walk', seed: 8, speed: 2.4 });
      LV.drawDust(ctx, W, H, t, 70, H * 0.56, { alpha: 1.1 });
      LV.vignette(ctx, W, H, 0.33);
    }
  });

  /* 14. Calm closing - जय बाबा री */
  LV.scene('jai-baba-ri', {
    title: 'Closing - Jai Baba Ri',
    tags: ['outro', 'credits'],
    draw: function (ctx, W, H, t) {
      ctx.fillStyle = LV.vgrad(ctx, 0, 0, H, [[0, '#3A1020'], [0.4, '#7E2320'], [0.75, '#C2521C'], [1, '#FFD98A']]);
      ctx.fillRect(0, 0, W, H);
      LV.godRays(ctx, W, H, t, W * 0.5, H * 0.14, { n: 17 });
      // temple silhouette, small and centred
      ctx.save(); ctx.globalAlpha = 0.9;
      LV.drawTemple(ctx, W * 0.5, H * 0.70, Math.min(W, H) / 1080 * 0.34, t, {
        stone1: '#5A2418', stone2: '#4A1C12', stone3: '#3A140C', shikhar: 310, bells: true
      });
      ctx.restore();
      // halo behind the shikhar
      var hg = ctx.createRadialGradient(W * 0.5, H * 0.40, 10, W * 0.5, H * 0.40, W * 0.26);
      hg.addColorStop(0, 'rgba(255,226,150,' + (0.38 + 0.08 * Math.sin(t * 1.1)).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      // row of diyas at the base
      for (var d = 0; d < 11; d++) {
        LV.drawDiya(ctx, W * (0.10 + d * 0.08), H * 0.745, Math.min(W, H) * 0.019, t, d * 1.9);
      }
      // the words जय बाबा री in gold
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var size = Math.min(W, H) * 0.115;
      ctx.font = '800 ' + size + 'px "LVMukta","LVNotoSans",sans-serif';
      var tg = ctx.createLinearGradient(0, H * 0.30 - size, 0, H * 0.30 + size);
      tg.addColorStop(0, '#FFF6DC'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#D79A1E');
      ctx.shadowColor = 'rgba(60,20,0,0.75)'; ctx.shadowBlur = size * 0.28;
      ctx.fillStyle = tg;
      ctx.globalAlpha = 0.88 + 0.12 * Math.sin(t * 1.2);
      ctx.fillText('जय बाबा री', W / 2, H * 0.30);
      ctx.restore();
      LV.drawOm(ctx, W * 0.5, H * 0.145, Math.min(W, H) * 0.055, '#FFE7B0');
      LV.drawPetals(ctx, W, H, t, 28, { alpha: 0.7, colors: ['#FFD978', '#FFB300', '#FFF0C0'] });
      LV.drawToran(ctx, W, t, -8, { spans: 6, sag: H * 0.048, r: Math.min(W, H) * 0.013 });
      LV.vignette(ctx, W, H, 0.34);
    }
  });
})();
