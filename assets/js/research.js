// Use the neighboring column so a preview never hides other references on desktop.
(() => {
  const map = document.querySelector(".research-map");
  if (!map) return;
  const applications = document.querySelector(".research-applications");
  const navbar = document.querySelector("#navbar.fixed-top");
  const footer = document.querySelector("footer.fixed-bottom");
  let active;

  // Keep the full venue readable. Use the diagram's abbreviation only below 12px.
  function fitVenue(venue) {
    const [full, short] = venue.children;
    full.classList.remove("sr-only");
    full.style.fontSize = "";
    const width = venue.clientWidth;
    const scale = (width - 1) / full.getBoundingClientRect().width;
    if (scale < 1) full.style.fontSize = `max(.75rem, ${scale}em)`;
    const abbreviate = full.getBoundingClientRect().width > width;
    full.classList.toggle("sr-only", abbreviate);
    short.hidden = !abbreviate;
  }

  const venueObserver = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      if (contentRect.width) fitVenue(target);
    }
  });

  function positionPreview() {
    if (!active) return;
    const bounds = map.getBoundingClientRect();
    const label = active.parentElement.getBoundingClientRect();
    const panel = applications?.getBoundingClientRect();
    const gap = 8;
    const top = (navbar?.offsetHeight || 0) + gap;
    const bottom = window.innerHeight - (footer?.offsetHeight || 0) - gap;
    // A keyboard-focused link can stay focused as the user scrolls away.
    active.hidden = label.bottom < top || label.top > bottom;
    if (active.hidden) return;
    const above = label.top - top - gap;
    const below = bottom - label.bottom - gap;
    const beside = panel && panel.left >= bounds.right;
    const available = beside ? bottom - top : Math.max(above, below);
    active.style.maxHeight = available + "px";
    active.style.width = beside ? panel.width + "px" : "";
    active.style.height = beside ? panel.height + "px" : "";
    active.classList.toggle("compact", available < 340);

    const height = active.offsetHeight;
    if (beside) {
      active.style.left = panel.left - label.left + "px";
      active.style.top = Math.max(top, Math.min(panel.top, bottom - height)) - label.top + "px";
    } else {
      const width = active.offsetWidth;
      const center = label.left + (label.width - width) / 2;
      active.style.left = Math.max(bounds.left, Math.min(center, bounds.right - width)) - label.left + "px";
      active.style.top = (above >= below ? -height - gap : label.height + gap) + "px";
    }
  }

  function hidePreview() {
    if (active) active.hidden = true;
    active = null;
  }

  for (const preview of map.querySelectorAll(".paper-preview")) {
    const link = preview.parentElement;
    venueObserver.observe(preview.querySelector(".paper-venue"));
    const image = preview.querySelector(".paper-visual");
    image?.addEventListener("error", () => {
      image.remove();
      positionPreview();
    });
    function show() {
      hidePreview();
      active = preview;
      // Some publication GIFs are large. Request each only on first use.
      if (image && !image.src) image.src = image.dataset.previewSrc;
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
