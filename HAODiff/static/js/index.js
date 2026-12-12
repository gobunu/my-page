// Keep the network motif light on small displays and pause it outside the viewport.
(() => {
  const canvas = document.getElementById("hero-particles");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let points,
    width,
    height,
    frame,
    visible = true,
    previous = 0;
  function draw(now) {
    const elapsed = Math.min(now - previous, 60);
    previous = now;
    ctx.clearRect(0, 0, width, height);
    for (const [i, p] of points.entries()) {
      p.x += p.vx * elapsed;
      p.y += p.vy * elapsed;
      if (p.x <= 0 || p.x >= width) p.vx *= -1;
      if (p.y <= 0 || p.y >= height) p.vy *= -1;
      ctx.fillStyle = "rgba(61,135,181,.47)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      for (let j = 0; j < i; j++) {
        const q = points[j];
        const distance = Math.hypot(p.x - q.x, p.y - q.y);
        if (distance > 170) continue;
        ctx.strokeStyle = "rgba(39,169,186," + 0.36 * (1 - distance / 170) + ")";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
    if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) draw(performance.now());
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    const count = Math.min(66, Math.ceil(width / 25));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.017,
      vy: (Math.random() - 0.5) * 0.017,
      r: 1.25 + Math.random() * 1.45,
    }));
    refresh();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  reduced.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
})();
