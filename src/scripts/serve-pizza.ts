import { gsap } from 'gsap';
import { setupCarousel } from './carousel-playback';

const serving = document.querySelector<HTMLElement>('[data-serving]');
if (serving) enhanceServing(serving);

function enhanceServing(root: HTMLElement) {
  const frame = root.querySelector<HTMLElement>('.serving-frame');
  const name = root.querySelector<HTMLElement>('[data-serving-name]');
  const price = root.querySelector<HTMLElement>('[data-serving-price]');
  const description = root.querySelector<HTMLElement>('[data-serving-description]');
  const feedback = root.querySelector<HTMLElement>('[data-serving-feedback]');
  const status = root.querySelector<HTMLElement>('[data-serving-status]');
  const initial = root.querySelector<HTMLImageElement>('[data-serving-image]');
  const dishes = [...root.querySelectorAll<HTMLTemplateElement>('[data-serving-dish]')];
  if (!frame || !name || !price || !description || !feedback || !status || !initial || dishes.length < 2) return;

  let picture = initial;
  let selected = 0;
  let requested = 0;
  let revision = 0;
  let timeline: ReturnType<typeof gsap.timeline> | undefined;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 559px)');
  const loading = 'Carregando imagem…';
  const missing = 'Imagem indisponível.';

  function announceFeedback(message: string) {
    if (!feedback || !status) return;
    feedback.textContent = message;
    status.textContent = message;
  }

  function stop() {
    timeline?.kill();
    timeline = undefined;
    gsap.set([frame, picture], { clearProps: 'transform,opacity' });
    root.removeAttribute('data-serving-motion');
  }

  async function serve(index: number, useMotion: boolean, announce: boolean) {
    if (!name || !price || !description || !feedback || !status) return;
    if (!frame) return;
    const dish = dishes[index];
    const templateImage = dish.content.querySelector('img');
    if (!templateImage) return;
    const request = ++revision;
    stop();
    if (index === selected) {
      feedback.textContent = picture.hasAttribute('data-image-unavailable') ? missing : '';
      return;
    }

    const next = document.importNode(templateImage, true);
    next.addEventListener('error', () => {
      next.setAttribute('data-image-unavailable', '');
      if (next === picture) announceFeedback(missing);
    }, { once: true });
    next.addEventListener('load', () => {
      if (next === picture && feedback.textContent === loading) feedback.textContent = '';
    }, { once: true });

    const changeDish = () => {
      picture.replaceWith(next);
      picture = next;
      selected = index;
      name.textContent = dish.dataset.name ?? '';
      price.textContent = dish.dataset.price ?? '';
      description.textContent = dish.dataset.description ?? '';
      const message = next.hasAttribute('data-image-unavailable') ? missing : next.complete ? '' : loading;
      feedback.textContent = message;
      if (announce || message) {
        status.textContent = [name.textContent, price.textContent, description.textContent, message].filter(Boolean).join(' · ');
      }
    };

    if (!useMotion) {
      changeDish();
      return;
    }

    let readinessDeadline = 0;
    feedback.textContent = '';
    const loadingTimer = window.setTimeout(() => {
      if (revision !== request) return;
      if (announce) announceFeedback(loading);
      else feedback.textContent = loading;
    }, 180);
    const decoded = await Promise.race([
      next.decode().then(() => true, () => false),
      new Promise<false>(resolve => {
        readinessDeadline = window.setTimeout(() => resolve(false), 1600);
      }),
    ]);
    clearTimeout(loadingTimer);
    clearTimeout(readinessDeadline);
    if (revision !== request) return;
    if (!decoded || reduced.matches) {
      changeDish();
      return;
    }

    const angle = narrow.matches ? 21 : 31;
    root.setAttribute('data-serving-motion', '');
    timeline = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: stop })
      .addLabel('retirar')
      .to(frame, { rotation: -angle, scale: .84, opacity: 0, duration: .24, ease: 'power1.in' }, 'retirar')
      .addLabel('servir')
      .call(changeDish, undefined, 'servir')
      .fromTo(frame, { rotation: angle, scale: .86, opacity: 0 },
        { rotation: 0, scale: 1, opacity: 1, duration: .44, immediateRender: false }, 'servir');
  }

  const markInitialError = () => {
    initial.setAttribute('data-image-unavailable', '');
    if (initial === picture) announceFeedback(missing);
  };
  if (initial.complete && !initial.naturalWidth) markInitialError();
  else initial.addEventListener('error', markInitialError, { once: true });
  setupCarousel(root, (direction, announce) => {
    requested = (requested + direction + dishes.length) % dishes.length;
    void serve(requested, !reduced.matches, announce);
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) void serve(requested, false, false);
  });
}
