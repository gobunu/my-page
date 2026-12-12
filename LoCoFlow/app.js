(() => {
  "use strict";
  const config = window.LOCOFLOW_CONFIG || {};
  // Hero variants use the same paper content and controls.
  const hero = document.querySelector(".publication-header-body");
  const requestedHero = new URLSearchParams(window.location.search).get("hero") || "sequence";
  if (hero && ["svg", "builtin", "local", "sequence", "gif"].includes(requestedHero)) {
    hero.dataset.heroVariant = requestedHero;
    if (requestedHero === "sequence" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const keyframes = document.createElement("div");
      keyframes.className = "hero-motion-keyframes";
      keyframes.setAttribute("aria-hidden", "true");
      const frames = ["light", "medium", "strong"].flatMap((level) =>
        ["left", "right"].map((side) => {
          const img = new Image();
          img.alt = "";
          img.className = "hero-motion-keyframe hero-motion-" + level + " hero-motion-side-" + side;
          img.src = "assets/hero-motion-" + (side === "right" ? "right-" : "") + level + ".webp";
          keyframes.append(img);
          return img.decode();
        })
      );
      // Start the loop only when every generated keyframe is decoded.
      Promise.all(frames)
        .then(() => hero.prepend(keyframes))
        .catch(() => {});
    }
  }
  const httpsURL = (value) => {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  };
  // Published links are also available in the HTML without scripting.
  document.querySelectorAll("[data-resource]").forEach((link) => {
    const url = httpsURL(config.resources?.[link.dataset.resource]);
    if (url) {
      link.href = url;
      link.hidden = false;
    }
  });
  const citation = config.citation?.trim();
  if (citation && citation !== "TBD") document.getElementById("bibtex-code").textContent = citation;
})();
