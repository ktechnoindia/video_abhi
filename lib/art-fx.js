/* Continuous-motion effects so a scene never looks frozen. */
(function (global) {
  'use strict';
  var LV = global.LV, P = LV.P;

  /* falling marigold / rose petals */
  LV.drawPetals = function (ctx, W, H, t, n, opt) {
    opt = opt || {}; n = n || 40;
    var cols = opt.colors || [P.marigold, P.saffron, '#FFD24A', '#E8491B', '#FF8A4C'];
    for (var i = 0; i < n; i++) {
      var sp = 28 + LV.h(i, 21) * 55;
      var x = ((LV.h(i, 22) * W) + Math.sin(t * (0.5 + LV.h(i, 23)) + i) * 70 + W) % W;
      var y = ((t * sp + LV.h(i, 24) * (H + 200)) % (H + 160)) - 80;
      var r = (5 + LV.h(i, 25) * 8) * (1 + (LV.B ? LV.B.down * 0.12 : 0));
      var rot = t * (1 + LV.h(i, 26) * 2.5) + i + (LV.B ? LV.B.pulse * 0.25 : 0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.globalAlpha = (opt.alpha || 0.92) * (0.6 + 0.4 * Math.abs(Math.cos(rot)));
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.52, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(160,70,10,0.35)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  };

  /* blowing desert dust */
  LV.drawDust = function (ctx, W, H, t, n, yTop, opt) {
    opt = opt || {}; n = n || 70; yTop = yTop === undefined ? H * 0.55 : yTop;
    for (var i = 0; i < n; i++) {
      var sp = 40 + LV.h(i, 31) * 150;
      var x = ((LV.h(i, 32) * W + t * sp) % (W + 200)) - 100;
      var y = yTop + LV.h(i, 33) * (H - yTop) + Math.sin(t * 2 + i) * 6;
      var r = 1.2 + LV.h(i, 34) * 3.4;
      ctx.globalAlpha = (0.10 + LV.h(i, 35) * 0.22) * (opt.alpha || 1);
      ctx.fillStyle = opt.color || '#F0D6A8';
      ctx.beginPath(); ctx.ellipse(x, y, r * 2.4, r, 0, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* rising dhoop / incense smoke */
  LV.drawSmoke = function (ctx, x, y, t, h, seed, opt) {
    opt = opt || {}; seed = seed || 0;
    var n = opt.n || 18;
    for (var i = 0; i < n; i++) {
      var life = ((t * 0.28 + LV.h(i, 41 + seed)) % 1);
      var yy = y - life * h;
      var sway = Math.sin(life * 5.2 + t * 1.2 + seed + i) * (12 + life * 34);
      var r = (6 + life * 30) * (opt.scale || 1);
      ctx.globalAlpha = (1 - life) * (opt.alpha || 0.22);
      ctx.fillStyle = opt.color || '#E8DCC6';
      ctx.beginPath(); ctx.arc(x + sway, yy, r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* water surface with moving ripples + reflection band */
  LV.drawWater = function (ctx, W, t, y0, y1, opt) {
    opt = opt || {};
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, opt.c0 || '#7FB2C9');
    g.addColorStop(0.5, opt.c1 || '#4F8AA6');
    g.addColorStop(1, opt.c2 || '#2E5F78');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
    // sun / sky glint
    ctx.save();
    for (var i = 0; i < 26; i++) {
      var u = i / 25;
      var y = LV.lerp(y0 + 2, y1 - 2, u);
      var amp = 30 + u * 150;
      var phase = t * (1.1 + u * 1.6) + i;
      var w = amp * (0.5 + 0.5 * Math.sin(phase));
      ctx.globalAlpha = (0.30 - u * 0.2) * (opt.glint === undefined ? 1 : opt.glint);
      ctx.fillStyle = opt.glintColor || '#FFE3A8';
      var cx = (opt.glintX === undefined ? W * 0.5 : opt.glintX) + Math.sin(phase * 0.7) * 26;
      ctx.beginPath();
      ctx.ellipse(cx, y, w, 1.6 + u * 1.4, 0, 0, 6.2832); ctx.fill();
    }
    // ripple lines
    for (var k = 0; k < 16; k++) {
      var uu = k / 15;
      var yy = LV.lerp(y0 + 4, y1 - 4, uu);
      ctx.globalAlpha = 0.16 + uu * 0.1;
      ctx.strokeStyle = '#DFF1FA'; ctx.lineWidth = 1 + uu * 1.4;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 14) {
        var yv = yy + Math.sin((x * 0.013) + t * (1.4 + uu * 2.2) + k) * (1.2 + uu * 3.4);
        if (x === 0) ctx.moveTo(x, yv); else ctx.lineTo(x, yv);
      }
      ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  };

  /* expanding ring ripples where something touched the water */
  LV.drawRipples = function (ctx, x, y, t, n, opt) {
    opt = opt || {}; n = n || 4;
    for (var i = 0; i < n; i++) {
      var life = ((t * 0.5 + i / n) % 1);
      ctx.globalAlpha = (1 - life) * (opt.alpha || 0.4);
      ctx.strokeStyle = opt.color || '#EAF6FF'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, life * (opt.r || 120), life * (opt.r || 120) * 0.26, 0, 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  /* a crowd of small devotees, cheap to draw, many figures */
  LV.drawCrowd = function (ctx, W, H, t, baseY, rows, perRow, opt) {
    opt = opt || {};
    for (var r = 0; r < rows; r++) {
      var u = r / Math.max(1, rows - 1);
      var y = baseY + u * (opt.depth || 90);
      var hgt = (opt.h0 || 70) + u * (opt.dh || 55);
      for (var i = 0; i < perRow; i++) {
        var sd = r * 97 + i * 13 + 1;
        var x = (i + 0.5) * (W / perRow) + (LV.h(sd, 51) - 0.5) * (W / perRow) * 0.8;
        var sex = LV.h(sd, 52) > 0.5 ? 'f' : 'm';
        var poses = opt.poses || ['namaste', 'namaste', 'stand', 'clap'];
        var pose = poses[Math.floor(LV.h(sd, 53) * poses.length)];
        ctx.globalAlpha = opt.fade ? (0.55 + u * 0.45) : 1;
        LV.drawHuman(ctx, x, y, hgt, t, { sex: sex, pose: pose, seed: sd, speed: 2 + LV.h(sd, 54) });
      }
    }
    ctx.globalAlpha = 1;
  };

  /* warm vignette so lyric text always reads */
  LV.vignette = function (ctx, W, H, strength) {
    var s = strength === undefined ? 0.34 : strength;
    var g = ctx.createRadialGradient(W / 2, H * 0.44, Math.min(W, H) * 0.32, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(40,14,2,' + s + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };

  /* gentle light-shaft god-rays */
  LV.godRays = function (ctx, W, H, t, x, y, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y); ctx.rotate((opt.rot || 0) + Math.sin(t * 0.08) * 0.02);
    var n = opt.n || 9;
    for (var i = 0; i < n; i++) {
      var a = -1.5708 + (i - (n - 1) / 2) * 0.17;
      var len = Math.max(W, H) * 1.3;
      ctx.globalAlpha = 0.045 + 0.03 * Math.sin(t * 0.6 + i * 1.3);
      ctx.fillStyle = opt.color || '#FFE6AE';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.05) * len, -Math.sin(a - 0.05) * len * -1);
      ctx.lineTo(Math.cos(a + 0.05) * len, -Math.sin(a + 0.05) * len * -1);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  };

  /* a phad-painting style decorative border */
  LV.phadBorder = function (ctx, W, H, t, opt) {
    opt = opt || {};
    var b = opt.w || Math.max(10, Math.min(W, H) * 0.018);
    ctx.save();
    ctx.fillStyle = opt.color || '#B91C1C';
    ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b);
    ctx.fillRect(0, 0, b, H); ctx.fillRect(W - b, 0, b, H);
    ctx.fillStyle = P.goldL;
    for (var x = 0; x < W; x += b * 2) {
      ctx.fillRect(x, b * 0.32, b * 0.9, b * 0.36);
      ctx.fillRect(x + b, H - b * 0.68, b * 0.9, b * 0.36);
    }
    for (var y = 0; y < H; y += b * 2) {
      ctx.fillRect(b * 0.32, y, b * 0.36, b * 0.9);
      ctx.fillRect(W - b * 0.68, y + b, b * 0.36, b * 0.9);
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---- a near, out-of-focus layer ----
   Big soft marigold motes drifting close to the camera. They move
   against the camera pan, which is what reads to the eye as depth. */
(function (global) {
  'use strict';
  var LV = global.LV, P = LV.P;
  LV.foreground = function (ctx, W, H, t, cam, seedBase) {
    var n = 7;
    var sb = (seedBase || 0) * 13;
    var px = cam ? -cam.x * W * 2.2 : 0;
    var py = cam ? -cam.y * H * 2.2 : 0;
    var pulse = LV.B ? LV.B.pulse : 0;
    ctx.save();
    for (var i = 0; i < n; i++) {
      var sp = 0.010 + LV.h(i + sb, 201) * 0.022;
      var u = ((t * sp + LV.h(i + sb, 202)) % 1.25) - 0.125;
      var x = u * W * 1.1 + px * (0.6 + LV.h(i + sb, 203));
      var y = H * (0.12 + LV.h(i + sb, 204) * 0.82)
            + Math.sin(t * (0.25 + LV.h(i + sb, 205) * 0.4) + i) * H * 0.045 + py;
      var r = (H * 0.022) * (0.6 + LV.h(i + sb, 206) * 1.5) * (1 + pulse * 0.06);
      var col = i % 3 === 0 ? '255,210,120' : (i % 3 === 1 ? '255,160,70' : '255,235,180');
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + col + ',0.20)');
      g.addColorStop(0.55, 'rgba(' + col + ',0.09)');
      g.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
