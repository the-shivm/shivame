(() => {
  const stage = document.getElementById("stage");
  const video = document.getElementById("letterVideo");
  const replayBtn = document.getElementById("replayBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  let hideControlsTimer = null;
  let hasEnded = false;

  const canFullscreen =
    Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);

  if (canFullscreen) {
    fullscreenBtn.hidden = false;
  }

  function revealControlsTemporarily() {
    stage.classList.add("controls-visible");
    window.clearTimeout(hideControlsTimer);
    hideControlsTimer = window.setTimeout(() => {
      stage.classList.remove("controls-visible");
    }, 2400);
  }

  async function startPlayback() {
    hasEnded = false;
    replayBtn.hidden = true;
    stage.dataset.state = "playing";

    try {
      await video.play();
    } catch {
      stage.dataset.state = "blocked";
    }
  }

  function handleEnded() {
    if (hasEnded) {
      return;
    }
    hasEnded = true;
    // Stay paused on the final frame so the screen remains completely static.
    video.pause();
    stage.dataset.state = "ended";
    replayBtn.hidden = false;
    stage.classList.remove("controls-visible");
  }

  function toggleFullscreen() {
    const activeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (!activeFs) {
      const target = document.documentElement;
      if (target.requestFullscreen) {
        target.requestFullscreen().catch(() => {});
      } else if (target.webkitRequestFullscreen) {
        target.webkitRequestFullscreen();
      }
      return;
    }

    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }

  video.addEventListener("playing", () => {
    hasEnded = false;
    replayBtn.hidden = true;
    stage.dataset.state = "playing";
  });

  video.addEventListener("ended", handleEnded);

  replayBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    video.currentTime = 0;
    startPlayback();
  });

  fullscreenBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleFullscreen();
    revealControlsTemporarily();
  });

  // Keep the screen uncluttered while playing and static when ended;
  // only show subtle corner actions briefly on pointer hover or tap.
  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") {
      revealControlsTemporarily();
    }
  });

  stage.addEventListener("click", () => {
    if (stage.dataset.state === "blocked") {
      startPlayback();
      return;
    }
    revealControlsTemporarily();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "f" || event.key === "F") {
      if (canFullscreen) {
        toggleFullscreen();
      }
    } else if ((event.key === " " || event.key === "Enter") && stage.dataset.state === "blocked") {
      event.preventDefault();
      startPlayback();
    }
  });

  // Play once on load; never loop.
  video.loop = false;
  startPlayback();
})();
