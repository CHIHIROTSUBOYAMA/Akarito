/* AKARITO — site behaviors: city light-up, reveals, particles, header */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     header scroll state
     ---------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------
     scroll reveal
     ---------------------------------------------------------- */
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.18 }
  );
  document.querySelectorAll(".reveal, .concept").forEach(function (el) {
    io.observe(el);
  });

  /* ----------------------------------------------------------
     city: generate windows from building configs
     ---------------------------------------------------------- */
  var winLayer = document.getElementById("win-layer");
  var SVGNS = "http://www.w3.org/2000/svg";

  // x, y, w, h of building; cols/rows of window grid
  var BUILDINGS = [
    { x: 60,   y: 250, w: 96,  h: 160, cols: 3, rows: 5 },
    { x: 178,  y: 190, w: 74,  h: 220, cols: 2, rows: 7 },
    { x: 274,  y: 286, w: 110, h: 124, cols: 4, rows: 4 },
    { x: 408,  y: 150, w: 88,  h: 260, cols: 3, rows: 8 },
    { x: 518,  y: 264, w: 70,  h: 146, cols: 2, rows: 5 },
    { x: 906,  y: 216, w: 84,  h: 194, cols: 3, rows: 6 },
    { x: 1012, y: 130, w: 96,  h: 280, cols: 3, rows: 9 },
    { x: 1130, y: 272, w: 104, h: 138, cols: 4, rows: 4 },
    { x: 1256, y: 206, w: 76,  h: 204, cols: 2, rows: 6 }
  ];

  var windows = [];
  if (winLayer) {
    BUILDINGS.forEach(function (b) {
      var padX = 12, padTop = 16, padBot = 12;
      var gw = (b.w - padX * 2) / b.cols;
      var gh = (b.h - padTop - padBot) / b.rows;
      var ww = Math.min(gw * 0.52, 16);
      var wh = Math.min(gh * 0.5, 14);
      for (var r = 0; r < b.rows; r++) {
        for (var c = 0; c < b.cols; c++) {
          var rect = document.createElementNS(SVGNS, "rect");
          rect.setAttribute("class", "win");
          rect.setAttribute("x", (b.x + padX + c * gw + (gw - ww) / 2).toFixed(1));
          rect.setAttribute("y", (b.y + padTop + r * gh + (gh - wh) / 2).toFixed(1));
          rect.setAttribute("width", ww.toFixed(1));
          rect.setAttribute("height", wh.toFixed(1));
          winLayer.appendChild(rect);
          windows.push(rect);
        }
      }
    });
  }

  /* ----------------------------------------------------------
     city: line draw-in
     ---------------------------------------------------------- */
  var drawEls = Array.prototype.slice.call(
    document.querySelectorAll(".city .draw")
  );

  function drawCity(done) {
    if (prefersReduced || drawEls.length === 0) {
      done();
      return;
    }
    drawEls.forEach(function (el, i) {
      el.setAttribute("pathLength", "1");
      el.style.strokeDasharray = "1";
      el.style.strokeDashoffset = "1";
      // force layout so the transition fires
      void el.getBoundingClientRect();
      el.style.transition =
        "stroke-dashoffset 1.1s cubic-bezier(0.4,0,0.2,1) " + (i * 28) + "ms";
      el.style.strokeDashoffset = "0";
    });
    setTimeout(done, 900);
  }

  /* ----------------------------------------------------------
     city: windows light up one by one, then live twinkle
     ---------------------------------------------------------- */
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function lightUp() {
    var pool = shuffle(windows.slice());
    var onCount = Math.floor(pool.length * 0.62);
    if (prefersReduced) {
      pool.slice(0, onCount).forEach(function (w) { w.classList.add("on"); });
      return;
    }
    pool.slice(0, onCount).forEach(function (w, i) {
      setTimeout(function () {
        w.classList.add("on");
        // random per-window flicker phase
        w.style.animationDelay = (Math.random() * 7).toFixed(2) + "s";
      }, 200 + i * 38 + Math.random() * 120);
    });
    // ambient: occasionally toggle a random window
    setInterval(function () {
      if (document.hidden) return;
      var w = windows[Math.floor(Math.random() * windows.length)];
      w.classList.toggle("on");
    }, 2600);
  }

  if (windows.length) {
    drawCity(lightUp);
  }

  /* ----------------------------------------------------------
     particles
     ---------------------------------------------------------- */
  var pHost = document.querySelector(".particles");
  if (pHost && !prefersReduced) {
    var COUNT = 26;
    for (var i = 0; i < COUNT; i++) {
      var p = document.createElement("span");
      p.className = "particle";
      var size = 2 + Math.random() * 4;
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.left = (Math.random() * 100).toFixed(1) + "%";
      p.style.setProperty("--dur", (9 + Math.random() * 14).toFixed(1) + "s");
      p.style.setProperty("--delay", (-Math.random() * 20).toFixed(1) + "s");
      p.style.setProperty("--rise", "-" + (40 + Math.random() * 50).toFixed(0) + "vh");
      p.style.setProperty("--sway", ((Math.random() - 0.5) * 120).toFixed(0) + "px");
      p.style.setProperty("--op", (0.25 + Math.random() * 0.5).toFixed(2));
      pHost.appendChild(p);
    }
  }
})();
