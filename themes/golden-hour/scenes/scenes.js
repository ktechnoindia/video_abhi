/* ===== golden-hour : Golden Hour — warm evening sunlight =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("golden-hour-intro", {
    "sky": [[0, "#5B3A1A"], [0.4, "#C8752F"], [0.75, "#F5B652"], [1, "#FFE3A3"]],
    "layers": [
      {"type": "sun", "x": 0.78, "y": 0.3, "r": 110, "glow": "#FFC46B", "top": "#FFF8D8", "bottom": "#FFC24A"},
      {"type": "rays", "x": 0.78, "y": 0.3, "n": 14, "color": "#FFE3A3", "alpha": 0.16, "spin": 0.01},
      {"type": "hills", "colors": ["#8A4E22", "#6A3A18"], "y": 0.8, "amp": 0.03},
      {"type": "dust", "n": 80, "color": "#FFE9B8", "alpha": 0.55},
      {"type": "leak", "colors": ["#FFB36B", "#FF8A3D"], "alpha": 0.3},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.4}
    ],
    "title": "Golden Hour - opening"
  });
  LV.moodScene("golden-hour-chorus", {
    "sky": [[0, "#5B3A1A"], [0.4, "#C8752F"], [0.75, "#F5B652"], [1, "#FFE3A3"]],
    "layers": [
      {"type": "sun", "x": 0.78, "y": 0.3, "r": 110, "glow": "#FFC46B", "top": "#FFF8D8", "bottom": "#FFC24A"},
      {"type": "rays", "x": 0.78, "y": 0.3, "n": 14, "color": "#FFE3A3", "alpha": 0.16, "spin": 0.01},
      {"type": "hills", "colors": ["#8A4E22", "#6A3A18"], "y": 0.8, "amp": 0.03},
      {"type": "dust", "n": 80, "color": "#FFE9B8", "alpha": 0.55},
      {"type": "leak", "colors": ["#FFB36B", "#FF8A3D"], "alpha": 0.3},
      {"type": "bokeh", "n": 20, "colors": ["#FFD27A", "#FFF1C8"], "alpha": 0.35},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.4}
    ],
    "title": "Golden Hour - chorus (mukhda)"
  });
  LV.moodScene("golden-hour-verse", {
    "sky": [[0, "#5B3A1A"], [0.4, "#C8752F"], [0.75, "#F5B652"], [1, "#FFE3A3"]],
    "layers": [
      {"type": "sun", "x": 0.78, "y": 0.3, "r": 110, "glow": "#FFC46B", "top": "#FFF8D8", "bottom": "#FFC24A"},
      {"type": "rays", "x": 0.78, "y": 0.3, "n": 14, "color": "#FFE3A3", "alpha": 0.16, "spin": 0.01},
      {"type": "hills", "colors": ["#8A4E22", "#6A3A18"], "y": 0.8, "amp": 0.03},
      {"type": "dust", "n": 80, "color": "#FFE9B8", "alpha": 0.55},
      {"type": "leak", "colors": ["#FFB36B", "#FF8A3D"], "alpha": 0.3},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.4}
    ],
    "title": "Golden Hour - verse (antara)"
  });
  LV.moodScene("golden-hour-break", {
    "sky": [[0, "#3E2412"], [0.5, "#A85A26"], [1, "#F2A65A"]],
    "layers": [
      {"type": "sun", "x": 0.78, "y": 0.3, "r": 110, "glow": "#FFC46B", "top": "#FFF8D8", "bottom": "#FFC24A"},
      {"type": "rays", "x": 0.78, "y": 0.3, "n": 14, "color": "#FFE3A3", "alpha": 0.16, "spin": 0.01},
      {"type": "hills", "colors": ["#8A4E22", "#6A3A18"], "y": 0.8, "amp": 0.03},
      {"type": "dust", "n": 80, "color": "#FFE9B8", "alpha": 0.55},
      {"type": "leak", "colors": ["#FFB36B", "#FF8A3D"], "alpha": 0.3},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.4}
    ],
    "title": "Golden Hour - music break"
  });
})();
