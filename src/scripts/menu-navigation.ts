const categoryNav = document.querySelector<HTMLElement>('[data-category-nav]');

if (categoryNav) enhanceNavigation(categoryNav);

function enhanceNavigation(nav: HTMLElement) {
  const categories = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a')).flatMap((link) => {
    const section = document.getElementById(link.hash.slice(1));
    return section ? [{ link, section }] : [];
  });
  if (!categories.length) return;

  // An initial fragment jump can use the CSS fallback before ResizeObserver measures the nav.
  const initialAnchorOffset = parseFloat(getComputedStyle(categories[0].section).scrollMarginBlockStart) || 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentIndex = -1;
  let currentProgress = -1;
  let frame = 0;

  function updateCurrent() {
    frame = 0;
    const navBottom = Math.max(0, nav.getBoundingClientRect().bottom);
    const readingLine = navBottom + 32;
    const atBottom = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const positions = categories.map(({ section }) => section.getBoundingClientRect());
    const nextIndex = categories.findLastIndex(({ section }, index) => {
      const { top } = positions[index];
      const initialFragment = section.matches(':target') && top <= initialAnchorOffset + 1;
      return top <= readingLine || initialFragment || (atBottom && top < innerHeight);
    });

    if (currentIndex !== nextIndex) {
      const previous = categories[currentIndex];
      previous?.link.removeAttribute('aria-current');
      previous?.section.removeAttribute('data-current');
      categories[nextIndex]?.link.setAttribute('aria-current', 'location');
      categories[nextIndex]?.section.setAttribute('data-current', '');
      categories.forEach(({ link }, index) => link.toggleAttribute('data-passed', index < nextIndex));
      currentIndex = nextIndex;
      currentProgress = -1;
    }

    if (nextIndex < 0 || reducedMotion.matches) return;
    const { top, bottom } = positions[nextIndex];
    const nextTop = positions[nextIndex + 1]?.top ?? bottom;
    const distance = Math.max(1, nextTop - top);
    const ratio = atBottom ? 1 : Math.min(1, Math.max(0, (readingLine - top) / distance));
    const progress = Math.round(ratio * 200) / 200;
    if (progress === currentProgress) return;
    categories[nextIndex].link.style.setProperty('--instrument-progress', String(progress));
    currentProgress = progress;
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateCurrent);
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? nav.offsetHeight;
      const offset = getComputedStyle(nav).position === 'sticky' ? height : 0;
      document.documentElement.style.setProperty('--nav-height', offset + 'px');
      scheduleUpdate();
    });
    observer.observe(nav);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  reducedMotion.addEventListener('change', scheduleUpdate);
  scheduleUpdate();
}
