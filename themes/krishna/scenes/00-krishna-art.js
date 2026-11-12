/* ===== Krishna / Shyam of Vrindavan =====
   Peacock blue and teal with saffron pitambar, grove green, gold and the
   warm light of the Yamuna at dusk. Flute, mor pankh, cows, makhan matki,
   kadamb trees. Night uses a full moon.                               */
(function () {
  var LV = window.LV, P = LV.P;

  LV.KP = {
    blue: '#2E5FA8', blueD: '#1C3C78', blueL: '#5E8FD8',
    teal: '#1E8C84', tealD: '#13615C',
    leaf: '#3E7A3A', leafD: '#2C5A2A', leafL: '#5EA050',
    pitambar: '#F2B01E', yamuna: '#4E86A8'
  };

  /* ---- a single peacock feather ---- */
  LV.drawMorPankh = function (ctx, x, y, s, t, seed, opt) {
    opt = opt || {}; seed = seed || 0;
    ctx.save(); ctx.translate(x, y);
    ctx.rotate((opt.rot || 0) + Math.sin(t * 0.9 + seed) * 0.045);
    ctx.scale(s, s);
    // shaft
    ctx.strokeStyle = '#2E6B4A'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(0, 1.7); ctx.lineTo(0, -0.5); ctx.stroke();
    // barbs
    for (var k = 0; k < 28; k++) {
      var u = k / 27, side = k % 2 ? 1 : -1;
      ctx.strokeStyle = 'rgba(52,130,96,' + (0.30 + u * 0.35).toFixed(2) + ')';
      ctx.lineWidth = 0.024;
      ctx.beginPath(); ctx.moveTo(0, 1.6 - u * 1.8);
      ctx.quadraticCurveTo(side * 0.24, 1.5 - u * 1.85, side * 0.46 * (1 - u * 0.25), 1.3 - u * 1.9);
      ctx.stroke();
    }
    // the eye
    var halo = ctx.createRadialGradient(0, -0.66, 0.03, 0, -0.66, 0.78);
    halo.addColorStop(0, 'rgba(255,230,150,0.42)');
    halo.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -0.66, 0.78, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#C9A24A';
    ctx.beginPath(); ctx.ellipse(0, -0.66, 0.46, 0.58, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#2E8C63';
    ctx.beginPath(); ctx.ellipse(0, -0.66, 0.37, 0.48, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#1C6FA8';
    ctx.beginPath(); ctx.ellipse(0, -0.68, 0.26, 0.35, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#10264F';
    ctx.beginPath(); ctx.ellipse(0, -0.70, 0.14, 0.21, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(190,225,255,0.85)';
    ctx.beginPath(); ctx.ellipse(-0.05, -0.80, 0.05, 0.07, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
  };

  /* ---- bansuri ---- */
  LV.drawBansuri = function (ctx, x, y, len, t, opt) {
    opt = opt || {};
    ctx.save(); ctx.translate(x, y);
    ctx.rotate((opt.rot === undefined ? -0.26 : opt.rot) + Math.sin(t * 0.35) * 0.04);
    var g = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
    g.addColorStop(0, '#C98A42'); g.addColorStop(0.5, '#E8B96E'); g.addColorStop(1, '#A86C2C');
    ctx.fillStyle = g;
    var h = len * 0.056;
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-len / 2, -h / 2, len, h, h / 2); ctx.fill(); }
    else ctx.fillRect(-len / 2, -h / 2, len, h);
    ctx.fillStyle = '#5B3A18';
    for (var i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(-len * 0.28 + i * len * 0.085, 0, len * 0.014, 0, 6.2832); ctx.fill();
    }
    ctx.strokeStyle = P.goldL; ctx.lineWidth = len * 0.012;
    [-0.44, 0.44].forEach(function (u) {
      ctx.beginPath(); ctx.moveTo(len * u, -h * 0.6); ctx.lineTo(len * u, h * 0.6); ctx.stroke();
    });
    ctx.restore();
  };

  /* ---- a cow of Vrindavan ---- */
  LV.drawCow = function (ctx, x, baseY, h, t, opt) {
    opt = opt || {};
    var k = h / 100, seed = opt.seed || 0;
    var graze = opt.graze ? (0.5 + 0.5 * Math.sin(t * 0.5 + seed)) : 0;
    ctx.save(); ctx.translate(x, baseY); ctx.scale(k, k);
    if (opt.flip) ctx.scale(-1, 1);
    var body = opt.color || '#F4EDE0', shade = opt.shade || '#D8CEBC';
    // legs
    ctx.strokeStyle = shade; ctx.lineCap = 'round';
    [[-20, 0.1], [-13, -0.1], [18, 0.1], [25, -0.1]].forEach(function (L, i) {
      ctx.lineWidth = i < 2 ? 6 : 6.5;
      var sw = opt.walk ? Math.sin(t * 2.2 + i * 1.6 + seed) * 4 : 0;
      ctx.beginPath(); ctx.moveTo(L[0], -34); ctx.lineTo(L[0] + L[1] * 10 + sw, 0); ctx.stroke();
    });
    // body
    var bg = ctx.createLinearGradient(0, -62, 0, -28);
    bg.addColorStop(0, body); bg.addColorStop(1, shade);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(-2, -45, 26, 18, 0, 0, 6.2832); ctx.fill();
    // hump
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(10, -58, 11, 8, -0.15, 0, 6.2832); ctx.fill();
    // tail
    ctx.strokeStyle = shade; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-29, -50);
    ctx.quadraticCurveTo(-40 + Math.sin(t * 2.6 + seed) * 4, -40, -36, -16); ctx.stroke();
    ctx.fillStyle = '#9A8A74';
    ctx.beginPath(); ctx.ellipse(-36, -13, 3, 4.5, 0, 0, 6.2832); ctx.fill();
    // neck and head. A cow's head is SHORT and deep - draw it long and it
    // reads as an elephant.
    var hy = -58 + graze * 26, hx = 33 + graze * 3;
    var tilt = graze * 0.75;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(20, -56); ctx.lineTo(hx - 7, hy - 5);
    ctx.lineTo(hx - 1, hy + 9); ctx.lineTo(25, -38); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    // skull
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 9, 0, 0, 6.2832); ctx.fill();
    // a short blunt muzzle, not a snout
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.ellipse(1.5, 7.5, 5.5, 4.2, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#B9A890';
    ctx.beginPath(); ctx.arc(-0.5, 8.2, 1, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(3.5, 8.2, 1, 0, 6.2832); ctx.fill();
    // horns, curving up and in
    ctx.strokeStyle = '#C8A24A'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    [-1, 1].forEach(function (sg) {
      ctx.beginPath(); ctx.moveTo(sg * 4, -7);
      ctx.quadraticCurveTo(sg * 9, -12, sg * 6.5, -16.5); ctx.stroke();
    });
    // big soft ears to the sides
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.ellipse(-8.5, -2, 5, 3, -0.5, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8.5, -2.5, 5, 3, 0.5, 0, 6.2832); ctx.fill();
    // eye
    ctx.fillStyle = '#3A2A18';
    ctx.beginPath(); ctx.ellipse(4.5, -1, 1.7, 2, 0, 0, 6.2832); ctx.fill();
    // tilak on the forehead, as Vrindavan cows wear
    ctx.fillStyle = '#C2181B';
    ctx.beginPath(); ctx.ellipse(0.5, -4.5, 1.3, 2.2, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
    // a bell at the neck
    ctx.strokeStyle = '#C2181B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(24, -48); ctx.quadraticCurveTo(28, -42, 32, -48); ctx.stroke();
    LV.drawBell(ctx, 28, -41, 4, t, seed, 0.12);
    ctx.restore();
  };

  /* ---- makhan matki hanging from a rope ---- */
  LV.drawMatki = function (ctx, x, topY, s, t, seed) {
    seed = seed || 0;
    var sway = Math.sin(t * 1.1 + seed) * 0.08;
    ctx.save(); ctx.translate(x, topY); ctx.rotate(sway); ctx.scale(s, s);
    ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 1.5); ctx.stroke();
    // the pot
    var g = ctx.createLinearGradient(-1, 0, 1, 0);
    g.addColorStop(0, '#8A4A28'); g.addColorStop(0.42, '#C97A42'); g.addColorStop(1, '#7A3C1C');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-0.62, 1.7);
    ctx.quadraticCurveTo(-1.25, 2.4, -0.8, 3.2);
    ctx.quadraticCurveTo(0, 3.7, 0.8, 3.2);
    ctx.quadraticCurveTo(1.25, 2.4, 0.62, 1.7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5E2E12';
    ctx.beginPath(); ctx.ellipse(0, 1.68, 0.64, 0.18, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#FFF6DC';
    ctx.beginPath(); ctx.ellipse(0, 1.62, 0.5, 0.14, 0, 0, 6.2832); ctx.fill();
    // decorative bands
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.075;
    ctx.beginPath(); ctx.moveTo(-1.08, 2.35); ctx.quadraticCurveTo(0, 2.6, 1.08, 2.35); ctx.stroke();
    ctx.fillStyle = '#C2181B';
    for (var d = 0; d < 5; d++) {
      ctx.beginPath(); ctx.arc(-0.7 + d * 0.35, 2.75, 0.1, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };

  /* ---- kadamb tree ---- */
  LV.drawKadamb = function (ctx, x, y, s, t, seed) {
    seed = seed || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var sway = Math.sin(t * 0.7 + seed) * 0.025;
    ctx.strokeStyle = '#6B4A2A'; ctx.lineCap = 'round'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4 * Math.sin(seed), -34, 6 * Math.sin(seed) + sway * 40, -64);
    ctx.stroke();
    var bx = 6 * Math.sin(seed) + sway * 40, by = -64;
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + (i - 2) * 0.5 + sway * 1.4;
      ctx.lineWidth = 4; ctx.strokeStyle = '#7A5634';
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * 26, by + Math.sin(a) * 22); ctx.stroke();
    }
    // a dense round canopy
    for (var c = 0; c < 26; c++) {
      var ca = (c / 26) * 6.2832;
      var cr = 30 + LV.h(c, seed) * 12;
      var cx = bx + Math.cos(ca) * cr * 0.95;
      var cy = by - 16 + Math.sin(ca) * cr * 0.62;
      ctx.fillStyle = c % 3 === 0 ? LV.KP.leafL : (c % 3 === 1 ? LV.KP.leaf : LV.KP.leafD);
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(t * 1.2 + c) * 1.2, cy, 15, 12, ca, 0, 6.2832);
      ctx.fill();
    }
    // kadamb blossoms
    ctx.fillStyle = '#F2C94C';
    for (var f = 0; f < 9; f++) {
      ctx.beginPath();
      ctx.arc(bx + (LV.h(f, seed + 3) - 0.5) * 66, by - 16 + (LV.h(f, seed + 9) - 0.5) * 46,
        3.4, 0, 6.2832);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ---- Krishna's shringar: peacock crown, flute, blue murti ---- */
  LV.drawKrishnaShringar = function (ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    var glow = 0.75 + 0.25 * Math.sin(t * 1.25);
    var hg = ctx.createRadialGradient(0, -0.3, 0.1, 0, -0.3, 3.6);
    hg.addColorStop(0, 'rgba(255,236,170,' + (0.55 * glow).toFixed(3) + ')');
    hg.addColorStop(0.5, 'rgba(255,200,90,0.24)');
    hg.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -0.3, 3.6, 0, 6.2832); ctx.fill();

    // pitambar over the shoulders
    var sg = ctx.createLinearGradient(0, 0.3, 0, 1.6);
    sg.addColorStop(0, '#F8C53E'); sg.addColorStop(1, '#C98A12');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-0.46, 0.52);
    ctx.quadraticCurveTo(-1.5, 0.8, -1.62, 1.6);
    ctx.lineTo(1.62, 1.6);
    ctx.quadraticCurveTo(1.5, 0.8, 0.46, 0.52);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 0.08;
    ctx.beginPath(); ctx.moveTo(-1.54, 1.42); ctx.quadraticCurveTo(0, 0.88, 1.54, 1.42); ctx.stroke();

    // face, in His blue
    var fg = ctx.createRadialGradient(-0.16, -0.06, 0.05, 0, 0.1, 0.9);
    fg.addColorStop(0, 'rgba(136,178,244,0.98)');
    fg.addColorStop(0.62, 'rgba(62,104,196,0.96)');
    fg.addColorStop(1, 'rgba(30,56,124,0.92)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(0, 0.1, 0.58, 0.72, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(16,28,70,0.85)'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.32, 0.08); ctx.quadraticCurveTo(-0.19, 0.18, -0.06, 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.06, 0.08); ctx.quadraticCurveTo(0.19, 0.18, 0.32, 0.08); ctx.stroke();
    ctx.fillStyle = '#FFF2CF';
    ctx.beginPath(); ctx.moveTo(0, -0.32); ctx.lineTo(-0.07, 0.0); ctx.lineTo(0.07, 0.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C2181B';
    ctx.beginPath(); ctx.arc(0, -0.06, 0.05, 0, 6.2832); ctx.fill();

    // the flute held across
    LV.drawBansuri(ctx, 0.08, 0.74, 2.5, t, { rot: -0.16 });

    // mukut with the mor pankh
    var mg = ctx.createLinearGradient(-1, -1.6, 1, -0.7);
    mg.addColorStop(0, P.goldD); mg.addColorStop(0.45, P.goldL); mg.addColorStop(1, P.gold);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(-0.84, -0.70);
    ctx.lineTo(-0.54, -1.36); ctx.lineTo(-0.26, -0.90);
    ctx.lineTo(0, -1.60); ctx.lineTo(0.26, -0.90);
    ctx.lineTo(0.54, -1.36); ctx.lineTo(0.84, -0.70);
    ctx.closePath(); ctx.fill();
    LV.drawMorPankh(ctx, 0.1, -1.62, 0.52, t, 2, { rot: 0.1 });
    // garland
    for (var g2 = 0; g2 <= 16; g2++) {
      var u = g2 / 16;
      ctx.fillStyle = g2 % 2 ? '#FFF4DC' : P.marigold;
      ctx.beginPath();
      ctx.arc(LV.lerp(-1.08, 1.08, u), 0.54 + Math.sin(u * Math.PI) * 0.76, 0.1, 0, 6.2832);
      ctx.fill();
    }
    ctx.restore();
  };
})();
