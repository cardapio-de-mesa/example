import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { productAnchor } from '../src/lib/catalog';

const menu: typeof import('../restaurants/donquiloxote/content/products.json') = JSON.parse(
  readFileSync(new URL('../restaurants/donquiloxote/content/products.json', import.meta.url), 'utf8'),
);
const locale = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = (cents: number) => locale.format(cents / 100);
const normalized = (text: string) => text.replace(/\s+/g, ' ').trim();
const servings = menu.categories.find(({ id }) => id === 'especiais')!.products;

async function expectCoverDish(page: Page, name: string) {
  const dish = servings.find(item => item.name === name)!;
  const anchor = productAnchor(name);
  await expect(page.locator('[data-cover]')).toHaveAttribute('data-dish', anchor);
  await expect(page.locator('[data-cover-name]')).toHaveText(name);
  await expect(page.locator('[data-cover-price]')).toHaveText(money(dish.priceCents));
  await expect(page.locator('[data-cover-description]')).toHaveText(dish.description);
  await expect(page.locator('[data-cover-link]')).toHaveAttribute('href', '#' + anchor);
  await expect(page.locator('[data-cover-image]:not([aria-hidden])')).toHaveAttribute('src', new RegExp(anchor));
}

async function expectDish(page: Page, index: number) {
  const dish = servings[index];
  await expect(page.locator('[data-serving-name]')).toHaveText(dish.name);
  await expect(page.locator('[data-serving-price]')).toHaveText(money(dish.priceCents));
  await expect(page.locator('[data-serving-description]')).toHaveText(dish.description);
  await expect(page.locator('.serving-frame img')).toHaveAttribute('src', new RegExp(productAnchor(dish.name)));
}

async function expectCategoryClear(page: Page, id: string) {
  await expect(page.locator('#categorias a[aria-current="location"]')).toHaveAttribute('href', '#' + id);
  const title = await page.locator('#' + id + '-titulo').boundingBox();
  const nav = await page.locator('#categorias').boundingBox();
  expect(title!.y).toBeGreaterThanOrEqual(nav!.y + nav!.height - 1);
}

test('a entrada do site e a do QR chegam à mesma carta', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/exemplo\/$/);
  const viaSite = await page.locator('main').innerText();
  await page.goto('/exemplo/');
  expect(await page.locator('main').innerText()).toBe(viaSite);
});

test('os 19 itens, preços, descrições e categorias vêm do catálogo', async ({ page }) => {
  await page.goto('/exemplo/');
  await expect(page.locator('main .menu-item')).toHaveCount(19);
  await expect(page.locator('#categorias a')).toHaveText(menu.categories.map(category => category.navLabel));
  for (const category of menu.categories) {
    await expect(page.locator('#' + category.id + '-titulo')).toHaveText(category.name);
    for (const product of category.products) {
      const row = page.locator('#' + productAnchor(product.name));
      await expect(row.locator('.item-name')).toHaveText(product.name);
      await expect(row.locator('.item-description')).toHaveText(product.description);
      expect(normalized(await row.locator('.item-price').innerText())).toBe(normalized(money(product.priceCents)));
    }
  }
  await expect(page.locator('.cover-price')).toHaveText(money(6790));
});

