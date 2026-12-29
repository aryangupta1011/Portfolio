// The dial rotates 40 degrees as the introduction scrolls away.
// The surrounding field responds to movement, then settles when the pointer stops.
(() => {
  const hero = document.querySelector(".hero");
  const canvas = hero.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, radius, ink, frame, start, visible = true;
  let x = -500, y = -500, targetX = x, targetY = y;
  const tau = Math.PI * 2;

  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    radius = Math.min(height * .39, width * .42);
    hero.style.setProperty("--diameter", radius * 2 + "px");
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const css = getComputedStyle(hero);
    ink = css.getPropertyValue("--ink");

    schedule();
  }
  function draw(time) {
    frame = 0;
    start ??= time;
    const intro = reduced.matches ? 1 : Math.min(1, (time - start) / 1250);
    const scroll = Math.min(1, Math.max(0, scrollY / height));
    const cx = width / 2, cy = height * .465;

    x += (targetX - x) * .16;
    y += (targetY - y) * .16;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = ink;
    const light = document.documentElement.dataset.theme === "light";
    ctx.lineWidth = light ? 1.6 : 1.45;
    const step = width < 600 ? 18 : 24;
    for (let a = step; a < width; a += step) {
      for (let b = step; b < height; b += step) {
        const dist = Math.hypot(a - cx, b - cy);
        if (dist > radius - 20 && dist < radius + 5) continue;
        const strength = reduced.matches ? 0 : Math.max(0, 1 - Math.hypot(a-x,b-y)/180);
        const ripple = Math.max(0, 1 - Math.abs(dist - intro * (width + height) * .68)/145) * (1-intro);
        const len = 1.75 + strength*12 + ripple*10;
        const angle = strength ? Math.atan2(y-b,x-a) : Math.atan2(b-cy,a-cx);
        ctx.globalAlpha = ((light ? .24 : .18) + strength*.47 + ripple*.28) * (dist < radius ? .78 : 1);
        ctx.beginPath();
        ctx.moveTo(a,b);
        ctx.lineTo(a+len*Math.cos(angle),b+len*Math.sin(angle));
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.translate(cx,cy);
    const sweep = 1 - (1-intro)**3;
    ctx.rotate(reduced.matches ? 0 : scroll * tau / 9);
    ctx.strokeStyle = ink;
    const tickOpacity = light ? [.38, .76] : [.3, .64];
    for (let i = 0; i < 240; i++) {
      const major = i % 10 === 0;
      ctx.lineWidth = major ? 1.65 : 1.2;
      const length = major ? 16 : i % 5 === 0 ? 10 : 5;
      const phase = Math.min(i, 240 - i) / 120;
      ctx.globalAlpha = Math.min(1, Math.max(0, sweep * 1.2 - phase) * 5)
        * tickOpacity[major ? 1 : 0];
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(0, length - radius);
      ctx.stroke();
      ctx.rotate(tau / 240);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (intro < 1 || Math.abs(x-targetX)+Math.abs(y-targetY) > .3) schedule();
  }

  hero.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType === "touch") return;
    const bounds = hero.getBoundingClientRect();
    targetX = event.clientX - bounds.left;
    targetY = event.clientY - bounds.top;
    if (x < 0) { x = targetX; y = targetY; }
    schedule();
  });
  hero.addEventListener("pointerleave", () => { x = y = targetX = targetY = -500; schedule(); });
  new ResizeObserver(resize).observe(hero);
  new MutationObserver(resize).observe(document.documentElement, {attributeFilter:["data-theme"]});
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(hero);
  reduced.addEventListener("change", schedule);
  addEventListener("scroll", schedule, {passive:true});
  resize();
})();
