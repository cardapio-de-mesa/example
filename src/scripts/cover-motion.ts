import { gsap } from 'gsap';
import { setupCarousel } from './carousel-playback';

const cover = document.querySelector<HTMLElement>('[data-cover]');
if (cover) enhanceCover(cover);

function enhanceCover(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>('[data-cover-next]');
  const name = root.querySelector<HTMLElement>('[data-cover-name]');
  const price = root.querySelector<HTMLElement>('[data-cover-price]');
  const description = root.querySelector<HTMLElement>('[data-cover-description]');
  const link = root.querySelector<HTMLAnchorElement>('[data-cover-link]');
  const status = root.querySelector<HTMLElement>('[data-cover-status]');
  const dish = root.querySelector<HTMLElement>('.cover-dish');
  const initial = root.querySelector<HTMLImageElement>('[data-cover-image]');
  const entries = [...root.querySelectorAll<HTMLTemplateElement>('[data-cover-dish]')].flatMap(template => {
    const image = template.content.querySelector('img');
    const { anchor, name, price, description } = template.dataset;
    return image && anchor && name && price && description ? [{ image, anchor, name, price, description }] : [];
  });
  if (!button || !name || !price || !description || !link || !status || !dish ||
      !initial || entries.length < 2) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 960px)');
  let picture = initial;
  let selected = 0;
  let requested = 0;
  let revision = 0;
  let timeline: gsap.core.Timeline | undefined;

  const markUnavailable = (image: HTMLImageElement, dishName: string) => {
    image.setAttribute('data-image-unavailable', '');
    if (image !== picture) return;
    dish.setAttribute('data-image-unavailable', '');
    status.textContent = dishName + '. Imagem indisponível.';
  };

  const reset = () => {
    timeline?.kill();
    timeline = undefined;
    dish.querySelectorAll('[data-cover-image]').forEach(image => {
      if (image !== picture) image.remove();
    });
    gsap.set([dish, link, description], { clearProps: 'transform,opacity' });
    delete root.dataset.coverMotion;
  };

  const serve = async (index: number, announce: boolean) => {
    const request = ++revision;
    reset();
    status.textContent = '';
    if (index === selected) return;

    const entry = entries[index];
    const next = document.importNode(entry.image, true);
    next.setAttribute('aria-hidden', 'true');
    next.addEventListener('error', () => markUnavailable(next, entry.name), { once: true });

    const commit = () => {
      picture.setAttribute('aria-hidden', 'true');
      next.removeAttribute('aria-hidden');
      next.alt = 'Ilustração da pizza ' + entry.name + '.';
      picture = next;
      selected = index;
      root.dataset.dish = entry.anchor;
      name.textContent = entry.name;
      price.textContent = entry.price;
      description.textContent = entry.description;
      link.href = '#' + entry.anchor;
      link.setAttribute('aria-label', entry.name + ', ' + entry.price + '. Ver na carta');
      const unavailable = next.hasAttribute('data-image-unavailable');
      dish.toggleAttribute('data-image-unavailable', unavailable);
      if (announce || unavailable) {
        status.textContent = [entry.name, entry.price, entry.description, unavailable ? 'Imagem indisponível.' : '']
          .filter(Boolean).join(' · ');
      }
    };

    const commitImmediately = () => {
      picture.replaceWith(next);
      commit();
    };
    if (reduced.matches) {
      commitImmediately();
      return;
    }

    const loadingTimer = window.setTimeout(() => {
      if (announce && request === revision) status.textContent = 'Carregando a próxima imagem.';
    }, 250);
    let deadline = 0;
    const decoded = await Promise.race([
      next.decode().then(() => true, () => false),
      new Promise<false>(resolve => { deadline = window.setTimeout(() => resolve(false), 1600); }),
    ]);
    clearTimeout(loadingTimer);
    clearTimeout(deadline);
    if (request !== revision) return;
    if (!decoded || reduced.matches) {
      commitImmediately();
      return;
    }

    root.dataset.coverMotion = 'serving';
    const travel = desktop.matches ? -128 : -120;
    timeline = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: reset })
      .addLabel('retirar', 0)
      .addLabel('trocar', .36)
      .addLabel('descer', .39)
      .to(dish, { yPercent: travel, duration: .36, ease: 'power2.in' }, 'retirar')
      .to(description, { y: -5, opacity: 0, duration: .19, ease: 'power1.in' }, 'retirar+=.17')
      .call(commitImmediately, undefined, 'trocar')
      .to(dish, { yPercent: 0, duration: .54, ease: 'power3.out' }, 'descer')
      .fromTo(description, { y: 7, opacity: 0 },
        { y: 0, opacity: 1, duration: .37, immediateRender: false }, 'descer+=.08')
      .fromTo(link, { y: -3 }, { y: 0, duration: .28, immediateRender: false }, 'descer');
  };

  const markInitialError = () => markUnavailable(initial, entries[0].name);
  if (initial.complete && !initial.naturalWidth) markInitialError();
  else initial.addEventListener('error', markInitialError, { once: true });
  setupCarousel(root, (direction, announce) => {
    requested = (requested + direction + entries.length) % entries.length;
    void serve(requested, announce);
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) void serve(requested, false);
  });

  if (reduced.matches || location.hash || root.getBoundingClientRect().top >= innerHeight) return;
  const rise = desktop.matches ? 25 : 10;
  root.dataset.coverMotion = 'arrival';
  timeline = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: reset })
    .fromTo(dish, { y: -rise }, { y: 0, duration: .58, ease: 'power3.out' }, 0);
}
