import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir, readFile, rename, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import sharp from 'sharp';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4321/');
const modulePath = process.argv[3] ?? '/src/scripts/drink-stage.tsx';
const root = 'restaurants/donquiloxote';
const output = join(root, 'products', 'drink-clips');
const catalog = JSON.parse(await readFile(join(root, 'content', 'products.json'), 'utf8'));
const drinks = catalog.categories.find(({id}) => id === 'bebidas').products;
const selected = process.env.CARDAPIO_DRINK
  ? drinks.filter(({animation}) => animation === process.env.CARDAPIO_DRINK)
  : drinks;
if (!selected.length) throw new Error('Bebida desconhecida: ' + process.env.CARDAPIO_DRINK);
const ffmpeg = process.env.CARDAPIO_FFMPEG ?? 'node_modules/playwright-core/.local-browsers/ffmpeg-1013/ffmpeg-win64.exe';
const fps = 24;
const frameCount = 120;
const width = 640;
const height = 480;
await mkdir(output, {recursive: true});
const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});

try {
  const page = await browser.newPage({viewport: {width, height}});
  const fixture = new URL('/_drink-render', site);
  await page.route(fixture.href, route => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><meta charset="utf-8"><style>body{margin:0}#shot{width:${width}px;height:${height}px}</style><div id="shot"></div>`,
  }));
  await page.goto(fixture.href);
  await page.evaluate(async url => {
    const {mountDrinkStage} = await import(url);
    const host = document.querySelector('#shot');
    window.captureStage = await mountDrinkStage(host, 'cola-can', true);
  }, new URL(modulePath, site).href);
  const host = page.locator('#shot');
  for (const {animation, name} of selected) {
    await page.evaluate(key => window.captureStage.select(key), animation);
    await host.locator('canvas').waitFor();
    await page.waitForFunction(() => document.querySelector('#shot').dataset.rendered === 'true');
    const file = join(output, animation + '.webm');
    const temporaryClip = join(output, '.' + animation + '.tmp');
    const temporaryPoster = join(output, '.' + animation + '-poster.tmp');
    const encoder = spawn(ffmpeg, [
      '-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0',
      '-an','-c:v','libvpx-vp9','-b:v','0','-crf','27','-deadline','realtime','-cpu-used','6','-threads','2',
      '-pix_fmt','yuv420p','-f','webm',temporaryClip,
    ]);
    const finished = once(encoder,'exit');
    let errors = '';
    encoder.stderr.on('data', chunk => {errors += chunk;});
    encoder.stdin.on('error', () => {});
    try {
      for (let index=0; index<frameCount; index++) {
        const seconds = Number((.38 + index/fps).toFixed(3));
        const encoded = await page.evaluate(async time => {
          const host = document.querySelector('#shot');
          window.captureStage.seek(time);
          const start = performance.now();
          while (Math.abs(Number(host.dataset.frame) - time) > .0006) {
            if (performance.now() - start > 5000) throw new Error('Frame did not render at '+time);
            await new Promise(requestAnimationFrame);
          }
          return host.querySelector('canvas').toDataURL('image/jpeg', .92).split(',')[1];
        }, seconds);
        const frame = Buffer.from(encoded, 'base64');
        if (index === 0) await sharp(frame).webp({quality: 83}).toFile(temporaryPoster);
        if (!encoder.stdin.write(frame) && !encoder.stdin.destroyed) await once(encoder.stdin,'drain');
      }
      encoder.stdin.end();
      const [code] = await finished;
      if (code !== 0) throw new Error(errors);
      await rename(temporaryClip, file);
      await rename(temporaryPoster, join(output, animation + '.webp'));
    } finally {
      encoder.stdin.end();
      await finished.catch(() => {});
      await Promise.all([rm(temporaryClip, {force:true}), rm(temporaryPoster, {force:true})]);
    }
    const bytes = (await readFile(file)).length;
    console.log(name, bytes + ' bytes', frameCount + ' frames');
  }
}finally{await browser.close();}

