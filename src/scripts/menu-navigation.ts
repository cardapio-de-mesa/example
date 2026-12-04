const categoryNav = document.querySelector<HTMLElement>('[data-category-nav]');
const cover = document.querySelector<HTMLElement>('[data-cover]');
if (categoryNav && cover) enhanceNavigation(categoryNav, cover);

function enhanceNavigation(nav: HTMLElement, cover: HTMLElement) {
  const links = nav.querySelector<HTMLElement>('.category-links');
  const indicator = nav.querySelector<HTMLElement>('.category-indicator');
  if (!links || !indicator) return;
  const entries = [...links.querySelectorAll<HTMLAnchorElement>('a')].flatMap(link => {
    const section = document.getElementById(link.hash.slice(1));
    return section ? [{ link, section }] : [];
  });
  if (!entries.length) return;

  const desktop = matchMedia('(min-width: 960px)');
  let current = -1;
  let frame = 0;
  let forceMeasure = true;
  let snapped = 0;
  let lastNavHeight = 0;

  function update() {
    frame = 0;
    const coverBox = cover.getBoundingClientRect();
    const compact = desktop.matches && coverBox.top < -Math.min(150, coverBox.height / 4);
    const changedMode = nav.hasAttribute('data-compact') !== compact;
    if (changedMode) nav.toggleAttribute('data-compact', compact);

    const vertical = desktop.matches && !compact;
    const navBox = nav.getBoundingClientRect();
    const navHeight = vertical ? 54 : Math.ceil(navBox.height);
    const readingLine = Math.max(navHeight + 29, vertical ? 0 : navBox.bottom + 29);
    const lastScreen = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const selected = entries.findLastIndex(({ section }) => {
      const { top } = section.getBoundingClientRect();
      return top <= readingLine || (lastScreen && top < innerHeight);
    });
    const target = entries[selected]?.link;
    const rail = links?.getBoundingClientRect();
    const item = target?.getBoundingClientRect();

    if (lastNavHeight !== navHeight) {
      document.documentElement.style.setProperty('--nav-height', navHeight + 'px');
      lastNavHeight = navHeight;
    }
    if (current !== selected) {
      entries[current]?.link.removeAttribute('aria-current');
      target?.setAttribute('aria-current', 'location');
      nav.toggleAttribute('data-current', Boolean(target));
    }
    if (indicator && item && rail && (current !== selected || forceMeasure || changedMode)) {
      if (current === -1 || forceMeasure || changedMode) {
        nav.setAttribute('data-instant', '');
        cancelAnimationFrame(snapped);
        snapped = requestAnimationFrame(() => requestAnimationFrame(() => nav.removeAttribute('data-instant')));
      }
      const offset = vertical ? { x: -5, y: item.top - rail.top, size: item.height }
        : { x: item.left - rail.left, y: item.bottom - rail.top - 3, size: item.width };
      indicator.style.setProperty('--indicator-x', offset.x + 'px');
      indicator.style.setProperty('--indicator-y', offset.y + 'px');
      indicator.style.setProperty('--indicator-size', String(offset.size));
    }
    forceMeasure = false;
    current = selected;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function resize() {
    forceMeasure = true;
    schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pageshow', resize);
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(nav);
  void document.fonts.ready.then(resize);
  schedule();
}
