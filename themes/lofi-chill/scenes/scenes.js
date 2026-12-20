/* ===== lofi-chill : Lo-fi Chill — soft purple, slow and cosy =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("lofi-chill-intro", {
    "sky": [[0, "#2A1F4A"], [0.6, "#4B3A73"], [1, "#7A5E8E"]],
    "layers": [
      {"type": "blobs", "colors": ["#FF9CCF", "#7FD6E0", "#B99CFF"], "alpha": 0.4},
      {"type": "stars", "n": 50, "top": 0.5, "alpha": 0.5},
      {"type": "dust", "n": 40, "color": "#FFFFFF", "alpha": 0.3},
      {"type": "grain", "amount": 0.09},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Lo-fi Chill - opening"
  });
  LV.moodScene("lofi-chill-chorus", {
    "sky": [[0, "#2A1F4A"], [0.6, "#4B3A73"], [1, "#7A5E8E"]],
    "layers": [
      {"type": "blobs", "colors": ["#FF9CCF", "#7FD6E0", "#B99CFF"], "alpha": 0.4},
      {"type": "stars", "n": 50, "top": 0.5, "alpha": 0.5},
      {"type": "dust", "n": 40, "color": "#FFFFFF", "alpha": 0.3},
      {"type": "grain", "amount": 0.09},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Lo-fi Chill - chorus (mukhda)"
  });
  LV.moodScene("lofi-chill-verse", {
    "sky": [[0, "#2A1F4A"], [0.6, "#4B3A73"], [1, "#7A5E8E"]],
    "layers": [
      {"type": "blobs", "colors": ["#FF9CCF", "#7FD6E0", "#B99CFF"], "alpha": 0.4},
      {"type": "stars", "n": 50, "top": 0.5, "alpha": 0.5},
      {"type": "dust", "n": 40, "color": "#FFFFFF", "alpha": 0.3},
      {"type": "rain", "n": 60, "alpha": 0.15, "speed": 700},
      {"type": "grain", "amount": 0.09},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Lo-fi Chill - verse (antara)"
  });
  LV.moodScene("lofi-chill-break", {
    "sky": [[0, "#2A1F4A"], [0.6, "#4B3A73"], [1, "#7A5E8E"]],
    "layers": [
      {"type": "blobs", "colors": ["#FF9CCF", "#7FD6E0", "#B99CFF"], "alpha": 0.4},
      {"type": "dust", "n": 40, "color": "#FFFFFF", "alpha": 0.3},
      {"type": "fireflies", "n": 14, "color": "#FFC2E2", "top": 0.3},
      {"type": "grain", "amount": 0.09},
      {"type": "vignette", "amount": 0.35}
    ],
    "title": "Lo-fi Chill - music break"
  });
})();
