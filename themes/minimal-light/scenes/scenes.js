/* ===== minimal-light : Minimal Light — clean, white and simple =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("minimal-light-intro", {
    "sky": [[0, "#FBF9F6"], [1, "#EFEAE2"]],
    "layers": [
      {"type": "blobs", "colors": ["#FFD6C9", "#CFE3FF", "#E5D9FF"], "alpha": 0.5},
      {"type": "dust", "n": 30, "color": "#9CA3AF", "alpha": 0.3}
    ],
    "title": "Minimal Light - opening"
  });
  LV.moodScene("minimal-light-chorus", {
    "sky": [[0, "#FBF9F6"], [1, "#EFEAE2"]],
    "layers": [
      {"type": "blobs", "colors": ["#FFD6C9", "#CFE3FF", "#E5D9FF"], "alpha": 0.5},
      {"type": "dust", "n": 30, "color": "#9CA3AF", "alpha": 0.3}
    ],
    "title": "Minimal Light - chorus (mukhda)"
  });
  LV.moodScene("minimal-light-verse", {
    "sky": [[0, "#F6F8FB"], [1, "#E8EEF5"]],
    "layers": [
      {"type": "blobs", "colors": ["#FFD6C9", "#CFE3FF", "#E5D9FF"], "alpha": 0.5},
      {"type": "dust", "n": 30, "color": "#9CA3AF", "alpha": 0.3}
    ],
    "title": "Minimal Light - verse (antara)"
  });
  LV.moodScene("minimal-light-break", {
    "sky": [[0, "#FBF9F6"], [1, "#EFEAE2"]],
    "layers": [
      {"type": "blobs", "colors": ["#FFD6C9", "#CFE3FF", "#E5D9FF"], "alpha": 0.5},
      {"type": "dust", "n": 30, "color": "#9CA3AF", "alpha": 0.3},
      {"type": "hearts", "n": 5, "colors": ["#F3B8A8"], "alpha": 0.3}
    ],
    "title": "Minimal Light - music break"
  });
})();
