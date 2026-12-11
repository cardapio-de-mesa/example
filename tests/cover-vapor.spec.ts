import { expect, test, type Page } from '@playwright/test';

const clipPath = '**/motion/la-mancha-vapor.webm';

const cover = (page: Page) => page.locator('[data-cover]');
const vapor = (page: Page) => cover(page).locator('[data-cover-vapor]');
const next = (page: Page) => cover(page).getByRole('button', { name: 'Próxima pizza da capa' });
const previous = (page: Page) => cover(page).getByRole('button', { name: 'Pizza anterior da capa' });

async function openCover(page: Page) {
  await page.goto('/exemplo/');
  await cover(page).getByRole('button', { name: 'Pausar troca automática' }).click();
  await expect.poll(() => vapor(page).evaluate(video => (video as HTMLVideoElement).readyState)).toBeGreaterThanOrEqual(3);
}

async function returnToLaMancha(page: Page) {
  await next(page).press('Enter');
  await expect(cover(page)).toHaveAttribute('data-dish', 'dom-quixote');
  await expect(cover(page)).not.toHaveAttribute('data-cover-motion');
  await previous(page).press('Enter');
  await expect(vapor(page)).toHaveAttribute('data-playing');
}

test('os quatro sabores têm origens próprias de vapor e tocam depois do pouso', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openCover(page);
  await expect(vapor(page)).not.toHaveAttribute('data-playing');

  const origins = new Set<string>();
  for (const anchor of ['dom-quixote', 'sancho-panca', 'moinhos-de-vento', 'la-mancha']) {
    const start = vapor(page).evaluate(video => new Promise<{
      dish: string | undefined; motion: string | null; photo: boolean; opacity: string; origin: string;
    }>(resolve => video.addEventListener('playing', () => {
      const stage = video.closest<HTMLElement>('[data-cover]')!;
      const photo = stage.querySelector<HTMLImageElement>('[data-cover-image]')!;
      const { left, top } = getComputedStyle(video);
      resolve({
        dish: stage.dataset.dish,
        motion: stage.dataset.coverMotion ?? null,
        photo: photo.complete && photo.naturalWidth > 0,
        opacity: getComputedStyle(stage.querySelector('[data-cover-description]')!).opacity,
        origin: `${left},${top}`,
      });
    }, { once: true })));
    await next(page).press('Enter');
    await expect(cover(page)).toHaveAttribute('data-cover-motion', 'serving');
    await expect(vapor(page)).not.toHaveAttribute('data-playing');
    await expect(vapor(page)).toHaveAttribute('data-playing');
    const { origin, ...state } = await start;
    expect(state).toEqual({ dish: anchor, motion: null, photo: true, opacity: '1' });
    origins.add(origin);
  }
  expect(origins.size).toBe(4);
  await expect.poll(() => vapor(page).evaluate(video => (video as HTMLVideoElement).currentTime)).toBeGreaterThan(.25);
  await expect(page.locator('[data-cover-price]')).toHaveText(/67,90/);
  await expect(page.locator('[data-cover-description]')).toContainText('presunto de parma');
  await expect(page.getByRole('navigation', { name: 'Categorias do cardápio' })).toBeVisible();
  await expect(vapor(page)).not.toHaveAttribute('data-playing');
  await expect.poll(() => vapor(page).evaluate(el => {
    const video = el as HTMLVideoElement;
    return video.paused && video.currentTime === 0;
  })).toBe(true);
});

