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
    await expect(page.getByRole('img', { name: /ingredientes da pizza La Mancha/ })).toBeVisible();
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
    // Mobile CSS starts with 6.25rem of nav clearance, plus 1rem for the section.
    window.scrollBy(0, section.getBoundingClientRect().top - 7.25 * rootFontSize);
  });
  await expect(nav.getByRole('link', { name: 'Especiais' })).toHaveAttribute('aria-current', 'location');

  await page.locator('#doces').evaluate((section) => section.scrollIntoView());
  await expect(nav.getByRole('link', { name: 'Doces' })).toHaveAttribute('aria-current', 'location');
});

test('a régua acompanha o avanço, o retorno e a troca de categoria', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#tradicionais');
  const nav = page.getByRole('navigation', { name: 'Categorias do cardápio' });
  const traditional = nav.getByRole('link', { name: 'Tradicionais' });
  const special = nav.getByRole('link', { name: 'Especiais' });
  const progress = () => traditional.evaluate((link) => Number(link.style.getPropertyValue('--instrument-progress')));
  await expect(traditional).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#tradicionais')).toHaveAttribute('data-current', '');

  for (const fraction of [0.55, 0.2]) {
    await page.evaluate((fraction) => {
      const start = document.getElementById('tradicionais')!.getBoundingClientRect().top;
      const end = document.getElementById('especiais')!.getBoundingClientRect().top;
      const navHeight = document.getElementById('categorias')!.offsetHeight;
      window.scrollBy(0, start + (end - start) * fraction - navHeight - 32);
    }, fraction);
    await expect.poll(progress).toBeCloseTo(fraction, 2);
  }

  await special.click();
  await expect(special).toHaveAttribute('aria-current', 'location');
  await expect(traditional).toHaveAttribute('data-passed', '');
  await expect(page.locator('#especiais')).toHaveAttribute('data-current', '');
  await traditional.click();
  await expect(traditional).toHaveAttribute('aria-current', 'location');
  await expect(traditional).not.toHaveAttribute('data-passed', '');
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
  expect(await page.locator('.hero-art').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');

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
  expect(await special.evaluate((link) => link.style.getPropertyValue('--instrument-progress'))).toBe('');
  await page.getByRole('navigation', { name: 'Atalhos' }).getByRole('link', { name: 'Pizzas' }).click();
  await region.getByRole('link', { name: 'Voltar ao começo da carta' }).click();
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.locator('video, canvas')).toHaveCount(0);
});

test('a imagem responde ao scroll e a La Mancha continua acessível como item da carta', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const art = page.locator('.hero-art');
  const transform = () => art.evaluate((element) => getComputedStyle(element).transform);
  const start = await transform();
  expect(await page.evaluate(() => CSS.supports('animation-timeline: view()'))).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 270));
  await expect.poll(transform).not.toBe(start);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(transform).toBe(start);

  const relevantProduct = page.locator('#la-mancha');
  const featuredImage = relevantProduct.getByRole('img');
  const featureTransform = () => featuredImage.evaluate((element) => getComputedStyle(element).transform);
  const productTop = await featuredImage.evaluate((element) => element.getBoundingClientRect().top + scrollY);
  await page.evaluate((top) => window.scrollTo(0, top - innerHeight + 40), productTop);
  await expect.poll(featureTransform).not.toBe('none');
  const atEntry = await featureTransform();
  await page.evaluate((top) => window.scrollTo(0, top - 100), productTop);
  await expect.poll(featureTransform).not.toBe(atEntry);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('link', { name: 'La Mancha', exact: true }).click();
  await expect(relevantProduct).toBeFocused();
  await expect(featuredImage).toBeVisible();
  await expect(relevantProduct.locator('.item-price')).toHaveText('R$ 67,90');
});

test('falha de imagem conserva a marca, o acesso e os preços', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/*.webp', (route) => route.abort());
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
