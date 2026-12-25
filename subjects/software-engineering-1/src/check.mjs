// Checks the course source, the generated index and the course page. Run after build.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here), fail = [];
const read = f => fs.readFileSync(f, 'utf8');
const index = read(path.join(root, '00-MUC-LUC.md')), site = read(path.join(root, 'index.html')), build = read(path.join(root, '../../build.mjs'));
const counts = new Map([...index.matchAll(/^\| \[([\w-]+\.pdf)\].*?\| (\d+) \|/gm)].map(m => [m[1], +m[2]]));
counts.set('TONG-HOP.pdf', +index.match(/TONG-HOP\.pdf\) · (\d+) pages/)[1]);

const pdfs = fs.readdirSync(root).filter(f => f.endsWith('.pdf'));
for (const f of pdfs) if (!counts.has(f)) fail.push(`${f} is not in 00-MUC-LUC.md`);
const published = new Map([...build.matchAll(/\['([\w-]+\.pdf)', '([\w-]+\.pdf)'\]/g)].map(m => [m[1], m[2]]));
for (const [file, pages] of counts) {
  if (!pdfs.includes(file)) fail.push(`${file} is missing`);
  const name = published.get(file);
  if (!name) { fail.push(`${file} is not published by build.mjs`); continue; }
  const at = site.indexOf(`href="pdf/${name}"`);
  const shown = at < 0 ? null : site.slice(at).match(/(\d+) pages/)?.[1];
  if (+shown !== pages) fail.push(`index.html shows ${shown} pages for ${name}; the PDF has ${pages}`);
}
for (const m of site.matchAll(/<(title|h[1-6])[^>]*>(.*?)<\/\1>/gs)) if (/\bday\b/i.test(m[2])) fail.push(`"Day" in a site heading: ${m[2]}`);

// Personal data, local paths and course administration must not enter the source.
const banned = /\/Users\/|\/private\/|\/tmp\/|OneDrive|[\w.]+@[\w-]+\.\w{2,}|\b20[2-9]\d\b|\bWinter\b|past paper/i;
for (const f of fs.readdirSync(here).filter(f => /\.(mjs|md|css)$/.test(f) && f !== 'check.mjs')) {
  read(path.join(here, f)).split('\n').forEach((line, i) => { const m = line.match(banned); if (m) fail.push(`${f}:${i + 1} contains "${m[0]}"`); });
}
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
console.log(`OK: ${counts.size} PDFs, page counts, site links, headings and source text.`);
