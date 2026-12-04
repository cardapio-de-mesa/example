import { runOvenMotion } from './oven-motion';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const showcase = document.querySelector<HTMLElement>('[data-pizza-showcase]');
const pauseOvenMotion = runOvenMotion();

if (showcase) runShowcase(showcase, pauseOvenMotion);

function runShowcase(root: HTMLElement, pauseOven: ((paused: boolean) => void) | undefined) {
  const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-slide]'));
  const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-label]'));
  const controls = root.querySelector<HTMLElement>('[data-hero-controls]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-hero-toggle]');
  const toggleText = root.querySelector<HTMLElement>('[data-hero-toggle-text]');
  const announcement = root.querySelector<HTMLElement>('[data-hero-announcement]');
  const interval = Number(root.dataset.interval);
  const preparing = new WeakSet<HTMLElement>();
  const slideMotion = new Map<HTMLElement, Animation>();
  const swapTiming = { duration: 560, easing: 'cubic-bezier(.22, .76, .26, 1)' };
  let current = 0;
  let requested = 0;
  let requestId = 0;
  let timer = 0;
  let inView = !('IntersectionObserver' in window);
  let paused = reducedMotion.matches;

  function prepare(slide: HTMLElement) {
    if (preparing.has(slide)) return;
    preparing.add(slide);
    const deferred = slide.querySelector('template');
    if (deferred) {
      deferred.replaceWith(deferred.content.cloneNode(true));
    }
    const images = Array.from(slide.querySelectorAll('img'));
    const base = slide.querySelector<HTMLImageElement>('.hero-art');
    base?.addEventListener('error', () => slide.setAttribute('data-image-unavailable', ''), { once: true });
    images.forEach((image) => { image.loading = 'eager'; });
    void Promise.allSettled(images.map((image) => image.decode())).then(() => {
      slide.setAttribute('data-ready', '');
      if (slide === slides[current]) schedule();
    });
  }

  function schedule() {
    window.clearTimeout(timer);
    if (requested !== current || paused || !inView || document.hidden || !slides[current].hasAttribute('data-ready')
      || root.querySelector('.hero-flavor:focus-within')) return;
    timer = window.setTimeout(() => select(current + 1), interval);
  }

  async function select(index: number, announce = false) {
    const direction = Math.sign(index - requested);
    requested = (index + slides.length) % slides.length;
    const ticket = ++requestId;
    window.clearTimeout(timer);
    if (requested === current) {
      schedule();
      return;
    }
    const incoming = slides[requested];
    prepare(incoming);
    const base = incoming.querySelector<HTMLImageElement>('.hero-art');
    if (base && (!base.complete || !base.naturalWidth)) {
      await base.decode().catch(() => incoming.setAttribute('data-image-unavailable', ''));
    }
    if (ticket !== requestId) return;

    const outgoing = slides[current];
    const motion = !reducedMotion.matches && typeof outgoing.animate === 'function';
    const prior = getComputedStyle(outgoing);
    const exitStart = { transform: prior.transform, opacity: prior.opacity };
    clearSwap();
    current = requested;
    if (motion) outgoing.setAttribute('data-leaving', '');
    slides.forEach((slide, position) => {
      const active = position === current;
      slide.toggleAttribute('data-active', active);
      if (active) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
      labels[position].toggleAttribute('data-active', active);
      labels[position].inert = !active;
    });
    if (motion) {
      const distance = direction * 86;
      const exit = outgoing.animate([
        exitStart,
        { transform: `translateX(${-distance}%)`, opacity: 0 },
      ], swapTiming);
      slideMotion.set(outgoing, exit);
      exit.onfinish = () => {
        if (slideMotion.get(outgoing) !== exit) return;
        outgoing.removeAttribute('data-leaving');
        slideMotion.delete(outgoing);
      };
      const entrance = incoming.animate([
        { transform: `translateX(${distance}%)`, opacity: .48 },
        { transform: 'translateX(0)', opacity: 1 },
      ], swapTiming);
      slideMotion.set(incoming, entrance);
      entrance.onfinish = () => {
        if (slideMotion.get(incoming) === entrance) slideMotion.delete(incoming);
      };
    }
    if (announce && announcement) {
      announcement.textContent = labels[current].querySelector('a')?.getAttribute('aria-label') ?? '';
    }
    schedule();
  }

  function clearSwap() {
    for (const [slide, animation] of slideMotion) {
      animation.cancel();
      slide.removeAttribute('data-leaving');
    }
    slideMotion.clear();
  }

  function updateToggle() {
    if (toggle) {
      toggle.hidden = reducedMotion.matches;
      toggle.toggleAttribute('data-paused', paused);
      toggle.setAttribute('aria-label', paused ? 'Retomar animações' : 'Pausar animações');
    }
    if (toggleText) toggleText.textContent = paused ? 'Retomar' : 'Pausar';
    root.toggleAttribute('data-paused', paused);
    pauseOven?.(paused);
    if (!paused && inView) prepare(slides[current]);
    schedule();
  }

  if (controls) controls.hidden = false;
  if (slides.length < 2) return;

  root.querySelectorAll<HTMLButtonElement>('[data-hero-step]').forEach((button) => {
    button.addEventListener('click', () => select(requested + Number(button.dataset.heroStep), true));
  });
  toggle?.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
  });
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    if (paused) clearSwap();
    updateToggle();
  });
  root.addEventListener('focusin', schedule);
  root.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .3;
      if (inView) {
        root.setAttribute('data-showcase-started', '');
        if (!paused) prepare(slides[current]);
      }
      root.toggleAttribute('data-showcase-visible', inView);
      schedule();
    }, { threshold: [.3] });
    observer.observe(root);
  } else {
    root.setAttribute('data-showcase-started', '');
    root.setAttribute('data-showcase-visible', '');
  }
  updateToggle();
}
