(function () {
  var videos = Array.prototype.slice.call(document.querySelectorAll(".tut-video video"));
  if (!videos.length) return;

  videos.forEach(function (video) {
    var play = video.parentElement.querySelector(".tut-play");
    if (!play) return;

    function start() {
      play.hidden = true;
      video.controls = true;
      videos.forEach(function (other) {
        if (other !== video && !other.paused) other.pause();
      });
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }

    play.addEventListener("click", start);

    video.addEventListener("ended", function () {
      video.controls = false;
      video.currentTime = 0;
      play.hidden = false;
    });
  });
})();
