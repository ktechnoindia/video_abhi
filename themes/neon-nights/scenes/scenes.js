/* ===== neon-nights : Neon Nights — glowing pink and blue =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("neon-nights-intro", {
    "sky": [[0, "#07021A"], [0.6, "#1A0636"], [1, "#3A0A4A"]],
    "layers": [
      {"type": "stars", "n": 60, "top": 0.5, "alpha": 0.6},
      {"type": "sun", "x": 0.5, "y": 0.5, "r": 190, "glow": "#FF3EA5", "halo": 0.5, "top": "#FFD36E", "bottom": "#FF3EA5", "stripes": true},
      {"type": "neonGrid", "horizon": 0.62, "color": "#FF3EA5", "pulse": 1},
      {"type": "scanlines", "alpha": 0.06}
    ],
    "title": "Neon Nights - opening"
  });
  LV.moodScene("neon-nights-chorus", {
    "sky": [[0, "#07021A"], [0.6, "#1A0636"], [1, "#3A0A4A"]],
    "layers": [
      {"type": "stars", "n": 60, "top": 0.5, "alpha": 0.6},
      {"type": "sun", "x": 0.5, "y": 0.5, "r": 190, "glow": "#FF3EA5", "halo": 0.5, "top": "#FFD36E", "bottom": "#FF3EA5", "stripes": true},
      {"type": "neonGrid", "horizon": 0.62, "color": "#FF3EA5", "pulse": 1},
      {"type": "scanlines", "alpha": 0.06}
    ],
    "title": "Neon Nights - chorus (mukhda)"
  });
  LV.moodScene("neon-nights-verse", {
    "sky": [[0, "#07021A"], [0.6, "#1A0636"], [1, "#3A0A4A"]],
    "layers": [
      {"type": "stars", "n": 60, "top": 0.5, "alpha": 0.6},
      {"type": "neonLines", "colors": ["#FF3EA5", "#3EF0FF", "#B04BFF"], "n": 5},
      {"type": "scanlines", "alpha": 0.06}
    ],
    "title": "Neon Nights - verse (antara)"
  });
  LV.moodScene("neon-nights-break", {
    "sky": [[0, "#07021A"], [0.6, "#1A0636"], [1, "#3A0A4A"]],
    "layers": [
      {"type": "stars", "n": 60, "top": 0.5, "alpha": 0.6},
      {"type": "neonGrid", "horizon": 0.62, "color": "#FF3EA5", "pulse": 1},
      {"type": "neonLines", "colors": ["#3EF0FF"], "n": 2, "alpha": 0.5},
      {"type": "scanlines", "alpha": 0.06}
    ],
    "title": "Neon Nights - music break"
  });
})();
