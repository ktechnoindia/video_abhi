/* Human figures and the white horse.
   Figures are built from a real jointed skeleton so arms and legs
   bend and walk naturally. Unit height = 100 (feet at y=0). */
(function (global) {
  'use strict';
  var LV = global.LV, P = LV.P;
  var PAGDI = ['#E8491B', '#FFB300', '#D81B60', '#F26A1B', '#FFD24A', '#C2185B', '#FF7043', '#E53935'];
  var ODHNI = ['#D81B60', '#F26A1B', '#FFB300', '#B91C1C', '#E8491B', '#AD1457'];
  var LEHENGA = ['#B91C1C', '#C2185B', '#E8491B', '#AD1457', '#D84315', '#8E1537'];

  function limb(ctx, x0, y0, x1, y1, w, col) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }

  /* ---- pagdi (Rajasthani turban) with optional kalgi ---- */
  function pagdi(ctx, hx, hy, r, col, kalgi) {
    ctx.save();
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? col : LV.shade(col, -0.16);
      ctx.beginPath();
      ctx.ellipse(hx + (i - 2) * r * 0.1, hy - r * 0.55 - i * r * 0.26, r * (1.36 - i * 0.11), r * 0.3, (i - 2) * 0.1, 0, 6.2832);
      ctx.fill();
    }
    // tail of cloth at the back
    ctx.fillStyle = LV.shade(col, -0.1);
    ctx.beginPath();
    ctx.moveTo(hx - r * 1.2, hy - r * 0.7);
    ctx.quadraticCurveTo(hx - r * 2.1, hy - r * 0.1, hx - r * 1.5, hy + r * 0.9);
    ctx.quadraticCurveTo(hx - r * 1.05, hy + r * 0.1, hx - r * 1.0, hy - r * 0.55);
    ctx.fill();
    if (kalgi) {
      ctx.strokeStyle = P.goldL; ctx.lineWidth = r * 0.12;
      ctx.beginPath(); ctx.moveTo(hx + r * 0.2, hy - r * 1.6);
      ctx.quadraticCurveTo(hx + r * 0.9, hy - r * 2.6, hx + r * 0.3, hy - r * 3.1); ctx.stroke();
      ctx.fillStyle = P.goldL;
      ctx.beginPath(); ctx.arc(hx + r * 0.3, hy - r * 3.2, r * 0.22, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath(); ctx.arc(hx + r * 0.2, hy - r * 1.62, r * 0.17, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }

  LV.shade = function (hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.round(LV.clamp(amt > 0 ? v + (255 - v) * amt : v * (1 + amt), 0, 255)); }
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  };

  /* =========================================================
     drawHuman(ctx, x, groundY, h, t, opt)
       h   = pixel height of the figure
       opt = { sex:'m'|'f', seed, pose, speed, pagdiColor, ... }
       pose: 'walk' | 'stand' | 'namaste' | 'carryHead' |
             'holdPole' | 'aarti' | 'dance' | 'drum' | 'clap'
     ========================================================= */
  LV.drawHuman = function (ctx, x, groundY, h, t, opt) {
    opt = opt || {};
    var seed = opt.seed === undefined ? 1 : opt.seed;
    var sex = opt.sex || 'm';
    var pose = opt.pose || 'stand';
    var sp = opt.speed === undefined ? 2.3 : opt.speed;
    var k = h / 100;                          // unit -> pixels
    // every person moves at a slightly different speed, otherwise a crowd
    // looks like one puppet copied twenty times
    var vary = 0.82 + LV.h(seed, 61) * 0.40;
    var ph = t * sp * vary + seed * 1.7;
    var walking = (pose === 'walk');
    var dancing = (pose === 'dance');
    var breath = Math.sin(t * 1.5 * vary + seed) * 0.6;
    // dancing and clapping follow the song's beat, not their own clock
    var B = LV.B;
    var beatPhase = B ? B.phase : ((t * 1.6) % 1);
    var beatIdx = B ? B.index : Math.floor(t * 1.6);
    var bsw = Math.sin((beatPhase + (seed % 2) * 0.5) * 6.2832);
    var bpulse = B ? B.pulse : Math.pow(1 - beatPhase, 2.4);
    var bounce = walking ? -Math.abs(Math.sin(ph)) * 2.2
               : dancing ? -(0.4 + 0.6 * bpulse) * 3.4 : 0;
    // standing people shift their weight and sway a little
    var sway = (!walking && !dancing) ? Math.sin(t * 0.62 * vary + seed * 2.1) : 0;
    var weight = sway * 1.3;

    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(k, k);
    if (opt.flip) ctx.scale(-1, 1);

    var hipY = -48 + bounce, shY = -78 + bounce + breath * 0.3;
    ctx.translate(weight, 0);
    var skin = opt.skin || P.skin, skinD = LV.shade(skin, -0.2);

    /* ---------- LEGS ---------- */
    var legCol = sex === 'f' ? (opt.lehenga || LEHENGA[Math.floor(LV.h(seed, 5) * LEHENGA.length)]) : (opt.dhoti || P.offwhite);
    var sides = [1, -1];
    for (var si = 0; si < 2; si++) {
      var side = sides[si];
      var lph = ph + (side > 0 ? 0 : Math.PI);
      var thigh, shin;
      if (walking) { thigh = Math.sin(lph) * 0.38; shin = thigh - (0.10 + 0.42 * Math.max(0, Math.cos(lph) + 0.15)); }
      else if (dancing) { thigh = Math.sin((beatPhase + (side > 0 ? 0 : 0.5)) * 6.2832 + seed) * 0.34 + side * 0.12; shin = thigh - 0.2; }
      else { thigh = side * 0.1 + sway * 0.05; shin = side * 0.08 + sway * 0.04; }
      var hx = side * 4, L1 = 24, L2 = 24;
      var kx = hx + Math.sin(thigh) * L1, ky = hipY + Math.cos(thigh) * L1;
      var ax = kx + Math.sin(shin) * L2, ay = ky + Math.cos(shin) * L2;
      var far = (side < 0);
      if (sex === 'm') {
        limb(ctx, hx, hipY, kx, ky, 9, far ? LV.shade(legCol, -0.18) : legCol);
        limb(ctx, kx, ky, ax, ay, 7, far ? LV.shade(legCol, -0.18) : legCol);
        // bare lower leg + foot
        limb(ctx, ax, ay, ax + Math.sin(shin) * 3, Math.min(0, ay + 3), 6.5, far ? skinD : skin);
        ctx.fillStyle = far ? skinD : skin;
        ctx.beginPath(); ctx.ellipse(ax + 2, Math.min(0.5, ay + 4), 5, 2.4, shin * 0.4, 0, 6.2832); ctx.fill();
      } else {
        // feet peek out under the lehenga
        ctx.fillStyle = far ? skinD : skin;
        ctx.beginPath(); ctx.ellipse(ax + 2, Math.min(0.5, ay + 4), 4.4, 2.2, 0, 0, 6.2832); ctx.fill();
      }
    }

    /* ---------- SKIRT (women) ---------- */
    if (sex === 'f') {
      var lg = opt.lehenga || LEHENGA[Math.floor(LV.h(seed, 5) * LEHENGA.length)];
      var flare = 26 + (walking || dancing ? Math.sin(ph * 2) * 2.5 : 0);
      var grad = ctx.createLinearGradient(0, hipY, 0, -2);
      grad.addColorStop(0, lg); grad.addColorStop(1, LV.shade(lg, -0.25));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-9, hipY - 2); ctx.lineTo(9, hipY - 2);
      ctx.quadraticCurveTo(flare * 0.8, -22, flare, -2);
      for (var w = 0; w <= 10; w++) {
        var ux = flare - (w / 10) * flare * 2;
        ctx.lineTo(ux, -2 + Math.sin(w * 1.6 + t * 2.4 + seed) * 1.8);
      }
      ctx.quadraticCurveTo(-flare * 0.8, -22, -9, hipY - 2);
      ctx.closePath(); ctx.fill();
      // gota border
      ctx.strokeStyle = P.goldL; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (var w2 = 0; w2 <= 10; w2++) {
        var ux2 = -flare + (w2 / 10) * flare * 2;
        var uy2 = -2 + Math.sin((10 - w2) * 1.6 + t * 2.4 + seed) * 1.8;
        if (w2 === 0) ctx.moveTo(ux2, uy2); else ctx.lineTo(ux2, uy2);
      }
      ctx.stroke();
      // mirror-work dots
      ctx.fillStyle = 'rgba(255,230,160,0.8)';
      for (var d = 0; d < 7; d++) {
        ctx.beginPath(); ctx.arc(-flare * 0.75 + d * flare * 0.25, -11 + Math.sin(d) * 3, 1.3, 0, 6.2832); ctx.fill();
      }
    }

    /* ---------- TORSO ---------- */
    var topCol = sex === 'f'
      ? (opt.choli || LEHENGA[Math.floor(LV.h(seed, 11) * LEHENGA.length)])
      : (opt.kurta || P.offwhite);
    var lean = walking ? 0.03 + Math.sin(ph * 0.5) * 0.015
             : dancing ? bsw * 0.11
             : Math.sin(t * 0.85 * vary + seed * 1.3) * 0.022;
    var twist = dancing ? bsw * 0.10 : Math.sin(t * 0.55 * vary + seed) * 0.03;
    ctx.save();
    ctx.translate(0, hipY); ctx.rotate(lean); ctx.scale(1 - Math.abs(twist) * 0.22, 1);
    ctx.translate(0, -hipY);
    var tg = ctx.createLinearGradient(-12, 0, 12, 0);
    tg.addColorStop(0, LV.shade(topCol, -0.14)); tg.addColorStop(0.45, topCol); tg.addColorStop(1, LV.shade(topCol, -0.2));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-10, hipY + 2);
    ctx.quadraticCurveTo(-13, shY + 12, -12, shY);
    ctx.lineTo(12, shY);
    ctx.quadraticCurveTo(13, shY + 12, 10, hipY + 2);
    ctx.closePath(); ctx.fill();
    if (sex === 'f') { // midriff
      ctx.fillStyle = skin; ctx.fillRect(-9.2, hipY - 9, 18.4, 9);
    }
    // kamarbandh (men) / kardhani (women)
    ctx.fillStyle = sex === 'm' ? (opt.sash || P.red) : P.goldD;
    ctx.fillRect(-11, hipY - 7, 22, 7);
    ctx.fillStyle = P.goldL; ctx.fillRect(-11, hipY - 7.5, 22, 2);
    if (sex === 'm') { // sash end hanging
      ctx.fillStyle = opt.sash || P.red;
      ctx.beginPath();
      ctx.moveTo(8, hipY - 2);
      ctx.quadraticCurveTo(13 + Math.sin(t * 2 + seed) * 2, hipY + 12, 9, hipY + 22);
      ctx.lineTo(5, hipY + 21); ctx.quadraticCurveTo(8, hipY + 10, 5, hipY - 2);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    /* ---------- HEAD ---------- */
    var hy = shY - 11, hr = 9.2;
    var nod = dancing ? bpulse * 1.6 : Math.sin(t * 1.1 * vary + seed * 2.7) * 0.7;
    var turn = Math.sin(t * 0.45 * vary + seed * 1.9) * 1.6;
    hy += nod;
    ctx.save();
    ctx.translate(turn, 0);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.86, hr, 0, 0, 6.2832); ctx.fill();
    // neck
    limb(ctx, 0, shY + 1, 0, hy + hr * 0.6, 7, skinD);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.86, hr, 0, 0, 6.2832); ctx.fill();
    // ear + eye + brow
    ctx.fillStyle = skinD;
    ctx.beginPath(); ctx.arc(hr * 0.8, hy + 1, 1.7, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#2A1608';
    ctx.beginPath(); ctx.arc(3.2, hy - 1, 1.15, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#2A1608'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(1.6, hy - 4); ctx.lineTo(5, hy - 3.6); ctx.stroke();
    if (sex === 'm') {
      // moustache
      ctx.strokeStyle = '#2A1608'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(1.2, hy + 3.6); ctx.quadraticCurveTo(4.4, hy + 2.6, 6.2, hy + 4.2); ctx.stroke();
      // tilak
      ctx.fillStyle = P.saffron; ctx.fillRect(1.4, hy - 7.4, 2.1, 4.2);
      ctx.fillStyle = P.red; ctx.fillRect(2.1, hy - 7.4, 0.8, 4.2);
      pagdi(ctx, 0, hy - hr * 0.3, hr, opt.pagdiColor || PAGDI[Math.floor(LV.h(seed, 3) * PAGDI.length)], opt.kalgi);
    } else {
      // hair + bun
      ctx.fillStyle = '#1B1008';
      ctx.beginPath(); ctx.ellipse(0, hy - hr * 0.35, hr * 0.93, hr * 0.72, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(-hr * 0.95, hy + 1.5, hr * 0.42, 0, 6.2832); ctx.fill();
      // bindi + maang tika
      ctx.fillStyle = P.red;
      ctx.beginPath(); ctx.arc(2.6, hy - 4.6, 1.3, 0, 6.2832); ctx.fill();
      ctx.fillStyle = P.goldL;
      ctx.beginPath(); ctx.arc(0, hy - hr * 0.95, 1.4, 0, 6.2832); ctx.fill();
      // nath + earring
      ctx.beginPath(); ctx.arc(hr * 0.78, hy + 4.4, 1.5, 0, 6.2832); ctx.fill();
      // odhni over the head, trailing back
      var od = opt.odhni || ODHNI[Math.floor(LV.h(seed, 7) * ODHNI.length)];
      ctx.fillStyle = od; ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.moveTo(-hr * 1.1, hy + 2);
      ctx.quadraticCurveTo(0, hy - hr * 2.0, hr * 1.1, hy + 1);
      ctx.quadraticCurveTo(hr * 0.6, hy + 4, 0, hy - hr * 0.5);
      ctx.quadraticCurveTo(-hr * 0.8, hy + 3, -hr * 1.1, hy + 2);
      ctx.fill();
      var fl2 = Math.sin(t * 2.1 + seed) * 5;
      ctx.beginPath();
      ctx.moveTo(-hr * 1.0, hy + 1);
      ctx.quadraticCurveTo(-hr * 2.4 - fl2, hy + 16, -hr * 1.3 - fl2 * 0.6, hipY - 4);
      ctx.lineTo(-hr * 0.5, hipY - 6);
      ctx.quadraticCurveTo(-hr * 1.0, hy + 14, -hr * 0.4, hy + 3);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();   // end head transform

    /* ---------- ARMS ---------- */
    function arm(side, upA, loA, col) {
      var sx = side * 10, sy = shY + 2, L1 = 18, L2 = 17;
      var ex = sx + Math.sin(upA) * L1, ey = sy + Math.cos(upA) * L1;
      var wx = ex + Math.sin(loA) * L2, wy = ey + Math.cos(loA) * L2;
      var c = side < 0 ? LV.shade(col, -0.18) : col;
      limb(ctx, sx, sy, ex, ey, 7.5, c);
      limb(ctx, ex, ey, wx, wy, 6, side < 0 ? skinD : skin);
      // bangles for women
      if (sex === 'f') {
        for (var b = 0; b < 4; b++) {
          var u = 0.45 + b * 0.14;
          ctx.strokeStyle = b % 2 ? P.goldL : '#E53935'; ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(LV.lerp(ex, wx, u), LV.lerp(ey, wy, u), 3.4, 0, 6.2832); ctx.stroke();
        }
      }
      ctx.fillStyle = side < 0 ? skinD : skin;
      ctx.beginPath(); ctx.arc(wx, wy, 3.4, 0, 6.2832); ctx.fill();
      return { x: wx, y: wy, ex: ex, ey: ey };
    }
    var sleeve = sex === 'f' ? (opt.choli || topCol) : (opt.kurta || P.offwhite);
    var hands = {};
    if (pose === 'namaste') {
      var hb = Math.sin(t * 1.2 + seed) * 0.04;
      hands.r = arm(1, -2.05 + hb, -2.75 + hb, sleeve);
      hands.l = arm(-1, 2.05 - hb, 2.75 - hb, sleeve);
      // joined palms
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.ellipse(0, shY - 6, 4.4, 7.2, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = skinD; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(0, shY - 12.5); ctx.lineTo(0, shY + 0.5); ctx.stroke();
    } else if (pose === 'carryHead') {
      hands.r = arm(1, -2.5, -3.05, sleeve);
      hands.l = arm(-1, 2.6, 3.0, sleeve);
      LV.drawKalash(ctx, 0, hy - hr * 1.45, 7.0, t, seed);
    } else if (pose === 'holdPole') {
      hands.r = arm(1, -1.15, -1.6, sleeve);
      hands.l = arm(-1, 0.75, 0.3, sleeve);
    } else if (pose === 'aarti') {
      hands.l = arm(-1, 0.6, 0.2, sleeve);
      hands.r = arm(1, -1.2 + Math.sin(t * 2.2) * 0.5, -1.5 + Math.cos(t * 2.2) * 0.5, sleeve);
    } else if (pose === 'dance') {
      var dd = bsw;
      hands.r = arm(1, -2.3 + dd * 0.55, -2.7 + dd * 0.65, sleeve);
      hands.l = arm(-1, 2.3 - dd * 0.45, 2.7 - dd * 0.55, sleeve);
    } else if (pose === 'clap') {
      // hands meet ON the beat and spring apart after it
      var cl = 0.26 * (1 - bpulse);
      hands.r = arm(1, -1.55 - cl, -2.3 - cl, sleeve);
      hands.l = arm(-1, 1.55 + cl, 2.3 + cl, sleeve);
    } else if (pose === 'walk') {
      var aw = Math.sin(ph) * 0.42;
      hands.r = arm(1, -0.1 - aw, -0.35 - aw * 1.4, sleeve);
      hands.l = arm(-1, 0.1 - aw, 0.35 - aw * 1.4, sleeve);
    } else {
      var idl = Math.sin(t * 1.1 * vary + seed) * 0.06 + sway * 0.03;
      hands.r = arm(1, -0.14 + idl, -0.3 + idl, sleeve);
      hands.l = arm(-1, 0.14 - idl, 0.3 - idl, sleeve);
    }

    ctx.restore();
    // report hand position in screen space for props
    return { hand: hands.r ? { x: x + hands.r.x * k * (opt.flip ? -1 : 1), y: groundY + hands.r.y * k } : null,
             headTop: groundY + (hy - hr * 1.5) * k, k: k };
  };

  /* ---- pilgrim carrying a neja (flag staff) ---- */
  LV.drawFlagBearer = function (ctx, x, groundY, h, t, opt) {
    opt = opt || {};
    LV.drawHuman(ctx, x, groundY, h, t, Object.assign({ pose: 'walk', sex: 'm' }, opt));
    var k = h / 100;
    LV.drawFlag(ctx, x + 11 * k, groundY, 11 * k, t, opt.seed || 1,
      { poleLen: 8.6, w: 1.9, h: 1.0, color: opt.flagColor || P.saffron, color2: opt.flagColor2 || P.red });
  };

  /* ---- devotee carrying the offered cloth horse (kapde ka ghoda) ---- */
  LV.drawClothHorseCarrier = function (ctx, x, groundY, h, t, opt) {
    opt = opt || {};
    LV.drawHuman(ctx, x, groundY, h, t, Object.assign({ pose: 'walk', sex: 'm' }, opt));
    var k = h / 100;
    ctx.save();
    ctx.translate(x, groundY - h * 1.02 - Math.abs(Math.sin(t * 2.3 + (opt.seed || 1) * 1.7)) * 2 * k);
    ctx.scale(k * 0.42, k * 0.42);
    LV.drawClothHorse(ctx, 0, 0, 1, t, opt.seed || 1);
    ctx.restore();
  };

  /* ---- small votive cloth horse. Origin (x,y) is where its FEET rest. ---- */
  LV.drawClothHorse = function (ctx, x, y, s, t, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * 26, s * 26);
    ctx.translate(0, -1.62);                 // lift so the hooves sit on y=0
    var body = '#FFF6E4', shade = '#E8DAC0', trim = P.red;
    // legs first, behind the body (stiff - it is a cloth toy on sticks)
    ctx.strokeStyle = shade; ctx.lineWidth = 0.2; ctx.lineCap = 'round';
    [[-0.62, 0.04], [0.68, -0.04]].forEach(function (L) {
      ctx.beginPath(); ctx.moveTo(L[0], 0.38); ctx.lineTo(L[0] + L[1], 1.6); ctx.stroke();
    });
    ctx.strokeStyle = body; ctx.lineWidth = 0.22;
    [[-0.42, 0.04], [0.46, -0.04]].forEach(function (L) {
      ctx.beginPath(); ctx.moveTo(L[0], 0.38); ctx.lineTo(L[0] + L[1], 1.62); ctx.stroke();
    });
    // tail
    ctx.strokeStyle = trim; ctx.lineWidth = 0.09;
    for (var k2 = 0; k2 < 6; k2++) {
      var w = Math.sin(t * 2.6 + k2 * 0.7 + (seed || 0)) * 0.1;
      ctx.beginPath(); ctx.moveTo(-0.92, -0.2);
      ctx.quadraticCurveTo(-1.25 + w, 0.12 + k2 * 0.05, -1.12 + w * 1.4, 0.62 + k2 * 0.07);
      ctx.stroke();
    }
    // barrel body
    var bg = ctx.createLinearGradient(0, -0.6, 0, 0.5);
    bg.addColorStop(0, body); bg.addColorStop(1, shade);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, 0, 1.0, 0.56, 0, 0, 6.2832); ctx.fill();
    // neck
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0.42, -0.34); ctx.quadraticCurveTo(0.88, -0.95, 1.02, -1.42);
    ctx.lineTo(1.44, -1.3); ctx.quadraticCurveTo(1.2, -0.72, 1.0, -0.14);
    ctx.closePath(); ctx.fill();
    // head + muzzle
    ctx.beginPath(); ctx.ellipse(1.22, -1.5, 0.42, 0.24, -0.45, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1.5, -1.68, 0.2, 0.15, -0.45, 0, 6.2832); ctx.fill();
    // ears
    ctx.beginPath(); ctx.moveTo(0.98, -1.72); ctx.lineTo(0.98, -2.04); ctx.lineTo(1.18, -1.78); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1.2, -1.76); ctx.lineTo(1.26, -2.06); ctx.lineTo(1.4, -1.8); ctx.fill();
    // eye
    ctx.fillStyle = '#3A2410';
    ctx.beginPath(); ctx.arc(1.26, -1.58, 0.07, 0, 6.2832); ctx.fill();
    // embroidered trim, mirror dots, saddle patch
    ctx.strokeStyle = trim; ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.ellipse(0, 0, 1.0, 0.56, 0, 0, 6.2832); ctx.stroke();
    ctx.fillStyle = P.saffron;
    ctx.beginPath(); ctx.ellipse(-0.1, -0.2, 0.44, 0.26, -0.12, 0, 6.2832); ctx.fill();
    ctx.fillStyle = P.marigold;
    for (var i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(-0.72 + i * 0.3, 0.24 + Math.sin(i * 1.4) * 0.1, 0.075, 0, 6.2832); ctx.fill();
    }
    // mane tassels
    ctx.strokeStyle = trim; ctx.lineWidth = 0.08;
    for (var m = 0; m < 5; m++) {
      var mw = Math.sin(t * 3 + m + (seed || 0)) * 0.05;
      ctx.beginPath(); ctx.moveTo(0.62 + m * 0.1, -0.6 - m * 0.18);
      ctx.lineTo(0.46 + m * 0.1 + mw, -0.4 - m * 0.18); ctx.stroke();
    }
    // bridle
    ctx.strokeStyle = P.marigold; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(1.0, -1.6); ctx.lineTo(1.34, -1.44); ctx.stroke();
    ctx.restore();
  };

  /* =========================================================
     Lila - Baba Ramdev Ji's white horse, galloping
     ========================================================= */
  LV.drawHorse = function (ctx, x, groundY, h, t, opt) {
    opt = opt || {};
    var k = h / 100, seed = opt.seed || 0;
    var gallop = opt.gallop !== false;
    var g = t * (opt.speed || 3.1) + seed;
    var bodyBob = gallop ? -Math.abs(Math.sin(g * 2)) * 4 : 0;
    ctx.save(); ctx.translate(x, groundY); ctx.scale(k, k);
    if (opt.flip) ctx.scale(-1, 1);
    ctx.translate(0, bodyBob);

    var white = '#FFFFFF', shA = '#E6E2D8', shB = '#CFC9BC';
    function leg(hipx, hipy, phase, front) {
      var up = Math.sin(phase) * (gallop ? 0.85 : 0.1) + (front ? 0.1 : -0.1);
      var lo = up - (0.3 + (gallop ? 0.75 * Math.max(0, Math.cos(phase) + 0.3) : 0.1));
      var L1 = 23, L2 = 20, L3 = 9;
      var kx = hipx + Math.sin(up) * L1, ky = hipy + Math.cos(up) * L1;
      var fx = kx + Math.sin(lo) * L2, fy = ky + Math.cos(lo) * L2;
      var hx = fx + Math.sin(lo * 0.4) * L3, hy2 = fy + Math.cos(lo * 0.4) * L3;
      ctx.strokeStyle = front ? white : shA; ctx.lineCap = 'round';
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(hipx, hipy); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.lineWidth = 4.5; ctx.strokeStyle = front ? shA : shB;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(hx, hy2); ctx.stroke();
      // hoof
      ctx.fillStyle = '#4A3A2A';
      ctx.beginPath(); ctx.ellipse(hx, hy2 + 1, 4, 2.6, 0, 0, 6.2832); ctx.fill();
      return { x: hx, y: hy2 };
    }
    // far legs first
    leg(-26, -54, g + Math.PI * 0.95, false);
    leg(26, -56, g + Math.PI * 0.15, false);

    // body
    var bg = ctx.createLinearGradient(0, -78, 0, -40);
    bg.addColorStop(0, white); bg.addColorStop(1, shA);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-34, -56);
    ctx.quadraticCurveTo(-36, -80, -6, -82);
    ctx.quadraticCurveTo(22, -84, 34, -74);
    ctx.quadraticCurveTo(42, -66, 34, -50);
    ctx.quadraticCurveTo(10, -42, -16, -46);
    ctx.quadraticCurveTo(-32, -48, -34, -56);
    ctx.closePath(); ctx.fill();

    // neck + head - a horse's neck is short and thick, angled forward,
    // with the head hanging DOWN from the poll. Getting this wrong makes
    // the animal read as a giraffe.
    var hn = Math.sin(g * 2) * 0.05;
    ctx.save();
    ctx.translate(26, -78); ctx.rotate(hn);
    var ng = ctx.createLinearGradient(0, -26, 16, 4);
    ng.addColorStop(0, white); ng.addColorStop(1, shA);
    ctx.fillStyle = ng;
    // neck: wide at the shoulder, narrowing to the poll
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.quadraticCurveTo(6, -6, 19, -23);      // crest (top line)
    ctx.lineTo(29, -19);
    ctx.quadraticCurveTo(20, -4, 12, 10);      // throat (under line)
    ctx.closePath(); ctx.fill();
    // head: from the poll, slanting down and forward
    ctx.save();
    ctx.translate(24, -21); ctx.rotate(0.62);
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.quadraticCurveTo(10, -7.5, 21, -4.5);  // forehead to nose
    ctx.quadraticCurveTo(24, -1, 20, 3);       // muzzle
    ctx.quadraticCurveTo(9, 5.5, -5, 6);       // jaw / cheek
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shA;
    ctx.beginPath(); ctx.ellipse(19, -0.6, 4.2, 3.4, 0, 0, 6.2832); ctx.fill();
    // ears
    ctx.fillStyle = white;
    ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(-7.5, -13); ctx.lineTo(-0.5, -6.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.5, -6.5); ctx.lineTo(-1.5, -14); ctx.lineTo(4.5, -7); ctx.closePath(); ctx.fill();
    // eye + nostril
    ctx.fillStyle = '#2A1608';
    ctx.beginPath(); ctx.ellipse(1.5, -2.2, 1.7, 1.4, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(19.5, 0.4, 1.2, 0.9, 0.3, 0, 6.2832); ctx.fill();
    // a quiet bridle: cheek strap and noseband only
    ctx.strokeStyle = 'rgba(178,30,30,0.9)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-3, -4.5); ctx.lineTo(2, 4.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, -5.2); ctx.lineTo(14.5, 3.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -3.8); ctx.lineTo(14, -5.0); ctx.stroke();
    ctx.fillStyle = P.goldL;
    ctx.beginPath(); ctx.arc(14.6, -0.7, 1.4, 0, 6.2832); ctx.fill();
    ctx.restore();

    // mane along the crest of the neck, streaming back
    for (var m = 0; m < 11; m++) {
      var u = m / 10;
      var mx = LV.lerp(-6, 22, u), my = LV.lerp(3, -23, u);
      var w2 = Math.sin(t * 6 + m * 0.75 + seed) * 3.2 * (gallop ? 1 : 0.3);
      ctx.strokeStyle = m % 2 ? '#F4EFE3' : '#DCD5C5';
      ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx, my);
      ctx.quadraticCurveTo(mx - 7 + w2, my + 4, mx - 12 + w2 * 1.5, my + 11);
      ctx.stroke();
    }
    ctx.restore();

    // tail - a few long flowing strands
    ctx.save(); ctx.translate(-34, -72);
    for (var st = 0; st < 5; st++) {
      var sw = Math.sin(t * 4.2 + st * 0.8 + seed) * 9;
      var spread = (st - 2) * 2.4;
      ctx.strokeStyle = st % 2 ? '#F6F2E7' : '#E0DACB';
      ctx.lineWidth = 5.5 - st * 0.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-9 + spread * 0.4, 8,
                        -14 - sw * 0.5 + spread, 20,
                        -10 - sw + spread * 1.4, 34);
      ctx.stroke();
    }
    ctx.restore();

    // red-and-gold saddle cloth (jhul)
    ctx.save();
    var sgr = ctx.createLinearGradient(-20, -80, -20, -44);
    sgr.addColorStop(0, '#D32F2F'); sgr.addColorStop(1, '#8E1537');
    ctx.fillStyle = sgr;
    ctx.beginPath();
    ctx.moveTo(-20, -78); ctx.lineTo(14, -80); ctx.lineTo(18, -48);
    for (var z = 0; z <= 6; z++) {
      ctx.lineTo(18 - z * 6.3, -46 + Math.sin(z * 1.4 + t * 3) * 2.2 + (z % 2 ? 4 : 0));
    }
    ctx.lineTo(-22, -50); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = P.goldL;
    for (var q = 0; q < 5; q++) {
      ctx.beginPath(); ctx.arc(-14 + q * 7.5, -62 + Math.sin(q) * 3, 2.1, 0, 6.2832); ctx.fill();
    }
    ctx.restore();

    // marigold garland hanging at the base of the neck
    ctx.save();
    for (var fg = 0; fg <= 13; fg++) {
      var uu = fg / 13;
      var fx2 = LV.lerp(20, 42, uu);
      var fy2 = -84 + uu * 10 + Math.sin(uu * Math.PI) * 15
        + Math.sin(t * 3.4 + uu * 3) * 1.4;
      ctx.fillStyle = fg % 2 ? P.marigold : P.saffron;
      ctx.beginPath(); ctx.arc(fx2, fy2, 3.2, 0, 6.2832); ctx.fill();
    }
    ctx.restore();

    // near legs
    leg(-26, -54, g, false);
    leg(26, -56, g + Math.PI * 1.1, true);
    ctx.restore();
    return { saddle: { x: x + (opt.flip ? 2 : -2) * k, y: groundY + (-80 + bodyBob) * k }, k: k };
  };

  /* ---- a figure seated on horseback, seen from the side ----
     Origin (x, y) is the seat. Height h is the rider's full height. ---- */
  LV.drawSeatedRider = function (ctx, x, y, h, t, opt) {
    opt = opt || {};
    var k = h / 100, seed = opt.seed || 0;
    var sway = Math.sin(t * (opt.bob || 6.2) + seed) * 1.1;
    var skin = opt.skin || P.skin, skinD = LV.shade(skin, -0.2);
    var coat = opt.coat || '#FFF8EA', sash = opt.sash || '#C2181B';
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (opt.flip) ctx.scale(-1, 1);
    ctx.translate(0, sway * 0.3);

    function lb(x0, y0, x1, y1, w, col) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    // far leg, just visible behind the flank
    lb(-2, -2, 13, 4, 9, LV.shade(coat, -0.22));
    lb(13, 4, 15, 24, 7, LV.shade(coat, -0.22));

    // torso: a Rajput angarkha, slightly leaning into the gallop
    ctx.save(); ctx.rotate(-0.10);
    var tg = ctx.createLinearGradient(-11, 0, 11, 0);
    tg.addColorStop(0, LV.shade(coat, -0.14)); tg.addColorStop(0.45, coat);
    tg.addColorStop(1, LV.shade(coat, -0.2));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-11, 4);
    ctx.quadraticCurveTo(-14, -22, -11, -40);
    ctx.lineTo(11, -40);
    ctx.quadraticCurveTo(14, -20, 12, 4);
    ctx.closePath(); ctx.fill();
    // angarkha tie and skirt flare
    ctx.strokeStyle = LV.shade(coat, -0.3); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(2, -38); ctx.quadraticCurveTo(-4, -22, 1, -4); ctx.stroke();
    ctx.fillStyle = sash; ctx.fillRect(-12, -6, 24, 8);
    ctx.fillStyle = P.goldL; ctx.fillRect(-12, -7, 24, 2);
    // sash tail flying behind
    ctx.fillStyle = sash;
    ctx.beginPath();
    ctx.moveTo(-10, -3);
    ctx.quadraticCurveTo(-26 - sway, 4, -34 - sway * 2, 16);
    ctx.lineTo(-27 - sway * 2, 17);
    ctx.quadraticCurveTo(-20 - sway, 4, -7, 2);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // near leg, bent over the flank into the stirrup
    lb(0, -4, 18, 3, 10, coat);
    lb(18, 3, 20, 25, 8, coat);
    ctx.fillStyle = '#6B4226';
    ctx.beginPath(); ctx.ellipse(21, 28, 6, 3, 0.1, 0, 6.2832); ctx.fill();

    // head
    var hy = -54, hr = 9;
    lb(0, -40, 1, hy + hr * 0.6, 7, skinD);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(1, hy, hr * 0.86, hr, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = skinD;
    ctx.beginPath(); ctx.arc(1 - hr * 0.8, hy + 1, 1.7, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#2A1608';
    ctx.beginPath(); ctx.arc(5, hy - 1, 1.2, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#2A1608'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(3, hy - 4.2); ctx.lineTo(6.6, hy - 3.8); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(3, hy + 3.6); ctx.quadraticCurveTo(6.2, hy + 2.6, 8, hy + 4.2); ctx.stroke();
    ctx.fillStyle = P.saffron; ctx.fillRect(3.2, hy - 7.4, 2.1, 4.2);
    ctx.fillStyle = P.red; ctx.fillRect(3.9, hy - 7.4, 0.8, 4.2);
    // saffron pagdi with a kalgi
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? P.saffron : LV.shade(P.saffron, -0.16);
      ctx.beginPath();
      ctx.ellipse(1 + (i - 2) * 0.9, hy - hr * 0.85 - i * hr * 0.26,
        hr * (1.36 - i * 0.11), hr * 0.3, (i - 2) * 0.1, 0, 6.2832);
      ctx.fill();
    }
    ctx.fillStyle = LV.shade(P.saffron, -0.1);
    ctx.beginPath();
    ctx.moveTo(1 - hr * 1.2, hy - hr * 0.9);
    ctx.quadraticCurveTo(1 - hr * 2.3, hy - 0.2, 1 - hr * 1.6, hy + hr * 1.1 + sway);
    ctx.quadraticCurveTo(1 - hr * 1.1, hy, 1 - hr, hy - hr * 0.7);
    ctx.fill();
    ctx.strokeStyle = P.goldL; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(3, hy - hr * 2.0);
    ctx.quadraticCurveTo(9, hy - hr * 3.0, 3.5, hy - hr * 3.5); ctx.stroke();
    ctx.fillStyle = P.goldL;
    ctx.beginPath(); ctx.arc(3.5, hy - hr * 3.6, 2, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(2.6, hy - hr * 2.05, 1.7, 0, 6.2832); ctx.fill();

    // arms: right hand raised on the neja, left low on the rein
    var rise = Math.sin(t * 1.4 + seed) * 1.6;
    lb(2, -38, 15, -30 + rise, 7.5, coat);
    lb(15, -30 + rise, 23, -40 + rise, 6, skin);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(23, -40 + rise, 3.4, 0, 6.2832); ctx.fill();
    lb(-2, -37, -12, -26, 7.5, LV.shade(coat, -0.12));
    lb(-12, -26, 2, -18, 6, skinD);
    ctx.fillStyle = skinD;
    ctx.beginPath(); ctx.arc(2, -18, 3.2, 0, 6.2832); ctx.fill();
    ctx.restore();
    return { hand: { x: x + 23 * k * (opt.flip ? -1 : 1), y: y + (-40 + rise) * k }, k: k };
  };

  /* =========================================================
     Baba Ramdev Ji on Lila - respectful, with golden halo
     ========================================================= */
  LV.drawBabaOnHorse = function (ctx, x, groundY, h, t, opt) {
    opt = opt || {};
    var res = LV.drawHorse(ctx, x, groundY, h, t, opt);
    var k = res.k;
    var g = t * (opt.speed || 3.1) + (opt.seed || 0);
    var bob = -Math.abs(Math.sin(g * 2)) * 4;
    var sx = x - 2 * k, sy = groundY + (-80 + bob) * k;
    var fh = h * 0.78;                      // rider height
    var fk = fh / 100;
    ctx.save();
    // halo behind the head
    var headY = sy - fh * 0.80;
    var hg = ctx.createRadialGradient(sx + 2 * k, headY, fh * 0.03, sx + 2 * k, headY, fh * 0.34);
    hg.addColorStop(0, 'rgba(255,226,140,0.95)');
    hg.addColorStop(0.45, 'rgba(255,196,70,0.55)');
    hg.addColorStop(1, 'rgba(255,180,40,0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(sx + 2 * k, headY, fh * 0.34, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,110,' + (0.5 + 0.2 * Math.sin(t * 1.7)).toFixed(3) + ')';
    ctx.lineWidth = 2.4 * fk;
    ctx.beginPath(); ctx.arc(sx + 2 * k, headY, fh * 0.26, 0, 6.2832); ctx.stroke();
    ctx.restore();

    // the rider himself
    var rid = LV.drawSeatedRider(ctx, sx + 1 * k, sy + fh * 0.06, fh, t, {
      seed: (opt.seed || 0) + 4, coat: '#FFF8EA', sash: '#C2181B', bob: 6.4
    });

    // neja with saffron flag in his hand
    LV.drawFlag(ctx, rid.hand.x, rid.hand.y + fh * 0.19, 11 * fk, t, (opt.seed || 0) + 2,
      { poleLen: 5.0, w: 2.4, h: 1.25, color: P.saffron, color2: P.saffronD, poleColor: '#8A5A2B' });
    return res;
  };

  /* ---- musicians: dholak, manjira, harmonium ---- */
  LV.drawMusician = function (ctx, x, groundY, h, t, kind, opt) {
    opt = opt || {};
    var k = h / 100, seed = opt.seed || 0;
    var beat = Math.abs(Math.sin(t * 3.6 + seed));
    LV.drawHuman(ctx, x, groundY, h * 0.78, t, Object.assign({
      sex: 'm', pose: kind === 'manjira' ? 'clap' : 'stand', seed: seed + 1
    }, opt));
    ctx.save();
    if (kind === 'dholak') {
      ctx.translate(x, groundY - h * 0.33);
      ctx.scale(k, k);
      var gd = ctx.createLinearGradient(-22, 0, 22, 0);
      gd.addColorStop(0, '#8A4A22'); gd.addColorStop(0.5, '#B5693A'); gd.addColorStop(1, '#7A3F1C');
      ctx.fillStyle = gd;
      ctx.beginPath(); ctx.moveTo(-22, -11); ctx.quadraticCurveTo(0, -16, 22, -11);
      ctx.lineTo(22, 11); ctx.quadraticCurveTo(0, 16, -22, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F2E3C4';
      ctx.beginPath(); ctx.ellipse(-22, 0, 5, 11.5, 0, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(22, 0, 5, 11.5, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = P.red; ctx.lineWidth = 1.6;
      for (var r = 0; r < 7; r++) {
        ctx.beginPath(); ctx.moveTo(-20, -11 + r * 3.6); ctx.lineTo(20, -11 + r * 3.6); ctx.stroke();
      }
      // hands striking
      ctx.fillStyle = P.skin;
      ctx.beginPath(); ctx.arc(-24, -8 - beat * 7, 5, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.arc(24, -8 - (1 - beat) * 7, 5, 0, 6.2832); ctx.fill();
    } else if (kind === 'manjira') {
      ctx.translate(x, groundY - h * 0.52); ctx.scale(k, k);
      var sep = 3 + beat * 7;
      ctx.fillStyle = P.goldL;
      ctx.beginPath(); ctx.ellipse(-sep, 0, 4.5, 5.5, 0.2, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.ellipse(sep, 0, 4.5, 5.5, -0.2, 0, 6.2832); ctx.fill();
      if (beat > 0.9) {
        ctx.strokeStyle = 'rgba(255,230,150,0.7)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 10 + (beat - 0.9) * 60, 0, 6.2832); ctx.stroke();
      }
    } else { // harmonium
      ctx.translate(x, groundY - h * 0.22); ctx.scale(k, k);
      ctx.fillStyle = '#7A3F1C'; ctx.fillRect(-26, -14, 52, 22);
      ctx.fillStyle = '#5C2E12'; ctx.fillRect(-26, -18, 52, 5);
      ctx.fillStyle = '#FBF4E4'; ctx.fillRect(-22, -12, 44, 7);
      ctx.fillStyle = '#2A1608';
      for (var kk = 0; kk < 11; kk++) {
        if (kk % 3 !== 2) ctx.fillRect(-20 + kk * 4, -12, 1.8, 4.4);
      }
      ctx.fillStyle = P.goldL; ctx.fillRect(-24, -2, 48, 1.6);
      ctx.fillStyle = P.skin;
      ctx.beginPath(); ctx.arc(-6 + beat * 10, -14, 4.4, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
