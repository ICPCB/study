import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { boxSummary, buildStatistics, splitDisplay } from './build.mjs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = async (name) => JSON.parse(await readFile(new URL('./content/' + name, import.meta.url), 'utf8'));
const sections = await source('sections.json');
const { formulas, explain } = await source('recall.json');
const sectionIDs = new Set(sections.map(({ id }) => id));
function balancedFormulaBrackets(tex) {
  const stack = [];
  const openers = { ')': '(', ']': '[', '}': '{', '\\}': '\\{' };
  for (const [token] of tex.matchAll(/\\[{}]|[()[\]{},]/g)) {
    if (token === ',') {
      if (stack.length) stack.at(-1).comma = true;
    } else if (Object.hasOwn(openers, token)) {
      const open = stack.pop();
      if (!open || (open.token !== openers[token] &&
          !(open.comma && ((open.token === '[' && token === ')') || (open.token === '(' && token === ']'))))) {
        return false;
      }
    } else {
      stack.push({ token, comma: false });
    }
  }
  return stack.length === 0;
}

const auditPages = [81, 70, 82, 91, 85, 127, 148, 86, 96, 89, 94];

async function assertFormulaAudit(ids) {
  const covered = new Set();
  const reviewed = new Map();
  for (const group of ['02-04', '05-07', '08-10', '11-12']) {
    const document = await readFile(new URL(`./docs/formula-audit-${group}.md`, import.meta.url), 'utf8');
    let lecture;
    for (const line of document.split('\n')) {
      const heading = /^## Lecture (\d+)\b/.exec(line);
      if (heading) {
        lecture = Number(heading[1]);
        assert.ok(!reviewed.has(lecture), `Duplicate audit for Lecture ${lecture}`);
        reviewed.set(lecture, new Set());
        continue;
      }
      const row = /^\|\s*(\d[\d, –-]*)\s*\|/.exec(line);
      if (!lecture || !row) continue;
      for (const [, low, high = low] of row[1].matchAll(/(\d+)(?:[–-](\d+))?/g)) {
        for (let page = Number(low); page <= Number(high); page++) reviewed.get(lecture).add(page);
      }
      for (const [, full, section, key, suffixes] of line.matchAll(
        /`(?:(F-L\d{2}-S\d{2}(?:-[\w-]+)?)|S(\d{2})\/([\w-]+))`(?: \[([a-z0-9, -]+)\])?/g,
      )) {
        const id = full ?? `F-L${String(lecture).padStart(2, '0')}-S${section}-${key}`;
        const prefix = id.slice(0, 'F-L00-S00'.length);
        for (const cited of [id, ...suffixes?.split(', ').map((suffix) => `${prefix}-${suffix}`) ?? []]) {
          assert.ok(ids.has(cited), `Lecture ${lecture}, page ${row[1].trim()}: missing formula ${cited}`);
          covered.add(cited);
        }
      }
    }
  }
  for (const [offset, count] of auditPages.entries()) {
    assert.deepEqual([...reviewed.get(offset + 2) ?? []].sort((a, b) => a - b),
      Array.from({ length: count }, (_, i) => i + 1), `Audit pages for Lecture ${offset + 2}`);
  }
  const auditCards = (await readFile(new URL('./content/formula-slide-audit.tsv', import.meta.url), 'utf8')).trim();
  for (const row of auditCards.split('\n')) {
    const [section, key] = row.split('|');
    const id = `F-${section}-${key}`;
    assert.ok(covered.has(id), `${id} needs a slide-page citation in the formula audit`);
  }
}
const forbidden = /slides?\b|lecturer|moodle|onedrive|thach|stated focus|61CSE214|\bDay\s+[1-7]\b/i;
const sealedID = /(?:^|[^A-Za-z0-9])(?:A|B)-\d+/m;
const excluded = new Set(['L08-S06', 'L09-S08', 'L10-S05', 'L12-S02', 'L12-S06']);
for (let lecture = 3; lecture <= 12; lecture++) {
  excluded.add('L' + String(lecture).padStart(2, '0') + '-S01');
}
const extraFormulas = ['L04-S06', 'L05-S05', 'L05-S07', 'L08-S05', 'L08-S07', 'L09-S04', 'L11-S03', 'L11-S06'];
const focusIDs = sections.filter((section) => section.formula.length).map(({ id }) => id);

