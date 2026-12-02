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
  let current: HTMLAnchorElement | undefined;
  let frame = 0;

  function updateCurrent() {
    frame = 0;
    const navBottom = Math.max(0, nav.getBoundingClientRect().bottom);
    const readingLine = navBottom + 32;
    const atBottom = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const visibleSection = categories.findLast(({ section }) => {
      const { top } = section.getBoundingClientRect();
      const initialFragment = section.matches(':target') && top <= initialAnchorOffset + 1;
      return top <= readingLine || initialFragment || (atBottom && top < innerHeight);
    });
    const next = visibleSection?.link;

    if (current === next) return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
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
  scheduleUpdate();
}
