import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium, webkit } from 'playwright';
import { splitDisplay } from './build.mjs';

const root = resolve('dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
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
try {
  for (const [engine, type] of [['Chrome', chromium], ['WebKit', webkit]]) {
    const browser = await type.launch();
    try {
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
        await page.goto(base + 'recall/');
        await page.getByRole('button', { name: 'Show formula' }).waitFor();
        await page.locator('#lecture-filter').selectOption('8');
        await page.getByRole('link', { name: 'Multiple choice' }).click();
        await page.locator('[data-action="choose"]').first().waitFor();
        assert.equal(await page.locator('#lecture-filter').inputValue(), '8');
        assert.match(await page.locator('#recall > p').first().textContent(), /Question 1 of \d+$/);
        assert.equal(await page.locator('[data-action="choose"]').count(), 4);
        await page.locator('[data-action="choose"][data-index="1"]').click();
        assert.match(await page.getByRole('status').textContent(), /Incorrect/);
        await page.getByLabel('Only missed').check();
        assert.match(await page.locator('#recall > p').first().textContent(), /Question 1 of 1$/);
        await page.locator('[data-action="choose"][data-index="0"]').click();
        assert.match(await page.getByRole('status').textContent(), /^Correct/);
        await page.getByRole('button', { name: 'Next', exact: true }).click();
        await page.getByRole('button', { name: 'Practise missed' }).click();
        assert.match(await page.locator('#recall').textContent(), /Nothing here/);
        await page.getByLabel('Only missed').uncheck();
        await page.getByRole('link', { name: 'Flashcard' }).click();
        await page.getByRole('button', { name: 'Show formula' }).click();
        assert.ok(await page.locator('#recall .formula .katex-display').isVisible());
        await page.getByRole('button', { name: 'Missed it' }).click();
        await page.getByLabel('Only missed').check();
        assert.match(await page.locator('#recall > p').first().textContent(), /Question 1 of 1$/);
        await page.getByRole('button', { name: 'Show formula' }).click();
        await page.getByRole('button', { name: 'Knew it' }).click();
        await page.getByLabel('Only missed').uncheck();
        await page.locator('#lecture-filter').selectOption('10');
        await page.getByRole('link', { name: 'Multiple choice' }).click();
        while (await page.locator('#recall h2').textContent() !== 'Two-proportion confidence interval') {
          const next = page.getByRole('button', { name: 'Next', exact: true });
          assert.ok(await next.isVisible(), 'Two-proportion confidence interval is in the Lecture 10 deck');
          await next.click();
        }
        await page.evaluate(() => document.fonts.ready);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Recall page overflows');
        assert.ok(await page.locator('.option-list button').evaluateAll((options) => options.every((option) =>
          option.getBoundingClientRect().right <= innerWidth &&
          (option.scrollWidth <= option.clientWidth + 1 || getComputedStyle(option).overflowX === 'auto'))),
        'Long formula options must fit or scroll within the button');
        await page.close();
        console.log(`PASS ${engine} ${width}px: lecture displays, Recall filtering, right/wrong, retry and width`);
      }
    } finally { await browser.close(); }
  }
} finally { await new Promise((done) => server.close(done)); }