test('full lessons and the bilingual reference cover the release scope', async () => {
  const lessons = await source('lessons.json');
  const required = sections.filter(({ id }) => /^L\d{2}-S\d{2}$/.test(id));
  assert.equal(Object.keys(lessons).length, required.length);
  for (const { id } of required) assert.ok(lessons[id]?.length, id);
  const flatten = (blocks) => blocks.flatMap((block) => [
    block, ...flatten(block.blocks ?? []), ...flatten(block.answerBlocks ?? []),
  ]);
  const lessonBlocks = flatten(Object.values(lessons).flat());
  const variants = lessonBlocks.filter(({ t }) => t === 'variant');
  assert.equal(variants.length, 59);
  assert.ok(variants.every(({ prompt, answerBlocks }) => prompt && answerBlocks.length));
  assert.equal(lessonBlocks.filter(({ t }) => t === 'drawing').length, 22);
  for (const [source, target] of Object.entries({
    'L11-S02': 'L11-S01', 'L11-S05': 'L11-S04', 'L11-S08': 'L11-S07',
    'L12-S02': 'L12-S01', 'L12-S04': 'L12-S03',
  })) {
    assert.deepEqual(lessons[source], [{ t: 'lesson-link', id: target }]);
    assert.ok(lessons[target].some(({ t }) => t !== 'lesson-link'), target);
  }
  const formulaNames = await source('formula-names.json');
  assert.deepEqual(Object.keys(formulaNames).sort(), formulas.map(({ id }) => id).sort());
  for (const { id, name } of formulas) {
    assert.ok(name.trim(), id);
    assert.equal(formulaNames[id].length, 2, id);
    for (const field of formulaNames[id]) assert.ok(field.trim(), id);
  }
  const symbols = (await readFile(new URL('./content/symbols.tsv', import.meta.url), 'utf8')).trim().split('\n');
  for (const row of symbols) {
    const [lecture, ...fields] = row.split('|');
    assert.ok(Number(lecture) >= 2 && Number(lecture) <= 12, row);
    assert.equal(fields.length, 4, row);
    assert.ok(fields.every((field) => field.trim()), row);
  }
  for (const lecture of Array.from({ length: 11 }, (_, index) => index + 2)) {
    assert.ok(symbols.some((row) => row.startsWith(lecture + '|')), 'Symbols for Lecture ' + lecture);
  }
  const notation = symbols.map((row) => row.split('|')[1]).join(',');
  for (const key of ['\\sigma', '\\sigma^2', 's^2', '\\bar x', '\\bar X', '\\mu', '\\Phi(z)',
    '\\hat p', 'P-value', '\\hat\\theta', '\\hat\\Theta', '\\alpha', '\\beta', '\\mathrm{SD}', '\\mathrm{SE}']) {
    assert.ok(notation.includes(key), key);
  }
  const tasks = await source('calculator.json');
  assert.equal(tasks.length, 14);
  for (const item of tasks) {
    assert.ok(sectionIDs.has(item.section), item.id);
    assert.ok(item.steps.length >= 2 && item.steps.every((step) => step.trim()), item.id);
    assert.match(item.expected, /\d/, item.id);
    assert.ok(item.when && item.exam && item.slip, item.id);
  }
  for (const path of ['./README.md', '../../README.md']) {
    const readme = await readFile(new URL(path, import.meta.url), 'utf8');
    assert.doesNotMatch(readme, /\bDay\s+[1-7]\b/i, path);
  }
});

