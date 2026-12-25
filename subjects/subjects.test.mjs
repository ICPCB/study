import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import test from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const network = new URL('subjects/computer-network-1/', dist);
const engineering = new URL('subjects/software-engineering-1/', dist);
const html = (url) => readFile(url, 'utf8');

test('Computer Network 1 publishes all study material and chapter counts', async () => {
  const chapters = JSON.parse(await html(new URL('study.json', network)));
  const cards = chapters.reduce((count, chapter) => count + chapter.cards.length, 0);
  const questions = chapters.reduce((count, chapter) => count + chapter.quiz.length, 0);
  const essays = await html(new URL('essays/index.html', network));
  const overview = await html(new URL('index.html', network));
  assert.equal(cards, 91);
  assert.equal(questions, 200);
  assert.equal([...essays.matchAll(/<details class="essay course-card">/g)].length, 17);
  assert.equal((await readdir(new URL('pdf/', network))).filter((name) => name.endsWith('.pdf')).length, 3);
  for (const { chapter, cards, quiz } of chapters) {
    const group = essays.split(`data-essay-chapter="${chapter}"`)[1].split('</section>')[0];
    const essayCount = [...group.matchAll(/<details /g)].length;
    assert.ok(overview.includes(`href="flashcards/?chapter=${chapter}"`));
    assert.ok(overview.includes(`${cards.length} flashcards · ${quiz.length} questions · ${essayCount} essays`));
  }
  for (const anchor of ['flashcards', 'quiz', 'tu-luan', 'tai-lieu']) {
    assert.ok(overview.includes(`id="${anchor}"`));
  }
});

test('Software Engineering 1 publishes and links all fifteen indexed PDFs', async () => {
  const index = await html(new URL('software-engineering-1/00-MUC-LUC.md', import.meta.url));
  const expected = new Set([...index.matchAll(/\]\(([^()]+\.pdf)\)/g)].map((match) => match[1]));
  const overview = await html(new URL('index.html', engineering));
  const published = new Map([
    ['day-1.pdf', 'use-cases.pdf'],
    ['day-2.pdf', 'sequence-diagram.pdf'],
    ['day-3.pdf', 'activity-diagram.pdf'],
    ['day-4.pdf', 'statechart.pdf'],
    ['day-5.pdf', 'requirements-and-class-diagrams.pdf'],
    ['day-6.pdf', 'testing-and-software-process.pdf'],
    ['day-8.pdf', 'final-review-and-error-correction.pdf'],
    ['day-7.pdf', 'mock-1-soundcommons.pdf'],
    ['day-7-answers.pdf', 'mock-1-soundcommons-answers.pdf'],
    ['day-7-extra.pdf', 'short-test-petpoint.pdf'],
    ['day-7-extra-answers.pdf', 'short-test-petpoint-answers.pdf'],
    ['day-8-mock-2.pdf', 'mock-2-skysessions.pdf'],
    ['day-8-answers.pdf', 'mock-2-skysessions-answers.pdf'],
    ['TONG-HOP.pdf', 'TONG-HOP.pdf'],
    ['software-engineering-review.pdf', 'software-engineering-review.pdf'],
  ]);
  const links = new Set([...overview.matchAll(/href="pdf\/([^"]+\.pdf)"/g)].map((match) => match[1]));
  assert.equal(expected.size, 15);
  assert.deepEqual(new Set(published.keys()), expected);
  assert.deepEqual(links, new Set(published.values()));
  assert.deepEqual(new Set(await readdir(new URL('pdf/', engineering))), links);
  assert.doesNotMatch(overview, /\bDay [1-8]\b/);
  for (const [file, name] of published) {
    const source = new URL(`software-engineering-1/${file}`, import.meta.url);
    assert.deepEqual(await readFile(new URL(`pdf/${name}`, engineering)), await readFile(source));
  }
});

test('every internal link and asset in the built HTML resolves', async () => {
  const pages = (await readdir(dist, { recursive: true })).filter((path) => path.endsWith('.html'));
  for (const path of pages) {
    const origin = new URL(path, 'https://study.test/');
    const content = await html(new URL(path, dist));
    for (const [, attribute] of content.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(attribute.replaceAll('&amp;', '&'), origin);
      if (url.origin !== origin.origin) continue;
      let target = new URL('.' + url.pathname, dist);
      if ((await stat(target)).isDirectory()) target = new URL('index.html', target.href.replace(/\/?$/, '/'));
      assert.ok((await stat(target)).isFile(), `${path} → ${attribute}`);
      if (url.hash && target.pathname.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert.ok((await html(target)).includes(`id="${id}"`), `${path} → ${attribute}`);
      }
    }
  }
});

test('every page except the home page has exactly one header Home button', async () => {
  const pages = (await readdir(dist, { recursive: true })).filter((path) => path.endsWith('.html'));
  const homeButton = /<a class="home-link" href="\/">← Home<\/a>/g;
  for (const path of pages) {
    const content = await html(new URL(path, dist));
    const count = [...content.matchAll(homeButton)].length;
    if (path === 'index.html') {
      assert.equal(count, 0, 'home page should not have a Home button');
      assert.ok(content.includes('<header><div class="shell header">'), 'home page keeps its header');
      continue;
    }
    assert.equal(count, 1, `${path} should have exactly one Home button`);
    const header = content.match(/<header>([\s\S]*?)<\/header>/)?.[1] ?? '';
    assert.ok(header.indexOf('class="home-link"') > -1 && header.indexOf('class="home-link"') < header.indexOf('class="brand"'),
      `${path} Home button should precede brand in header`);
    assert.ok(!content.includes('← All subjects'), `${path} should not keep duplicate All subjects link`);
  }
});
