/* ===== shaadi : Shaadi — wedding lights and marigolds =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("shaadi-intro", {
    "radial": true,
    "sky": [[0, "#B0142B"], [0.6, "#6A0A1A"], [1, "#2A0409"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFD27A", "#FF9E5E", "#FFF1C2"], "alpha": 0.35},
      {"type": "petals", "n": 26, "colors": ["#FFB300", "#FF8A00", "#FFD24A"], "size": 16, "speed": 40},
      {"type": "toran", "spans": 6},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Shaadi - opening"
  });
  LV.moodScene("shaadi-chorus", {
    "radial": true,
    "sky": [[0, "#B0142B"], [0.6, "#6A0A1A"], [1, "#2A0409"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFD27A", "#FF9E5E", "#FFF1C2"], "alpha": 0.35},
      {"type": "lights", "colors": ["#FFD27A", "#FFF1C2", "#FF9E5E"], "rows": 2},
      {"type": "petals", "n": 26, "colors": ["#FFB300", "#FF8A00", "#FFD24A"], "size": 16, "speed": 40},
      {"type": "confetti", "n": 50, "colors": ["#FFD27A", "#FF5A5A", "#FFFFFF"]},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Shaadi - chorus (mukhda)"
  });
  LV.moodScene("shaadi-verse", {
    "radial": true,
    "sky": [[0, "#B0142B"], [0.6, "#6A0A1A"], [1, "#2A0409"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFD27A", "#FF9E5E", "#FFF1C2"], "alpha": 0.35},
      {"type": "lights", "colors": ["#FFD27A", "#FFF1C2", "#FF9E5E"], "rows": 2},
      {"type": "petals", "n": 26, "colors": ["#FFB300", "#FF8A00", "#FFD24A"], "size": 16, "speed": 40},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Shaadi - verse (antara)"
  });
  LV.moodScene("shaadi-break", {
    "radial": true,
    "sky": [[0, "#B0142B"], [0.6, "#6A0A1A"], [1, "#2A0409"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFD27A", "#FF9E5E", "#FFF1C2"], "alpha": 0.35},
      {"type": "lights", "colors": ["#FFD27A", "#FFF1C2", "#FF9E5E"], "rows": 2},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Shaadi - music break"
  });
})();
