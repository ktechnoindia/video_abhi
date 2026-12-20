/* ===== ghazal-mehfil : Ghazal Mehfil — candlelight, deep and warm =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("ghazal-mehfil-intro", {
    "radial": true,
    "sky": [[0, "#4A1A0E"], [0.6, "#25090A"], [1, "#0E0304"]],
    "layers": [
      {"type": "candles", "n": 7, "y": 0.68},
      {"type": "dust", "n": 40, "color": "#FFD9A0", "alpha": 0.35},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Ghazal Mehfil - opening"
  });
  LV.moodScene("ghazal-mehfil-chorus", {
    "radial": true,
    "sky": [[0, "#4A1A0E"], [0.6, "#25090A"], [1, "#0E0304"]],
    "layers": [
      {"type": "bokeh", "n": 18, "colors": ["#FFB347", "#FF8A3D", "#FFE0A8"], "alpha": 0.28, "speed": 3},
      {"type": "candles", "n": 7, "y": 0.68},
      {"type": "dust", "n": 40, "color": "#FFD9A0", "alpha": 0.35},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Ghazal Mehfil - chorus (mukhda)"
  });
  LV.moodScene("ghazal-mehfil-verse", {
    "radial": true,
    "sky": [[0, "#4A1A0E"], [0.6, "#25090A"], [1, "#0E0304"]],
    "layers": [
      {"type": "bokeh", "n": 18, "colors": ["#FFB347", "#FF8A3D", "#FFE0A8"], "alpha": 0.28, "speed": 3},
      {"type": "candles", "n": 7, "y": 0.68},
      {"type": "dust", "n": 40, "color": "#FFD9A0", "alpha": 0.35},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Ghazal Mehfil - verse (antara)"
  });
  LV.moodScene("ghazal-mehfil-break", {
    "radial": true,
    "sky": [[0, "#4A1A0E"], [0.6, "#25090A"], [1, "#0E0304"]],
    "layers": [
      {"type": "bokeh", "n": 18, "colors": ["#FFB347", "#FF8A3D", "#FFE0A8"], "alpha": 0.28, "speed": 3},
      {"type": "dust", "n": 40, "color": "#FFD9A0", "alpha": 0.35},
      {"type": "glow", "x": 0.5, "y": 0.5, "r": 0.35, "color": "#FF9E3D", "alpha": 0.3, "breathe": 0.08},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Ghazal Mehfil - music break"
  });
})();
