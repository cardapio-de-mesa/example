const nav = document.querySelector<HTMLElement>('[data-category-nav]');

if (nav) {
  enhanceCategoryNavigation(nav);
}

function enhanceCategoryNavigation(nav: HTMLElement) {
  const entries = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a')).flatMap((link) => {
    const section = document.getElementById(link.hash.slice(1));
    return section ? [{ link, section }] : [];
  });

  if (entries.length === 0) return;

  const twoColumns = window.matchMedia('(min-width: 60rem)');
  let selected = entries.find(({ link }) => link.hash === window.location.hash);
  let current: HTMLAnchorElement | undefined;
  let frame = 0;

  function updateCurrent() {
    frame = 0;

    const wide = entries.filter(({ section }) => section.hasAttribute('data-wide-category'));
    const selectedPizza = selected && !wide.includes(selected) ? selected : entries[0];
    const column = selectedPizza.section.getBoundingClientRect().left;
    const candidates = twoColumns.matches
      ? entries.filter(({ section }, index) =>
        wide.includes(entries[index]) || Math.abs(section.getBoundingClientRect().left - column) < 3)
      : entries;
    const navBottom = Math.max(0, Math.min(nav.getBoundingClientRect().bottom, innerHeight / 3));
    const readingLine = navBottom + 24;
    const positioned = candidates.map((entry) => ({
      entry,
      top: entry.section.getBoundingClientRect().top,
    }));
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const selectedOnScreen = atBottom && positioned.find(({ entry, top }) =>
      entry === selected && top >= navBottom && top < innerHeight,
    );
    const next = (
      selectedOnScreen || positioned.findLast(({ top }) => top <= readingLine) || positioned[0]
    ).entry.link;

    if (next === current) return;
    current?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    current = next;
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateCurrent);
  }

  window.addEventListener('hashchange', () => {
    selected = entries.find(({ link }) => link.hash === window.location.hash);
    scheduleUpdate();
  });
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  scheduleUpdate();
}

