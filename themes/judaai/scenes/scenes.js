/* ===== judaai : Judaai — sad songs, slow and blue =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("judaai-intro", {
    "sky": [[0, "#11161F"], [0.5, "#26303D"], [1, "#3B4552"]],
    "layers": [
      {"type": "fog", "color": "#8A9AAE", "alpha": 0.16, "y": 0.45, "n": 6},
      {"type": "dust", "n": 50, "color": "#DDE6F0", "alpha": 0.3},
      {"type": "drops", "n": 24, "alpha": 0.4},
      {"type": "grain", "amount": 0.06},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Judaai - opening"
  });
  LV.moodScene("judaai-chorus", {
    "sky": [[0, "#11161F"], [0.5, "#26303D"], [1, "#3B4552"]],
    "layers": [
      {"type": "fog", "color": "#8A9AAE", "alpha": 0.16, "y": 0.45, "n": 6},
      {"type": "dust", "n": 50, "color": "#DDE6F0", "alpha": 0.3},
      {"type": "rain", "n": 60, "alpha": 0.14, "speed": 900},
      {"type": "drops", "n": 24, "alpha": 0.4},
      {"type": "glow", "x": 0.5, "y": 0.3, "r": 0.4, "color": "#7C93B0", "alpha": 0.35},
      {"type": "grain", "amount": 0.06},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Judaai - chorus (mukhda)"
  });
  LV.moodScene("judaai-verse", {
    "sky": [[0, "#11161F"], [0.5, "#26303D"], [1, "#3B4552"]],
    "layers": [
      {"type": "fog", "color": "#8A9AAE", "alpha": 0.16, "y": 0.45, "n": 6},
      {"type": "dust", "n": 50, "color": "#DDE6F0", "alpha": 0.3},
      {"type": "rain", "n": 60, "alpha": 0.14, "speed": 900},
      {"type": "drops", "n": 24, "alpha": 0.4},
      {"type": "grain", "amount": 0.06},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Judaai - verse (antara)"
  });
  LV.moodScene("judaai-break", {
    "sky": [[0, "#11161F"], [0.5, "#26303D"], [1, "#3B4552"]],
    "layers": [
      {"type": "fog", "color": "#8A9AAE", "alpha": 0.16, "y": 0.45, "n": 6},
      {"type": "dust", "n": 50, "color": "#DDE6F0", "alpha": 0.3},
      {"type": "rain", "n": 60, "alpha": 0.14, "speed": 900},
      {"type": "grain", "amount": 0.06},
      {"type": "vignette", "amount": 0.6}
    ],
    "title": "Judaai - music break"
  });
})();
