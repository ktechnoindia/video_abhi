/* ===== gulaab : Gulaab — falling rose petals, deep red =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("gulaab-intro", {
    "radial": true,
    "sky": [[0, "#7A0F2A"], [0.6, "#3E0614"], [1, "#16020A"]],
    "layers": [
      {"type": "glow", "x": 0.5, "y": 0.4, "r": 0.45, "color": "#FF3D6B", "alpha": 0.35, "breathe": 0.05},
      {"type": "bokeh", "n": 18, "colors": ["#FF3D6B", "#FF8FA3"], "alpha": 0.3, "speed": 6},
      {"type": "petals", "n": 34, "colors": ["#C8102E", "#E0284F", "#FF5A7A", "#9E0B25"], "size": 22, "speed": 45},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.55}
    ],
    "title": "Gulaab - opening"
  });
  LV.moodScene("gulaab-chorus", {
    "radial": true,
    "sky": [[0, "#7A0F2A"], [0.6, "#3E0614"], [1, "#16020A"]],
    "layers": [
      {"type": "glow", "x": 0.5, "y": 0.4, "r": 0.45, "color": "#FF3D6B", "alpha": 0.35, "breathe": 0.05},
      {"type": "bokeh", "n": 18, "colors": ["#FF3D6B", "#FF8FA3"], "alpha": 0.3, "speed": 6},
      {"type": "petals", "n": 34, "colors": ["#C8102E", "#E0284F", "#FF5A7A", "#9E0B25"], "size": 22, "speed": 45},
      {"type": "petals", "n": 26, "colors": ["#FF8FA3", "#FFD1DC"], "size": 16, "speed": 70, "seed": 21, "alpha": 0.7},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.55}
    ],
    "title": "Gulaab - chorus (mukhda)"
  });
  LV.moodScene("gulaab-verse", {
    "radial": true,
    "sky": [[0, "#7A0F2A"], [0.6, "#3E0614"], [1, "#16020A"]],
    "layers": [
      {"type": "glow", "x": 0.5, "y": 0.4, "r": 0.45, "color": "#FF3D6B", "alpha": 0.35, "breathe": 0.05},
      {"type": "petals", "n": 34, "colors": ["#C8102E", "#E0284F", "#FF5A7A", "#9E0B25"], "size": 22, "speed": 45},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.55}
    ],
    "title": "Gulaab - verse (antara)"
  });
  LV.moodScene("gulaab-break", {
    "radial": true,
    "sky": [[0, "#7A0F2A"], [0.6, "#3E0614"], [1, "#16020A"]],
    "layers": [
      {"type": "glow", "x": 0.5, "y": 0.4, "r": 0.45, "color": "#FF3D6B", "alpha": 0.35, "breathe": 0.05},
      {"type": "bokeh", "n": 18, "colors": ["#FF3D6B", "#FF8FA3"], "alpha": 0.3, "speed": 6},
      {"type": "petals", "n": 34, "colors": ["#C8102E", "#E0284F", "#FF5A7A", "#9E0B25"], "size": 22, "speed": 45},
      {"type": "dust", "n": 40, "color": "#FFD1DC", "alpha": 0.35},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.55}
    ],
    "title": "Gulaab - music break"
  });
})();
