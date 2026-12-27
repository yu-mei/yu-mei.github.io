// Keep the posters in place until a demo is visible. A manual pause survives scrolling.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const demos = document.querySelectorAll(".research-demo");
  for (const demo of demos) {
    const video = demo.querySelector("video");
    const button = demo.querySelector("button");
    const icon = button.querySelector("i");
    let enabled = !reduceMotion.matches;
    let visible = false;

    function updateButton() {
      const action = video.paused ? "Play" : "Pause";
      button.setAttribute("aria-label", action + " video. " + video.getAttribute("aria-label"));
      icon.classList.toggle("fa-play", video.paused);
      icon.classList.toggle("fa-pause", !video.paused);
    }

    function syncPlayback() {
      if (enabled && visible && !document.hidden) {
        video.play().catch(updateButton);
      } else {
        video.pause();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(video);
    video.controls = false;
    video.muted = true;
    button.hidden = false;
    video.addEventListener("play", updateButton);
    video.addEventListener("pause", updateButton);
    button.addEventListener("click", () => {
      enabled = video.paused;
      syncPlayback();
    });
    document.addEventListener("visibilitychange", syncPlayback);
    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches) {
        enabled = false;
        syncPlayback();
      }
    });
    updateButton();
  }
})();
