/* ===== romantic-sunset : Romantic Sunset — pink and peach, soft light =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("romantic-sunset-intro", {
    "sky": [[0, "#2B1240"], [0.45, "#B23A6E"], [0.75, "#F27B6B"], [1, "#FFC48A"]],
    "layers": [
      {"type": "sun", "x": 0.5, "y": 0.74, "r": 150, "glow": "#FF9A76", "top": "#FFF0C8", "bottom": "#FF7A6B"},
      {"type": "bokeh", "n": 26, "colors": ["#FF9EB8", "#FFC48A", "#FFE2B8"], "alpha": 0.4, "speed": 8},
      {"type": "hearts", "n": 9, "colors": ["#FFB3C6", "#FF7A9C"], "alpha": 0.32, "size": 22},
      {"type": "leak", "colors": ["#FF7AA2", "#FFB36B"], "alpha": 0.35},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Romantic Sunset - opening"
  });
  LV.moodScene("romantic-sunset-chorus", {
    "sky": [[0, "#2B1240"], [0.45, "#B23A6E"], [0.75, "#F27B6B"], [1, "#FFC48A"]],
    "layers": [
      {"type": "sun", "x": 0.5, "y": 0.74, "r": 150, "glow": "#FF9A76", "top": "#FFF0C8", "bottom": "#FF7A6B"},
      {"type": "bokeh", "n": 26, "colors": ["#FF9EB8", "#FFC48A", "#FFE2B8"], "alpha": 0.4, "speed": 8},
      {"type": "hearts", "n": 9, "colors": ["#FFB3C6", "#FF7A9C"], "alpha": 0.32, "size": 22},
      {"type": "leak", "colors": ["#FF7AA2", "#FFB36B"], "alpha": 0.35},
      {"type": "hearts", "n": 16, "colors": ["#FFD1DC", "#FF8FAB"], "alpha": 0.45, "size": 30, "seed": 9},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Romantic Sunset - chorus (mukhda)"
  });
  LV.moodScene("romantic-sunset-verse", {
    "sky": [[0, "#1E0E35"], [0.5, "#7E2A62"], [0.8, "#D2645E"], [1, "#F2A27A"]],
    "layers": [
      {"type": "sun", "x": 0.5, "y": 0.74, "r": 150, "glow": "#FF9A76", "top": "#FFF0C8", "bottom": "#FF7A6B"},
      {"type": "bokeh", "n": 26, "colors": ["#FF9EB8", "#FFC48A", "#FFE2B8"], "alpha": 0.4, "speed": 8},
      {"type": "leak", "colors": ["#FF7AA2", "#FFB36B"], "alpha": 0.35},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Romantic Sunset - verse (antara)"
  });
  LV.moodScene("romantic-sunset-break", {
    "sky": [[0, "#2B1240"], [0.45, "#B23A6E"], [0.75, "#F27B6B"], [1, "#FFC48A"]],
    "layers": [
      {"type": "sun", "x": 0.5, "y": 0.74, "r": 150, "glow": "#FF9A76", "top": "#FFF0C8", "bottom": "#FF7A6B"},
      {"type": "bokeh", "n": 26, "colors": ["#FF9EB8", "#FFC48A", "#FFE2B8"], "alpha": 0.4, "speed": 8},
      {"type": "leak", "colors": ["#FF7AA2", "#FFB36B"], "alpha": 0.35},
      {"type": "stars", "n": 70, "top": 0.4, "alpha": 0.6},
      {"type": "grain", "amount": 0.05},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Romantic Sunset - music break"
  });
})();
