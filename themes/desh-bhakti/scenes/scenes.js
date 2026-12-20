/* ===== desh-bhakti : Desh Bhakti — the tricolour, saffron white and green =====
   A song theme: its scenes are moods described as data and drawn by
   lib/art-moods.js. Change a colour or a layer here to change the look. */
(function () {
  var LV = window.LV;
  LV.moodScene("desh-bhakti-intro", {
    "sky": [[0, "#3F86C4"], [0.6, "#A9D3F0"], [1, "#EAF4FB"]],
    "layers": [
      {"type": "rays", "x": 0.5, "y": 0.0, "n": 12, "color": "#FFFFFF", "alpha": 0.16, "spin": 0.01},
      {"type": "flag", "x": 0.32, "y": 0.12, "w": 0.36},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.4}
    ],
    "title": "Desh Bhakti - opening"
  });
  LV.moodScene("desh-bhakti-chorus", {
    "sky": [[0, "#3F86C4"], [0.6, "#A9D3F0"], [1, "#EAF4FB"]],
    "layers": [
      {"type": "rays", "x": 0.5, "y": 0.0, "n": 12, "color": "#FFFFFF", "alpha": 0.16, "spin": 0.01},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.4},
      {"type": "ribbons", "colors": ["#FF9933", "#FFFFFF", "#138808"], "y": 0.35, "gap": 0.08, "thick": 0.07}
    ],
    "title": "Desh Bhakti - chorus (mukhda)"
  });
  LV.moodScene("desh-bhakti-verse", {
    "sky": [[0, "#3F86C4"], [0.6, "#A9D3F0"], [1, "#EAF4FB"]],
    "layers": [
      {"type": "rays", "x": 0.5, "y": 0.0, "n": 12, "color": "#FFFFFF", "alpha": 0.16, "spin": 0.01},
      {"type": "flag", "x": 0.32, "y": 0.12, "w": 0.36},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.4}
    ],
    "title": "Desh Bhakti - verse (antara)"
  });
  LV.moodScene("desh-bhakti-break", {
    "sky": [[0, "#3F86C4"], [0.6, "#A9D3F0"], [1, "#EAF4FB"]],
    "layers": [
      {"type": "rays", "x": 0.5, "y": 0.0, "n": 12, "color": "#FFFFFF", "alpha": 0.16, "spin": 0.01},
      {"type": "dust", "n": 30, "color": "#FFFFFF", "alpha": 0.4},
      {"type": "confetti", "n": 60, "colors": ["#FF9933", "#FFFFFF", "#138808"]}
    ],
    "title": "Desh Bhakti - music break"
  });
})();
