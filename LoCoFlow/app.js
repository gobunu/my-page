(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const config = window.LOCOFLOW_CONFIG || {};
  // Alternate hero artwork for direct, UI-free visual comparison.
  const hero = document.querySelector(".publication-header-body");
  const requestedHero = new URLSearchParams(window.location.search).get("hero") || "sequence";
  if (hero && ["svg", "builtin", "local", "sequence", "gif"].includes(requestedHero)) {
    hero.dataset.heroVariant = requestedHero;
    if (requestedHero === "sequence" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const keyframes = document.createElement("div");
      keyframes.className = "hero-motion-keyframes";
      keyframes.setAttribute("aria-hidden", "true");
      const frames = ["light", "medium", "strong"].flatMap(level => ["left", "right"].map(side => {
        const img = new Image();
        img.alt = "";
        img.className = "hero-motion-keyframe hero-motion-" + level + " hero-motion-side-" + side;
        // Preserve the approved left keyframes, while the right has its own
        // genuinely motion-degraded generated keyframes.
        img.src = "assets/hero-motion-" + (side === "right" ? "right-" : "") + level + ".webp";
        keyframes.append(img);
        return img.decode();
      }));
      // Start the loop only when every generated keyframe is decoded.
      Promise.all(frames).then(() => hero.prepend(keyframes)).catch(() => {});
    }
  }
  const httpsURL = (value) => {
    if (typeof value !== "string" || !value.trim()) return null;
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; }
    catch { return null; }
  };
  // The existing academic template's theme switch, progress bar and back-to-top button.
  const theme = byId("theme-toggle");
  let storedTheme;
  try { storedTheme = localStorage.getItem("locoflow-theme"); } catch {}
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.body.classList.toggle("dark-theme", storedTheme === "dark" || (!storedTheme && prefersDark));
  function updateTheme() {
    const dark = document.body.classList.contains("dark-theme");
    byId("theme-icon").textContent = dark ? "☀" : "☾";
    theme.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  theme.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark-theme");
    try { localStorage.setItem("locoflow-theme", dark ? "dark" : "light"); } catch {}
    updateTheme();
  });
  updateTheme();
  const back = byId("back-to-top");
  function scrollStatus() {
    const scroll = window.scrollY || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    byId("scroll-progress").style.width = (height > 0 ? 100 * scroll / height : 0) + "%";
    back.hidden = scroll < 300;
  }
  window.addEventListener("scroll", scrollStatus, { passive: true });
  window.addEventListener("resize", scrollStatus);
  back.addEventListener("click", () => window.scrollTo({
    top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  }));
  scrollStatus();

  // The same simple before/after slider as the existing project page.
  document.querySelectorAll(".image-comparer").forEach(comparer => {
    const range = comparer.querySelector(".comparison-range");
    function updateSlider() {
      const value = Number(range.value);
      comparer.style.setProperty("--split", value + "%");
      comparer.querySelector(".image-before").style.clip = "auto";
      comparer.querySelector(".image-before").style.clipPath = `inset(0 ${100 - value}% 0 0)`;
      comparer.querySelector(".slider-line").style.left = value + "%";
      range.setAttribute("aria-valuetext", `${value}% input, ${100 - value}% LoCoFlow`);
    }
    range.addEventListener("input", updateSlider);
    range.addEventListener("change", updateSlider);
    updateSlider();
  });

  // Release metadata and citation.
  const resourceLinks = [...document.querySelectorAll("[data-resource]")];
  resourceLinks.forEach(link => {
    const url = httpsURL(config.resources?.[link.dataset.resource]);
    if (!url) return;
    link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled"); link.removeAttribute("tabindex");
    if (link.dataset.resource === "models") byId("models-link").hidden = false;
    if (link.dataset.resource === "supplementary") byId("supplementary-link").hidden = false;
  });
  const citation = typeof config.citation === "string" ? config.citation.trim() : "";
  const copy = byId("copy-bibtex-btn");
  if (citation && citation !== "TBD") {
    byId("bibtex-code").textContent = citation; copy.disabled = false;
    copy.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(citation);
        else {
          const field = document.createElement("textarea");
          field.value = citation; field.style.position = "fixed"; field.style.opacity = "0";
          document.body.append(field); field.select();
          const ok = document.execCommand("copy"); field.remove();
          if (!ok) throw new Error("Copy unavailable");
        }
        copy.textContent = "Copied!";
      } catch { copy.textContent = "Copy manually"; }
      setTimeout(() => { copy.textContent = "Copy"; }, 1500);
    });
  }

})();
