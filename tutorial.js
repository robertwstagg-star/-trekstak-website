(function () {
  var video = document.getElementById("tut-video");
  var play = document.getElementById("tut-play");
  var list = document.getElementById("tut-chapters");
  if (!video || !play || !list) return;

  var buttons = Array.prototype.slice.call(list.querySelectorAll("button[data-t]"));
  var starts = buttons.map(function (b) { return parseFloat(b.getAttribute("data-t")); });

  function start() {
    play.hidden = true;
    video.controls = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  function seek(t) {
    if (video.readyState >= 1) {
      video.currentTime = t;
    } else {
      video.addEventListener("loadedmetadata", function once() {
        video.removeEventListener("loadedmetadata", once);
        video.currentTime = t;
      });
    }
    start();
  }

  play.addEventListener("click", start);

  buttons.forEach(function (b, i) {
    b.addEventListener("click", function () {
      seek(starts[i]);
      markCurrent(i);
    });
  });

  function markCurrent(idx) {
    buttons.forEach(function (b, k) {
      var on = k === idx;
      b.classList.toggle("is-current", on);
      if (on) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }

  video.addEventListener("timeupdate", function () {
    var t = video.currentTime;
    var idx = 0;
    for (var i = 0; i < starts.length; i++) if (t >= starts[i]) idx = i;
    markCurrent(idx);
  });

  video.addEventListener("ended", function () {
    video.controls = false;
    video.currentTime = 0;
    play.hidden = false;
    markCurrent(-1);
  });
})();
