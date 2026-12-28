// Keep the paper preview inside the diagram's width and clear of the fixed navigation.
(() => {
  const map = document.querySelector(".research-map");
  if (!map) return;
  const navbar = document.querySelector("#navbar.fixed-top");
  const footer = document.querySelector("footer.fixed-bottom");
  let active;

  function positionPreview() {
    if (!active) return;
    const bounds = map.getBoundingClientRect();
    const label = active.parentElement.getBoundingClientRect();
    const above = label.top - (navbar?.offsetHeight || 0);
    const below = window.innerHeight - (footer?.offsetHeight || 0) - label.bottom;
    const width = active.offsetWidth;
    const height = active.offsetHeight;
    const gap = 8;
    const center = (label.width - width) / 2;
    const left = Math.max(bounds.left - label.left, Math.min(center, bounds.right - label.left - width));
    const top = above >= height + gap || above >= below ? -height - gap : label.height + gap;
    active.style.left = left + "px";
    active.style.top = top + "px";
  }

  function hidePreview() {
    if (active) active.hidden = true;
    active = null;
  }

  for (const preview of map.querySelectorAll(".paper-preview")) {
    const link = preview.parentElement;
    function show() {
      hidePreview();
      active = preview;
      preview.hidden = false;
      positionPreview();
    }
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") show();
    });
    link.addEventListener("pointerleave", () => {
      if (active === preview && !link.matches(":focus-visible")) hidePreview();
    });
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) show();
    });
    link.addEventListener("blur", () => {
      if (active === preview) hidePreview();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hidePreview();
  });
  window.addEventListener("resize", positionPreview);
  window.addEventListener("scroll", positionPreview, { passive: true });
})();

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