test('public sections and recall content cover the specified course sections', () => {
  assert.equal(sections.length, 75);
  assert.equal(sectionIDs.size, 75);
  assert.equal(focusIDs.length, 71);
  assert.equal(formulas.length, 64);
  assert.equal(explain.length, 71);
  assert.deepEqual(formulas.map(({ id }) => id).sort(), [
    ...focusIDs.filter((id) => !excluded.has(id)).map((id) => 'F-' + id),
    ...extraFormulas.map((id) => 'F-' + id + '-2'),
  ].sort());
  assert.deepEqual(explain.map(({ section }) => section).sort(), [...focusIDs].sort());
  const ids = [...sectionIDs, ...formulas.map(({ id }) => id), ...explain.map(({ id }) => id)];
  assert.equal(new Set(ids).size, ids.length);
  assert.doesNotMatch(ids.join('\n'), sealedID);
  for (const deck of [formulas, explain]) {
    const positions = [0, 0, 0, 0];
    for (const item of deck) {
      assert.ok(sectionIDs.has(item.section), item.id);
      assert.equal(item.options.length, 4, item.id);
      assert.equal(new Set(item.options).size, 4, item.id);
      assert.ok(Number.isInteger(item.correct) && item.correct >= 0 && item.correct < 4, item.id);
      positions[item.correct]++;
      if (item.tex) assert.equal(item.options[item.correct], item.tex, item.id);
    }
    assert.ok(positions.every((count) => count <= deck.length * .4));
  }
  let shortest = 0;
  let longest = 0;
  for (const { id, options, correct } of explain) {
    const lengths = options.map((option) => option.length);
    const mean = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
    assert.ok(lengths.every((length) => length >= .75 * mean && length <= 1.25 * mean), id);
    shortest += Number(lengths[correct] === Math.min(...lengths));
    longest += Number(lengths[correct] === Math.max(...lengths));
  }
  assert.ok(shortest <= 25, 'Correct option is shortest in ' + shortest + ' items');
  assert.ok(longest <= 25, 'Correct option is longest in ' + longest + ' items');
  assert.ok(explain.every(({ prompt }) => /^(Explain why|Why|What does .+ mean|Which method .+ and why)/.test(prompt)));
});

test('mobile equation splits preserve nested TeX and conditions', () => {
  const nested = '\\frac{a\\quad b}{c}\\quad \\left(x\\qquad y\\right)\\qquad z';
  assert.deepEqual(splitDisplay(nested), ['\\frac{a\\quad b}{c}', '\\left(x\\qquad y\\right)', 'z']);
  const aligned = '\\begin{align*} a&=b\\quad c\\end{align*}';
  assert.deepEqual(splitDisplay(aligned), ['a=b', 'c']);
  const gathered = '\\begin{gather*}\\bar x=3.5,\\qquad \\bar y=4.5\\\\ S_{xx}=17.5,\\qquad S_{xy}=16.5\\end{gather*}';
  assert.deepEqual(splitDisplay(gathered), ['\\bar x=3.5,', '\\bar y=4.5', 'S_{xx}=17.5,', 'S_{xy}=16.5']);
  const withCondition = 'F(x)=1-e^{-x},\\quad x\\ge0';
  assert.deepEqual(splitDisplay(withCondition + '\\qquad E(X)=1'), [withCondition, 'E(X)=1']);
  const pooled = 's_p^2=\\frac{a+b}{n_1+n_2-2},\\qquad\\, \\nu=n_1+n_2-2';
  assert.deepEqual(splitDisplay(pooled), ['s_p^2=\\frac{a+b}{n_1+n_2-2},', '\\, \\nu=n_1+n_2-2']);
  assert.deepEqual(splitDisplay('T=\\frac d{SE},\\qquad\\text{CI}=d\\pm cSE'),
    ['T=\\frac d{SE},', '\\text{CI}=d\\pm cSE']);
  const columns = '\\begin{alignat*}{2} SE &= \\sqrt{a+b} &\\hspace{1em} \\nu &= 10\\\\ &\\approx 1.1547 \\end{alignat*}';
  assert.deepEqual(splitDisplay(columns), ['SE = \\sqrt{a+b}', '\\approx 1.1547', '\\nu = 10']);
});

test('box plots retain observed endpoints and the point exactly on a fence', () => {
  assert.deepEqual(boxSummary([31,25,55,24,29,27,32,26,25,30,28,26]),
    { q1: 25.5, q2: 27.5, q3: 30.5, low: 24, high: 32, outliers: [55] });
  assert.deepEqual(boxSummary([0,1,2,3,4,5,11]),
    { q1: 1, q2: 3, q3: 5, low: 0, high: 11, outliers: [] });
});

