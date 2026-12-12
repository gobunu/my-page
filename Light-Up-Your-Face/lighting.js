// Each setting displays a measured example from the paper, without interpolation.
(() => {
  const lab = document.querySelector(".lighting-lab");
  const choices = lab.querySelectorAll(".setting");
  const result = lab.querySelector(".image-after");
  const params = lab.querySelector(".lighting-params");
  for (const button of choices) {
    button.addEventListener("click", () => {
      const { sample, x, y, temperature } = button.dataset;
      result.className = "image-after sample sample-" + sample;
      params.textContent = "Δx = " + x + "  ·  Δy = " + y + "  ·  T = " + temperature + " K";
      for (const choice of choices) choice.setAttribute("aria-pressed", String(choice === button));
    });
  }
  lab.hidden = false;
})();
