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

  /* letters as a reader sees them: क्षि is one, not four code points */
  var SEG = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter('hi', { granularity: 'grapheme' }) : null;
  function graphemes(s) {
    if (!SEG) return Array.from(s);
    var out = [];
    var it = SEG.segment(s)[Symbol.iterator](), r;
    while (!(r = it.next()).done) out.push(r.value.segment);
    return out;
  }
  LV.graphemes = graphemes;

  function backOut(u) {             // overshoots a little, then settles
    var c = 1.70158;
    u = LV.clamp(u, 0, 1) - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  }

  /* -------- the lower-third band + lyric lines --------
     The band is sized from the text it has to hold, so one short line
     gets a slim strip and a long wrapped line gets a taller one. A fixed
     slab buried the bottom third of every scene. */
  LV.drawLyrics = function (ctx, W, H, t, lines, cfg) {
    cfg = cfg || {};
    var FADE_IN = cfg.fadeIn === undefined ? 0.30 : cfg.fadeIn;
    var FADE_OUT = cfg.fadeOut === undefined ? 0.35 : cfg.fadeOut;
    var vertical = H > W;
    var baseSize = (vertical ? W * 0.082 : H * 0.082) * (cfg.size || 1);
    // On Shorts the right edge carries the like / comment buttons, so the
    // words stay inside the middle 72% of the width.
    var maxW = W * (vertical ? 0.72 : 0.80);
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
      var fit = fitFont(ctx, active[f].text, cfg, baseSize, maxW, maxLines, cfg.weight || 800);
      fit.lh = fit.px * 1.30;
      fit.h = fit.rows.length * fit.lh;
      fits.push(fit);
      textH = Math.max(textH, fit.h);
    }

    // Sit low in the frame. Higher than this and the band eats the legs of
    // everyone standing on the ground in the scene behind.
    // On Shorts the bottom fifth is covered by the channel name, caption
    // and buttons, so a tall video keeps the words well above it.
    var anchorY = H * (vertical ? 0.700 : 0.833);     // middle of the text
    var padTop = H * 0.040, padBot = H * 0.052;
    var accentGap = H * 0.034;
    var accentY = anchorY - textH / 2 - accentGap;
    var bandTop = accentY - padTop;
    var bandBot = anchorY + textH / 2 + padBot;
    var fadeUp = H * 0.070, fadeDown = H * 0.055;     // long soft edges

    ctx.save();
    // A theme picks the strip: 'dark' (the usual), 'glass' (barely there),
    // 'light' (pale, for dark lettering) or 'none'.
    var band = cfg.band || 'dark';
    var bc = band === 'light' ? (cfg.bandRGB || '255,248,236') : (cfg.bandRGB || '22,9,3');
    var bandOp = cfg.bandOpacity == null ? (band === 'glass' ? 0.42 : 0.84) : cfg.bandOpacity;
    if (band !== 'none') {
      ctx.globalAlpha = bandA * bandOp;
      var g = ctx.createLinearGradient(0, bandTop - fadeUp, 0, bandBot + fadeDown);
      var span = (bandBot + fadeDown) - (bandTop - fadeUp);
      var s1 = fadeUp / span, s2 = (fadeUp + (bandBot - bandTop)) / span;
      g.addColorStop(0, 'rgba(' + bc + ',0)');
      g.addColorStop(Math.min(0.49, s1 * 0.75), 'rgba(' + bc + ',0.52)');
      g.addColorStop(Math.min(0.5, s1), 'rgba(' + bc + ',0.90)');
      g.addColorStop(Math.max(0.5, s2), 'rgba(' + bc + ',0.90)');
      g.addColorStop(Math.min(1, s2 + (1 - s2) * 0.35), 'rgba(' + bc + ',0.45)');
      g.addColorStop(1, 'rgba(' + bc + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, bandTop - fadeUp, W, span);
    }

    // accent line above the words (gold unless the theme says otherwise)
    if (cfg.accent !== 'none') {
      var ac = cfg.accent || '#FFD978';
      ctx.globalAlpha = bandA;
      var ag = ctx.createLinearGradient(W * 0.08, 0, W * 0.92, 0);
      ag.addColorStop(0, LV.rgba(ac, 0));
      ag.addColorStop(0.18, LV.rgba(ac, 0.95));
      ag.addColorStop(0.5, LV.rgba(ac, 1));
      ag.addColorStop(0.82, LV.rgba(ac, 0.95));
      ag.addColorStop(1, LV.rgba(ac, 0));
      ctx.fillStyle = ag;
      ctx.fillRect(W * 0.10, accentY, W * 0.80, Math.max(2, H * 0.0032));
      ctx.save();
      ctx.translate(W * 0.5, accentY + H * 0.0016);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = ac;
      var ds = Math.max(4, H * 0.0075);
      ctx.fillRect(-ds / 2, -ds / 2, ds, ds);
      ctx.restore();
    }
    ctx.restore();

    // the words, one at a time
    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (var j = 0; j < active.length; j++) {
      var L3 = active[j], fit3 = fits[j];
      ctx.font = pickFont(cfg, fit3.px, cfg.weight || 800);
      var rows = fit3.rows, lh = fit3.lh;
      var anim = cfg.anim || 'rise';
      // typewriter: how many letters of this line are showing
      var typed = Infinity;
      if (anim === 'type') {
        var TYPE = Math.max(0.5, Math.min(1.4, (L3.end - L3.start) * 0.45));
        var allG = graphemes(L3.text.replace(/\s+/g, ''));
        typed = Math.floor(allG.length * LV.clamp((t - (L3.start - 0.12)) / TYPE, 0, 1));
      }
      var shown = 0;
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
          var px = fit3.px, cx = x + wW / 2;
          var dx = 0, dy = 0, sc = 1, alpha = 0.12 + 0.88 * wIn, blur = 0;
          if (anim === 'rise') dy = (1 - wIn) * px * 0.30;
          else if (anim === 'drop') dy = -(1 - wIn) * px * 0.55;
          else if (anim === 'slide') dx = -(1 - wIn) * px * 0.35;
          else if (anim === 'pop') sc = wIn < 1 ? 0.45 + 0.55 * backOut(wIn) : 1;
          else if (anim === 'blur') { blur = (1 - wIn) * px * 0.45; alpha = 0.25 + 0.75 * wIn; }
          else if (anim === 'fade') alpha = wIn;
          else if (anim === 'wave') dy = (1 - wIn) * px * 0.25 + Math.sin(t * 2.2 + widx * 0.7) * px * 0.05;
          else if (anim === 'flicker' && wIn < 1) alpha = LV.h(Math.floor(t * 30) + widx * 7, 3) > 0.45 ? wIn : wIn * 0.2;
          // a song theme can make the sung word jump with the beat
          if (cfg.bounce && state === 1 && cfg.beat) dy -= cfg.beat.pulse * px * 0.10;

          // typewriter: only the letters typed so far
          var text = word;
          if (anim === 'type') {
            var gs = graphemes(word);
            var k = Math.max(0, Math.min(gs.length, typed - shown));
            shown += gs.length;
            if (k === 0) { x += wW + spaceW; continue; }
            text = gs.slice(0, k).join('');
            alpha = 1;
          }

          ctx.save();
          ctx.globalAlpha = L3._a * alpha;
          ctx.translate(dx, dy);
          if (sc !== 1 || grow > 0) {
            var s = sc * (1 + grow * 0.085);
            ctx.translate(cx, rowY - grow * px * 0.055);
            ctx.scale(s, s);
            ctx.translate(-cx, -rowY);
          }
          var fill = state === 2 ? (cfg.karaokeColor || '#FFD978')
                   : state === 1 ? (cfg.singColor || '#FFF2C8')
                   : (cfg.textColor || '#FFF8E7');
          if (blur > 0.6) {
            // a soft, out-of-focus word: the shadow of a copy drawn far off
            // the canvas - much cheaper than a blur filter
            ctx.shadowColor = fill;
            ctx.shadowBlur = blur;
            ctx.shadowOffsetX = 20000;
            ctx.fillStyle = fill;
            ctx.fillText(text, x - 20000, rowY);
            ctx.shadowOffsetX = 0;
            ctx.globalAlpha = L3._a * alpha * wIn;
          }
          ctx.shadowColor = cfg.shadow || 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = px * (0.26 + grow * 0.22);
          ctx.shadowOffsetY = px * 0.045;
          if (cfg.neon) {               // lettering that glows like a tube
            ctx.shadowColor = cfg.glowColor || fill;
            ctx.shadowBlur = px * 0.45;
            ctx.shadowOffsetY = 0;
          }
          ctx.fillStyle = fill;
          ctx.fillText(text, x, rowY);

          // the word being sung gets a glow behind it
          if (grow > 0.04) {
            ctx.shadowColor = LV.rgba(cfg.glowColor || '#FFBE50', (0.75 * grow).toFixed(3));
            ctx.shadowBlur = px * 0.55 * grow;
            ctx.shadowOffsetY = 0;
            ctx.globalAlpha = L3._a * (0.5 + 0.5 * grow) * wIn;
            ctx.fillText(text, x, rowY);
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
    // a tall video's bottom corners sit under the Shorts buttons and caption
    if (bottom && H > W) y = H * 0.76 - h;
    // and its top edge carries the search and menu icons
    if (!bottom && H > W) y = H * 0.08;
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
    var ov = cfg.overlayRGB || '30,10,2';
    var g = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.05, W / 2, H * 0.45, W * 0.72);
    g.addColorStop(0, 'rgba(' + ov + ',' + (0.56 * dim).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + ov + ',' + (0.86 * dim).toFixed(3) + ')');
    var TC = cfg.titleColors || ['#FFF3D0', '#FFD978', '#E8B23A'];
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
      ctx.shadowColor = cfg.titleShadow || 'rgba(0,0,0,0.8)'; ctx.shadowBlur = fit.px * 0.3;
      var tg = ctx.createLinearGradient(0, y + i * lh - fit.px * 0.6, 0, y + i * lh + fit.px * 0.6);
      tg.addColorStop(0, TC[0]); tg.addColorStop(0.5, TC[1]); tg.addColorStop(1, TC[2]);
      ctx.fillStyle = tg;
      ctx.fillText(fit.rows[i], W / 2, y + i * lh);
    }
    ctx.shadowBlur = 0;
    // gold rule
    var ry = y + fit.rows.length * lh * 0.78;
    var ag = ctx.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
    ag.addColorStop(0, LV.rgba(TC[2], 0)); ag.addColorStop(0.5, LV.rgba(TC[0], 1)); ag.addColorStop(1, LV.rgba(TC[2], 0));
    ctx.fillStyle = ag; ctx.fillRect(W * 0.2, ry, W * 0.6, Math.max(2, H * 0.003));

    var below = ry + H * 0.055;
    if (info.singer || info.subtitle) {
      var sub = info.subtitle || ('स्वर : ' + info.singer);
      var f2 = LV.fitFont(ctx, sub, cfg, H * 0.040, W * 0.74, 2, 700);
      ctx.fillStyle = cfg.subColor || '#FFE9BE';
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
        cfg.logo, br.name, { alpha: u, h: 0.055, color: cfg.subColor });
    }
    ctx.restore();
  };

  /* -------- closing credits -------- */
  LV.drawCredits = function (ctx, W, H, u, info, cfg) {
    if (u <= 0) return;
    cfg = cfg || {};
    ctx.save(); ctx.globalAlpha = u;
    ctx.fillStyle = 'rgba(' + (cfg.overlayRGB || '18,6,1') + ',0.80)'; ctx.fillRect(0, 0, W, H);
    var TC2 = cfg.titleColors || ['#FFF3D0', '#FFD978', '#E8B23A'];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var lines = (info.credits && info.credits.length) ? info.credits.slice() : [];
    // the theme's closing words (जय बाबा री ...), or the song's own title
    var head = info.closing || info.title || '';
    var f = LV.fitFont(ctx, head, cfg, H * 0.095, W * 0.8, 1, 800);
    var tg = ctx.createLinearGradient(0, H * 0.33 - f.px, 0, H * 0.33 + f.px);
    tg.addColorStop(0, TC2[0]); tg.addColorStop(0.5, TC2[1]); tg.addColorStop(1, TC2[2]);
    ctx.fillStyle = tg;
    ctx.shadowColor = cfg.titleShadow || 'rgba(0,0,0,0.8)'; ctx.shadowBlur = f.px * 0.3;
    ctx.fillText(f.rows[0], W / 2, H * 0.33);
    ctx.shadowBlur = 0;
    ctx.fillStyle = cfg.subColor || '#FFE9BE';
    for (var i = 0; i < lines.length; i++) {
      var fi = LV.fitFont(ctx, lines[i], cfg, H * 0.038, W * 0.76, 1, 600);
      ctx.fillText(fi.rows[0], W / 2, H * 0.47 + i * H * 0.058);
    }
    var brc = cfg.brand || {};
    if ((brc.onCredits !== false) && (cfg.logo || brc.name)) {
      LV.drawBrandRow(ctx, W, H,
        Math.min(H * 0.93, H * 0.47 + lines.length * H * 0.058 + H * 0.055),
        cfg.logo, brc.name, { alpha: u, h: 0.062, color: cfg.subColor });
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
