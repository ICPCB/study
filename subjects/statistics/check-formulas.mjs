import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium, webkit } from 'playwright';
import { splitDisplay } from './build.mjs';

const root = resolve('dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  const path = resolve(root, '.' + new URL(request.url, 'http://localhost').pathname.replace(/\/$/, '/index.html'));
  if (!path.startsWith(root + '/')) { response.writeHead(403).end(); return; }
  try {
    const data = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(data);
  } catch { response.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/subjects/statistics/`;
async function solve(page, value) {
  await page.locator('#solve-answer').fill(value);
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  return page.locator('#solve-feedback').textContent();
}

async function checkSolveDeck(page, colorScheme) {
  const outside = [];
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== new URL(base).origin) outside.push(request.url());
  });
  await page.emulateMedia({ colorScheme });
  await page.goto(base + 'recall/?deck=formulas&lecture=2&mode=choice');
  const show = page.getByRole('button', { name: 'Show formula' });
  const prompt = page.locator('#recall h2');
  const work = page.getByRole('heading', { name: 'Worked solution' });
  const formula = page.locator('.solve-formula .katex-html').first();
  const next = page.getByRole('button', { name: 'Next exercise' });
  const missed = page.getByLabel('Only missed');
  await show.waitFor();
  assert.equal(await page.locator('#lecture-filter').inputValue(), '2');
  assert.equal(await page.getByRole('link', { name: 'Multiple choice' }).count(), 0);
  const first = await prompt.textContent();
  assert.match(first, /bike-repair/);
  assert.ok(!await formula.isVisible() && !await page.locator('#solve-answer').isVisible());
  await show.click();
  assert.ok(await formula.isVisible() && !await work.isVisible());
  assert.match(await solve(page, '1,2.3'), /Enter a number/);
  assert.ok(!await work.isVisible());
  assert.match(await solve(page, '20'), /Incorrect/);
  assert.ok(await work.isVisible());
  await page.getByRole('button', { name: 'Do it again later' }).click();
  for (const [scenario, value] of [['delivery times', '6'], ['call lengths', '27'], ['technician reports', '2']]) {
    assert.match(await prompt.textContent(), new RegExp(scenario));
    await show.click();
    assert.match(await solve(page, value), /^Correct/);
    await next.click();
  }
  assert.equal(await prompt.textContent(), first, 'Deferred item returns after the other exercises');
  await missed.check();
  assert.match(await page.locator('#recall > p').first().textContent(), /0 of 1 completed/);
  assert.equal(await prompt.textContent(), first);
  await show.click();
  await page.locator('#solve-answer').fill('21,54');
  await page.locator('#solve-answer').press('Enter');
  assert.match(await page.locator('#solve-feedback').textContent(), /^Correct/, 'Accept Enter, decimal comma and normal rounding');
  await next.click();
  assert.match(await prompt.textContent(), /Round complete/);
  await page.getByRole('button', { name: 'Start again' }).click();
  assert.match(await page.locator('#recall').textContent(), /Nothing here/);
  await missed.uncheck();
  await page.locator('#lecture-filter').selectOption('11');
  await show.click();
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await formula.isVisible());
  assert.ok(await formula.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const font = [...document.fonts].some((face) => face.family.startsWith('KaTeX_') && face.status === 'loaded');
    return box.width > 30 && box.height > 10 && font;
  }), 'Local KaTeX text and fonts must render');
  assert.ok(await page.locator('#recall .solve-formula math').count() >= 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Recall page overflows');
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), colorScheme);
  assert.deepEqual(outside, [], 'Solve deck must not request cross-origin assets');
  if (process.env.SOLVE_SCREENSHOTS) {
    const { width } = page.viewportSize();
    await page.screenshot({ path: `${process.env.SOLVE_SCREENSHOTS}/${page.context().browser().browserType().name()}-${width}-${colorScheme}.png` });
  }
  for (const name of ['Explain', 'Calculate']) {
    await page.getByRole('link', { name, exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).waitFor();
    assert.equal(await page.locator('#lecture-filter').inputValue(), '11');
    const button = page.locator('.option-list button').first();
    if (await button.isVisible()) {
      await button.click();
      assert.match(await page.getByRole('status').textContent(), /^(Correct|Incorrect)/);
    } else {
      assert.ok(await page.getByLabel('Your answer').isVisible());
    }
  }
}
async function checkTableAnswers(page, root) {
  const show = page.getByRole('button', { name: 'Show formula' });
  const next = page.getByRole('button', { name: 'Next exercise' });
  const prompt = page.locator('#recall h2');
  const result = await page.request.get(root + 'recall.json');
  assert.equal(result.status(), 200);
  const { formulas } = await result.json();
  for (const [lecture, key, input, feedback] of [
    [5, 'normal-interval', '0,8185', /^Correct.*0\.8185/],
    [9, 'chi-two-bracket', '0.199', /^Incorrect/],
  ]) {
    await page.goto(root + `recall/?deck=formulas&lecture=${lecture}`);
    for (const card of formulas.filter((card) => card.lecture === lecture)) {
      await show.click();
      if (card.id.endsWith('-' + key)) {
        if (lecture === 9) assert.match(await page.locator('#solve-precision').textContent(), /exact bracket endpoint/);
        assert.match(await solve(page, input), feedback, await prompt.textContent());
        break;
      }
      assert.match(await solve(page, card.answer), /^Correct/);
      await next.click();
    }
    assert.ok(formulas.some((card) => card.id.endsWith('-' + key)), key);
  }
}

try {
  for (const [engine, type] of [['Chrome', chromium], ['WebKit', webkit]]) {
    const browser = await type.launch(engine === 'Chrome' ? { channel: 'chromium' } : {});
    try {
      if (process.env.SOLVE_LIVE_URL) {
        for (const [width, colorScheme] of [[1365, 'light'], [390, 'dark']]) {
          const page = await browser.newPage({ viewport: { width, height: 844 }, colorScheme });
          await checkTableAnswers(page, process.env.SOLVE_LIVE_URL);
          await page.evaluate(() => document.fonts.ready);
          assert.ok(await page.locator('.solve-formula .katex-html').first().isVisible());
          assert.ok(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme ===
            (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')));
          await page.close();
          console.log(`LIVE PASS ${engine} ${width}px ${colorScheme}: table answer and exact bracket`);
        }
        continue;
      }
      for (const width of [1365, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 844 } });
        for (let lecture = 2; lecture <= 12; lecture++) {
          await page.goto(base + `lecture-${String(lecture).padStart(2, '0')}/`);
          await page.evaluate(async () => {
            await document.fonts.ready;
            for (const details of document.querySelectorAll('details')) details.open = true;
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          });
          const displays = await page.locator('[aria-label="Equation"]').evaluateAll((nodes) => nodes
            .filter((node) => node.checkVisibility({ visibilityProperty: true }))
            .map((node) => ({
              section: node.closest('[data-section]')?.id,
              source: node.querySelector('annotation')?.textContent,
              overflow: node.scrollWidth > node.clientWidth + 1,
            })));
          for (const display of displays) {
            assert.ok(!display.overflow || splitDisplay(display.source).length === 1,
              `${engine} ${width}px ${display.section}: overflowing multipart display ${display.source}`);
          }
          if (width === 1365) {
            const bad = await page.locator('[data-multipart-equation]').evaluateAll((nodes) => nodes
              .filter((node) => node.checkVisibility({ visibilityProperty: true })).flatMap((node) => {
                const full = node.querySelector('.equation-desktop > .wide');
                const overflow = full.scrollWidth > full.clientWidth + 1;
                return overflow === node.classList.contains('equation-reflow') ? [] : [node.closest('[data-section]')?.id];
              }));
            assert.deepEqual(bad, [], 'Only overflowing desktop displays should reflow');
          }
        }
        await checkSolveDeck(page, 'light');
        const darkPage = await browser.newPage({ viewport: { width, height: 844 }, colorScheme: 'dark' });
        await checkSolveDeck(darkPage, 'dark');
        if (width === 390) await checkTableAnswers(darkPage, base);
        await darkPage.close();
        await page.close();
        console.log(`PASS ${engine} ${width}px light/dark: local formulas, solve order, decimal comma, rounding, filters and tail retry`);
      }
    } finally { await browser.close(); }
  }
} finally { await new Promise((done) => server.close(done)); }
