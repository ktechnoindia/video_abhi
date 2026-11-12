/* Lyric overlay: lower-third dark band, gold accent line,
   big Devanagari text, optional word-by-word karaoke highlight. */
(function (global) {
  'use strict';
  var LV = global.LV, P = LV.P;

  function pickFont(cfg, px, weight) {
    var fam = cfg.font || 'LVMukta';
    return (weight || 800) + ' ' + px.toFixed(1) + 'px "' + fam + '", "LVNotoSans", "LVNotoSerif", sans-serif';
  }

  /* wrap one lyric line into at most `maxLines` display rows */
  function wrap(ctx, text, maxW, maxLines) {
    var words = text.split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    var rows = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var trial = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(trial).width > maxW && cur) { rows.push(cur); cur = words[i]; }
      else cur = trial;
    }
    if (cur) rows.push(cur);
    if (rows.length > maxLines) {
      // re-balance: join the overflow into the last allowed row
      var keep = rows.slice(0, maxLines - 1);
      keep.push(rows.slice(maxLines - 1).join(' '));
      rows = keep;
    }
    return rows;
  }
  LV.wrapText = wrap;

  /* fit text to a width by shrinking the font */
  function fitFont(ctx, text, cfg, px, maxW, maxLines, weight) {
    for (var tries = 0; tries < 26; tries++) {
      ctx.font = pickFont(cfg, px, weight);
      var rows = wrap(ctx, text, maxW, maxLines);
      var widest = 0;
      for (var i = 0; i < rows.length; i++) widest = Math.max(widest, ctx.measureText(rows[i]).width);
      if (widest <= maxW && rows.length <= maxLines) return { px: px, rows: rows };
      px *= 0.94;
    }
    ctx.font = pickFont(cfg, px, weight);
    return { px: px, rows: wrap(ctx, text, maxW, maxLines) };
  }
  LV.fitFont = fitFont;

  /* -------- the lower-third band + lyric lines --------
     The band is sized from the text it has to hold, so one short line
     gets a slim strip and a long wrapped line gets a taller one. A fixed
     slab buried the bottom third of every scene. */
  LV.drawLyrics = function (ctx, W, H, t, lines, cfg) {
    cfg = cfg || {};
    var FADE_IN = cfg.fadeIn === undefined ? 0.30 : cfg.fadeIn;
    var FADE_OUT = cfg.fadeOut === undefined ? 0.35 : cfg.fadeOut;
    var vertical = H > W;
    var baseSize = vertical ? W * 0.082 : H * 0.082;
    var maxW = W * (vertical ? 0.86 : 0.80);
    var maxLines = vertical ? 3 : 2;

    var active = [];
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      if (t >= L.start - FADE_IN && t <= L.end + FADE_OUT) active.push(L);
    }
    if (!active.length) return;

    var bandA = 0;
    for (var a = 0; a < active.length; a++) {
      var L2 = active[a];
      var al = 1;
      if (t < L2.start) al = LV.ease((t - (L2.start - FADE_IN)) / FADE_IN);
      else if (t > L2.end) al = 1 - LV.ease((t - L2.end) / FADE_OUT);
      L2._a = LV.clamp(al, 0, 1);
      bandA = Math.max(bandA, L2._a);
    }

    // work out how much room the text needs BEFORE drawing the band
    var fits = [], textH = 0;
    for (var f = 0; f < active.length; f++) {
      var fit = fitFont(ctx, active[f].text, cfg, baseSize, maxW, maxLines, 800);
      fit.lh = fit.px * 1.30;
      fit.h = fit.rows.length * fit.lh;
      fits.push(fit);
      textH = Math.max(textH, fit.h);
    }

    // Sit low in the frame. Higher than this and the band eats the legs of
    // everyone standing on the ground in the scene behind.
    var anchorY = H * (vertical ? 0.845 : 0.833);     // middle of the text
    var padTop = H * 0.040, padBot = H * 0.052;
    var accentGap = H * 0.034;
    var accentY = anchorY - textH / 2 - accentGap;
    var bandTop = accentY - padTop;
    var bandBot = anchorY + textH / 2 + padBot;
    var fadeUp = H * 0.070, fadeDown = H * 0.055;     // long soft edges

    ctx.save();
    ctx.globalAlpha = bandA * (cfg.bandOpacity === undefined ? 0.84 : cfg.bandOpacity);
    var g = ctx.createLinearGradient(0, bandTop - fadeUp, 0, bandBot + fadeDown);
    var peak = 'rgba(22,9,3,0.90)';
    var span = (bandBot + fadeDown) - (bandTop - fadeUp);
    var s1 = fadeUp / span, s2 = (fadeUp + (bandBot - bandTop)) / span;
    g.addColorStop(0, 'rgba(22,9,3,0)');
    g.addColorStop(Math.min(0.49, s1 * 0.75), 'rgba(22,9,3,0.52)');
    g.addColorStop(Math.min(0.5, s1), peak);
    g.addColorStop(Math.max(0.5, s2), peak);
    g.addColorStop(Math.min(1, s2 + (1 - s2) * 0.35), 'rgba(20,8,2,0.45)');
    g.addColorStop(1, 'rgba(20,8,2,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, bandTop - fadeUp, W, span);

    // gold accent line above the words
    ctx.globalAlpha = bandA;
    var ag = ctx.createLinearGradient(W * 0.08, 0, W * 0.92, 0);
    ag.addColorStop(0, 'rgba(232,178,58,0)');
    ag.addColorStop(0.18, 'rgba(255,217,120,0.95)');
    ag.addColorStop(0.5, 'rgba(255,236,180,1)');
    ag.addColorStop(0.82, 'rgba(255,217,120,0.95)');
    ag.addColorStop(1, 'rgba(232,178,58,0)');
    ctx.fillStyle = ag;
    ctx.fillRect(W * 0.10, accentY, W * 0.80, Math.max(2, H * 0.0032));
    ctx.save();
    ctx.translate(W * 0.5, accentY + H * 0.0016);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = 'rgba(255,240,195,1)';
    var ds = Math.max(4, H * 0.0075);
    ctx.fillRect(-ds / 2, -ds / 2, ds, ds);
    ctx.restore();
    ctx.restore();

    // the words, one at a time
    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (var j = 0; j < active.length; j++) {
      var L3 = active[j], fit3 = fits[j];
      ctx.font = pickFont(cfg, fit3.px, 800);
      var rows = fit3.rows, lh = fit3.lh;
      var slide = (t < L3.start) ? (1 - LV.ease((t - (L3.start - FADE_IN)) / FADE_IN)) * H * 0.026 : 0;
      var outUp = (t > L3.end) ? LV.ease((t - L3.end) / FADE_OUT) * H * 0.020 : 0;
      var y0 = anchorY - fit3.h / 2 + lh / 2 + slide - outUp;
      var meta = (cfg.karaoke && L3.words && L3.words.length) ? L3.words : null;
      var spaceW = ctx.measureText(' ').width;
      var widx = 0;
      var nWords = 0;
      for (var cr = 0; cr < rows.length; cr++) {
        nWords += rows[cr].split(' ').filter(function (x) { return x.length; }).length;
      }
      // the line arrives word by word rather than all at once
      var STAGGER = Math.min(0.26, 0.045 * nWords);
      var inAt = L3.start - FADE_IN;

      for (var r = 0; r < rows.length; r++) {
        var rowY = y0 + r * lh;
        var parts = rows[r].split(' ').filter(function (x) { return x.length; });
        var rowW = 0;
        for (var q = 0; q < parts.length; q++) {
          rowW += ctx.measureText(parts[q]).width;
          if (q < parts.length - 1) rowW += spaceW;
        }
        var x = W / 2 - rowW / 2;

        for (var q2 = 0; q2 < parts.length; q2++) {
          var word = parts[q2];
          var wW = ctx.measureText(word).width;
          var m = meta ? meta[widx] : null;
          widx++;

          // how far through this word are we?
          var state = 0;          // 0 = not yet, 1 = being sung, 2 = done
          var grow = 0;
          if (m) {
            if (t >= m.end) state = 2;
            else if (t >= m.start) {
              state = 1;
              var u = LV.clamp((t - m.start) / Math.max(0.0001, m.end - m.start), 0, 1);
              // pops up quickly, eases back down
              grow = Math.sin(Math.min(1, u * 1.35) * Math.PI) * 0.65 + (1 - u) * 0.35;
              grow = LV.clamp(grow, 0, 1);
            }
          }

          // entrance: this word's own share of the fade-in
          var wIn = 1;
          if (t < L3.start && nWords > 1) {
            var delay = (widx - 1) / Math.max(1, nWords - 1) * STAGGER;
            wIn = LV.clamp((t - inAt - delay) / Math.max(0.0001, FADE_IN - STAGGER * 0.5), 0, 1);
            wIn = LV.ease(wIn);
          }
          var rise = (1 - wIn) * fit3.px * 0.30;

          var cx = x + wW / 2;
          ctx.save();
          ctx.globalAlpha = L3._a * (0.12 + 0.88 * wIn);
          ctx.translate(0, rise);
          if (grow > 0) {
            ctx.translate(cx, rowY - grow * fit3.px * 0.055);
            ctx.scale(1 + grow * 0.085, 1 + grow * 0.085);
            ctx.translate(-cx, -rowY);
          }
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = fit3.px * (0.26 + grow * 0.22);
          ctx.shadowOffsetY = fit3.px * 0.045;
          if (state === 2) ctx.fillStyle = cfg.karaokeColor || '#FFD978';
          else if (state === 1) ctx.fillStyle = '#FFF2C8';
          else ctx.fillStyle = cfg.textColor || '#FFF8E7';
          ctx.fillText(word, x, rowY);

          // the word being sung gets a warm glow behind it
          if (grow > 0.04) {
            ctx.shadowColor = 'rgba(255,190,80,' + (0.75 * grow).toFixed(3) + ')';
            ctx.shadowBlur = fit3.px * 0.55 * grow;
            ctx.shadowOffsetY = 0;
            ctx.globalAlpha = L3._a * (0.5 + 0.5 * grow) * wIn;
            ctx.fillText(word, x, rowY);
          }
          ctx.restore();
          x += wW + spaceW;
        }
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  /* -------- channel logo + name -------- */
  LV.drawWatermark = function (ctx, W, H, img, brand) {
    if (!img) return;
    var w = W * (brand.size || 0.075);
    var h = w * (img.height / Math.max(1, img.width));
    var m = Math.min(W, H) * 0.028;
    var corner = brand.corner || 'top-right';
    var right = corner.indexOf('right') >= 0;
    var bottom = corner.indexOf('bottom') >= 0;
    var x = right ? W - m - w : m;
    var y = bottom ? H - m - h : m;
    ctx.save();
    ctx.globalAlpha = LV.clamp(brand.opacity === undefined ? 0.55 : brand.opacity, 0, 1);
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = w * 0.14;
    ctx.drawImage(img, x, y, w, h);
    ctx.shadowBlur = 0;
    if (brand.name) {
      var fs = Math.max(11, h * 0.34);
      ctx.font = '700 ' + fs.toFixed(1) + 'px "LVMukta","LVNotoSans",sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = right ? 'right' : 'left';
      ctx.fillStyle = '#FFF4DC';
      ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = fs * 0.5;
      ctx.fillText(brand.name, right ? x + w : x, y + h + fs * 0.95);
    }
    ctx.restore();
  };

  /* logo and channel name as one centred row */
  LV.drawBrandRow = function (ctx, W, H, cy, img, name, cfg) {
    cfg = cfg || {};
    var alpha = cfg.alpha === undefined ? 1 : cfg.alpha;
    var h = H * (cfg.h || 0.062);
    var w = img ? h * (img.width / Math.max(1, img.height)) : 0;
    var fs = h * 0.62;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 ' + fs.toFixed(1) + 'px "LVMukta","LVNotoSans",sans-serif';
    var tw = name ? ctx.measureText(name).width : 0;
    var gap = (img && name) ? h * 0.34 : 0;
    var x = W / 2 - (w + gap + tw) / 2;
    if (img) {
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = h * 0.2;
      ctx.drawImage(img, x, cy - h / 2, w, h);
      ctx.shadowBlur = 0;
      x += w + gap;
    }
    if (name) {
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = cfg.color || '#FFE9BE';
      ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = fs * 0.45;
      ctx.fillText(name, x, cy);
    }
    ctx.restore();
  };

  /* -------- opening title card -------- */
  LV.drawTitleCard = function (ctx, W, H, u, info, cfg) {
    // u: 0..1 visibility
    if (u <= 0) return;
    cfg = cfg || {};
    ctx.save();
    ctx.globalAlpha = u;
    var dim = cfg.dim === undefined ? 1 : cfg.dim;
    var g = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.05, W / 2, H * 0.45, W * 0.72);
    g.addColorStop(0, 'rgba(30,10,2,' + (0.56 * dim).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(20,6,1,' + (0.86 * dim).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var pop = LV.ease(u);
    // Om above the title
    var titleY = cfg.titleY === undefined ? 0.41 : cfg.titleY;
    ctx.globalAlpha = u * 0.95;
    // over a photo of the deity the Om would land on the face, so it is
    // left out and the title sits low instead
    if (cfg.om !== false) LV.drawOm(ctx, W / 2, H * (titleY - 0.145), H * 0.085 * pop, '#FFD978');

    var size = (H > W ? W * 0.105 : H * 0.115) * (0.94 + 0.06 * pop);
    var fit = LV.fitFont(ctx, info.title || '', cfg, size, W * 0.84, 2, 800);
    var lh = fit.px * 1.22;
    var y = H * titleY - (fit.rows.length - 1) * lh / 2;
    for (var i = 0; i < fit.rows.length; i++) {
      ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = fit.px * 0.3;
      var tg = ctx.createLinearGradient(0, y + i * lh - fit.px * 0.6, 0, y + i * lh + fit.px * 0.6);
      tg.addColorStop(0, '#FFF3D0'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#E8B23A');
      ctx.fillStyle = tg;
      ctx.fillText(fit.rows[i], W / 2, y + i * lh);
    }
    ctx.shadowBlur = 0;
    // gold rule
    var ry = y + fit.rows.length * lh * 0.78;
    var ag = ctx.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
    ag.addColorStop(0, 'rgba(232,178,58,0)'); ag.addColorStop(0.5, 'rgba(255,236,180,1)'); ag.addColorStop(1, 'rgba(232,178,58,0)');
    ctx.fillStyle = ag; ctx.fillRect(W * 0.2, ry, W * 0.6, Math.max(2, H * 0.003));

    var below = ry + H * 0.055;
    if (info.singer || info.subtitle) {
      var sub = info.subtitle || ('स्वर : ' + info.singer);
      var f2 = LV.fitFont(ctx, sub, cfg, H * 0.040, W * 0.74, 2, 700);
      ctx.fillStyle = '#FFE9BE';
      ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = f2.px * 0.4;
      for (var k = 0; k < f2.rows.length; k++) ctx.fillText(f2.rows[k], W / 2, ry + H * 0.055 + k * f2.px * 1.25);
      ctx.shadowBlur = 0;
      below = ry + H * 0.055 + f2.rows.length * f2.px * 1.25;
    }
    var br = cfg.brand || {};
    if ((br.onTitle !== false) && (cfg.logo || br.name)) {
      // normally the logo sits under everything, but when the title card is
      // low down (over a photo) there is no room, so put it above instead
      var brandY = below + H * 0.052;
      if (brandY > H * 0.90) brandY = (y - lh * 0.5) - H * 0.062;
      LV.drawBrandRow(ctx, W, H, LV.clamp(brandY, H * 0.07, H * 0.94),
        cfg.logo, br.name, { alpha: u, h: 0.055 });
    }
    ctx.restore();
  };

  /* -------- closing credits -------- */
  LV.drawCredits = function (ctx, W, H, u, info, cfg) {
    if (u <= 0) return;
    cfg = cfg || {};
    ctx.save(); ctx.globalAlpha = u;
    ctx.fillStyle = 'rgba(18,6,1,0.80)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var lines = (info.credits && info.credits.length) ? info.credits.slice() : [];
    var head = info.closing || 'जय बाबा री';  // जय बाबा री
    var f = LV.fitFont(ctx, head, cfg, H * 0.095, W * 0.8, 1, 800);
    var tg = ctx.createLinearGradient(0, H * 0.33 - f.px, 0, H * 0.33 + f.px);
    tg.addColorStop(0, '#FFF3D0'); tg.addColorStop(0.5, '#FFD978'); tg.addColorStop(1, '#E8B23A');
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = f.px * 0.3;
    ctx.fillText(f.rows[0], W / 2, H * 0.33);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFE9BE';
    for (var i = 0; i < lines.length; i++) {
      var fi = LV.fitFont(ctx, lines[i], cfg, H * 0.038, W * 0.76, 1, 600);
      ctx.fillText(fi.rows[0], W / 2, H * 0.47 + i * H * 0.058);
    }
    var brc = cfg.brand || {};
    if ((brc.onCredits !== false) && (cfg.logo || brc.name)) {
      LV.drawBrandRow(ctx, W, H,
        Math.min(H * 0.93, H * 0.47 + lines.length * H * 0.058 + H * 0.055),
        cfg.logo, brc.name, { alpha: u, h: 0.062 });
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
