(function () {
  var track = document.getElementById("car-track");
  var dotsWrap = document.getElementById("car-dots");
  if (!track || !dotsWrap) return;

  var slides = Array.prototype.slice.call(track.querySelectorAll(".car-slide"));
  var prev = document.querySelector(".car-prev");
  var next = document.querySelector(".car-next");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Desktop opens on five phones with the third one in the middle; smaller screens open on the first two.
  var desktop = window.matchMedia("(min-width: 900px)");
  function startIndex() { return desktop.matches ? 2 : 0; }
  var AUTO_MS = 3800;
  var current = 0;
  var timer = null;
  var paused = false;
  var userTookOver = false;

  var dots = slides.map(function (slide, i) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.className = "car-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", slide.querySelector("figcaption").textContent);
    dot.addEventListener("click", function () {
      stopAuto();
      goTo(i);
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function offsetFor(i) {
    var slide = slides[i];
    return slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2;
  }

  function goTo(i) {
    var n = slides.length;
    i = ((i % n) + n) % n;
    track.scrollTo({ left: offsetFor(i), behavior: reduceMotion ? "auto" : "smooth" });
  }

  function setActive(i) {
    current = i;
    var pair = i === 0 && !desktop.matches;
    slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i || (pair && k === 1)); });
    dots.forEach(function (d, k) {
      d.setAttribute("aria-selected", k === i ? "true" : "false");
      d.tabIndex = k === i ? 0 : -1;
    });
  }

  function nearestIndex() {
    if (track.scrollLeft < 2) return startIndex();
    var center = track.scrollLeft + track.clientWidth / 2;
    var best = 0;
    var bestDist = Infinity;
    slides.forEach(function (s, k) {
      var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = k; }
    });
    return best;
  }

  var ticking = false;
  track.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var i = nearestIndex();
      if (i !== current) setActive(i);
    });
  }, { passive: true });

  function goPrev() { goTo(current <= startIndex() ? slides.length - 1 : current - 1); }

  prev.addEventListener("click", function () { stopAuto(); goPrev(); });
  next.addEventListener("click", function () { stopAuto(); goTo(current + 1); });

  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); stopAuto(); goTo(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); stopAuto(); goPrev(); }
  });

  slides.forEach(function (s, k) {
    s.addEventListener("click", function () {
      if (k !== current) { stopAuto(); goTo(k); }
    });
  });

  function startAuto() {
    if (reduceMotion || userTookOver || timer) return;
    timer = setInterval(function () {
      if (!paused && !document.hidden) goTo(current + 1);
    }, AUTO_MS);
  }

  function stopAuto() {
    userTookOver = true;
    clearInterval(timer);
    timer = null;
  }

  var showcase = track.closest(".showcase");
  showcase.addEventListener("mouseenter", function () { paused = true; });
  showcase.addEventListener("mouseleave", function () { paused = false; });
  showcase.addEventListener("focusin", function () { paused = true; });
  showcase.addEventListener("focusout", function () { paused = false; });
  track.addEventListener("pointerdown", stopAuto);
  track.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stopAuto();
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (!entry.isIntersecting) paused = true; else if (!showcase.matches(":hover")) paused = false; });
    }, { threshold: 0.4 }).observe(showcase);
  }

  function resetToStart() {
    setActive(startIndex());
    track.scrollLeft = 0;
  }
  if (desktop.addEventListener) desktop.addEventListener("change", resetToStart);

  resetToStart();
  startAuto();
})();
