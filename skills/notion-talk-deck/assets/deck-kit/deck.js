/* notion-talk-deck runtime. No dependencies.
   Keys: arrows / space / PageUp / PageDown move, Home / End jump, G toggles the grid,
   F toggles fullscreen, a number then Enter jumps to that slide. The URL hash holds the slide number. */
(function () {
  var W = 1920, H = 1080;
  var deck = document.querySelector(".deck");
  var slides = Array.prototype.slice.call(deck.querySelectorAll(".slide"));
  var frames = slides.map(function (slide, i) {
    var frame = document.createElement("div");
    frame.className = "frame";
    frame.dataset.n = String(i + 1);
    slide.parentNode.insertBefore(frame, slide);
    frame.appendChild(slide);
    return frame;
  });
  var index = 0;
  var mode = "present"; // "present" or "grid"
  var typed = "";

  function fit(frame, scale) {
    frame.style.width = W * scale + "px";
    frame.style.height = H * scale + "px";
    frame.firstChild.style.transform = "scale(" + scale + ")";
  }

  function layout() {
    document.body.dataset.mode = mode;
    if (mode === "present") {
      var scale = Math.min(window.innerWidth / W, window.innerHeight / H);
      frames.forEach(function (f, i) {
        f.hidden = i !== index;
        fit(f, scale);
      });
    } else {
      var cols = window.innerWidth > 1500 ? 3 : window.innerWidth > 900 ? 2 : 1;
      var gap = 24;
      var cell = (window.innerWidth - gap * (cols + 1)) / cols;
      frames.forEach(function (f) {
        f.hidden = false;
        fit(f, cell / W);
      });
    }
  }

  function go(n) {
    index = Math.max(0, Math.min(slides.length - 1, n));
    history.replaceState(null, "", "#" + (index + 1));
    layout();
  }

  function show(n) {
    mode = "present";
    go(n);
  }

  deck.addEventListener("click", function (e) {
    var frame = e.target.closest(".frame");
    if (mode === "grid" && frame) show(Number(frame.dataset.n) - 1);
    else if (mode === "present") go(index + (e.clientX < window.innerWidth / 3 ? -1 : 1));
  });

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (/^[0-9]$/.test(k)) { typed += k; return; }
    if (k === "Enter" && typed) { show(Number(typed) - 1); typed = ""; return; }
    typed = "";
    if (k === "ArrowRight" || k === "ArrowDown" || k === " " || k === "PageDown") { go(index + 1); e.preventDefault(); }
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { go(index - 1); e.preventDefault(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else if (k === "g" || k === "G") { mode = mode === "grid" ? "present" : "grid"; layout(); }
    else if (k === "f" || k === "F") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    }
  });

  window.addEventListener("resize", layout);
  window.addEventListener("beforeprint", function () { frames.forEach(function (f) { f.hidden = false; fit(f, 1); }); });
  window.addEventListener("afterprint", layout);

  window.addEventListener("hashchange", function () {
    var n = parseInt((location.hash || "").slice(1), 10);
    if (!isNaN(n) && n - 1 !== index) show(n - 1);
  });

  var start = parseInt((location.hash || "").slice(1), 10);
  go(isNaN(start) ? 0 : start - 1);
  window.deck = { go: show, count: slides.length };
})();
