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
        await page.close();
        console.log(`PASS ${engine} ${width}px: all lecture multipart displays fit; single long expressions may scroll`);
      }
    } finally { await browser.close(); }
  }
} finally { await new Promise((done) => server.close(done)); }
