const wrapper = document.querySelector<HTMLElement>('[data-pizza-clock]');
const clips = Array.from(document.querySelectorAll<HTMLVideoElement>('[data-drink-clip]'));
const preferences = matchMedia('(prefers-reduced-motion: reduce)');
const visibleClips = new Set<HTMLVideoElement>();
let paused = preferences.matches;
let pizzaVisible = false;

const baseSpeed = 24;
const scrollFactor = 6;
const maxSpeed = 560;
let angle = 0;
let speed = baseSpeed;
let position = scrollY;
let sampleTime = performance.now();
let lastScroll = -Infinity;
let scrollSpeed = 0;
let previousFrame = 0;
let frame = 0;

function tick(now: number) {
  frame = 0;
  if (!wrapper || paused || !pizzaVisible || document.hidden) return;

  const delta = previousFrame ? Math.min((now - previousFrame) / 1000, 0.05) : 0;
  previousFrame = now;
  const boost = scrollSpeed * Math.exp(-Math.max(0, now - lastScroll - 100) / 160);
  const target = Math.min(maxSpeed, baseSpeed * (1 + boost / 1000 * scrollFactor));
  speed += (target - speed) * (1 - Math.exp(-delta * 15));
  angle = (angle + speed * delta) % 360;
  wrapper.style.setProperty('--pizza-angle', angle.toFixed(3) + 'deg');
  wrapper.dataset.angularSpeed = speed.toFixed(2);
  frame = requestAnimationFrame(tick);
}

function recordScroll() {
  const now = performance.now();
  const next = scrollY;
  if (!paused) {
    const gap = (now - sampleTime) / 1000;
    const interval = gap > .19 ? .062 : Math.max(gap, 1 / 120);
    scrollSpeed = Math.min(6500, Math.abs(next - position) / interval);
  } else {
    scrollSpeed = 0;
  }
  lastScroll = now;
  position = next;
  sampleTime = now;
}

function enablePizzas() {
  if (!paused && pizzaVisible && !document.hidden) {
    if (!frame) frame = requestAnimationFrame(tick);
  } else {
    cancelAnimationFrame(frame);
    frame = 0;
    previousFrame = 0;
    speed = baseSpeed;
    scrollSpeed = 0;
    if (wrapper) wrapper.dataset.angularSpeed = '0';
  }
}

function update() {
  enablePizzas();
  for (const clip of clips) {
    if (paused || document.hidden || !visibleClips.has(clip)) {
      clip.pause();
      continue;
    }
    if (!clip.getAttribute('src')) clip.src = clip.dataset.drinkClip ?? '';
    if (!clip.ended) {
      clip.muted = true;
      void clip.play().catch(() => {});
    }
  }
}

if (wrapper || clips.length) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (target === wrapper) {
          pizzaVisible = isIntersecting;
        } else if (target instanceof HTMLVideoElement) {
          if (!isIntersecting) {
            visibleClips.delete(target);
            target.pause();
            if (target.readyState) target.currentTime = 0;
          } else if (intersectionRatio >= .28) {
            visibleClips.add(target);
          }
        }
      }
      update();
    }, { threshold: [0, .28] });
    if (wrapper) observer.observe(wrapper);
    for (const clip of clips) observer.observe(clip);
  } else {
    pizzaVisible = Boolean(wrapper);
  }
  preferences.addEventListener('change', () => {
    paused = preferences.matches;
    update();
  });
  window.addEventListener('scroll', recordScroll, { passive: true });
  document.addEventListener('visibilitychange', update);
  update();
}
