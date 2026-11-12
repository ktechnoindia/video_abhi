/* ===== Mata Rani / Sherawali : the things this theme needs =====
   Red and gold above all, with marigold and cream. Her lion, the trishul,
   the red chunri with its gold border, and the akhand jyot that never
   goes out. The Mother is suggested by Her shringar - chunri, crown,
   trishul and jyot - rather than drawn out as a portrait.            */
(function () {
  var LV = window.LV, P = LV.P;

  LV.MP = {
    red: '#B3121B', redD: '#7A0A12', redL: '#D9262E',
    deep: '#4A0710', rose: '#E04A5A',
    mane: '#C8832C', maneD: '#9A5F18', fur: '#E8B96A', furD: '#C08E3E'
  };

  /* ---- chunri: red cloth with a gold border, hanging in folds ---- */
  LV.drawChunri = function (ctx, x, y, w, h, t, seed, opt) {
    opt = opt || {}; seed = seed || 0;
    var c1 = opt.color || LV.MP.red, c2 = opt.color2 || LV.MP.redL;
    ctx.save(); ctx.translate(x - w / 2, y);
    var N = 26;
    function sag(u) {                       // hangs lower in the middle
      return Math.sin(u * Math.PI) * h * 0.42
           + Math.sin(t * 1.3 + u * 4.2 + seed * 2) * h * 0.075;
    }
    function fold(u) {                      // vertical folds in the cloth
      return 0.72 + 0.28 * Math.abs(Math.sin(u * 9.5 + seed + t * 0.5));
    }
    // body of the cloth
    for (var i = 0; i < N; i++) {
      var u0 = i / N, u1 = (i + 1) / N;
      var sh = fold((u0 + u1) / 2);
      ctx.fillStyle = (i % 2 ? c1 : c2);
      ctx.globalAlpha = sh;
      ctx.beginPath();
      ctx.moveTo(u0 * w, sag(u0));
      ctx.lineTo(u1 * w, sag(u1));
      ctx.lineTo(u1 * w, sag(u1) + h);
      ctx.lineTo(u0 * w, sag(u0) + h);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // gold borders along both edges
    [0, h].forEach(function (off, bi) {
      ctx.strokeStyle = bi ? P.goldL : P.gold;
      ctx.lineWidth = Math.max(2, h * 0.085);
      ctx.beginPath();
      for (var k = 0; k <= N; k++) {
        var u = k / N;
        if (k === 0) ctx.moveTo(0, sag(0) + off);
        else ctx.lineTo(u * w, sag(u) + off);
      }
      ctx.stroke();
    });
    // printed gold dots
    ctx.fillStyle = 'rgba(255,228,160,0.85)';
    for (var d = 0; d < 22; d++) {
      var du = ((d % 11) + 0.5) / 11, dv = d < 11 ? 0.34 : 0.68;
      ctx.beginPath();
      ctx.arc(du * w, sag(du) + h * dv, Math.max(1.3, h * 0.045), 0, 6.2832);
      ctx.fill();
    }
    // a fringe of tassels
    ctx.strokeStyle = P.goldL; ctx.lineWidth = Math.max(1.2, h * 0.035);
    for (var f = 0; f <= 18; f++) {
      var fu = f / 18;
      var fx = fu * w, fy = sag(fu) + h;
      var tw = Math.sin(t * 2.2 + f + seed) * h * 0.05;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + tw, fy + h * 0.22); ctx.stroke();
    }
    ctx.restore();
  };

  /* ---- akhand jyot: the flame that never goes out ---- */
  LV.drawJyot = function (ctx, x, y, s, t, seed) {
    seed = seed || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var fl = 1 + 0.12 * Math.sin(t * 5.1 + seed) + 0.06 * Math.sin(t * 11.3 + seed * 2)
           + (LV.B ? LV.B.pulse * 0.14 : 0);
    // a big soft halo
    var gg = ctx.createRadialGradient(0, -1.6, 0.2, 0, -1.6, 6 * fl);
    gg.addColorStop(0, 'rgba(255,214,120,0.55)');
    gg.addColorStop(0.4, 'rgba(255,170,60,0.22)');
    gg.addColorStop(1, 'rgba(255,140,30,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(0, -1.6, 6 * fl, 0, 6.2832); ctx.fill();
    // brass lamp
    var lg = ctx.createLinearGradient(-1, 0, 1, 0);
    lg.addColorStop(0, P.goldD); lg.addColorStop(0.42, P.goldL); lg.addColorStop(1, P.goldD);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-1.25, 0.35);
    ctx.quadraticCurveTo(-1.5, -0.35, -0.7, -0.6);
    ctx.lineTo(0.7, -0.6);
    ctx.quadraticCurveTo(1.5, -0.35, 1.25, 0.35);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.goldD;
    ctx.beginPath(); ctx.ellipse(0, 0.42, 1.45, 0.3, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = P.goldL;
    ctx.beginPath(); ctx.ellipse(0, -0.62, 0.86, 0.2, 0, 0, 6.2832); ctx.fill();
    // the flame
    var lean = Math.sin(t * 2.2 + seed) * 0.12;
    ctx.fillStyle = 'rgba(255,120,20,0.95)';
    ctx.beginPath(); ctx.moveTo(-0.34, -0.7);
    ctx.quadraticCurveTo(-0.4 + lean, -1.9 * fl, lean * 1.5, -3.0 * fl);
    ctx.quadraticCurveTo(0.4 + lean, -1.9 * fl, 0.34, -0.7); ctx.fill();
    ctx.fillStyle = 'rgba(255,205,90,0.97)';
    ctx.beginPath(); ctx.moveTo(-0.2, -0.7);
    ctx.quadraticCurveTo(-0.22 + lean, -1.5 * fl, lean * 1.2, -2.3 * fl);
    ctx.quadraticCurveTo(0.22 + lean, -1.5 * fl, 0.2, -0.7); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,220,0.95)';
    ctx.beginPath(); ctx.moveTo(-0.09, -0.72);
    ctx.quadraticCurveTo(-0.1 + lean, -1.1 * fl, lean, -1.5 * fl);
    ctx.quadraticCurveTo(0.1 + lean, -1.1 * fl, 0.09, -0.72); ctx.fill();
    ctx.restore();
  };

  /* ---- Her lion ---- */
  LV.drawLion = function (ctx, x, groundY, h, t, opt) {
    opt = opt || {};
    var k = h / 100, seed = opt.seed || 0;
    var stride = opt.walk ? t * 2.0 + seed : 0;
    var bob = opt.walk ? -Math.abs(Math.sin(stride)) * 2.2 : Math.sin(t * 1.1 + seed) * 0.8;
    ctx.save(); ctx.translate(x, groundY); ctx.scale(k, k);
    if (opt.flip) ctx.scale(-1, 1);
    ctx.translate(0, bob);
    var M = LV.MP;

    function leg(hx, hy, phase, front) {
      var up = opt.walk ? Math.sin(phase) * 0.42 : (front ? 0.08 : -0.08);
      var lo = up - (0.22 + (opt.walk ? 0.46 * Math.max(0, Math.cos(phase) + 0.2) : 0.08));
      var L1 = 21, L2 = 19, L3 = 8;
      var kx = hx + Math.sin(up) * L1, ky = hy + Math.cos(up) * L1;
      var fx = kx + Math.sin(lo) * L2, fy = ky + Math.cos(lo) * L2;
      var px = fx + Math.sin(lo * 0.4) * L3, py = fy + Math.cos(lo * 0.4) * L3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = front ? M.fur : M.furD;
      ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = front ? M.furD : '#A8762F';
      ctx.beginPath(); ctx.ellipse(px + 2, py + 1, 5.5, 3, 0, 0, 6.2832); ctx.fill();
    }
    leg(-24, -46, stride + Math.PI * 0.95, false);
    leg(26, -48, stride + Math.PI * 0.15, false);

    // tail with a tuft
    ctx.strokeStyle = M.furD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-32, -58);
    ctx.quadraticCurveTo(-52, -58 + Math.sin(t * 2.4 + seed) * 7, -46, -34);
    ctx.stroke();
    ctx.fillStyle = M.maneD;
    ctx.beginPath(); ctx.ellipse(-46, -31, 4.5, 6, 0.2, 0, 6.2832); ctx.fill();

    // body
    var bg = ctx.createLinearGradient(0, -70, 0, -36);
    bg.addColorStop(0, M.fur); bg.addColorStop(1, M.furD);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-30, -44);
    ctx.quadraticCurveTo(-34, -74, -2, -78);
    ctx.quadraticCurveTo(20, -80, 30, -70);
    ctx.quadraticCurveTo(38, -60, 31, -40);
    ctx.quadraticCurveTo(6, -30, -14, -34);
    ctx.quadraticCurveTo(-28, -36, -30, -44);
    ctx.closePath(); ctx.fill();
    // haunch
    ctx.fillStyle = M.furD;
    ctx.beginPath(); ctx.ellipse(-20, -54, 15, 17, 0.2, 0, 6.2832); ctx.fill();

    // head and mane
    ctx.save(); ctx.translate(42, -76);
    // the mane: a ring of thick locks
    for (var ring = 0; ring < 2; ring++) {
      for (var m = 0; m < 22; m++) {
        var a = (m / 22) * 6.2832 + ring * 0.14;
        var r = (ring ? 20 : 25) + Math.sin(t * 1.5 + m * 0.9 + seed + ring) * 1.4;
        ctx.fillStyle = (m + ring) % 2 ? M.mane : M.maneD;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 9.5, 6.2, a, 0, 6.2832);
        ctx.fill();
      }
    }
    // face
    ctx.fillStyle = '#F7E0AC';
    ctx.beginPath(); ctx.ellipse(2, 1, 17, 16, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#EBC87F';
    ctx.beginPath(); ctx.ellipse(7, 8, 10, 7.5, 0, 0, 6.2832); ctx.fill();
    // ears
    ctx.fillStyle = M.maneD;
    ctx.beginPath(); ctx.arc(-10, -13, 5.4, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(13, -14, 5.4, 0, 6.2832); ctx.fill();
    // eyes and nose
    ctx.fillStyle = '#3A2410';
    ctx.beginPath(); ctx.ellipse(-3.5, -2, 2.4, 2.8, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -2.5, 2.4, 2.8, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#8A4A28';
    ctx.beginPath(); ctx.moveTo(3.5, 4.5); ctx.lineTo(10.5, 4.5); ctx.lineTo(7, 8.5); ctx.closePath(); ctx.fill();
    // a roar on the beat
    var open = LV.B ? LV.B.pulse : Math.max(0, Math.sin(t * 1.3));
    ctx.fillStyle = '#7A2A22';
    ctx.beginPath();
    ctx.ellipse(7, 13 + open * 1.8, 6, 2.8 + open * 3.4, 0, 0, 6.2832); ctx.fill();
    ctx.restore();

    // near legs
    leg(-24, -46, stride, false);
    leg(26, -48, stride + Math.PI * 1.1, true);
    ctx.restore();
    return { k: k, back: { x: x - 2 * k, y: groundY + (-74 + bob) * k } };
  };

  /* ---- the Mother's shringar: crown, chunri, trishul, lowered eyes ---- */
  LV.drawMataShringar = function (ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var glow = 0.75 + 0.25 * Math.sin(t * 1.25);
    var hg = ctx.createRadialGradient(0, -0.3, 0.1, 0, -0.3, 3.8);
    hg.addColorStop(0, 'rgba(255,236,170,' + (0.58 * glow).toFixed(3) + ')');
    hg.addColorStop(0.5, 'rgba(255,196,80,0.26)');
    hg.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -0.3, 3.8, 0, 6.2832); ctx.fill();

    // the red chunri draped over the shoulders
    var cg = ctx.createLinearGradient(0, 0.3, 0, 1.6);
    cg.addColorStop(0, LV.MP.redL); cg.addColorStop(1, LV.MP.redD);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-0.46, 0.5);
    ctx.quadraticCurveTo(-1.5, 0.78, -1.65, 1.6);
    ctx.lineTo(1.65, 1.6);
    ctx.quadraticCurveTo(1.5, 0.78, 0.46, 0.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.085;
    ctx.beginPath(); ctx.moveTo(-1.56, 1.42); ctx.quadraticCurveTo(0, 0.86, 1.56, 1.42); ctx.stroke();

    // face
    var fg = ctx.createRadialGradient(-0.16, -0.08, 0.05, 0, 0.1, 0.9);
    fg.addColorStop(0, '#FFE2C0'); fg.addColorStop(0.65, '#F0C79A'); fg.addColorStop(1, '#D6A472');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(0, 0.1, 0.58, 0.72, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,12,0.85)'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.32, 0.08); ctx.quadraticCurveTo(-0.19, 0.18, -0.06, 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.06, 0.08); ctx.quadraticCurveTo(0.19, 0.18, 0.32, 0.08); ctx.stroke();
    ctx.fillStyle = LV.MP.red;
    ctx.beginPath(); ctx.arc(0, -0.2, 0.072, 0, 6.2832); ctx.fill();

    // the chunri over her head, framing the face
    ctx.fillStyle = LV.MP.red;
    ctx.beginPath();
    ctx.moveTo(-0.72, 0.28);
    ctx.quadraticCurveTo(0, -1.16, 0.72, 0.28);
    ctx.quadraticCurveTo(0.44, -0.3, 0, -0.42);
    ctx.quadraticCurveTo(-0.44, -0.3, -0.72, 0.28);
    ctx.fill();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.moveTo(-0.72, 0.28); ctx.quadraticCurveTo(0, -1.16, 0.72, 0.28); ctx.stroke();

    // mukut
    var mg = ctx.createLinearGradient(-1, -1.6, 1, -0.7);
    mg.addColorStop(0, P.goldD); mg.addColorStop(0.45, P.goldL); mg.addColorStop(1, P.gold);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(-0.86, -0.72);
    ctx.lineTo(-0.56, -1.46); ctx.lineTo(-0.27, -0.94);
    ctx.lineTo(0, -1.78); ctx.lineTo(0.27, -0.94);
    ctx.lineTo(0.56, -1.46); ctx.lineTo(0.86, -0.72);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = LV.MP.red;
    [-0.55, 0, 0.55].forEach(function (cx) {
      ctx.beginPath(); ctx.arc(cx, -1.02, 0.095, 0, 6.2832); ctx.fill();
    });
    // garland
    for (var g2 = 0; g2 <= 16; g2++) {
      var u = g2 / 16;
      ctx.fillStyle = g2 % 2 ? '#FFF4DC' : P.marigold;
      ctx.beginPath();
      ctx.arc(LV.lerp(-1.1, 1.1, u), 0.52 + Math.sin(u * Math.PI) * 0.78, 0.105, 0, 6.2832);
      ctx.fill();
    }
    ctx.restore();
  };
})();
