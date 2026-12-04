const interval = 3500;

export function setupCarousel(root: HTMLElement, step: (direction: number, announce: boolean) => void) {
  const controls = root.querySelector<HTMLElement>('[data-carousel-controls]');
  const toggle = controls?.querySelector<HTMLButtonElement>('[data-carousel-toggle]');
  if (!controls || !toggle) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let paused = false;
  let timer = 0;
  let keepPlayingOnFocus = false;

  function sync() {
    clearTimeout(timer);
    if (!toggle) return;
    const focused = root.contains(document.activeElement) && document.activeElement?.matches(':focus-visible');
    const playing = visible && !document.hidden && !paused && !reduced.matches && (!focused || keepPlayingOnFocus);
    root.toggleAttribute('data-carousel-paused', !playing);
    toggle.toggleAttribute('data-play', paused);
    toggle.setAttribute('aria-label', paused ? 'Retomar troca automática' : 'Pausar troca automática');
    toggle.hidden = reduced.matches;
    if (!playing) return;
    timer = window.setTimeout(() => {
      step(1, false);
      sync();
    }, interval);
  }

  controls.hidden = false;
  controls.querySelectorAll<HTMLButtonElement>('[data-carousel-step]').forEach(button => {
    button.addEventListener('click', () => {
      keepPlayingOnFocus = false;
      step(Number(button.dataset.carouselStep), true);
      sync();
    });
  });
  toggle.addEventListener('click', () => {
    paused = !paused;
    keepPlayingOnFocus = !paused;
    sync();
  });
  root.addEventListener('focusin', () => {
    keepPlayingOnFocus = false;
    sync();
  });
  root.addEventListener('focusout', () => queueMicrotask(sync));
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      sync();
    }, { threshold: .5 });
    observer.observe(root);
  }
  sync();
}
