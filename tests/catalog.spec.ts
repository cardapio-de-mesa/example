import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const content = new URL('../restaurants/donquiloxote/content/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('products.json', content), 'utf8')) as typeof import('../restaurants/donquiloxote/content/products.json');
const restaurant = JSON.parse(readFileSync(new URL('restaurant.json', content), 'utf8')) as typeof import('../restaurants/donquiloxote/content/restaurant.json');

const currency = new Intl.NumberFormat(restaurant.locale, { style: 'currency', currency: restaurant.currency });

for (const [width, height] of [[360, 800], [390, 844], [1440, 720]]) {
  test(`consulta em ${width} × ${height}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    const failures: string[] = [];
    const media: string[] = [];
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
    });
    page.on('request', (request) => {
      if (request.resourceType() === 'media') media.push(request.url());
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(restaurant.tagline);
    await expect(page.getByRole('link', { name: 'Ver cardápio' })).toBeInViewport();
    await expect(page.getByRole('img', { name: 'Ilustração da pizza La Mancha.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    const nav = page.getByRole('navigation', { name: 'Categorias do cardápio' });
    await expect(nav.getByRole('link')).toHaveText(catalog.categories.map(({ navLabel }) => navLabel));
    for (const link of await nav.getByRole('link').all()) {
      const box = await link.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: info.outputPath('abertura.png') });

    for (const category of catalog.categories) {
      const section = page.getByRole('region', { name: category.name, exact: true });
      const unit = category.id === 'bebidas' ? 'bebida' : 'pizza';
      const suffix = category.products.length === 1 ? '' : 's';
      await expect(section.locator('.category-readout')).toHaveText(category.products.length + ' ' + unit + suffix);
      const products = section.getByRole('listitem');
      await expect(products).toHaveCount(category.products.length);
      for (const [index, product] of category.products.entries()) {
        const item = products.nth(index);
        await expect(item.getByRole('heading', { level: 4 })).toHaveText(product.name);
        await expect(item.locator('.item-price')).toHaveText(currency.format(product.priceCents / 100));
        await expect(item.locator('.item-description')).toHaveText(product.description);
      }
      if (category.id !== 'bebidas') await expect(section.getByText(restaurant.pizzaPriceNote)).toBeVisible();
    }

    const traditional = nav.getByRole('link', { name: 'Tradicionais', exact: true });
    const specials = nav.getByRole('link', { name: 'Especiais', exact: true });
    const desserts = nav.getByRole('link', { name: 'Doces', exact: true });
    const drinks = nav.getByRole('link', { name: 'Bebidas', exact: true });
    await page.locator('#doces').evaluate((section) => section.scrollIntoView());
    await expect(desserts).toHaveAttribute('aria-current', 'location');

    for (const [id, name, link] of [
      ['bebidas', 'Bebidas', drinks],
      ['tradicionais', 'Pizzas tradicionais', traditional],
      ['especiais', 'Pizzas especiais', specials],
      ['doces', 'Pizzas doces', desserts],
    ] as const) {
      await expect(link).toBeInViewport();
      await link.click();
      await expect(page).toHaveURL(new RegExp('#' + id + '$'));
      await expect(link).toHaveAttribute('aria-current', 'location');
      const section = page.getByRole('region', { name, exact: true });
      await expect(section).toBeFocused();
      const heading = section.getByRole('heading', { level: 3 });
      await expect(heading).toBeInViewport();
      const bottom = await nav.evaluate((e) => e.getBoundingClientRect().bottom);
      expect(await heading.evaluate((e) => e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(bottom);
      if (id === 'bebidas') await page.screenshot({ path: info.outputPath('bebidas.png') });
    }

    await page.goBack();
    await expect(page).toHaveURL(/#especiais$/);
    await expect(specials).toHaveAttribute('aria-current', 'location');
    await page.goto('/#especiais');
    await expect(specials).toHaveAttribute('aria-current', 'location');
    await expect(page.getByRole('heading', { name: 'Pizzas especiais' })).toBeInViewport();
    await page.screenshot({ path: info.outputPath('especiais.png') });
    await page.getByRole('link', { name: 'La Mancha', exact: true }).click();
    await expect(page).toHaveURL(/#la-mancha$/);
    await expect(page.locator('#la-mancha')).toBeFocused();
    expect(failures).toEqual([]);
    expect(media).toEqual([]);
  });
}

test('o link direto marca a categoria mesmo quando a âncora usa o recuo inicial', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#especiais');
  const nav = page.getByRole('navigation', { name: 'Categorias do cardápio' });
  await page.locator('#especiais').evaluate((section) => {
    const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    // Match the initial CSS clearance before the sticky bar is measured.
    window.scrollBy(0, section.getBoundingClientRect().top - 5.25 * rootFontSize);
  });
  await expect(nav.getByRole('link', { name: 'Especiais' })).toHaveAttribute('aria-current', 'location');

  await page.locator('#doces').evaluate((section) => section.scrollIntoView());
  await expect(nav.getByRole('link', { name: 'Doces' })).toHaveAttribute('aria-current', 'location');
});

test('o índice indica a chegada à carta, a rolagem e a troca de categoria', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Ver cardápio' }).click();
  const nav = page.getByRole('navigation', { name: 'Categorias do cardápio' });
  const traditional = nav.getByRole('link', { name: 'Tradicionais' });
  const special = nav.getByRole('link', { name: 'Especiais' });
  await expect(traditional).toHaveAttribute('aria-current', 'location');
  await page.locator('#especiais').evaluate((section) => section.scrollIntoView());
  await expect(special).toHaveAttribute('aria-current', 'location');
  await expect(traditional).not.toHaveAttribute('aria-current');
  await traditional.click();
  await expect(traditional).toHaveAttribute('aria-current', 'location');
  await expect(nav.locator('[aria-current]')).toHaveCount(1);
});

test('consulta sem JavaScript e início por âncora', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 650 } });
  try {
    await context.route('**/*', (route) => route.request().resourceType() === 'image' ? route.abort() : route.continue());
    const page = await context.newPage();
    await page.goto('/#especiais');
    const special = page.getByRole('heading', { name: 'Pizzas especiais' });
    await expect(special).toBeInViewport();
    expect(await special.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(56);
    await page.getByRole('navigation', { name: 'Categorias do cardápio' })
      .getByRole('link', { name: 'Bebidas', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Bebidas' })).toBeInViewport();
    await expect(page.locator('main .item-price')).toHaveCount(19);
  } finally {
    await context.close();
  }
});

test('paisagem, foco e movimento reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Categorias do cardápio' });
  const traditional = nav.getByRole('link', { name: 'Tradicionais' });
  await expect(traditional).toBeInViewport();
  expect(await nav.evaluate((element) => getComputedStyle(element).position)).toBe('static');
  expect(await page.locator('[data-hero-slide][data-active] .hero-art').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir para o cardápio' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  expect(await page.locator('.menu-intro').evaluate((heading) => getComputedStyle(heading).outlineStyle)).toBe('solid');

  await page.getByRole('navigation', { name: 'Atalhos' }).getByRole('link', { name: 'Pizzas' }).click();
  const region = page.getByRole('region', { name: 'Pizzas', exact: true });
  await expect(region).toBeFocused();
  const special = nav.getByRole('link', { name: 'Especiais' });
  await special.click();
  await expect(special).toHaveAttribute('aria-current', 'location');
  expect(await special.evaluate((link) => getComputedStyle(link, '::after').animationName)).toBe('none');
  await expect(page.getByRole('button', { name: 'Pausar animações' })).toBeHidden();
  await page.goto('/');
  await page.getByRole('button', { name: 'Próxima pizza' }).click();
  await expect(page.getByRole('link', { name: 'Dom Quixote', exact: true })).toBeVisible();
  await expect(page.locator('[data-hero-slide][data-active] .hero-topping').first()).toHaveCSS('opacity', '0');
  await expect(page.locator('[data-hero-slide][data-active]')).toHaveCSS('transform', 'none');
  await page.getByRole('navigation', { name: 'Atalhos' }).getByRole('link', { name: 'Pizzas' }).click();
  await region.getByRole('link', { name: 'Voltar ao começo da carta' }).click();
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.locator('video, canvas')).toHaveCount(0);
});

test('a abertura separa ingredientes e alterna os três sabores mais caros', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install();
  await page.goto('/');
  const hero = page.locator('[data-pizza-showcase]');
  const label = hero.locator('.hero-label[data-active] a');
  const layers = hero.locator('[data-hero-slide][data-active] .hero-topping');
  await expect(label).toHaveAccessibleName('La Mancha');
  await expect(layers.first()).toHaveCSS('opacity', '0');
  await expect(hero).toHaveAttribute('data-showcase-visible', '');
  await expect(layers.first()).toHaveCSS('opacity', '1');
  await expect(hero.locator('[data-active] .hero-crust')).toHaveCSS('opacity', '1');

  await page.clock.fastForward(8000);
  await expect(label).toHaveAccessibleName('Dom Quixote');
  await expect(layers).toHaveCount(3);
  await hero.getByRole('button', { name: 'Pausar animações' }).click();
  await page.clock.fastForward(16000);
  await expect(label).toHaveAccessibleName('Dom Quixote');
  const next = hero.getByRole('button', { name: 'Próxima pizza' });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(label).toHaveAccessibleName('Moinhos de Vento');
  await expect(label).toHaveAttribute('href', '#moinhos-de-vento');
  await next.click();
  await expect(label).toHaveAccessibleName('La Mancha');
  await label.click();
  await expect(page.locator('#la-mancha')).toBeFocused();
  await expect(page.locator('#la-mancha .item-price')).toHaveText('R$ 67,90');
});

test('as setas laterais controlam o deslizamento horizontal nos dois sentidos', async ({ page }) => {
  for (const width of [390, 1099]) {
    await page.setViewportSize({ width, height: 721 });
    await page.goto('/');
    const stage = page.locator('.hero-stage');
    const previous = stage.getByRole('button', { name: 'Pizza anterior' });
    const next = stage.getByRole('button', { name: 'Próxima pizza' });
    const stageBox = (await stage.boundingBox())!;
    const leftBox = (await previous.boundingBox())!;
    const rightBox = (await next.boundingBox())!;
    expect(leftBox.x).toBeCloseTo(stageBox.x, 0);
    expect(rightBox.x + rightBox.width).toBeCloseTo(stageBox.x + stageBox.width, 0);
    expect(leftBox.y + leftBox.height / 2).toBeCloseTo(stageBox.y + stageBox.height / 2, 0);
    expect(rightBox.y).toBeCloseTo(leftBox.y, 0);
    expect(leftBox.width).toBeGreaterThanOrEqual(44);
    expect(rightBox.height).toBeGreaterThanOrEqual(44);

    for (const [button, direction] of [[next, 1], [previous, -1]] as const) {
      await button.click();
      await expect(page.locator('.hero-label[data-active] a')).toHaveAccessibleName(direction === 1 ? 'Dom Quixote' : 'La Mancha');
      const incoming = stage.locator('[data-hero-slide][data-active]');
      const shift = await incoming.evaluate((element) => {
        const animation = element.getAnimations()[0];
        animation.pause();
        animation.currentTime = 110;
        const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform);
        animation.play();
        return { horizontal: matrix.m41, vertical: matrix.m42 };
      });
      expect(shift.horizontal * direction).toBeGreaterThan(20);
      expect(shift.vertical).toBe(0);
      await expect(incoming).toHaveCSS('transform', 'none');
    }
  }
});

test('as pizzas giram mais rápido com o scroll e a La Mancha solta vapor', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#tradicionais');
  const pizza = page.locator('#tradicionais [data-scroll-spin]').nth(3);
  const spinBy = (step: number) => pizza.evaluate(async (element, step) => {
    document.getElementById('tradicionais')!.scrollIntoView();
    await new Promise<void>((resolve) => setTimeout(resolve, 550));
    const readAngle = () => parseFloat((element as HTMLElement).style.rotate) || 0;
    const start = readAngle();
    for (let i = 0; i < 14; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => {
        window.scrollBy(0, step);
        resolve();
      }));
    }
    return (readAngle() - start + 360) % 360;
  }, step);
  const idle = await spinBy(0);
  const slow = await spinBy(2);
  const quick = await spinBy(10);
  expect(idle).toBeGreaterThan(.15);
  expect(slow).toBeGreaterThan(idle + 1);
  expect(quick).toBeGreaterThan(slow + 4);
  expect(await page.locator('#bebidas [data-scroll-spin]').count()).toBe(0);

  const steam = page.locator('#la-mancha [data-steam-frame]');
  await page.goto('/#la-mancha');
  await expect(steam.getByRole('img')).toBeInViewport();
  await expect(steam).toHaveCSS('overflow', 'visible');
  const wisp = steam.locator('.steam-wisp').first();
  await expect(wisp).toHaveCSS('animation-name', 'oven-steam');
  expect(await wisp.evaluate((element) => {
    const animation = element.getAnimations()[0];
    animation.pause();
    animation.currentTime = 1200;
    const wispTop = element.getBoundingClientRect().top;
    const photoTop = element.closest('.feature-plate')!.getBoundingClientRect().top;
    animation.play();
    return photoTop - wispTop;
  })).toBeGreaterThan(35);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(steam.locator('.steam-wisp').first()).toHaveCSS('animation-name', 'none');
  await expect(pizza).toHaveCSS('rotate', 'none');
});

test('falha de imagem conserva a marca, o acesso e os preços', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/*', (route) => route.request().resourceType() === 'image' ? route.abort() : route.continue());
  await page.goto('/');
  await expect(page.locator('.brand-fallback')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver cardápio' })).toBeInViewport();
  await expect(page.locator('.hero-scene')).toBeHidden();
  await expect(page.locator('.item-price')).toHaveCount(19);
  await page.getByRole('link', { name: 'La Mancha', exact: true }).click();
  await expect(page.locator('#la-mancha .item-price')).toBeInViewport();
});

test('consulta com texto ampliado a 200% em telas estreitas', async ({ page }) => {
  await page.goto('/#tradicionais');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  const nav = page.getByRole('navigation', { name: 'Categorias do cardápio' });
  const item = page.locator('#tradicionais .menu-item').first();
  const description = item.locator('.item-description');
  const price = item.locator('.item-price');

  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(description).toBeVisible();
    expect(await description.evaluate((element) => element.scrollWidth)).toBe(await description.evaluate((element) => element.clientWidth));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator('#la-mancha .feature-plate').evaluate((plate) => (
      plate.getBoundingClientRect().right <= plate.parentElement!.getBoundingClientRect().right + 1
    ))).toBe(true);

    if (width <= 390) {
      const links = nav.getByRole('list');
      expect(await links.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' '))).toHaveLength(2);
      const descriptionBox = await description.boundingBox();
      const priceBox = await price.boundingBox();
      expect(priceBox!.y).toBeGreaterThanOrEqual(descriptionBox!.y + descriptionBox!.height);
    }
  }
});


test('mantém o sabor visível enquanto a próxima imagem carrega', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/*dom-quixote-base*', async (route) => {
    await gate;
    await route.continue();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const label = page.locator('.hero-label[data-active] a');
  const next = page.getByRole('button', { name: 'Próxima pizza' });
  const request = page.waitForRequest((entry) => entry.url().includes('dom-quixote-base'));
  await next.click();
  await request;
  await expect(label).toHaveAccessibleName('La Mancha');
  await expect(page.getByRole('img', { name: 'Ilustração da pizza La Mancha.' })).toBeVisible();
  release();
  await expect(label).toHaveAccessibleName('Dom Quixote');
});

test('cabeçalho e categoria ativa acompanham o texto a 200%', async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await page.addStyleTag({ content: 'html { font-size: 200%; }' });
    const heading = await page.locator('.masthead-signature').boundingBox();
    const shortcuts = await page.getByRole('navigation', { name: 'Atalhos' }).boundingBox();
    expect(heading!.width).toBeGreaterThan(0);
    expect(heading!.y).toBeGreaterThanOrEqual(shortcuts!.y + shortcuts!.height);
    const drinks = page.getByRole('navigation', { name: 'Categorias do cardápio' })
      .getByRole('link', { name: 'Bebidas' });
    await drinks.click();
    await expect(drinks).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('#bebidas')).toBeFocused();
  }
});