test('generated Statistics HTML and recall data pass content checks', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'study-statistics-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await buildStatistics(dir);
  await t.test('English prose retains its language while Vietnamese glosses are marked', async () => {
    const html = await readFile(join(dir, 'lecture-09/index.html'), 'utf8');
    assert.match(html, /at any significance level greater than the P-value/);
    assert.match(html, /is true\. Vietnamese help: <span lang="vi">Giả sử <\/span>/);
    assert.match(html, /<span lang="vi">\(kiểm định giả thuyết\)<\/span> asks how unusual/);
    assert.doesNotMatch(html, /<span lang="vi">[^<]*(?:at any significance|is true\.|Vietnamese help:)/);
    assert.doesNotMatch(html, /<span lang="vi">[^<]*avoid “accept/);
  });
  await t.test('reviewed sampling conditions and signed-tail instructions reach the lessons', async () => {
    const nine = await readFile(join(dir, 'lecture-09/index.html'), 'utf8');
    assert.match(nine, /With the alternative and/);
    assert.match(nine, /independent draws from a normal population/);
    assert.match(nine, /requires independent observations from a normal population/);
    assert.match(nine, /<li>Upper-tailed:/);
    assert.match(nine, /<li>Lower-tailed:/);
    assert.match(nine, /<li>Two-sided:/);
    assert.match(nine, /complement both endpoints in reverse order/);
    const six = await readFile(join(dir, 'lecture-06/index.html'), 'utf8');
    assert.match(six, /For a joint pmf, one cell that fails/);
    assert.match(six, /For a joint pdf, compare the formulas over the whole region/);
    const twelve = await readFile(join(dir, 'lecture-12/index.html'), 'utf8');
    assert.match(twelve, /in an unbalanced design they may differ/);
    const names = await readFile(join(dir, 'names/index.html'), 'utf8');
    assert.match(names, /left-hand limit of the cumulative distribution/);
    assert.match(names, /least-squares objective to minimize/);
    assert.match(names, /capital Y sub i j, lowercase y sub i j/);
    assert.doesNotMatch(names, /lang="vi">[^<]*(?:L\(theta\)|sqrt\(U\/nu\))/);
  });
  const paths = (await readdir(dir, { recursive: true })).filter((path) => /(?:\.html|\.svg|recall\.json)$/.test(path));
  assert.equal(paths.filter((path) => !path.endsWith('.svg')).length, 16);
  const scan = (html, path) => {
    const visible = html.replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g, '').replace(/<[^>]*>/g, '');
    assert.doesNotMatch(visible, /[$\\]/, path);
  };
  for (const path of paths) {
    const data = await readFile(join(dir, path), 'utf8');
    for (const pattern of [forbidden, sealedID, /katex-error/]) assert.doesNotMatch(data, pattern, path);
    assert.doesNotMatch(data, /``|(?:'|&#39;){2}/, path);
    if (path.endsWith('.html')) {
      scan(data, path);
      if (/^lecture-\d{2}\/index\.html$/.test(path)) {
        assert.match(data, /class="full-lesson"/, path);
        assert.match(data, /href="\/subjects\/statistics\/calculator\/#/, path);
      }
    } else if (path.endsWith('.svg')) assert.match(data, /<title>[^<]+<\/title>/, path);
    else if (path === 'recall.json') {
      const rendered = JSON.parse(data);
      assert.deepEqual([rendered.explain.length, rendered.calculate.length], [71, 84]);
      await assertFormulaAudit(new Set(rendered.formulas.map(({ id }) => id)));
      for (const item of rendered.formulas) {
        assert.equal(item.options[item.correct], item.tex, item.id);
        assert.ok(item.cue && item.trap, item.id);
        assert.equal(item.options.length, 4, item.id);
        assert.equal(new Set(item.options).size, 4, item.id);
        for (const option of item.options) {
          const [, tex] = option.match(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/) ?? [];
          assert.ok(tex && balancedFormulaBrackets(tex), `${item.id}: unbalanced formula brackets in ${tex}`);
        }
        assert.match(item.tex, /class="katex-display"/, item.id);
      }
      const ids = Object.values(rendered).flat().map(({ id }) => id);
      assert.equal(new Set(ids).size, ids.length);
      for (const item of Object.values(rendered).flat()) {
        for (const value of Object.values(item).flat()) if (typeof value === 'string') scan(value, item.id);
      }
      for (const item of rendered.calculate) {
        assert.ok(item.correct === null ? item.options.length > 0 && item.options.includes(item.answer) :
          item.options.length === 4 && new Set(item.options).size === 4 && item.correct in item.options, item.id);
      }
    }
  }
});
