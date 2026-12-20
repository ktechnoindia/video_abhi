/* ===== basant : Basant — spring, yellow fields and butterflies =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("basant-intro", {
    "sky": [[0, "#6FBCEB"], [0.6, "#CDEBFA"], [1, "#FFF6C8"]],
    "layers": [
      {"type": "sun", "x": 0.2, "y": 0.2, "r": 80, "glow": "#FFF2A8", "halo": 0.6, "top": "#FFFFF0", "bottom": "#FFE27A"},
      {"type": "hills", "colors": ["#9CC94A", "#F2CC1A", "#E8B90F"], "y": 0.62, "gap": 0.08, "amp": 0.04},
      {"type": "petals", "n": 26, "colors": ["#FFFFFF", "#FFF27A", "#FFD23F"], "size": 14, "speed": 30, "wind": 30},
      {"type": "butterflies", "n": 5, "colors": ["#FF8A3D", "#FFFFFF", "#7A5CFF"]}
    ],
    "title": "Basant - opening"
  });
  LV.moodScene("basant-chorus", {
    "sky": [[0, "#6FBCEB"], [0.6, "#CDEBFA"], [1, "#FFF6C8"]],
    "layers": [
      {"type": "sun", "x": 0.2, "y": 0.2, "r": 80, "glow": "#FFF2A8", "halo": 0.6, "top": "#FFFFF0", "bottom": "#FFE27A"},
      {"type": "hills", "colors": ["#9CC94A", "#F2CC1A", "#E8B90F"], "y": 0.62, "gap": 0.08, "amp": 0.04},
      {"type": "petals", "n": 26, "colors": ["#FFFFFF", "#FFF27A", "#FFD23F"], "size": 14, "speed": 30, "wind": 30},
      {"type": "butterflies", "n": 5, "colors": ["#FF8A3D", "#FFFFFF", "#7A5CFF"]},
      {"type": "bokeh", "n": 14, "colors": ["#FFFFFF", "#FFF27A"], "alpha": 0.35}
    ],
    "title": "Basant - chorus (mukhda)"
  });
  LV.moodScene("basant-verse", {
    "sky": [[0, "#6FBCEB"], [0.6, "#CDEBFA"], [1, "#FFF6C8"]],
    "layers": [
      {"type": "sun", "x": 0.2, "y": 0.2, "r": 80, "glow": "#FFF2A8", "halo": 0.6, "top": "#FFFFF0", "bottom": "#FFE27A"},
      {"type": "hills", "colors": ["#9CC94A", "#F2CC1A", "#E8B90F"], "y": 0.62, "gap": 0.08, "amp": 0.04},
      {"type": "petals", "n": 26, "colors": ["#FFFFFF", "#FFF27A", "#FFD23F"], "size": 14, "speed": 30, "wind": 30},
      {"type": "butterflies", "n": 5, "colors": ["#FF8A3D", "#FFFFFF", "#7A5CFF"]}
    ],
    "title": "Basant - verse (antara)"
  });
  LV.moodScene("basant-break", {
    "sky": [[0, "#6FBCEB"], [0.6, "#CDEBFA"], [1, "#FFF6C8"]],
    "layers": [
      {"type": "sun", "x": 0.2, "y": 0.2, "r": 80, "glow": "#FFF2A8", "halo": 0.6, "top": "#FFFFF0", "bottom": "#FFE27A"},
      {"type": "hills", "colors": ["#9CC94A", "#F2CC1A", "#E8B90F"], "y": 0.62, "gap": 0.08, "amp": 0.04},
      {"type": "petals", "n": 26, "colors": ["#FFFFFF", "#FFF27A", "#FFD23F"], "size": 14, "speed": 30, "wind": 30}
    ],
    "title": "Basant - music break"
  });
})();
