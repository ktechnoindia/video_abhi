/* ===== cinematic : Cinematic — film look with black bars =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("cinematic-intro", {
    "sky": [[0, "#0B2A33"], [0.55, "#1F4A52"], [0.85, "#B5683A"], [1, "#E89A55"]],
    "layers": [
      {"type": "rays", "x": 0.85, "y": -0.05, "n": 10, "color": "#FFD9A8", "alpha": 0.14, "spin": 0.006},
      {"type": "dust", "n": 70, "color": "#FFE9C8", "alpha": 0.45},
      {"type": "leak", "colors": ["#FF8A3D", "#2BB3C0"], "alpha": 0.25},
      {"type": "grain", "amount": 0.08},
      {"type": "vignette", "amount": 0.55},
      {"type": "letterbox", "amount": 0.1}
    ],
    "title": "Cinematic - opening"
  });
  LV.moodScene("cinematic-chorus", {
    "sky": [[0, "#0B2A33"], [0.55, "#1F4A52"], [0.85, "#B5683A"], [1, "#E89A55"]],
    "layers": [
      {"type": "rays", "x": 0.85, "y": -0.05, "n": 10, "color": "#FFD9A8", "alpha": 0.14, "spin": 0.006},
      {"type": "dust", "n": 70, "color": "#FFE9C8", "alpha": 0.45},
      {"type": "leak", "colors": ["#FF8A3D", "#2BB3C0"], "alpha": 0.25},
      {"type": "bokeh", "n": 14, "colors": ["#FFB86B", "#7FD3DE"], "alpha": 0.25},
      {"type": "grain", "amount": 0.08},
      {"type": "vignette", "amount": 0.55},
      {"type": "letterbox", "amount": 0.1}
    ],
    "title": "Cinematic - chorus (mukhda)"
  });
  LV.moodScene("cinematic-verse", {
    "sky": [[0, "#081E26"], [0.6, "#163A42"], [1, "#7A4A2E"]],
    "layers": [
      {"type": "rays", "x": 0.85, "y": -0.05, "n": 10, "color": "#FFD9A8", "alpha": 0.14, "spin": 0.006},
      {"type": "dust", "n": 70, "color": "#FFE9C8", "alpha": 0.45},
      {"type": "leak", "colors": ["#FF8A3D", "#2BB3C0"], "alpha": 0.25},
      {"type": "grain", "amount": 0.08},
      {"type": "vignette", "amount": 0.55},
      {"type": "letterbox", "amount": 0.1}
    ],
    "title": "Cinematic - verse (antara)"
  });
  LV.moodScene("cinematic-break", {
    "sky": [[0, "#0B2A33"], [0.55, "#1F4A52"], [0.85, "#B5683A"], [1, "#E89A55"]],
    "layers": [
      {"type": "dust", "n": 70, "color": "#FFE9C8", "alpha": 0.45},
      {"type": "leak", "colors": ["#FF8A3D", "#2BB3C0"], "alpha": 0.25},
      {"type": "grain", "amount": 0.08},
      {"type": "vignette", "amount": 0.55},
      {"type": "letterbox", "amount": 0.1}
    ],
    "title": "Cinematic - music break"
  });
})();
