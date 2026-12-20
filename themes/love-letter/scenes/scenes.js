/* ===== love-letter : Love Letter — handwritten ink on paper =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("love-letter-intro", {
    "sky": [[0, "#F3E6CC"], [1, "#EAD9B8"]],
    "layers": [
      {"type": "paper", "color": "#F3E6CC"},
      {"type": "hearts", "n": 6, "colors": ["#C8455A"], "alpha": 0.14, "size": 30},
      {"type": "dust", "n": 30, "color": "#8A6A40", "alpha": 0.25}
    ],
    "title": "Love Letter - opening"
  });
  LV.moodScene("love-letter-chorus", {
    "sky": [[0, "#F3E6CC"], [1, "#EAD9B8"]],
    "layers": [
      {"type": "paper", "color": "#F3E6CC"},
      {"type": "hearts", "n": 6, "colors": ["#C8455A"], "alpha": 0.14, "size": 30},
      {"type": "dust", "n": 30, "color": "#8A6A40", "alpha": 0.25},
      {"type": "petals", "n": 10, "colors": ["#B0213A", "#C8455A"], "size": 14, "speed": 25, "alpha": 0.55}
    ],
    "title": "Love Letter - chorus (mukhda)"
  });
  LV.moodScene("love-letter-verse", {
    "sky": [[0, "#F3E6CC"], [1, "#EAD9B8"]],
    "layers": [
      {"type": "paper", "color": "#F3E6CC"},
      {"type": "hearts", "n": 6, "colors": ["#C8455A"], "alpha": 0.14, "size": 30},
      {"type": "dust", "n": 30, "color": "#8A6A40", "alpha": 0.25}
    ],
    "title": "Love Letter - verse (antara)"
  });
  LV.moodScene("love-letter-break", {
    "sky": [[0, "#F3E6CC"], [1, "#EAD9B8"]],
    "layers": [
      {"type": "paper", "color": "#F3E6CC"},
      {"type": "dust", "n": 30, "color": "#8A6A40", "alpha": 0.25}
    ],
    "title": "Love Letter - music break"
  });
})();