for (const [width, height] of [[320, 720], [360, 800], [390, 844], [430, 932], [768, 1024], [959, 900], [960, 900], [1440, 900], [1440, 1113]]) {
  test(`abertura e consulta em ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/exemplo/');
    await page.evaluate(() => document.fonts.ready);
    const nav = page.locator('#categorias');
    await expect(nav).toHaveCount(1);
    const menuBox = await nav.boundingBox();
    expect(menuBox!.y + menuBox!.height).toBeLessThan(height);
    const coverPrice = await page.locator('.cover-price').boundingBox();
    expect(coverPrice!.y + coverPrice!.height).toBeLessThan(height);
    const cssWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(cssWidth).toBeLessThanOrEqual(width);
    if (width < 560) {
      for (const link of await nav.locator('a').all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await nav.getByRole('link', { name: 'Tradicionais' }).click();
    await expect(page.locator('#tradicionais')).toBeFocused();
    await expectCategoryClear(page, 'tradicionais');
    await expect(page.locator('#margherita .item-description')).toContainText('manjericão');
    await nav.getByRole('link', { name: 'Bebidas' }).click();
    await expectCategoryClear(page, 'bebidas');
    await expect(page.locator('#coca-cola-350-ml .item-price')).toHaveText(money(690));
    await page.goBack();
    await expectCategoryClear(page, 'tradicionais');
  });
}

test('o indicador acompanha categoria selecionada e rolagem natural', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/exemplo/#tradicionais');
  await expectCategoryClear(page, 'tradicionais');
  const indicator = page.locator('.category-indicator');
  await expect(indicator).toHaveCSS('opacity', '1');
  const original = await indicator.evaluate(el => getComputedStyle(el).transform);
  await page.locator('#categorias').getByRole('link', { name: 'Especiais' }).click();
  await expectCategoryClear(page, 'especiais');
  await expect.poll(() => indicator.evaluate(el => getComputedStyle(el).transform)).not.toBe(original);
  await page.locator('#doces').evaluate(el => el.scrollIntoView());
  await expectCategoryClear(page, 'doces');
});

test('em movimento normal a travessa sai antes da troca e a próxima entra', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/exemplo/#especiais');
  await page.locator('.serving-frame img').evaluate(img => (img as HTMLImageElement).decode());
  const states = await page.locator('[data-serve]').evaluate(button => new Promise<string[]>(resolve => {
    const samples = new Set<string>();
    const start = performance.now();
    function sample() {
      const serving = document.querySelector('[data-serving]');
      const frame = serving?.querySelector('.serving-frame');
      if (serving?.hasAttribute('data-serving-motion') && frame && getComputedStyle(frame).transform !== 'none') {
        samples.add(serving.querySelector('[data-serving-name]')?.textContent ?? '');
      }
      if (performance.now() - start < 1300) requestAnimationFrame(sample);
      else resolve([...samples]);
    }
    (button as HTMLButtonElement).click();
    requestAnimationFrame(sample);
  }));
  expect(states).toEqual(['Dom Quixote', 'Sancho Pança']);
  await expectDish(page, 1);
});

test('a pá da capa sobe e sincroniza os dados por teclado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/exemplo/');
  const cover = page.locator('[data-cover]');
  const button = page.getByRole('button', { name: 'Próxima pizza da capa' });
  await expect(cover).not.toHaveAttribute('data-cover-motion', 'arrival');
  await button.press('Enter');
  await expect(cover).toHaveAttribute('data-cover-motion', 'serving');
  await expect.poll(() => cover.locator('.cover-dish').evaluate(el => getComputedStyle(el).transform)).not.toBe('none');
  await expectCoverDish(page, 'Dom Quixote');
  await expect(cover).not.toHaveAttribute('data-cover-motion', 'serving');
  await expect(cover.locator('[data-cover-image]')).toHaveCount(1);
  await expect(button).toBeFocused();
  await button.press('Space');
  await expectCoverDish(page, 'Sancho Pança');
  await page.locator('#categorias').getByRole('link', { name: 'Bebidas' }).click();
  await expectCategoryClear(page, 'bebidas');
});

test('dois toques rápidos na capa avançam dois sabores com a primeira imagem atrasada', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  let release = () => {};
  const delay = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/dom-quixote-carta*.webp', async route => { await delay; await route.continue(); });
  try {
    await page.goto(baseURL + '/exemplo/');
    const button = page.getByRole('button', { name: 'Próxima pizza da capa' });
    const requested = page.waitForRequest('**/dom-quixote-carta*.webp');
    await button.tap();
    await requested;
    await expectCoverDish(page, 'La Mancha');
    await button.tap();
    await expectCoverDish(page, 'Sancho Pança');
    release();
    const cover = page.locator('[data-cover]');
    await expect(cover).not.toHaveAttribute('data-cover-motion', 'serving');
    await expect(cover.locator('[data-cover-image]')).toHaveCount(1);
    await expectCoverDish(page, 'Sancho Pança');
  } finally {
    release();
    await page.close();
  }
});

test('movimento reduzido troca a capa no mesmo acionamento mesmo sem imagem', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/dom-quixote-carta*.webp', route => route.abort());
  await page.goto('/exemplo/');
  const snapshot = await page.getByRole('button', { name: 'Próxima pizza da capa' }).evaluate((button: HTMLButtonElement) => {
    button.click();
    const cover = button.closest<HTMLElement>('[data-cover]')!;
    return { anchor: cover.dataset.dish, motion: cover.dataset.coverMotion ?? null };
  });
  expect(snapshot).toEqual({ anchor: 'dom-quixote', motion: null });
  await expectCoverDish(page, 'Dom Quixote');
  await expect(page.locator('.cover-fallback')).toBeVisible();
});

test('a capa avisa quando a primeira imagem falha e se recupera na próxima pizza', async ({ page }) => {
  await page.route('**/la-mancha-carta*.webp', route => route.abort());
  await page.goto('/exemplo/');
  await expect(page.locator('.cover-fallback')).toBeVisible();
  await expect(page.locator('[data-cover-status]')).toHaveText('La Mancha. Imagem indisponível.');
  await page.getByRole('button', { name: 'Próxima pizza da capa' }).click();
  await expectCoverDish(page, 'Dom Quixote');
  await expect(page.locator('.cover-fallback')).toBeHidden();
});

test('a capa avança a cada ciclo e as setas percorrem as quatro especiais no celular', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto(baseURL + '/exemplo/');
    const cover = page.locator('[data-cover]');
    await expect(cover.locator('.cover-visual img')).toHaveCount(1);
    await expect(cover.locator('[data-cover-image]')).toHaveAttribute('src', /la-mancha-carta-pa/);
    await expect(cover).toHaveAttribute('data-dish', 'dom-quixote', { timeout: 5500 });
    await cover.getByRole('button', { name: 'Pausar troca automática' }).tap();
    const previous = cover.getByRole('button', { name: 'Pizza anterior da capa' });
    await previous.tap();
    await expectCoverDish(page, 'La Mancha');
    await previous.tap();
    await expectCoverDish(page, 'Moinhos de Vento');
    await previous.tap();
    await expectCoverDish(page, 'Sancho Pança');
    await expect(cover.getByRole('button', { name: 'Retomar troca automática' })).toBeVisible();
    await page.waitForTimeout(3600);
    await expectCoverDish(page, 'Sancho Pança');
    await expect(page.locator('#categorias')).toBeInViewport();
  } finally {
    await page.close();
  }
});

test('as 14 pizzas têm imagem e o vapor visível respeita a preferência de movimento', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/exemplo/#tradicionais');
  await expect(page.locator('.menu-item .item-pizza img')).toHaveCount(14);
  await expect(page.locator('#bebidas .item-pizza')).toHaveCount(0);
  const photo = page.locator('#margherita .item-pizza');
  await expect(photo).toHaveAttribute('data-steaming', '');
  await expect.poll(() => photo.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(photo).not.toHaveAttribute('data-steaming', '');
  expect(await photo.locator('.pizza-steam').evaluate(el => getComputedStyle(el, '::before').animationName)).toBe('none');
});

test('em Especiais o destaque gira, avança sozinho e volta pela seta', async ({ page }) => {
  await page.goto('/exemplo/#especiais');
  const stage = page.locator('[data-serving]');
  await expectDish(page, 0);
  await expect.poll(() => stage.locator('.serving-wheel').evaluate(el => getComputedStyle(el).rotate)).not.toBe('none');
  await expect(stage.locator('[data-serving-name]')).toHaveText('Sancho Pança', { timeout: 5500 });
  await stage.getByRole('button', { name: 'Pizza anterior', exact: true }).press('Enter');
  await expectDish(page, 0);
});

test('teclado, foco e link direto a Especiais', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/exemplo/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir para o cardápio' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cardapio')).toBeFocused();
  await page.goto('/exemplo/#especiais');
  await expectCategoryClear(page, 'especiais');
  const next = page.getByRole('button', { name: 'Próxima pizza', exact: true });
  await next.focus();
  await next.press('Space');
  await expectDish(page, 1);
  await next.press('Enter');
  await expectDish(page, 2);
});

test('o segundo acionamento interrompe a timeline e serve o prato correto', async ({ page }) => {
  await page.goto('/exemplo/#especiais');
  await page.locator('[data-serve]').evaluate((button: HTMLButtonElement) => {
    const root = button.closest('[data-serving]')!;
    const whenAnimating = new MutationObserver(() => {
      if (root.hasAttribute('data-serving-motion')) {
        whenAnimating.disconnect();
        button.click();
      }
    });
    whenAnimating.observe(root, { attributes: true, attributeFilter: ['data-serving-motion'] });
    button.click();
  });
  await expectDish(page, 2);
  await expect(page.locator('[data-serving]')).not.toHaveAttribute('data-serving-motion', '');
});

test('dois toques contam mesmo com a primeira imagem atrasada', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  let release = () => {};
  const delay = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/sancho-panca*.webp', async route => { await delay; await route.continue(); });
  try {
    await page.goto(baseURL + '/exemplo/#especiais');
    const button = page.getByRole('button', { name: 'Próxima pizza', exact: true });
    const requested = page.waitForRequest('**/sancho-panca*.webp');
    await button.tap();
    await requested;
    await expectDish(page, 0);
    await expect(page.locator('[data-serving-status]')).toHaveText('Carregando imagem…');
    await button.tap();
    await expectDish(page, 2);
    release();
    await expect(page.locator('[data-serving]')).not.toHaveAttribute('data-serving-motion', '');
    await expectDish(page, 2);
  } finally {
    release();
    await page.close();
  }
});

test('movimento reduzido troca imediatamente, mesmo com imagem atrasada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/sancho-panca*.webp', route => route.abort());
  await page.goto('/exemplo/#especiais');
  await expect(page.locator('.cover-dish')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.category-indicator')).toHaveCSS('transition-duration', '0s');
  const snapshot = await page.locator('[data-serve]').evaluate((button: HTMLButtonElement) => {
    button.click();
    return [document.querySelector('[data-serving-name]')?.textContent,
      document.querySelector('[data-serving]')?.hasAttribute('data-serving-motion')];
  });
  expect(snapshot).toEqual(['Sancho Pança', false]);
  await expectDish(page, 1);
  await expect(page.locator('[data-serving-status]')).toHaveText('Imagem indisponível.');
});

test('a entrada e a navegação funcionam antes da foto de abertura', async ({ page }) => {
  let unblock = () => {};
  const delay = new Promise<void>(resolve => { unblock = resolve; });
  await page.route('**/la-mancha-carta*.webp', async route => { await delay; await route.continue(); });
  try {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/exemplo/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.cover-price')).toHaveText(money(6790));
    const art = await page.locator('.cover-visual').boundingBox();
    expect(art!.height).toBeGreaterThan(200);
    await page.getByRole('navigation').getByRole('link', { name: 'Bebidas' }).click();
    await expectCategoryClear(page, 'bebidas');
    await expect(page.locator('#coca-cola-350-ml .item-price')).toHaveText(money(690));
  } finally {
    unblock();
  }
});

test('texto a 200%, nomes longos e preços cabem a 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/exemplo/');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await page.locator('#categorias').getByRole('link', { name: 'Doces' }).click();
  await expectCategoryClear(page, 'doces');
  const [name, price] = await Promise.all([
    page.locator('#chocolate-com-morango .item-name').boundingBox(),
    page.locator('#chocolate-com-morango .item-price').boundingBox(),
  ]);
  const priceBesideName = name!.x + name!.width <= price!.x;
  const priceBelowName = name!.y + name!.height <= price!.y;
  expect(priceBesideName || priceBelowName).toBe(true);
  expect(price!.x + price!.width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('cardápio e âncoras continuam disponíveis com JavaScript desativado', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto(baseURL + '/exemplo/#bebidas');
  await expect(page.locator('main .menu-item')).toHaveCount(19);
  await expect(page.locator('#coca-cola-350-ml .item-price')).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Tradicionais' }).click();
  await expect(page).toHaveURL(/#tradicionais$/);
  await expect(page.locator('#margherita')).toBeInViewport();
  await page.close();
});
