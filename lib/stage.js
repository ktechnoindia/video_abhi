/* The stage: scene registry, section timeline, 1-second crossfades,
   title card, lyric overlay, credits. Everything is a pure function
   of time, so rendering is perfectly repeatable. */
(function (global) {
  'use strict';
  var LV = global.LV = global.LV || {};
  LV.scenes = {};
  LV.sceneOrder = [];
  LV.scene = function (id, def) {
    def.id = id;
    LV.scenes[id] = def;
    LV.sceneOrder.push(id);
  };

  var S = {
    proj: null, canvas: null, ctx: null, off: null, offctx: null,
    W: 0, H: 0, XF: 1.0
  };
  LV.S = S;

  /* ---------- the beat ----------
     Gives every scene a pulse it can move to, so flags, flames, petals
     and dancers hit the dholak instead of drifting at their own pace. */
  function beatEnv(t) {
    var b = (S.proj && S.proj.beat) || {};
    var beats = b.beats || [];
    var bpm = b.bpm || 100;
    var per = 60 / bpm;
    var idx, phase, strength = 0.7;
    if (beats.length > 1) {
      // beats are in order, so walk from where we were last frame
      var i = S._bi || 0;
      if (i >= beats.length || beats[i] > t) i = 0;
      while (i + 1 < beats.length && beats[i + 1] <= t) i++;
      S._bi = i;
      var cur = beats[i];
      var nxt = (i + 1 < beats.length) ? beats[i + 1] : cur + per;
      var span = Math.max(0.08, nxt - cur);
      phase = LV.clamp((t - cur) / span, 0, 1);
      idx = i;
      if (b.beat_strength && b.beat_strength[i] !== undefined) strength = b.beat_strength[i];
    } else {
      phase = (t % per) / per;
      idx = Math.floor(t / per);
    }
    var pulse = Math.pow(1 - phase, 2.4);          // sharp hit, quick decay
    var swell = 0.5 - 0.5 * Math.cos(phase * 6.2832);
    return {
      bpm: bpm, per: per, phase: phase, index: idx,
      pulse: pulse, swell: swell, strength: strength,
      bar: (idx % 4) / 4, down: (idx % 4) === 0 ? pulse : 0
    };
  }

  /* ---------- a camera that never sits perfectly still ----------
     A slow push-in and drift, different for every section. */
  function cameraFor(i, local, dur) {
    var h1 = LV.h(i, 71), h2 = LV.h(i, 72), h3 = LV.h(i, 73);
    var u = dur > 0.5 ? LV.clamp(local / dur, 0, 1) : 0;
    var z0 = 1.005 + h1 * 0.030;
    var z1 = z0 + 0.035 + h3 * 0.055;
    if (h2 > 0.55) { var tmp = z0; z0 = z1; z1 = tmp; }    // sometimes pull back
    var z = LV.lerp(z0, z1, LV.ease(u));
    var drift = (u - 0.5) * 2;
    var px = (h2 - 0.5) * 0.055 * drift;
    var py = (h3 - 0.5) * 0.030 * drift;
    // the zoom must always be big enough to cover the pan, or the edge of
    // the drawing slides into frame
    var need = 1 + 2.3 * Math.max(Math.abs(px), Math.abs(py));
    z = Math.max(1.0, z, need);

    // every shot opens very slightly wide and settles, so a cut has a
    // sense of arrival rather than just appearing
    var SETTLE = 1.7;
    if (local < SETTLE) z *= 1 + 0.040 * (1 - LV.ease(local / SETTLE));

    // and the whole frame breathes with the song
    var B = LV.B;
    if (B) z *= 1 + 0.0045 * B.pulse + 0.0075 * B.down;
    return { z: z, x: px, y: py };
  }

  function sectionAt(t) {
    var secs = S.proj.sections;
    if (!secs || !secs.length) return null;
    for (var i = 0; i < secs.length; i++) {
      if (t >= secs[i].start && t < secs[i].end) return { s: secs[i], i: i };
    }
    return { s: secs[secs.length - 1], i: secs.length - 1 };
  }

  function drawScene(ctx, id, t, env) {
    // a photo background replaces the drawn scene entirely
    if (S.bg && S.bg.length) {
      var si = (env && env.sectionIndex) || 0;
      var pic = S.bg[si % S.bg.length];
      ctx.save();
      var cam = env && env.cam;
      if (cam) {
        ctx.translate(S.W * (0.5 + cam.x), S.H * (0.5 + cam.y));
        ctx.scale(cam.z, cam.z);
        ctx.translate(-S.W * 0.5, -S.H * 0.5);
      }
      // a photo with nothing moving at all feels frozen, so drift it very
      // slowly - about 4% over a minute, slower than the eye notices
      var bgc = (S.proj.background || {});
      if (bgc.drift !== false && !cam) {
        var dz = 1.0 + 0.045 * (0.5 - 0.5 * Math.cos((t / 52 + si * 0.37) * 6.2832));
        var dx = Math.sin((t / 71 + si) * 6.2832) * 0.012;
        var dy = Math.cos((t / 89 + si) * 6.2832) * 0.008;
        var needz = 1 + 2.3 * Math.max(Math.abs(dx), Math.abs(dy));
        dz = Math.max(dz, needz);
        ctx.translate(S.W * (0.5 + dx), S.H * (0.5 + dy));
        ctx.scale(dz, dz);
        ctx.translate(-S.W * 0.5, -S.H * 0.5);
      }
      ctx.drawImage(pic, 0, 0, S.W, S.H);
      ctx.restore();
      return;
    }
    var sc = LV.scenes[id] || LV.scenes[LV.sceneOrder[0]];
    if (!sc) { ctx.fillStyle = '#2A1608'; ctx.fillRect(0, 0, S.W, S.H); return; }
    ctx.save();
    var cam = env && env.cam;
    if (cam) {
      ctx.translate(S.W * (0.5 + cam.x), S.H * (0.5 + cam.y));
      ctx.scale(cam.z, cam.z);
      ctx.translate(-S.W * 0.5, -S.H * 0.5);
    }
    try { sc.draw(ctx, S.W, S.H, t, env || {}); }
    catch (e) { ctx.restore(); ctx.save(); ctx.fillStyle = '#3A1A08'; ctx.fillRect(0, 0, S.W, S.H);
      console.error('scene ' + id + ' failed: ' + e.message); }
    ctx.restore();
  }

  global.__init = function (proj) {
    S.proj = proj;
    S.W = proj.W; S.H = proj.H;
    S.XF = proj.crossfade === undefined ? 1.0 : proj.crossfade;
    var c = document.getElementById('stage');
    c.width = S.W; c.height = S.H;
    c.style.width = S.W + 'px'; c.style.height = S.H + 'px';
    S.canvas = c; S.ctx = c.getContext('2d', { alpha: false });
    var o = document.createElement('canvas');
    o.width = S.W; o.height = S.H;
    S.off = o; S.offctx = o.getContext('2d', { alpha: false });
    S.ctx.imageSmoothingQuality = 'high';
    return { scenes: LV.sceneOrder.slice(), sections: (proj.sections || []).length };
  };

  /* ---------- photo backgrounds ----------
     The picture is blurred ONCE here into an off-screen canvas. Blurring
     on every frame would cost seconds per frame; drawing a ready-made
     canvas costs nothing. */
  global.__loadBackgrounds = function () {
    var p = S.proj, bg = (p && p.background) || {};
    var urls = bg.urls || [];
    var brandLogo = ((p && p.brand) || {}).logo;
    if (!urls.length && !brandLogo) return Promise.resolve({ ok: true, n: 0 });
    var W = S.W, H = S.H;
    var blur = Math.max(0, bg.blur || 0);
    var dim = LV.clamp(bg.dim === undefined ? 0.32 : bg.dim, 0, 1);
    var zoom = Math.max(1, bg.zoom || 1);

    function one(url) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error('could not load ' + url)); };
        img.src = url;
      }).then(function (img) {
        var c = document.createElement('canvas');
        c.width = W; c.height = H;
        var x = c.getContext('2d');
        // fill the frame however the photo is shaped, cropping the overflow
        var scale = Math.max(W / img.width, H / img.height) * zoom;
        // blur pulls in transparent pixels at the edges, so overscan a little
        var over = 1 + (blur / Math.min(W, H)) * 2.6;
        scale *= over;
        var dw = img.width * scale, dh = img.height * scale;
        x.save();
        if (blur > 0) x.filter = 'blur(' + blur.toFixed(1) + 'px)';
        x.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        x.restore();
        if (dim > 0) {
          x.fillStyle = 'rgba(14,6,2,' + dim.toFixed(3) + ')';
          x.fillRect(0, 0, W, H);
        }
        return c;
      });
    }

    var jobs = urls.map(one);
    var brand = (p && p.brand) || {};
    var logoJob = brand.logo
      ? new Promise(function (res, rej) {
          var im = new Image();
          im.onload = function () { res(im); };
          im.onerror = function () { rej(new Error('could not load the logo')); };
          im.src = brand.logo;
        })
      : Promise.resolve(null);

    return Promise.all([Promise.all(jobs), logoJob]).then(function (r) {
      S.bg = r[0];
      S.logo = r[1];
      return { ok: true, n: r[0].length, logo: !!r[1] };
    }).catch(function (e) {
      return { ok: false, error: String(e && e.message || e) };
    });
  };

  global.__fontsReady = function () {
    var fams = ['LVMukta', 'LVNotoSans', 'LVNotoSerif', 'LVTiro', 'LVKalam', 'LVAmita',
                'LVYatra', 'LVRozha', 'LVLaila', 'LVBaloo', 'LVTeko', 'LVPoppins', 'LVEczar'];
    var jobs = [];
    fams.forEach(function (f) {
      ['400', '700', '800'].forEach(function (w) {
        jobs.push(document.fonts.load(w + ' 80px "' + f + '"', 'क्ष जय बाबा री ॐ'));
      });
    });
    return Promise.all(jobs).then(function () { return document.fonts.ready; }).then(function () { return true; });
  };

  global.renderFrame = function (t) {
    var p = S.proj, ctx = S.ctx, W = S.W, H = S.H;
    var cur = sectionAt(t);
    var motion = p.motion || 'calm';
    var full = (motion === 'full');
    var beat = beatEnv(t);
    // Only in 'full' mode does the picture move to the beat. In 'calm'
    // the art helpers fall back to their own gentle timing.
    LV.B = full ? beat : null;
    var env = { section: cur ? cur.s : null, proj: p, beat: beat, motion: motion };

    if (!cur) { ctx.fillStyle = '#2A1608'; ctx.fillRect(0, 0, W, H); }
    else {
      env.local = t - cur.s.start;
      env.sectionIndex = cur.i;
      env.cam = full ? cameraFor(cur.i, env.local, cur.s.end - cur.s.start) : null;
      // 'calm' slows every scene down; 'still' freezes it into a painting
      var tScene = (motion === 'still') ? (cur.s.start + 5.0)
                 : (motion === 'calm') ? t * 0.68 : t;
      var intoScene = t - cur.s.start;
      if (cur.i > 0 && intoScene < S.XF) {
        // crossfade: old scene underneath, new scene fading in on top
        var prev = p.sections[cur.i - 1];
        var tPrev = (motion === 'still') ? (prev.start + 5.0)
                  : (motion === 'calm') ? t * 0.68 : t;
        drawScene(ctx, prev.scene, tPrev, {
          section: prev, local: t - prev.start, proj: p, beat: beat, motion: motion,
          sectionIndex: cur.i - 1,
          cam: full ? cameraFor(cur.i - 1, t - prev.start, prev.end - prev.start) : null
        });
        S.offctx.save();
        drawScene(S.offctx, cur.s.scene, tScene, env);
        S.offctx.restore();
        ctx.save();
        ctx.globalAlpha = LV.ease(intoScene / S.XF);
        ctx.drawImage(S.off, 0, 0);
        ctx.restore();
      } else {
        drawScene(ctx, cur.s.scene, tScene, env);
      }
    }

    // a near layer, out of focus, moving against the camera - gives depth
    if (full && cur && LV.foreground) LV.foreground(ctx, W, H, t, env.cam, cur.i);

    // lyrics
    if (p.lines && p.lines.length) {
      // the theme's look, with anything set for this song on top
      var st = p.style || {};
      LV.drawLyrics(ctx, W, H, t, p.lines, Object.assign({}, st, {
        karaoke: !!p.karaoke, font: p.font || 'LVMukta',
        bandOpacity: p.bandOpacity == null ? st.bandOpacity : p.bandOpacity,
        textColor: p.textColor || st.textColor,
        karaokeColor: p.karaokeColor || st.karaokeColor,
        size: p.lyricsSize, beat: beat
      }));
    }

    // title card
    var brand = p.brand || {};
    var tc = p.titleCard;
    if (tc && t < tc.hold + tc.out) {
      var u = 1;
      if (t < tc['in']) u = LV.ease(t / Math.max(0.0001, tc['in']));
      else if (t > tc.hold) u = 1 - LV.ease((t - tc.hold) / Math.max(0.0001, tc.out));
      var stc = p.style || {};
      LV.drawTitleCard(ctx, W, H, LV.clamp(u, 0, 1), p.info || {}, { font: p.font, dim: p.titleDim, titleY: p.titleY,
         om: (p.titleOm === false || stc.om === false) ? false : p.titleOm,
         titleColors: stc.titleColors, subColor: stc.subColor, overlayRGB: stc.overlayRGB,
         titleShadow: stc.titleShadow,
         brand: brand, logo: S.logo, thumbnail: p.thumbnail });
    }

    // channel watermark
    if (S.logo && brand.watermark && !p.thumbnail) {
      LV.drawWatermark(ctx, W, H, S.logo, brand);
    }

    // credits
    var cr = p.creditsCard;
    if (cr && t > cr.start) {
      var u2 = LV.ease((t - cr.start) / Math.max(0.0001, cr['in'] || 1.2));
      var stk = p.style || {};
      LV.drawCredits(ctx, W, H, LV.clamp(u2, 0, 1), p.info || {},
        { font: p.font, brand: p.brand || {}, logo: S.logo,
          titleColors: stk.titleColors, subColor: stk.subColor, overlayRGB: stk.overlayRGB,
          titleShadow: stk.titleShadow });
    }
    return true;
  };

  /* contact sheet: every scene as a still, in a grid, for approval */
  global.__renderSheet = function (opt) {
    opt = opt || {};
    var ids = opt.ids || LV.sceneOrder.slice();
    var cols = opt.cols || 3;
    var cellW = opt.cellW || 640, cellH = opt.cellH || 360;
    var pad = 14, labelH = 44;
    var rows = Math.ceil(ids.length / cols);
    var W = cols * cellW + (cols + 1) * pad;
    var H = rows * (cellH + labelH) + (rows + 1) * pad + 70;
    var c = document.getElementById('stage');
    c.width = W; c.height = H; c.style.width = W + 'px'; c.style.height = H + 'px';
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#17100A'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFD978';
    ctx.font = '800 34px "LVMukta", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText((opt.title || 'Theme scenes') + '  —  ' + ids.length + ' scenes', pad, 40);

    var cell = document.createElement('canvas');
    cell.width = cellW; cell.height = cellH;
    var cctx = cell.getContext('2d');
    // the scenes were written for 1920x1080; scale them down
    var sx = cellW / 1920, sy = cellH / 1080;
    var saveW = S.W, saveH = S.H;
    S.W = 1920; S.H = 1080;
    for (var i = 0; i < ids.length; i++) {
      var r = Math.floor(i / cols), cl = i % cols;
      var x = pad + cl * (cellW + pad), y = 70 + pad + r * (cellH + labelH + pad);
      cctx.save(); cctx.setTransform(sx, 0, 0, sy, 0, 0);
      cctx.fillStyle = '#000'; cctx.fillRect(0, 0, 1920, 1080);
      drawScene(cctx, ids[i], (opt.t === undefined ? 6.5 : opt.t) + i * 0.7, { local: 3, proj: { } });
      cctx.restore();
      ctx.drawImage(cell, x, y, cellW, cellH);
      ctx.strokeStyle = '#E8B23A'; ctx.lineWidth = 2; ctx.strokeRect(x, y, cellW, cellH);
      ctx.fillStyle = '#FFF4DC'; ctx.font = '700 19px "LVMukta", sans-serif';
      ctx.fillText((i + 1) + '. ' + ((LV.scenes[ids[i]] && LV.scenes[ids[i]].title) || ids[i]), x + 4, y + cellH + 16);
      ctx.fillStyle = '#C9A66B'; ctx.font = '400 15px monospace';
      ctx.fillText(ids[i], x + 4, y + cellH + 36);
    }
    S.W = saveW; S.H = saveH;
    return { w: W, h: H, n: ids.length };
  };
})(typeof window !== 'undefined' ? window : globalThis);
