/* ===== Khatu Shyam Ji : the things this theme needs =====
   Shyam Baba of Khatu (Sikar, Rajasthan) - Barbarika, who gave his head
   and was blessed by Krishna to be worshipped in Kaliyug by Krishna's own
   name. Blue is his colour, with saffron, gold, white marble, marigold.
   Reverence first: the deity is suggested by his shringar, crown, flowers
   and the morchhal, not drawn as a crude cartoon face.                    */
(function () {
  var LV = window.LV, P = LV.P;

  /* a Shyam palette layered on the shared one */
  LV.SP = {
    blue: '#2B4FA8', blueD: '#1B3270', blueL: '#4E79D8',
    marble: '#FBF6EC', marbleD: '#E2D7C2', marbleS: '#C9BCA2',
    peacock: '#1E7A6E', peacockD: '#13564E', peacockB: '#1B3A6B'
  };

  /* ---- nishan: the tall triangular flag carried to Khatu ---- */
  LV.drawNishan = function (ctx, x, groundY, s, t, seed, opt) {
    opt = opt || {}; seed = seed || 0;
    ctx.save(); ctx.translate(x, groundY); ctx.scale(s, s);
    var poleLen = opt.poleLen || 9.5;
    ctx.strokeStyle = opt.poleColor || '#8A5A2B';
    ctx.lineWidth = 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -poleLen); ctx.stroke();
    // a little kalash finial
    ctx.fillStyle = P.goldL;
    ctx.beginPath(); ctx.arc(0, -poleLen - 0.16, 0.2, 0, 6.2832); ctx.fill();
    // the cloth: a long triangle, rippling from the pole outwards
    var col = opt.color || LV.SP.blue;
    var col2 = opt.color2 || P.saffron;
    var len = opt.len || 4.2, drop = opt.drop || 2.6;
    var dir = opt.flip ? -1 : 1;
    var N = 16;
    for (var i = 0; i < N; i++) {
      var u0 = i / N, u1 = (i + 1) / N;
      function wav(u) {
        return Math.sin(t * 3.4 + u * 6.4 + seed * 2.1) * 0.22 * u
             + Math.sin(t * 1.9 + u * 2.6) * 0.09 * u
             + (LV.B ? LV.B.pulse * 0.07 * u : 0);
      }
      var top0 = -poleLen + 0.25 + wav(u0), top1 = -poleLen + 0.25 + wav(u1);
      var bot0 = top0 + drop * (1 - u0), bot1 = top1 + drop * (1 - u1);
      ctx.globalAlpha = 0.84 + 0.16 * Math.cos(t * 3.4 + u0 * 6.4 + seed * 2.1);
      ctx.fillStyle = (i % 5 < 3) ? col : col2;
      ctx.beginPath();
      ctx.moveTo(dir * u0 * len, top0);
      ctx.lineTo(dir * u1 * len, top1);
      ctx.lineTo(dir * u1 * len, bot1);
      ctx.lineTo(dir * u0 * len, bot0);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  };

  /* ---- morchhal: the peacock-feather fan waved over Baba ---- */
  LV.drawMorchhal = function (ctx, x, y, s, t, seed, opt) {
    opt = opt || {}; seed = seed || 0;
    var sway = Math.sin(t * 1.5 + seed) * 0.15;
    ctx.save(); ctx.translate(x, y); ctx.rotate((opt.rot || 0) + sway); ctx.scale(s, s);
    // handle, bound with gold thread
    ctx.strokeStyle = '#7A4A22'; ctx.lineWidth = 0.15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0.1); ctx.lineTo(0, 2.1); ctx.stroke();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.06;
    for (var g = 0; g < 4; g++) {
      ctx.beginPath(); ctx.moveTo(-0.1, 0.35 + g * 0.17); ctx.lineTo(0.1, 0.42 + g * 0.17); ctx.stroke();
    }
    ctx.fillStyle = P.goldL;
    ctx.beginPath(); ctx.arc(0, 2.18, 0.19, 0, 6.2832); ctx.fill();

    var n = opt.n || 11;
    var spread = opt.spread || 2.25;
    for (var i = 0; i < n; i++) {
      var u = n === 1 ? 0.5 : i / (n - 1);
      var a = (u - 0.5) * spread + Math.sin(t * 2.1 + i * 0.55 + seed) * 0.03;
      var len = 2.25 + Math.sin(u * Math.PI) * 0.75;
      ctx.save(); ctx.rotate(a);

      // the plume: a long tapering leaf of barbs, light at the edge
      var bg = ctx.createLinearGradient(0, 0, 0, -len);
      bg.addColorStop(0, 'rgba(22,96,86,0.0)');
      bg.addColorStop(0.25, 'rgba(30,122,110,0.55)');
      bg.addColorStop(0.75, 'rgba(58,164,132,0.78)');
      bg.addColorStop(1, 'rgba(96,196,150,0.85)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, -0.1);
      ctx.quadraticCurveTo(-0.30, -len * 0.62, -0.20, -len * 0.95);
      ctx.lineTo(0.20, -len * 0.95);
      ctx.quadraticCurveTo(0.30, -len * 0.62, 0, -0.1);
      ctx.closePath(); ctx.fill();

      // individual barbs catching the light
      for (var k = 0; k < 16; k++) {
        var v = 0.18 + (k / 15) * 0.78;
        var side = k % 2 ? 1 : -1;
        ctx.strokeStyle = 'rgba(150,228,186,' + (0.12 + v * 0.3).toFixed(2) + ')';
        ctx.lineWidth = 0.022;
        ctx.beginPath();
        ctx.moveTo(0, -len * v);
        ctx.lineTo(side * (0.07 + v * 0.20), -len * (v + 0.055));
        ctx.stroke();
      }
      // shaft
      ctx.strokeStyle = 'rgba(210,235,200,0.55)'; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(0, -0.1); ctx.lineTo(0, -len * 0.95); ctx.stroke();

      // the eye - the part everyone recognises
      var ey = -len;
      var halo = ctx.createRadialGradient(0, ey, 0.02, 0, ey, 0.46);
      halo.addColorStop(0, 'rgba(255,226,140,0.55)');
      halo.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(0, ey, 0.46, 0, 6.2832); ctx.fill();

      ctx.fillStyle = '#C9A24A';
      ctx.beginPath(); ctx.ellipse(0, ey, 0.30, 0.38, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#2E8C63';
      ctx.beginPath(); ctx.ellipse(0, ey, 0.245, 0.315, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#1C6FA8';
      ctx.beginPath(); ctx.ellipse(0, ey - 0.012, 0.175, 0.235, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#10264F';
      ctx.beginPath(); ctx.ellipse(0, ey - 0.02, 0.098, 0.145, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(190,225,255,0.85)';
      ctx.beginPath(); ctx.ellipse(-0.035, ey - 0.075, 0.035, 0.05, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  /* ---- teen baan: the three arrows, and the bow ---- */
  LV.drawTeenBaan = function (ctx, x, y, s, t, opt) {
    opt = opt || {};
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var glow = 0.6 + 0.4 * Math.sin(t * 1.4);
    for (var i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.17);
      var yy = Math.sin(t * 1.1 + i) * 0.05;
      // shaft
      ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 0.075;
      ctx.beginPath(); ctx.moveTo(0, 1.6 + yy); ctx.lineTo(0, -1.5 + yy); ctx.stroke();
      // head
      ctx.fillStyle = '#D9DCE2';
      ctx.beginPath();
      ctx.moveTo(0, -1.95 + yy); ctx.lineTo(-0.17, -1.42 + yy);
      ctx.lineTo(0.17, -1.42 + yy); ctx.closePath(); ctx.fill();
      // fletching
      ctx.fillStyle = P.saffron;
      ctx.beginPath();
      ctx.moveTo(0, 1.6 + yy); ctx.lineTo(-0.22, 1.15 + yy);
      ctx.lineTo(0, 1.25 + yy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = LV.SP.blue;
      ctx.beginPath();
      ctx.moveTo(0, 1.6 + yy); ctx.lineTo(0.22, 1.15 + yy);
      ctx.lineTo(0, 1.25 + yy); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (opt.bow !== false) {
      ctx.strokeStyle = P.goldD; ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.moveTo(-1.5, -1.5); ctx.quadraticCurveTo(-2.3, 0, -1.5, 1.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-1.5, -1.5); ctx.lineTo(-1.5, 1.5); ctx.stroke();
    }
    // a soft light behind them
    var gg = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 3.2);
    gg.addColorStop(0, 'rgba(255,224,150,' + (0.22 * glow).toFixed(3) + ')');
    gg.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, 6.2832); ctx.fill();
    ctx.restore();
  };

  /* ---- the shringar in the sanctum: crown, flowers, morchhal.
         Suggested with reverence rather than drawn as a face. ---- */
  LV.drawShyamShringar = function (ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // halo
    var glow = 0.75 + 0.25 * Math.sin(t * 1.3);
    var hg = ctx.createRadialGradient(0, -0.2, 0.1, 0, -0.2, 3.4);
    hg.addColorStop(0, 'rgba(255,232,160,' + (0.55 * glow).toFixed(3) + ')');
    hg.addColorStop(0.5, 'rgba(255,196,80,0.28)');
    hg.addColorStop(1, 'rgba(255,180,40,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -0.2, 3.4, 0, 6.2832); ctx.fill();

    // a mound of flowers, from which the shringar rises
    for (var i = 0; i < 26; i++) {
      var a = Math.PI + (i / 25) * Math.PI;
      var r = 1.5 + LV.h(i, 7) * 0.22;
      ctx.fillStyle = i % 3 === 0 ? P.marigold : (i % 3 === 1 ? '#E8491B' : '#FFD24A');
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, 0.95 + Math.sin(a) * r * 0.30, 0.17, 0, 6.2832);
      ctx.fill();
    }
    // the murti: shoulders and a face, in Shyam's blue, kept simple and
    // softly lit rather than drawn out in detail
    var sg = ctx.createLinearGradient(0, 0.3, 0, 1.3);
    sg.addColorStop(0, 'rgba(70,112,200,0.95)');
    sg.addColorStop(1, 'rgba(34,60,132,0.95)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-0.42, 0.55);
    ctx.quadraticCurveTo(-1.25, 0.80, -1.38, 1.45);
    ctx.lineTo(1.38, 1.45);
    ctx.quadraticCurveTo(1.25, 0.80, 0.42, 0.55);
    ctx.closePath(); ctx.fill();
    // a gold-edged shawl across the shoulders
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.075;
    ctx.beginPath();
    ctx.moveTo(-1.30, 1.30); ctx.quadraticCurveTo(0, 0.86, 1.30, 1.30); ctx.stroke();

    var fg = ctx.createRadialGradient(-0.18, -0.05, 0.05, 0, 0.12, 0.92);
    fg.addColorStop(0, 'rgba(136,178,244,0.98)');
    fg.addColorStop(0.62, 'rgba(66,104,196,0.96)');
    fg.addColorStop(1, 'rgba(34,58,126,0.92)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(0, 0.12, 0.60, 0.74, 0, 0, 6.2832); ctx.fill();
    // eyes, lowered in blessing
    ctx.strokeStyle = 'rgba(18,30,72,0.85)'; ctx.lineWidth = 0.055; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.33, 0.10); ctx.quadraticCurveTo(-0.20, 0.20, -0.07, 0.10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.07, 0.10); ctx.quadraticCurveTo(0.20, 0.20, 0.33, 0.10); ctx.stroke();
    // tilak
    ctx.fillStyle = '#FFF2CF';
    ctx.beginPath(); ctx.moveTo(0, -0.34); ctx.lineTo(-0.075, 0.00); ctx.lineTo(0.075, 0.00); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C2181B';
    ctx.beginPath(); ctx.arc(0, -0.08, 0.05, 0, 6.2832); ctx.fill();

    // mukut (crown)
    var cg = ctx.createLinearGradient(-1, -1.6, 1, -0.6);
    cg.addColorStop(0, P.goldD); cg.addColorStop(0.45, P.goldL); cg.addColorStop(1, P.gold);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-0.92, -0.62);
    ctx.lineTo(-0.62, -1.42); ctx.lineTo(-0.3, -0.86);
    ctx.lineTo(0, -1.72); ctx.lineTo(0.3, -0.86);
    ctx.lineTo(0.62, -1.42); ctx.lineTo(0.92, -0.62);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C2181B';
    [-0.6, 0, 0.6].forEach(function (cx) {
      ctx.beginPath(); ctx.arc(cx, -0.96, 0.1, 0, 6.2832); ctx.fill();
    });
    // a peacock feather in the crown
    ctx.save(); ctx.translate(0.62, -1.45); ctx.rotate(0.45);
    LV.drawMorchhal(ctx, 0, 0, 0.42, t, 3, { n: 1, rot: -0.2 });
    ctx.restore();

    // garlands hanging from the crown
    ctx.save();
    for (var g2 = 0; g2 <= 16; g2++) {
      var u = g2 / 16;
      var gx = LV.lerp(-1.0, 1.0, u);
      var gy = -0.5 + Math.sin(u * Math.PI) * 0.9 + 0.55;
      ctx.fillStyle = g2 % 2 ? '#FFF4DC' : P.marigold;
      ctx.beginPath(); ctx.arc(gx, gy, 0.11, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  };

  /* ---- white-marble Khatu temple ---- */
  LV.drawKhatuTemple = function (ctx, x, baseY, s, t, opt) {
    opt = opt || {};
    LV.drawTemple(ctx, x, baseY, s, t, {
      stone1: LV.SP.marble, stone2: LV.SP.marbleD, stone3: LV.SP.marbleS,
      shikhar: opt.shikhar || 320, bells: opt.bells
    });
    // blue and saffron nishan either side of the shikhar
    ctx.save();
    LV.drawNishan(ctx, x - 150 * s, baseY - 150 * s, 11 * s, t, 1,
      { poleLen: 7.5, len: 3.0, drop: 2.0 });
    LV.drawNishan(ctx, x + 150 * s, baseY - 150 * s, 11 * s, t, 3,
      { poleLen: 7.5, len: 3.0, drop: 2.0, flip: true, color: P.saffron, color2: LV.SP.blue });
    ctx.restore();
  };
})();
