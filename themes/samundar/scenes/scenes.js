/* ===== samundar : Samundar — ocean waves, sea and sky =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("samundar-intro", {
    "sky": [[0, "#0E4D6B"], [0.45, "#3FA3B8"], [0.62, "#CFEFF0"], [1, "#CFEFF0"]],
    "layers": [
      {"type": "sun", "x": 0.7, "y": 0.36, "r": 80, "glow": "#FFFFFF", "halo": 0.6, "top": "#FFFFFF", "bottom": "#FFF6D8"},
      {"type": "waves", "colors": ["#3FA9C0", "#2B8DA6", "#1F7392", "#155E7E", "#0C4A66"], "y": 0.56, "gap": 0.07, "foam": true},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.35},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Samundar - opening"
  });
  LV.moodScene("samundar-chorus", {
    "sky": [[0, "#0E4D6B"], [0.45, "#3FA3B8"], [0.62, "#CFEFF0"], [1, "#CFEFF0"]],
    "layers": [
      {"type": "sun", "x": 0.7, "y": 0.36, "r": 80, "glow": "#FFFFFF", "halo": 0.6, "top": "#FFFFFF", "bottom": "#FFF6D8"},
      {"type": "waves", "colors": ["#3FA9C0", "#2B8DA6", "#1F7392", "#155E7E", "#0C4A66"], "y": 0.56, "gap": 0.07, "foam": true},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.35},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Samundar - chorus (mukhda)"
  });
  LV.moodScene("samundar-verse", {
    "sky": [[0, "#3A2A5E"], [0.45, "#D2708A"], [0.62, "#FFD2A8"], [1, "#FFD2A8"]],
    "layers": [
      {"type": "sun", "x": 0.7, "y": 0.36, "r": 80, "glow": "#FFFFFF", "halo": 0.6, "top": "#FFFFFF", "bottom": "#FFF6D8"},
      {"type": "waves", "colors": ["#3FA9C0", "#2B8DA6", "#1F7392", "#155E7E", "#0C4A66"], "y": 0.56, "gap": 0.07, "foam": true},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.35},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Samundar - verse (antara)"
  });
  LV.moodScene("samundar-break", {
    "sky": [[0, "#06223A"], [0.5, "#123E5E"], [0.62, "#5A86A8"], [1, "#5A86A8"]],
    "layers": [
      {"type": "waves", "colors": ["#3FA9C0", "#2B8DA6", "#1F7392", "#155E7E", "#0C4A66"], "y": 0.56, "gap": 0.07, "foam": true},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.35},
      {"type": "moon", "x": 0.3, "y": 0.22, "r": 60},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Samundar - music break"
  });
})();
