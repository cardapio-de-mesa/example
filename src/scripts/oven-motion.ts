export function runOvenMotion() {
  if (!('IntersectionObserver' in window)) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const pizzaImages = document.querySelectorAll<HTMLElement>('[data-scroll-spin]');
  const steamFrames = document.querySelectorAll<HTMLElement>('[data-steam-frame]');
  const visiblePizzas = new Set<HTMLElement>();
  const visibleSteam = new Set<HTMLElement>();
  let animationFrame = 0;
  let previousY = window.scrollY;
  let previousTime = 0;
  let angularSpeed = 0;
  let angle = 0;
  let paused = false;

  function animate(time: number) {
    const elapsed = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
    const scrollY = window.scrollY;
    const scrollSpeed = elapsed ? Math.abs(scrollY - previousY) / elapsed : 0;
    const targetSpeed = 3.5 + Math.min(scrollSpeed * .09, 210);
    angularSpeed += (targetSpeed - angularSpeed) * (1 - Math.exp(-elapsed / .11));
    angle = (angle + angularSpeed * elapsed) % 360;
    previousY = scrollY;
    previousTime = time;
    visiblePizzas.forEach((image) => {
      if (!image.closest('[data-carousel-paused]')) image.style.rotate = angle.toFixed(2) + 'deg';
    });
    animationFrame = requestAnimationFrame(animate);
  }

  function sync() {
    const canAnimate = !paused && !reducedMotion.matches && !document.hidden;
    steamFrames.forEach((frame) => frame.toggleAttribute('data-steaming', canAnimate && visibleSteam.has(frame)));

    if (canAnimate && visiblePizzas.size) {
      if (!animationFrame) {
        previousY = window.scrollY;
        previousTime = 0;
        angularSpeed = 3.5;
        animationFrame = requestAnimationFrame(animate);
      }
    } else {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
    if (reducedMotion.matches) {
      pizzaImages.forEach((image) => image.style.removeProperty('rotate'));
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!(target instanceof HTMLElement)) continue;
      const visible = target.hasAttribute('data-steam-frame') ? visibleSteam : visiblePizzas;
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    sync();
  });
  pizzaImages.forEach((image) => observer.observe(image));
  steamFrames.forEach((frame) => observer.observe(frame));
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  return (shouldPause: boolean) => {
    paused = shouldPause;
    sync();
  };
}