test('a rotação automática passa pelos quatro sabores com o vídeo parado', async ({ page }) => {
  test.setTimeout(25_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/exemplo/');
  await vapor(page).evaluate(video => {
    video.addEventListener('playing', () => video.setAttribute('data-test-reproduziu', ''));
  });
  await expect.poll(() => vapor(page).evaluate(video => (video as HTMLVideoElement).readyState)).toBeGreaterThanOrEqual(3);
  await expect(cover(page)).toHaveAttribute('data-dish', 'moinhos-de-vento', { timeout: 14_000 });
  await expect(cover(page)).toHaveAttribute('data-dish', 'la-mancha');
  await expect(cover(page)).not.toHaveAttribute('data-cover-motion');
  await expect(vapor(page)).not.toHaveAttribute('data-playing');
  await expect(vapor(page)).not.toHaveAttribute('data-test-reproduziu');
  await expect.poll(() => vapor(page).evaluate(video => (video as HTMLVideoElement).currentTime)).toBe(0);
});

test.describe('capa no celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('dois toques durante a reprodução encerram o vapor e avançam dois sabores', async ({ page }) => {
    await openCover(page);
    await next(page).tap();
    await expect(cover(page)).toHaveAttribute('data-dish', 'dom-quixote');
    await expect(cover(page)).not.toHaveAttribute('data-cover-motion');
    await previous(page).tap();
    await expect(vapor(page)).toHaveAttribute('data-playing');
    await expect.poll(() => vapor(page).evaluate(video => (video as HTMLVideoElement).currentTime)).toBeGreaterThan(.2);

    await next(page).tap();
    await expect(vapor(page)).not.toHaveAttribute('data-playing');
    await next(page).tap();
    await expect(cover(page)).toHaveAttribute('data-dish', 'sancho-panca');
    await expect(vapor(page)).toHaveAttribute('data-playing');
    await expect(cover(page)).not.toHaveAttribute('data-cover-motion');
  });
});

test('a preferência reduzida encerra a reprodução e evita carregar o vídeo em uma nova visita', async ({ page }) => {
  await openCover(page);
  await returnToLaMancha(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(vapor(page)).not.toHaveAttribute('data-playing');
  await expect(vapor(page)).toHaveCSS('display', 'none');
  await page.reload();
  await expect(next(page)).toBeVisible();
  const result = await next(page).evaluate(button => {
    (button as HTMLButtonElement).click();
    const stage = button.closest<HTMLElement>('[data-cover]')!;
    return [stage.dataset.dish, stage.dataset.coverMotion, stage.querySelector('video')!.getAttribute('src')];
  });
  expect(result).toEqual(['dom-quixote', undefined, null]);
});

async function verifyBlockedVideo(page: Page) {
  let requests = 0;
  await page.route(clipPath, route => {
    requests++;
    return route.abort();
  });
  await page.goto('/exemplo/');
  await expect.poll(() => vapor(page).evaluate(video => Boolean((video as HTMLVideoElement).error))).toBe(true);
  expect(requests).toBeGreaterThan(0);
  const result = await next(page).evaluate(button => {
    const stage = button.closest<HTMLElement>('[data-cover]')!;
    (button as HTMLButtonElement).click();
    const dish = stage.dataset.dish;
    stage.querySelector<HTMLButtonElement>('[data-carousel-step="-1"]')!.click();
    return [dish, stage.dataset.dish, stage.dataset.coverMotion];
  });
  expect(result).toEqual(['dom-quixote', 'la-mancha', undefined]);
  await expect(cover(page).getByRole('img', { name: /La Mancha/ })).toBeVisible();

  const beforeAnchors = requests;
  for (const id of ['tradicionais', 'especiais', 'doces', 'bebidas']) {
    await page.goto(`/exemplo/?origem=${id}#${id}`);
    await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
    await expect(page.locator(`#categorias a[href="#${id}"]`)).toHaveAttribute('aria-current', 'location');
    await expect(vapor(page)).not.toHaveAttribute('src');
  }
  expect(requests).toBe(beforeAnchors);
}

test('vídeo bloqueado permite troca imediata e acesso direto às categorias no desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await verifyBlockedVideo(page);
});

test.describe('atalhos com vídeo bloqueado no celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('o vídeo indisponível preserva a troca e a chegada pelas quatro âncoras', async ({ page }) => {
    await verifyBlockedVideo(page);
  });
});
