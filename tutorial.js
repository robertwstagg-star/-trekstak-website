(function () {
  var video = document.getElementById("tut-video");
  var play = document.getElementById("tut-play");
  if (!video || !play) return;

  function start() {
    play.hidden = true;
    video.controls = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  play.addEventListener("click", start);

  video.addEventListener("ended", function () {
    video.controls = false;
    video.currentTime = 0;
    play.hidden = false;
  });
})();
