/* ===== baarish : Baarish — monsoon rain on the window =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("baarish-intro", {
    "sky": [[0, "#1B2633"], [0.5, "#2E4256"], [1, "#4A6378"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFB867", "#6FB8FF", "#FFE0A8"], "alpha": 0.3, "speed": 2, "size": [50, 160]},
      {"type": "fog", "color": "#9FB3C8", "alpha": 0.12, "y": 0.6},
      {"type": "rain", "n": 180, "alpha": 0.32},
      {"type": "drops", "n": 36, "alpha": 0.55},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Baarish - opening"
  });
  LV.moodScene("baarish-chorus", {
    "sky": [[0, "#1B2633"], [0.5, "#2E4256"], [1, "#4A6378"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFB867", "#6FB8FF", "#FFE0A8"], "alpha": 0.3, "speed": 2, "size": [50, 160]},
      {"type": "fog", "color": "#9FB3C8", "alpha": 0.12, "y": 0.6},
      {"type": "rain", "n": 180, "alpha": 0.32},
      {"type": "drops", "n": 36, "alpha": 0.55},
      {"type": "lightning", "every": 17, "alpha": 0.3},
      {"type": "rain", "n": 120, "alpha": 0.22, "seed": 31, "length": 90},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Baarish - chorus (mukhda)"
  });
  LV.moodScene("baarish-verse", {
    "sky": [[0, "#1B2633"], [0.5, "#2E4256"], [1, "#4A6378"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFB867", "#6FB8FF", "#FFE0A8"], "alpha": 0.3, "speed": 2, "size": [50, 160]},
      {"type": "fog", "color": "#9FB3C8", "alpha": 0.12, "y": 0.6},
      {"type": "rain", "n": 180, "alpha": 0.32},
      {"type": "drops", "n": 36, "alpha": 0.55},
      {"type": "lightning", "every": 17, "alpha": 0.3},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Baarish - verse (antara)"
  });
  LV.moodScene("baarish-break", {
    "sky": [[0, "#1B2633"], [0.5, "#2E4256"], [1, "#4A6378"]],
    "layers": [
      {"type": "bokeh", "n": 22, "colors": ["#FFB867", "#6FB8FF", "#FFE0A8"], "alpha": 0.3, "speed": 2, "size": [50, 160]},
      {"type": "fog", "color": "#9FB3C8", "alpha": 0.12, "y": 0.6},
      {"type": "drops", "n": 36, "alpha": 0.55},
      {"type": "rain", "n": 70, "alpha": 0.2, "seed": 37},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Baarish - music break"
  });
})();
