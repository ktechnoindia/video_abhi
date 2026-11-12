/* ===== Shiv / Bholenath =====
   Kailash white and blue-grey, with saffron, gold and the green of bel
   patra. Shivling, trishul with damru, Nandi, rudraksha, the Ganga from
   His hair. Night scenes use a FULL moon - never a crescent.          */
(function () {
  var LV = window.LV, P = LV.P;

  LV.SHP = {
    snow: '#F2F6FA', snowD: '#D6E0EA', rock: '#6E7A8C', rockD: '#4A5464',
    sky1: '#1B2A4A', sky2: '#3E5F8C', ganga: '#8FD0E8', gangaD: '#4E9FC4',
    skin: '#CBD8E4', bel: '#4E8C3A'
  };

  /* ---- shivling on its yoni base, with abhishek ---- */
  LV.drawShivling = function (ctx, x, baseY, s, t, opt) {
    opt = opt || {};
    ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
    // yoni base
    ctx.fillStyle = '#9AA6B4';
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.6, 0.72, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#B6C2CE';
    ctx.beginPath();
    ctx.ellipse(0, -0.18, 2.45, 0.62, 0, 0, 6.2832); ctx.fill();
    // the spout
    ctx.fillStyle = '#9AA6B4';
    ctx.beginPath();
    ctx.moveTo(1.9, -0.12); ctx.lineTo(3.5, 0.08); ctx.lineTo(3.5, 0.38);
    ctx.lineTo(1.9, 0.30); ctx.closePath(); ctx.fill();
    // the ling
    var g = ctx.createLinearGradient(-1, -2.6, 1, -0.2);
    g.addColorStop(0, '#E8EEF4'); g.addColorStop(0.45, '#C3CEDA'); g.addColorStop(1, '#93A0AE');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-1.12, -0.2);
    ctx.quadraticCurveTo(-1.18, -2.1, 0, -2.5);
    ctx.quadraticCurveTo(1.18, -2.1, 1.12, -0.2);
    ctx.closePath(); ctx.fill();
    // tripundra, the three lines of ash
    ctx.strokeStyle = 'rgba(250,250,245,0.9)'; ctx.lineWidth = 0.1;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.72, -1.5 + i * 0.26);
      ctx.quadraticCurveTo(0, -1.62 + i * 0.26, 0.72, -1.5 + i * 0.26);
      ctx.stroke();
    }
    ctx.strokeStyle = '#C2181B'; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(-0.14, -1.86); ctx.lineTo(0.14, -1.86); ctx.stroke();
    // bel patra leaves resting on it
    if (opt.bel !== false) {
      for (var b = 0; b < 3; b++) {
        var bx = -0.5 + b * 0.5, by = -2.25 + Math.abs(b - 1) * 0.12;
        ctx.save(); ctx.translate(bx, by); ctx.rotate((b - 1) * 0.5);
        ctx.fillStyle = b % 2 ? LV.SHP.bel : '#3E7A2E';
        for (var k = -1; k <= 1; k++) {
          ctx.save(); ctx.rotate(k * 0.6);
          ctx.beginPath(); ctx.ellipse(0, -0.26, 0.12, 0.3, 0, 0, 6.2832); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    }
    // the abhishek thread of water from above
    if (opt.abhishek !== false) {
      var drip = ((t * 0.9) % 1);
      ctx.strokeStyle = 'rgba(190,230,248,0.75)'; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.moveTo(0, -4.6); ctx.lineTo(0.02, -2.5); ctx.stroke();
      ctx.fillStyle = 'rgba(210,240,252,0.9)';
      ctx.beginPath();
      ctx.ellipse(0.02, -4.4 + drip * 1.9, 0.08, 0.14, 0, 0, 6.2832); ctx.fill();
      // the kalash it falls from
      ctx.fillStyle = '#B8651F';
      ctx.beginPath(); ctx.ellipse(0, -5.0, 0.62, 0.34, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#8A4A12'; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.arc(0, -5.4, 0.62, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    }
    ctx.restore();
  };

  /* ---- damru ---- */
  LV.drawDamru = function (ctx, x, y, s, t, seed) {
    seed = seed || 0;
    var spin = Math.sin(t * 6 + seed) * 0.3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin * 0.25); ctx.scale(s, s);
    var g = ctx.createLinearGradient(-1, 0, 1, 0);
    g.addColorStop(0, '#8A4A22'); g.addColorStop(0.5, '#C57A38'); g.addColorStop(1, '#7A3F1C');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-1, -0.95); ctx.quadraticCurveTo(-0.18, 0, -1, 0.95);
    ctx.lineTo(1, 0.95); ctx.quadraticCurveTo(0.18, 0, 1, -0.95);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F2E3C4';
    ctx.beginPath(); ctx.ellipse(-1, -0.95, 0.12, 0.3, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1, -0.95, 0.12, 0.3, 0, 0, 6.2832); ctx.fill();
    // the beaters swinging
    ctx.strokeStyle = '#C2181B'; ctx.lineWidth = 0.07;
    [-1, 1].forEach(function (sg) {
      var a = spin * sg * 2.2;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(sg * (1.2 + Math.cos(a) * 0.4), 0.3 + Math.sin(a) * 0.5); ctx.stroke();
      ctx.fillStyle = '#F2C14E';
      ctx.beginPath();
      ctx.arc(sg * (1.2 + Math.cos(a) * 0.4), 0.3 + Math.sin(a) * 0.5, 0.14, 0, 6.2832);
      ctx.fill();
    });
    ctx.restore();
  };

  /* ---- Nandi, seated, facing the shrine ---- */
  LV.drawNandi = function (ctx, x, baseY, s, t, opt) {
    opt = opt || {};
    ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
    if (opt.flip) ctx.scale(-1, 1);
    var breathe = Math.sin(t * 0.9) * 0.4;
    var g = ctx.createLinearGradient(0, -3, 0, 0.4);
    g.addColorStop(0, '#F4EFE4'); g.addColorStop(1, '#D3CBBB');
    // body, folded down
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -1.25 + breathe * 0.06, 3.1, 1.5, 0, 0, 6.2832); ctx.fill();
    // folded legs
    ctx.fillStyle = '#E4DCCC';
    ctx.beginPath(); ctx.ellipse(-1.5, 0.05, 1.5, 0.5, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1.5, 0.05, 1.5, 0.5, 0, 0, 6.2832); ctx.fill();
    // hump
    ctx.fillStyle = '#F7F3E9';
    ctx.beginPath(); ctx.ellipse(-0.3, -2.3, 1.25, 0.85, -0.1, 0, 6.2832); ctx.fill();
    // neck and head
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(2.4, -2.0, 1.15, 0.95, -0.2, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(3.25, -1.7, 0.72, 0.5, -0.2, 0, 6.2832); ctx.fill();
    // horns
    ctx.strokeStyle = '#C8A24A'; ctx.lineWidth = 0.22; ctx.lineCap = 'round';
    [-1, 1].forEach(function (sg) {
      ctx.beginPath();
      ctx.moveTo(2.15 + sg * 0.12, -2.7);
      ctx.quadraticCurveTo(2.1 + sg * 0.5, -3.5, 2.75 + sg * 0.55, -3.7);
      ctx.stroke();
    });
    // ear, eye
    ctx.fillStyle = '#D3CBBB';
    ctx.beginPath(); ctx.ellipse(1.95, -2.1, 0.42, 0.24, 0.3, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#3A2A18';
    ctx.beginPath(); ctx.ellipse(2.75, -2.1, 0.13, 0.16, 0, 0, 6.2832); ctx.fill();
    // bell on a red cord
    ctx.strokeStyle = '#C2181B'; ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.moveTo(1.9, -1.5); ctx.quadraticCurveTo(2.4, -1.1, 2.9, -1.5); ctx.stroke();
    LV.drawBell(ctx, 2.4, -1.05, 0.42, t, 2, 0.1);
    ctx.restore();
  };

  /* ---- Kailash: angular snow peaks, not rolling hills ---- */
  LV.drawKailash = function (ctx, W, H, t, baseY) {
    var S = LV.SHP;
    var layers = [
      { col: '#8A94A4', snow: S.snow,  n: 7,  amp: 0.20, off: 0.00, a: 1.0 },
      { col: '#6E7A8C', snow: S.snowD, n: 5,  amp: 0.15, off: 0.06, a: 0.95 },
      { col: '#4A5464', snow: '#B8C4D2', n: 4, amp: 0.10, off: 0.13, a: 0.9 }
    ];
    for (var L = layers.length - 1; L >= 0; L--) {
      var cfg = layers[L];
      var top = baseY + cfg.off * H;
      // build the ridge: a run of peaks of differing height
      var pts = [];
      var n = cfg.n;
      for (var i = 0; i <= n; i++) {
        var u = i / n;
        var px = -W * 0.08 + u * W * 1.16;
        var hgt = cfg.amp * H * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + L * 1.7)));
        pts.push({ x: px, y: top - hgt, base: top + H * 0.02 });
      }
      ctx.globalAlpha = cfg.a;
      ctx.fillStyle = cfg.col;
      ctx.beginPath();
      ctx.moveTo(-W * 0.1, H);
      ctx.lineTo(pts[0].x, pts[0].base);
      for (var k = 0; k < pts.length; k++) {
        ctx.lineTo(pts[k].x, pts[k].y);
        if (k < pts.length - 1) {
          var midx = (pts[k].x + pts[k + 1].x) / 2;
          ctx.lineTo(midx, top + H * 0.035);
        }
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].base);
      ctx.lineTo(W * 1.1, H); ctx.closePath(); ctx.fill();

      // snow on the upper part of each peak, with a ragged lower edge
      ctx.fillStyle = cfg.snow;
      for (var m = 0; m < pts.length; m++) {
        var pk = pts[m];
        var h2 = (pk.base - pk.y);
        var snowY = pk.y + h2 * 0.36;
        var halfw = (W * 1.16 / n) * 0.5 * 0.36;
        ctx.beginPath();
        ctx.moveTo(pk.x, pk.y);
        ctx.lineTo(pk.x + halfw, snowY);
        ctx.lineTo(pk.x + halfw * 0.55, snowY - h2 * 0.07);
        ctx.lineTo(pk.x + halfw * 0.18, snowY + h2 * 0.05);
        ctx.lineTo(pk.x - halfw * 0.2, snowY - h2 * 0.04);
        ctx.lineTo(pk.x - halfw * 0.6, snowY + h2 * 0.03);
        ctx.lineTo(pk.x - halfw, snowY);
        ctx.closePath(); ctx.fill();
        // a shadowed face on one side
        ctx.fillStyle = 'rgba(80,96,120,0.22)';
        ctx.beginPath();
        ctx.moveTo(pk.x, pk.y); ctx.lineTo(pk.x + halfw * 2.2, pk.base);
        ctx.lineTo(pk.x, pk.base); ctx.closePath(); ctx.fill();
        ctx.fillStyle = cfg.snow;
      }
      ctx.globalAlpha = 1;
    }
  };

  /* ---- rudraksha mala ---- */
  LV.drawMala = function (ctx, x, y, r, t, seed) {
    seed = seed || 0;
    ctx.save(); ctx.translate(x, y);
    var n = 26;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.2832;
      var wob = Math.sin(t * 1.2 + i * 0.5 + seed) * r * 0.012;
      var bx = Math.cos(a) * (r + wob), by = Math.sin(a) * (r + wob) * 1.08;
      var g = ctx.createRadialGradient(bx - r * 0.02, by - r * 0.02, r * 0.005, bx, by, r * 0.058);
      g.addColorStop(0, '#9A6B3A'); g.addColorStop(1, '#5A3A18');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bx, by, r * 0.058, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };
})();
