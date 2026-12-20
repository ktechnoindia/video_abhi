/* ===== dance-party : Dance Party — bright colours, words jump on the beat =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("dance-party-intro", {
    "diagonal": true,
    "sky": [[0, "#FF2D95"], [0.5, "#7B2FF7"], [1, "#00C2FF"]],
    "layers": [
      {"type": "rings", "color": "#FFFFFF", "alpha": 0.3},
      {"type": "bokeh", "n": 20, "colors": ["#FFE600", "#FFFFFF", "#00F0FF"], "alpha": 0.35, "pulse": 1},
      {"type": "eq", "colors": ["#FFFFFF", "#FFE600"], "alpha": 0.35}
    ],
    "title": "Dance Party - opening"
  });
  LV.moodScene("dance-party-chorus", {
    "diagonal": true,
    "sky": [[0, "#FF2D95"], [0.5, "#7B2FF7"], [1, "#00C2FF"]],
    "layers": [
      {"type": "rings", "color": "#FFFFFF", "alpha": 0.3},
      {"type": "bokeh", "n": 20, "colors": ["#FFE600", "#FFFFFF", "#00F0FF"], "alpha": 0.35, "pulse": 1},
      {"type": "confetti", "n": 80, "colors": ["#FFE600", "#FFFFFF", "#00F0FF", "#FF2D95"]},
      {"type": "eq", "colors": ["#FFFFFF", "#FFE600"], "alpha": 0.35}
    ],
    "title": "Dance Party - chorus (mukhda)"
  });
  LV.moodScene("dance-party-verse", {
    "diagonal": true,
    "sky": [[0, "#7B2FF7"], [0.5, "#2D5BFF"], [1, "#00E0C6"]],
    "layers": [
      {"type": "rings", "color": "#FFFFFF", "alpha": 0.3},
      {"type": "bokeh", "n": 20, "colors": ["#FFE600", "#FFFFFF", "#00F0FF"], "alpha": 0.35, "pulse": 1},
      {"type": "eq", "colors": ["#FFFFFF", "#FFE600"], "alpha": 0.35}
    ],
    "title": "Dance Party - verse (antara)"
  });
  LV.moodScene("dance-party-break", {
    "diagonal": true,
    "sky": [[0, "#FF8A00"], [0.5, "#FF2D95"], [1, "#7B2FF7"]],
    "layers": [
      {"type": "rings", "color": "#FFFFFF", "alpha": 0.3},
      {"type": "bokeh", "n": 20, "colors": ["#FFE600", "#FFFFFF", "#00F0FF"], "alpha": 0.35, "pulse": 1},
      {"type": "confetti", "n": 80, "colors": ["#FFE600", "#FFFFFF", "#00F0FF", "#FF2D95"]},
      {"type": "eq", "colors": ["#FFFFFF", "#FFE600"], "alpha": 0.35}
    ],
    "title": "Dance Party - music break"
  });
})();
