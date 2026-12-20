/* ===== retro-bollywood : Retro Bollywood — old film poster, 70s and 80s =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("retro-bollywood-intro", {
    "radial": true,
    "sky": [[0, "#FFB347"], [0.5, "#E8441F"], [1, "#5A0F1A"]],
    "layers": [
      {"type": "sunburst", "x": 0.5, "y": 0.45, "color": "#FFD23F", "alpha": 0.22, "n": 28, "spin": 0.04},
      {"type": "dust", "n": 50, "color": "#FFF4DE", "alpha": 0.4},
      {"type": "leak", "colors": ["#FFB347", "#FF4F7B"], "alpha": 0.3},
      {"type": "grain", "amount": 0.11},
      {"type": "scanlines", "alpha": 0.05},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Retro Bollywood - opening"
  });
  LV.moodScene("retro-bollywood-chorus", {
    "radial": true,
    "sky": [[0, "#FFB347"], [0.5, "#E8441F"], [1, "#5A0F1A"]],
    "layers": [
      {"type": "sunburst", "x": 0.5, "y": 0.45, "color": "#FFD23F", "alpha": 0.22, "n": 28, "spin": 0.04},
      {"type": "dust", "n": 50, "color": "#FFF4DE", "alpha": 0.4},
      {"type": "leak", "colors": ["#FFB347", "#FF4F7B"], "alpha": 0.3},
      {"type": "bokeh", "n": 16, "colors": ["#FFD23F", "#FFF4DE"], "alpha": 0.3},
      {"type": "grain", "amount": 0.11},
      {"type": "scanlines", "alpha": 0.05},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Retro Bollywood - chorus (mukhda)"
  });
  LV.moodScene("retro-bollywood-verse", {
    "radial": true,
    "sky": [[0, "#2FB3A8"], [0.55, "#1C6E78"], [1, "#2A0F1A"]],
    "layers": [
      {"type": "sunburst", "x": 0.5, "y": 0.45, "color": "#FFD23F", "alpha": 0.22, "n": 28, "spin": 0.04},
      {"type": "dust", "n": 50, "color": "#FFF4DE", "alpha": 0.4},
      {"type": "leak", "colors": ["#FFB347", "#FF4F7B"], "alpha": 0.3},
      {"type": "grain", "amount": 0.11},
      {"type": "scanlines", "alpha": 0.05},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Retro Bollywood - verse (antara)"
  });
  LV.moodScene("retro-bollywood-break", {
    "radial": true,
    "sky": [[0, "#FF6B9A"], [0.55, "#B0244A"], [1, "#3A0818"]],
    "layers": [
      {"type": "sunburst", "x": 0.5, "y": 0.45, "color": "#FFD23F", "alpha": 0.22, "n": 28, "spin": 0.04},
      {"type": "dust", "n": 50, "color": "#FFF4DE", "alpha": 0.4},
      {"type": "leak", "colors": ["#FFB347", "#FF4F7B"], "alpha": 0.3},
      {"type": "grain", "amount": 0.11},
      {"type": "scanlines", "alpha": 0.05},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Retro Bollywood - music break"
  });
})();
