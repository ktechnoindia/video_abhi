/* ===== chandni-raat : Chandni Raat — moonlit night, silver and blue =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("chandni-raat-intro", {
    "sky": [[0, "#060B24"], [0.6, "#14224F"], [1, "#2A3A6E"]],
    "layers": [
      {"type": "stars", "n": 160, "top": 0.75},
      {"type": "moon", "x": 0.74, "y": 0.24, "r": 95},
      {"type": "hills", "colors": ["#0E1838", "#0A1230"], "y": 0.78, "amp": 0.04},
      {"type": "fog", "color": "#7D8FC0", "alpha": 0.1, "y": 0.7},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Chandni Raat - opening"
  });
  LV.moodScene("chandni-raat-chorus", {
    "sky": [[0, "#060B24"], [0.6, "#14224F"], [1, "#2A3A6E"]],
    "layers": [
      {"type": "stars", "n": 160, "top": 0.75},
      {"type": "moon", "x": 0.74, "y": 0.24, "r": 95},
      {"type": "hills", "colors": ["#0E1838", "#0A1230"], "y": 0.78, "amp": 0.04},
      {"type": "fireflies", "n": 22, "top": 0.55},
      {"type": "fog", "color": "#7D8FC0", "alpha": 0.1, "y": 0.7},
      {"type": "bokeh", "n": 14, "colors": ["#BFD4FF", "#FFFFFF"], "alpha": 0.22, "speed": 4},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Chandni Raat - chorus (mukhda)"
  });
  LV.moodScene("chandni-raat-verse", {
    "sky": [[0, "#060B24"], [0.6, "#14224F"], [1, "#2A3A6E"]],
    "layers": [
      {"type": "stars", "n": 160, "top": 0.75},
      {"type": "moon", "x": 0.74, "y": 0.24, "r": 95},
      {"type": "hills", "colors": ["#0E1838", "#0A1230"], "y": 0.78, "amp": 0.04},
      {"type": "fireflies", "n": 22, "top": 0.55},
      {"type": "fog", "color": "#7D8FC0", "alpha": 0.1, "y": 0.7},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Chandni Raat - verse (antara)"
  });
  LV.moodScene("chandni-raat-break", {
    "sky": [[0, "#060B24"], [0.6, "#14224F"], [1, "#2A3A6E"]],
    "layers": [
      {"type": "stars", "n": 160, "top": 0.75},
      {"type": "moon", "x": 0.74, "y": 0.24, "r": 95},
      {"type": "fireflies", "n": 22, "top": 0.55},
      {"type": "fog", "color": "#7D8FC0", "alpha": 0.1, "y": 0.7},
      {"type": "dust", "n": 50, "color": "#DCE6FF", "alpha": 0.4},
      {"type": "vignette", "amount": 0.5}
    ],
    "title": "Chandni Raat - music break"
  });
})();
