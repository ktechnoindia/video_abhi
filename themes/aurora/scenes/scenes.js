/* ===== aurora : Aurora — northern lights over the hills =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("aurora-intro", {
    "sky": [[0, "#030814"], [0.6, "#0B1A2E"], [1, "#13304A"]],
    "layers": [
      {"type": "stars", "n": 170, "top": 0.8},
      {"type": "aurora", "colors": ["#2BFFA8", "#3BC9FF", "#9B6BFF"], "y": 0.36, "alpha": 0.1},
      {"type": "hills", "colors": ["#0A1626", "#060E1A"], "y": 0.8, "amp": 0.06},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Aurora - opening"
  });
  LV.moodScene("aurora-chorus", {
    "sky": [[0, "#030814"], [0.6, "#0B1A2E"], [1, "#13304A"]],
    "layers": [
      {"type": "stars", "n": 170, "top": 0.8},
      {"type": "aurora", "colors": ["#2BFFA8", "#3BC9FF", "#9B6BFF"], "y": 0.36, "alpha": 0.1},
      {"type": "hills", "colors": ["#0A1626", "#060E1A"], "y": 0.8, "amp": 0.06},
      {"type": "aurora", "colors": ["#2BFFA8", "#FF6BD6"], "y": 0.25, "alpha": 0.07},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Aurora - chorus (mukhda)"
  });
  LV.moodScene("aurora-verse", {
    "sky": [[0, "#030814"], [0.6, "#0B1A2E"], [1, "#13304A"]],
    "layers": [
      {"type": "stars", "n": 170, "top": 0.8},
      {"type": "aurora", "colors": ["#2BFFA8", "#3BC9FF", "#9B6BFF"], "y": 0.36, "alpha": 0.1},
      {"type": "hills", "colors": ["#0A1626", "#060E1A"], "y": 0.8, "amp": 0.06},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Aurora - verse (antara)"
  });
  LV.moodScene("aurora-break", {
    "sky": [[0, "#030814"], [0.6, "#0B1A2E"], [1, "#13304A"]],
    "layers": [
      {"type": "stars", "n": 170, "top": 0.8},
      {"type": "hills", "colors": ["#0A1626", "#060E1A"], "y": 0.8, "amp": 0.06},
      {"type": "moon", "x": 0.2, "y": 0.2, "r": 55},
      {"type": "vignette", "amount": 0.45}
    ],
    "title": "Aurora - music break"
  });
})();
