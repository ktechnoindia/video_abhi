/* ============================================================
   Mood backgrounds - for songs that are not about a deity.

   A mood scene is a gradient sky plus a list of layers (bokeh, rain,
   petals, a full moon, waves, neon, confetti...). A theme describes
   its scenes as data and this file draws them, so a new look is a few
   lines of settings rather than a new drawing.

   Same rules as the rest of the art: nothing uses Math.random(), so
   frame N always looks the same, and every soft glow is drawn once into
   a small sprite and reused - blurring on every frame is what once made
   one scene take two seconds a frame.
   ============================================================ */
(function (global) {
  'use strict';
  var LV = global.LV = global.LV || {};
  var TAU = Math.PI * 2;

  function h(i, s) { return LV.h(i, s); }
  function wrap(v, a) { v = v % a; return v < 0 ? v + a : v; }

  function rgba(hex, a) {
    var c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var n = parseInt(c, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  LV.rgba = rgba;

  /* ---------- sprites: soft round glows, drawn once ---------- */
  var SPR = {};
  function glowSprite(color, hard) {
    var key = color + '|' + (hard || 0);
    if (SPR[key]) return SPR[key];
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (hard) {         // a bokeh disc: flat middle, soft rim
      gr.addColorStop(0, rgba(color, 0.55));
      gr.addColorStop(0.72, rgba(color, 0.50));
      gr.addColorStop(0.86, rgba(color, 0.72));
      gr.addColorStop(1, rgba(color, 0));
    } else {            // a glow: bright middle fading out
      gr.addColorStop(0, rgba(color, 1));
      gr.addColorStop(0.35, rgba(color, 0.45));
      gr.addColorStop(1, rgba(color, 0));
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    SPR[key] = c;
    return c;
  }

  var GRAIN = null;
  function grainTile() {
    if (GRAIN) return GRAIN;
    var c = document.createElement('canvas');
    c.width = c.height = 256;
    var g = c.getContext('2d');
    var img = g.createImageData(256, 256);
    var r = LV.prng(97);
    // light and dark specks on a clear ground: drawn normally this looks
    // like an 'overlay' of grey noise, without the cost of that blend on
    // every pixel of every frame
    for (var i = 0; i < img.data.length; i += 4) {
      var v = r() - 0.5;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v > 0 ? 255 : 0;
      img.data[i + 3] = Math.floor(Math.abs(v) * 2 * 255);
    }
    g.putImageData(img, 0, 0);
    GRAIN = c;
    return c;
  }

  /* ---------- the layers ---------- */
  var L = {};

  // a big soft light, e.g. a sunset behind the singer
  L.glow = function (ctx, W, H, t, o, u, env) {
    var b = o.pulse && env.beat ? env.beat.pulse * o.pulse : 0;
    var br = 1 + (o.breathe || 0) * Math.sin(t * 0.5);
    var r = W * (o.r || 0.5) * br * (1 + b * 0.08);
    ctx.globalAlpha = (o.alpha === undefined ? 0.8 : o.alpha) * (1 + b * 0.3);
    ctx.drawImage(glowSprite(o.color), W * o.x - r, H * o.y - r, r * 2, r * 2);
  };

  // out-of-focus circles of light
  L.bokeh = function (ctx, W, H, t, o, u, env) {
    var cols = o.colors, n = o.n || 24, s0 = (o.size || [40, 140])[0], s1 = (o.size || [40, 140])[1];
    var sp = o.speed === undefined ? 12 : o.speed, seed = o.seed || 1;
    var beat = o.pulse && env.beat ? env.beat.pulse * o.pulse : 0;
    for (var i = 0; i < n; i++) {
      var r = (s0 + (s1 - s0) * h(i, seed + 1)) * u * (1 + beat * 0.12);
      var x = wrap(W * h(i, seed + 2) + Math.sin(t * 0.13 + i) * 40 * u, W + 2 * r) - r;
      var y = wrap(H * h(i, seed + 3) - t * sp * u * (0.4 + h(i, seed + 4)), H + 2 * r) - r;
      ctx.globalAlpha = (o.alpha || 0.5) * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.7 + i * 2.1)));
      ctx.drawImage(glowSprite(cols[i % cols.length], true), x - r, y - r, r * 2, r * 2);
    }
  };

  // tiny drifting specks catching the light
  L.dust = function (ctx, W, H, t, o, u) {
    var n = o.n || 60, seed = o.seed || 3;
    ctx.fillStyle = o.color || '#FFFFFF';
    for (var i = 0; i < n; i++) {
      var x = wrap(W * h(i, seed) + t * (8 + 14 * h(i, seed + 1)) * u + Math.sin(t * 0.4 + i) * 20 * u, W);
      var y = wrap(H * h(i, seed + 2) - t * (3 + 6 * h(i, seed + 3)) * u, H);
      ctx.globalAlpha = (o.alpha || 0.5) * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 3.7)));
      var r = (1 + 2.4 * h(i, seed + 4)) * u;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  };

  function heartPath(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
    ctx.closePath();
  }

  L.hearts = function (ctx, W, H, t, o, u) {
    var n = o.n || 14, cols = o.colors, seed = o.seed || 5;
    for (var i = 0; i < n; i++) {
      var s = (o.size || 26) * u * (0.6 + 0.8 * h(i, seed));
      var x = W * h(i, seed + 1) + Math.sin(t * 0.6 + i * 1.7) * 30 * u;
      var y = wrap(H * h(i, seed + 2) - t * (18 + 22 * h(i, seed + 3)) * u, H + 4 * s) - 2 * s;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 0.8 + i) * 0.25);
      ctx.globalAlpha = (o.alpha || 0.55) * (0.6 + 0.4 * Math.sin(t + i));
      ctx.fillStyle = cols[i % cols.length];
      heartPath(ctx, s);
      ctx.fill();
      ctx.restore();
    }
  };

  L.petals = function (ctx, W, H, t, o, u) {
    var n = o.n || 30, cols = o.colors, seed = o.seed || 7;
    for (var i = 0; i < n; i++) {
      var s = (o.size || 18) * u * (0.6 + 0.8 * h(i, seed));
      var fall = (o.speed || 40) * (0.6 + 0.8 * h(i, seed + 1));
      var x = wrap(W * h(i, seed + 2) + t * (o.wind || 18) * u + Math.sin(t * 0.9 + i) * 40 * u, W + 4 * s) - 2 * s;
      var y = wrap(H * h(i, seed + 3) + t * fall * u, H + 4 * s) - 2 * s;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * (0.6 + h(i, seed + 4)) + i);
      ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(t * 1.6 + i)));   // tumbling
      ctx.globalAlpha = o.alpha || 0.85;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
      ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
      ctx.fill();
      ctx.restore();
    }
  };

  L.rain = function (ctx, W, H, t, o, u) {
    var n = o.n || 160, len = (o.length || 60) * u, ang = o.angle || 0.18, seed = o.seed || 11;
    var sp = (o.speed || 1400) * u;
    ctx.strokeStyle = o.color || '#CFE3FF';
    ctx.lineWidth = Math.max(1, 1.6 * u);
    ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var depth = 0.45 + 0.55 * h(i, seed);
      var y = wrap(H * h(i, seed + 1) + t * sp * depth, H + len * 2) - len;
      var x = wrap(W * h(i, seed + 2) + y * ang, W);
      ctx.globalAlpha = (o.alpha || 0.35) * depth;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - ang * len * depth, y - len * depth);
      ctx.stroke();
    }
  };

  // raindrops sitting on a window pane, now and then one runs down
  L.drops = function (ctx, W, H, t, o, u) {
    var n = o.n || 40, seed = o.seed || 13;
    for (var i = 0; i < n; i++) {
      var r = (4 + 10 * h(i, seed)) * u;
      var x = W * h(i, seed + 1);
      var cyc = 9 + 14 * h(i, seed + 2);
      var ph = wrap(t + cyc * h(i, seed + 3), cyc) / cyc;
      var run = ph > 0.75 ? LV.ease((ph - 0.75) / 0.25) * H * 0.35 : 0;
      var y = H * h(i, seed + 4) + run;
      ctx.globalAlpha = (o.alpha || 0.5) * (ph > 0.95 ? (1 - ph) * 20 : 1);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.35, r * 0.22, 0, TAU); ctx.fill();
    }
  };

  L.stars = function (ctx, W, H, t, o, u) {
    var n = o.n || 120, seed = o.seed || 17, top = o.top === undefined ? 0.7 : o.top;
    ctx.fillStyle = o.color || '#FFFFFF';
    for (var i = 0; i < n; i++) {
      var x = W * h(i, seed), y = H * top * Math.pow(h(i, seed + 1), 1.3);
      var tw = 0.5 + 0.5 * Math.sin(t * (0.8 + 2 * h(i, seed + 2)) + i * 5.3);
      ctx.globalAlpha = (o.alpha || 0.9) * (0.25 + 0.75 * tw) * (0.4 + 0.6 * h(i, seed + 3));
      var r = (0.8 + 1.8 * h(i, seed + 4)) * u;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  };

  // always a FULL moon - never a crescent
  L.moon = function (ctx, W, H, t, o, u) {
    var x = W * (o.x || 0.75), y = H * (o.y || 0.24), r = (o.r || 90) * u;
    ctx.globalAlpha = 0.55;
    ctx.drawImage(glowSprite(o.halo || '#BFD4FF'), x - r * 4.5, y - r * 4.5, r * 9, r * 9);
    ctx.globalAlpha = 1;
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#FFFDF4'); g.addColorStop(1, o.color || '#E9E4D2');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.10; ctx.fillStyle = '#8C8A80';
    [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.38, 0.12], [0.35, -0.35, 0.1]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(x + c[0] * r, y + c[1] * r, c[2] * r, 0, TAU); ctx.fill();
    });
  };

  L.sun = function (ctx, W, H, t, o, u) {
    var x = W * (o.x || 0.5), y = H * (o.y || 0.6), r = (o.r || 120) * u;
    ctx.globalAlpha = o.halo === undefined ? 0.8 : o.halo;
    ctx.drawImage(glowSprite(o.glow || '#FFB46B'), x - r * 5, y - r * 5, r * 10, r * 10);
    ctx.globalAlpha = 1;
    var g = ctx.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, o.top || '#FFF1B8'); g.addColorStop(1, o.bottom || '#FF8A3D');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (o.stripes) {       // the 80s sunset with bars cut out of it
      ctx.globalCompositeOperation = 'destination-out';
      for (var k = 0; k < 6; k++) {
        var yy = y + r * (0.1 + k * 0.16) + wrap(t * 6 * u, r * 0.16);
        ctx.fillRect(x - r, yy, r * 2, r * (0.02 + k * 0.012));
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  L.rays = function (ctx, W, H, t, o, u) {
    var x = W * (o.x || 0.5), y = H * (o.y || 0), n = o.n || 12, len = Math.max(W, H) * 1.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (o.spin || 0.02));
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU + Math.sin(t * 0.2 + i) * 0.03;
      var w = (o.width || 0.06) * (0.6 + 0.8 * h(i, 23));
      var g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
      g.addColorStop(0, rgba(o.color || '#FFE7B0', (o.alpha || 0.18) * (0.6 + 0.4 * Math.sin(t * 0.5 + i * 1.3))));
      g.addColorStop(1, rgba(o.color || '#FFE7B0', 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - w) * len, Math.sin(a - w) * len);
      ctx.lineTo(Math.cos(a + w) * len, Math.sin(a + w) * len);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  // the alternating rays of an old film poster
  L.sunburst = function (ctx, W, H, t, o, u) {
    var x = W * (o.x || 0.5), y = H * (o.y || 0.5), n = o.n || 24, len = Math.max(W, H) * 1.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (o.spin || 0.05));
    ctx.globalAlpha = o.alpha || 0.35;
    ctx.fillStyle = o.color;
    for (var i = 0; i < n; i += 2) {
      var a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, len, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  L.waves = function (ctx, W, H, t, o, u) {
    var cols = o.colors, n = cols.length, base = H * (o.y || 0.62);
    for (var k = 0; k < n; k++) {
      var y0 = base + k * H * (o.gap || 0.07);
      var amp = (o.amp || 22) * u * (1 + k * 0.35);
      var sp = (o.speed || 0.6) * (1 + k * 0.4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = cols[k];
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W + 20; x += 20) {
        ctx.lineTo(x, y0 + Math.sin(x / W * TAU * (1.4 + k * 0.5) + t * sp + k) * amp
                     + Math.sin(x / W * TAU * 3.1 - t * sp * 0.7) * amp * 0.35);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      if (o.foam) {         // a glint along each crest
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2 * u;
        ctx.stroke();
      }
    }
  };

  L.aurora = function (ctx, W, H, t, o, u) {
    var cols = o.colors;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var k = 0; k < cols.length; k++) {
      var y0 = H * (o.y || 0.3) + k * H * 0.05;
      var step = Math.max(2, W / 320);
      for (var x = 0; x < W; x += step) {
        var wv = Math.sin(x / W * TAU * 1.3 + t * 0.25 + k * 1.7) * H * 0.08
               + Math.sin(x / W * TAU * 3.7 - t * 0.4 + k) * H * 0.025;
        var hgt = H * (0.16 + 0.10 * (0.5 + 0.5 * Math.sin(x / W * 9 + t * 0.6 + k * 2)));
        var g = ctx.createLinearGradient(0, y0 + wv - hgt, 0, y0 + wv);
        g.addColorStop(0, rgba(cols[k], 0));
        g.addColorStop(0.75, rgba(cols[k], (o.alpha || 0.10)));
        g.addColorStop(1, rgba(cols[k], 0));
        ctx.fillStyle = g;
        ctx.fillRect(x, y0 + wv - hgt, step + 1, hgt);
      }
    }
    ctx.restore();
  };

  // a glowing grid running to the horizon
  L.neonGrid = function (ctx, W, H, t, o, u, env) {
    var hy = H * (o.horizon || 0.62), col = o.color || '#FF3EA5';
    var beat = env.beat ? env.beat.pulse : 0;
    ctx.save();
    ctx.shadowColor = col; ctx.shadowBlur = 14 * u;
    ctx.strokeStyle = col; ctx.lineWidth = 2.2 * u;
    ctx.globalAlpha = 0.75 + 0.25 * beat * (o.pulse || 0);
    var vx = W / 2;
    for (var i = -14; i <= 14; i++) {
      ctx.beginPath(); ctx.moveTo(vx + i * W * 0.012, hy); ctx.lineTo(vx + i * W * 0.16, H); ctx.stroke();
    }
    var off = wrap(t * (o.speed || 0.35), 1);
    for (var k = 0; k < 12; k++) {
      var z = (k + off) / 12;
      var y = hy + (H - hy) * z * z;
      ctx.globalAlpha = z * 0.9;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.fillStyle = col;
    ctx.fillRect(0, hy - u, W, 2 * u);
  };

  // soft neon tubes drifting in the dark
  L.neonLines = function (ctx, W, H, t, o, u) {
    var cols = o.colors, n = o.n || 5;
    ctx.save();
    ctx.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var c = cols[i % cols.length];
      var flick = (h(Math.floor(t * 8) + i * 31, 41) > 0.97) ? 0.35 : 1;
      ctx.shadowColor = c; ctx.shadowBlur = 24 * u;
      ctx.strokeStyle = c; ctx.lineWidth = (3 + 3 * h(i, 43)) * u;
      ctx.globalAlpha = (o.alpha || 0.7) * flick;
      ctx.beginPath();
      for (var x = -50; x <= W + 50; x += 30) {
        var y = H * (0.12 + 0.76 * h(i, 47)) + Math.sin(x / W * TAU * (0.6 + h(i, 53)) + t * 0.3 + i) * H * 0.08;
        if (x === -50) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  L.confetti = function (ctx, W, H, t, o, u) {
    var n = o.n || 90, cols = o.colors, seed = o.seed || 29;
    for (var i = 0; i < n; i++) {
      var s = (6 + 8 * h(i, seed)) * u;
      var x = wrap(W * h(i, seed + 1) + Math.sin(t * 1.2 + i) * 30 * u, W);
      var y = wrap(H * h(i, seed + 2) + t * (60 + 90 * h(i, seed + 3)) * u, H + 20 * u) - 10 * u;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 3 * (h(i, seed + 4) - 0.5) + i);
      ctx.scale(Math.cos(t * (2 + 3 * h(i, seed + 5)) + i), 1);
      ctx.globalAlpha = o.alpha || 0.9;
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-s / 2, -s * 0.3, s, s * 0.6);
      ctx.restore();
    }
  };

  // circles that spread out on every beat
  L.rings = function (ctx, W, H, t, o, u, env) {
    var b = env.beat || {};
    var ph = b.phase === undefined ? wrap(t, 0.6) / 0.6 : b.phase;
    ctx.save();
    ctx.strokeStyle = o.color || '#FFFFFF';
    for (var k = 0; k < 3; k++) {
      var p = (ph + k) / 3;
      ctx.globalAlpha = (o.alpha || 0.35) * (1 - p);
      ctx.lineWidth = (8 - 6 * p) * u;
      ctx.beginPath(); ctx.arc(W * (o.x || 0.5), H * (o.y || 0.42), p * Math.max(W, H) * 0.55, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  };

  // equaliser bars along the bottom, jumping with the beat
  L.eq = function (ctx, W, H, t, o, u, env) {
    var n = o.n || 48, cols = o.colors, beat = env.beat ? env.beat.pulse : 0.5;
    var bw = W / n, maxh = H * (o.h || 0.16);
    for (var i = 0; i < n; i++) {
      var lv = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * (3 + 4 * h(i, 61)) + i)) + 0.4 * beat * h(i, 67);
      var bh = maxh * lv;
      ctx.globalAlpha = o.alpha || 0.5;
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(i * bw + bw * 0.18, H - bh, bw * 0.64, bh);
    }
  };

  // big soft shapes drifting slowly - the lo-fi look
  L.blobs = function (ctx, W, H, t, o, u) {
    var cols = o.colors, n = o.n || 6;
    for (var i = 0; i < n; i++) {
      var r = W * (0.18 + 0.2 * h(i, 71));
      var x = W * h(i, 73) + Math.sin(t * 0.07 + i * 2) * W * 0.12;
      var y = H * h(i, 79) + Math.cos(t * 0.05 + i) * H * 0.12;
      ctx.globalAlpha = o.alpha || 0.45;
      ctx.drawImage(glowSprite(cols[i % cols.length]), x - r, y - r, r * 2, r * 2);
    }
  };

  L.embers = function (ctx, W, H, t, o, u) {
    var n = o.n || 70, cols = o.colors, seed = o.seed || 83;
    for (var i = 0; i < n; i++) {
      var y = wrap(H - t * (40 + 70 * h(i, seed)) * u - H * h(i, seed + 1), H * 1.1);
      var x = W * h(i, seed + 2) + Math.sin(t * 1.1 + i * 1.9) * 40 * u + (H - y) * 0.08;
      var life = y / H;
      var r = (2 + 4 * h(i, seed + 3)) * u * (0.4 + life);
      ctx.globalAlpha = (o.alpha || 0.9) * life;
      ctx.drawImage(glowSprite(cols[i % cols.length]), x - r * 3, y - r * 3, r * 6, r * 6);
    }
  };

  L.fireflies = function (ctx, W, H, t, o, u) {
    var n = o.n || 26, seed = o.seed || 89;
    for (var i = 0; i < n; i++) {
      var x = W * h(i, seed) + Math.sin(t * 0.3 + i * 1.3) * W * 0.05;
      var y = H * (o.top || 0.45) + H * (1 - (o.top || 0.45)) * h(i, seed + 1) + Math.cos(t * 0.4 + i) * H * 0.03;
      var on = Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + h(i, seed + 2)) + i * 4), 3);
      var r = 14 * u;
      ctx.globalAlpha = on * (o.alpha || 0.9);
      ctx.drawImage(glowSprite(o.color || '#F8F29A'), x - r, y - r, r * 2, r * 2);
    }
  };

  L.candles = function (ctx, W, H, t, o, u) {
    var n = o.n || 7;
    for (var i = 0; i < n; i++) {
      var x = W * (0.08 + 0.84 * (i + 0.5) / n) + (h(i, 97) - 0.5) * W * 0.05;
      var ch = (90 + 110 * h(i, 101)) * u, cw = 34 * u;
      var base = H * (o.y || 0.98);
      ctx.globalAlpha = 1;
      var g = ctx.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0);
      g.addColorStop(0, '#E9D8B8'); g.addColorStop(0.5, '#FFF6E2'); g.addColorStop(1, '#C9B48E');
      ctx.fillStyle = g;
      ctx.fillRect(x - cw / 2, base - ch, cw, ch);
      var fl = 1 + 0.12 * Math.sin(t * 9 + i * 3) + 0.06 * Math.sin(t * 23 + i);
      var fy = base - ch - 18 * u;
      ctx.globalAlpha = 0.7;
      ctx.drawImage(glowSprite('#FFB347'), x - 120 * u, fy - 120 * u, 240 * u, 240 * u);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFE08A';
      ctx.beginPath();
      ctx.moveTo(x, fy - 26 * u * fl);
      ctx.quadraticCurveTo(x + 10 * u, fy, x, fy + 12 * u);
      ctx.quadraticCurveTo(x - 10 * u, fy, x, fy - 26 * u * fl);
      ctx.fill();
    }
  };

  // a string of small bulbs across the top, twinkling
  L.lights = function (ctx, W, H, t, o, u) {
    var cols = o.colors, rows = o.rows || 2;
    for (var r = 0; r < rows; r++) {
      var y0 = H * (0.06 + r * 0.09), sag = H * 0.06;
      ctx.globalAlpha = 0.45; ctx.strokeStyle = '#2B1A10'; ctx.lineWidth = 2 * u;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 20) ctx.lineTo(x, y0 + Math.sin(x / W * Math.PI * (2 + r)) * sag);
      ctx.stroke();
      var n = o.n || 26;
      for (var i = 0; i < n; i++) {
        var bx = (i + 0.5 + r * 0.5) / n * W;
        var by = y0 + Math.sin(bx / W * Math.PI * (2 + r)) * sag + 6 * u;
        var on = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7 + r);
        ctx.globalAlpha = on;
        ctx.drawImage(glowSprite(cols[i % cols.length]), bx - 26 * u, by - 26 * u, 52 * u, 52 * u);
      }
    }
  };

  // flowing silk ribbons
  L.ribbons = function (ctx, W, H, t, o, u) {
    var cols = o.colors;
    for (var k = 0; k < cols.length; k++) {
      var yc = H * (o.y || 0.5) + (k - (cols.length - 1) / 2) * H * (o.gap || 0.07);
      var th = H * (o.thick || 0.06);
      ctx.globalAlpha = o.alpha || 0.85;
      ctx.fillStyle = cols[k];
      ctx.beginPath();
      var pts = [];
      for (var x = -20; x <= W + 20; x += 20) {
        pts.push([x, yc + Math.sin(x / W * TAU * 0.8 + t * 0.5 + k * 0.3) * H * 0.07
                       + Math.sin(x / W * TAU * 1.9 - t * 0.3) * H * 0.02]);
      }
      ctx.moveTo(pts[0][0], pts[0][1] - th / 2);
      pts.forEach(function (p) { ctx.lineTo(p[0], p[1] - th / 2); });
      for (var j = pts.length - 1; j >= 0; j--) ctx.lineTo(pts[j][0], pts[j][1] + th / 2);
      ctx.closePath(); ctx.fill();
    }
  };

  // the national flag, waving - saffron, white with the 24-spoke chakra, green
  L.flag = function (ctx, W, H, t, o, u) {
    var fw = W * (o.w || 0.36), fh = fw * 2 / 3, x0 = W * (o.x || 0.32), y0 = H * (o.y || 0.18);
    var cols = ['#FF9933', '#FFFFFF', '#138808'], cols2 = 24;
    var px = W * 0.006;
    // the pole
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#8A8A8A';
    ctx.fillRect(x0 - 10 * u, y0 - 20 * u, 8 * u, H);
    for (var x = 0; x < fw; x += px) {
      var wv = Math.sin(x / fw * TAU * 1.2 - t * 2.2) * fh * 0.06 * (x / fw);
      var shade = 0.88 + 0.12 * Math.cos(x / fw * TAU * 1.2 - t * 2.2);
      for (var b = 0; b < 3; b++) {
        ctx.fillStyle = cols[b];
        ctx.globalAlpha = 1;
        ctx.fillRect(x0 + x, y0 + wv + b * fh / 3, px + 1, fh / 3 + 1);
      }
      ctx.fillStyle = 'rgba(0,0,0,' + (1 - shade).toFixed(3) + ')';
      ctx.fillRect(x0 + x, y0 + wv, px + 1, fh);
    }
    var cx = x0 + fw / 2, cy = y0 + fh / 2 + Math.sin(0.5 * TAU * 1.2 - t * 2.2) * fh * 0.03, cr = fh / 6 * 0.9;
    ctx.strokeStyle = '#000080'; ctx.lineWidth = Math.max(1.2, cr * 0.08);
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.stroke();
    ctx.lineWidth = Math.max(1, cr * 0.035);
    for (var s = 0; s < cols2; s++) {
      var a = s / cols2 * TAU;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr); ctx.stroke();
    }
    ctx.fillStyle = '#000080';
    ctx.beginPath(); ctx.arc(cx, cy, cr * 0.16, 0, TAU); ctx.fill();
  };

  // a warm sheet of paper - for handwritten lyrics
  L.paper = function (ctx, W, H, t, o, u) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = o.color || '#F3E6CC';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = o.line || 'rgba(120,150,190,0.25)';
    ctx.lineWidth = 1.5 * u;
    for (var y = H * 0.16; y < H; y += H * 0.07) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,80,80,0.35)';
    ctx.beginPath(); ctx.moveTo(W * 0.09, 0); ctx.lineTo(W * 0.09, H); ctx.stroke();
    // fibres and age at the edges
    var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75);
    g.addColorStop(0, 'rgba(120,80,30,0)'); g.addColorStop(1, 'rgba(120,80,30,0.32)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };

  // coloured light bleeding in from the edge of the film
  L.leak = function (ctx, W, H, t, o, u) {
    var cols = o.colors;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < cols.length; i++) {
      var r = W * (0.35 + 0.15 * Math.sin(t * 0.15 + i));
      var x = (i % 2 ? W * 1.02 : -W * 0.02) + Math.sin(t * 0.11 + i * 2) * W * 0.06;
      var y = H * (0.2 + 0.6 * h(i, 107)) + Math.cos(t * 0.09 + i) * H * 0.1;
      ctx.globalAlpha = (o.alpha || 0.45) * 0.6 * (0.7 + 0.3 * Math.sin(t * 0.3 + i));
      ctx.drawImage(glowSprite(cols[i]), x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  };

  L.fog = function (ctx, W, H, t, o, u) {
    var n = o.n || 5;
    for (var i = 0; i < n; i++) {
      var y = H * (o.y || 0.55) + i * H * 0.08;
      var x = wrap(t * (10 + 8 * i) * u + W * h(i, 109), W * 1.6) - W * 0.3;
      ctx.globalAlpha = o.alpha || 0.18;
      ctx.drawImage(glowSprite(o.color || '#CBD6E6'), x - W * 0.5, y - H * 0.12, W, H * 0.24);
      ctx.drawImage(glowSprite(o.color || '#CBD6E6'), x - W * 1.3, y - H * 0.12, W, H * 0.24);
    }
  };

  // rolling hills or fields, back to front
  L.hills = function (ctx, W, H, t, o, u) {
    var cols = o.colors;
    for (var k = 0; k < cols.length; k++) {
      var y0 = H * (o.y || 0.66) + k * H * (o.gap || 0.07);
      ctx.globalAlpha = 1;
      ctx.fillStyle = cols[k];
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W + 20; x += 20) {
        ctx.lineTo(x, y0 - Math.sin(x / W * Math.PI * (1.3 + k * 0.7) + k * 1.9) * H * (o.amp || 0.05)
                     - Math.sin(x / W * Math.PI * 4.1 + k) * H * 0.012);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    }
  };

  // a rare flash of lightning in the monsoon
  L.lightning = function (ctx, W, H, t, o, u) {
    var every = o.every || 13;
    var k = Math.floor(t / every), ph = t - k * every;
    var at = every * 0.3 + h(k, 113) * every * 0.4;
    var d = ph - at;
    if (d < 0 || d > 0.45) return;
    var a = d < 0.08 ? 1 : d < 0.16 ? 0.3 : d < 0.24 ? 0.8 : (0.45 - d) / 0.21 * 0.6;
    ctx.globalAlpha = a * (o.alpha || 0.35);
    ctx.fillStyle = '#E8F0FF';
    ctx.fillRect(0, 0, W, H);
  };

  L.butterflies = function (ctx, W, H, t, o, u) {
    var n = o.n || 6, cols = o.colors;
    for (var i = 0; i < n; i++) {
      var x = wrap(W * h(i, 127) + t * (25 + 20 * h(i, 131)) * u, W * 1.2) - W * 0.1;
      var y = H * (0.2 + 0.5 * h(i, 137)) + Math.sin(t * 0.9 + i * 2) * H * 0.06;
      var s = (16 + 10 * h(i, 139)) * u;
      var flap = Math.abs(Math.sin(t * 7 + i * 3));
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.25 * Math.sin(t + i));
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.9;
      [-1, 1].forEach(function (sd) {
        ctx.save(); ctx.scale(sd * (0.25 + 0.75 * flap), 1);
        ctx.beginPath(); ctx.ellipse(s * 0.6, -s * 0.35, s * 0.6, s * 0.45, 0.4, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 0.45, s * 0.35, s * 0.4, s * 0.3, -0.4, 0, TAU); ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = '#2A1A10';
      ctx.fillRect(-s * 0.06, -s * 0.5, s * 0.12, s);
      ctx.restore();
    }
  };

  // marigold garlands, borrowed from the devotional art
  L.toran = function (ctx, W, H, t, o, u) {
    if (!LV.drawToran) return;
    ctx.globalAlpha = 1;
    LV.drawToran(ctx, W, t, o.y || -8, { spans: o.spans || 6, sag: H * 0.05, r: Math.min(W, H) * 0.014 });
  };

  // Grain covers the whole frame, so it is laid out once on a sheet a
  // little bigger than the frame and copied in at a new offset each frame:
  // a straight copy costs a fraction of filling the frame with a pattern.
  var GSHEET = null;
  function grainSheet(W, H) {
    if (GSHEET && GSHEET.width === W + 256 && GSHEET.height === H + 256) return GSHEET;
    GSHEET = document.createElement('canvas');
    GSHEET.width = W + 256; GSHEET.height = H + 256;
    var g = GSHEET.getContext('2d');
    g.fillStyle = g.createPattern(grainTile(), 'repeat');
    g.fillRect(0, 0, GSHEET.width, GSHEET.height);
    return GSHEET;
  }
  L.grain = function (ctx, W, H, t, o) {
    var f = Math.floor(t * 24);
    ctx.globalAlpha = (o.amount || 0.06) * 1.6;
    ctx.drawImage(grainSheet(W, H), -Math.floor(LV.h(f, 151) * 256), -Math.floor(LV.h(f, 157) * 256));
  };

  L.scanlines = function (ctx, W, H, t, o, u) {
    ctx.globalAlpha = o.alpha || 0.08;
    ctx.fillStyle = '#000';
    var step = Math.max(2, Math.round(3 * u));
    for (var y = 0; y < H; y += step * 2) ctx.fillRect(0, y, W, step);
  };

  // the darkened corners never move, so they are drawn once and copied
  var VIG = {};
  L.vignette = function (ctx, W, H, t, o) {
    var key = W + 'x' + H + ':' + (o.amount || 0.5);
    if (!VIG[key]) {
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var vx = c.getContext('2d');
      var g = vx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,' + (o.amount || 0.5) + ')');
      vx.fillStyle = g; vx.fillRect(0, 0, W, H);
      VIG[key] = c;
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(VIG[key], 0, 0);
  };

  // black bars top and bottom, like a film
  L.letterbox = function (ctx, W, H, t, o) {
    var b = H * (o.amount || 0.09);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, b);
    ctx.fillRect(0, H - b, W, b);
  };

  var SOFT = { glow: 1, blobs: 1, fog: 1, leak: 1, aurora: 1 };
  var LOW = null;
  function lowCanvas(W, H) {
    var w = Math.max(8, Math.round(W / 4)), hh = Math.max(8, Math.round(H / 4));
    if (!LOW || LOW.width !== w || LOW.height !== hh) {
      LOW = document.createElement('canvas');
      LOW.width = w; LOW.height = hh;
    }
    return LOW;
  }

  /* ---------- drawing a whole mood ---------- */
  LV.drawMood = function (ctx, W, H, t, spec, env) {
    env = env || {};
    var u = Math.min(W, H) / 1080;
    ctx.save();
    // The stage asks for high-quality smoothing, which a photo needs. Glows,
    // bokeh and the quarter-size soft layers have no detail to keep, and
    // high quality costs five times as much when they are stretched.
    ctx.imageSmoothingQuality = 'low';
    var sky = spec.sky || [[0, '#000'], [1, '#222']];
    var g = spec.radial
      ? ctx.createRadialGradient(W * 0.5, H * 0.55, 0, W * 0.5, H * 0.55, Math.max(W, H) * 0.8)
      : ctx.createLinearGradient(0, 0, spec.diagonal ? W : 0, H);
    for (var i = 0; i < sky.length; i++) g.addColorStop(sky[i][0], sky[i][1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    var layers = spec.layers || [];
    for (var k = 0; k < layers.length; k++) {
      var o = layers[k], fn = L[o.type];
      if (!fn) continue;
      if (SOFT[o.type]) {
        // nothing sharp in these, so draw them at a quarter of the size
        // and stretch once - looks the same, costs a sixteenth
        var lc = lowCanvas(W, H), lw = lc.width, lh = lc.height;
        var lx = lc.getContext('2d');
        lx.setTransform(1, 0, 0, 1, 0, 0);
        lx.globalCompositeOperation = 'source-over';
        lx.clearRect(0, 0, lw, lh);
        lx.save();
        lx.globalAlpha = 1;
        fn(lx, lw, lh, t, o, Math.min(lw, lh) / 1080, env);
        lx.restore();
        ctx.save();
        ctx.globalAlpha = 1;
        if (o.type === 'leak' || o.type === 'aurora') ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(lc, 0, 0, W, H);
        ctx.restore();
        continue;
      }
      ctx.save();
      ctx.globalAlpha = 1;
      fn(ctx, W, H, t, o, u, env);
      ctx.restore();
    }
    ctx.restore();
  };

  LV.moodLayers = Object.keys(L);

  /* A theme registers its scenes with this, as data. */
  LV.moodScene = function (id, spec) {
    LV.scene(id, {
      title: spec.title || id,
      spec: spec,
      draw: function (ctx, W, H, t, env) { LV.drawMood(ctx, W, H, t, spec, env); }
    });
  };
})(window);
