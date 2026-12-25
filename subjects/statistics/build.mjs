import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import katex from 'katex';

const base = '/subjects/statistics/';
const titles = ['Box plots', 'Probability', 'Discrete distributions', 'Continuous distributions',
  'Joint distributions', 'Point estimation and the CLT', 'Confidence intervals', 'Hypothesis tests',
  'Two-sample inference', 'Simple linear regression', 'One-way ANOVA'];
const decks = { formulas: 64, explain: 71, calculate: 84 };
const label = (name) => name[0].toUpperCase() + name.slice(1);
const two = (n) => String(n).padStart(2, '0');
const lectureURL = (n) => base + 'lecture-' + two(n) + '/';
const escape = (s) => s.replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function tex(source, displayMode = false) {
  return katex.renderToString(source, {
    displayMode, throwOnError: true, strict: 'error', output: 'htmlAndMathml',
    macros: {
      '\\SE': '\\mathrm{SE}', '\\IQR': '\\mathrm{IQR}', '\\LF': '\\mathrm{LF}', '\\UF': '\\mathrm{UF}',
      '\\SSRes': 'SS_{\\mathrm{Res}}', '\\MSRes': 'MS_{\\mathrm{Res}}',
      '\\SSTr': 'SS_{\\mathrm{Tr}}', '\\MSTr': 'MS_{\\mathrm{Tr}}', '\\units': '\\ \\text{#1}',
    },
  });
}

function inlineTex(source) {
  const breakableList = source.replace(/-?\d+(?:\.\d+)?(?:,\s*-?\d+(?:\.\d+)?){4,}/g,
    (list) => list.replaceAll(',', ',\\allowbreak '));
  return tex(breakableList);
}

function rich(source) {
  source = source.replace(/([A-Za-z]+)\$(\^(?:\{[^{}]+\}|\d))\$/g,
    (_, unit, power) => '$\\text{' + unit + '}' + power + '$');
  return source.split(/(?<!\\)\$(.*?)(?<!\\)\$/g).map((part, i) => i % 2 ? inlineTex(part) :
    escape(part).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
  ).join('');
}

export function splitDisplay(source) {
  let braces = 0;
  let environments = 0;
  let delimiters = 0;
  let start = 0;
  const pieces = [];
  for (const token of source.matchAll(/\\[a-zA-Z]+|\\[^a-zA-Z]|[{}]/g)) {
    switch (token[0]) {
      case '{': braces++; break;
      case '}': braces--; break;
      case '\\begin': environments++; break;
      case '\\end': environments--; break;
      case '\\left': delimiters++; break;
      case '\\right': delimiters--; break;
      case '\\quad': case '\\qquad':
        if (!braces && !environments && !delimiters) {
          pieces.push({ text: source.slice(start, token.index).trim(), space: token[0] });
          start = token.index + token[0].length;
        }
        break;
    }
  }
  pieces.push({ text: source.slice(start).trim() });

  const lines = [];
  // Keep support restrictions, accompanying phrases and alternatives with their formula.
  const qualifier = /^(?:\\text\{(?!Consequences:)|\\longleftarrow|\(\\tau_|\\sum_i [xp]_i=|\\nu=|f_X\(x\)>0|x\\ge0|x=0,|-\s*\\infty<x|\\max\(0,)/;
  for (const [index, { text }] of pieces.entries()) {
    const previous = pieces[index - 1];
    const joins = previous && (qualifier.test(text) || /\\text\{or\}$|\\longleftarrow$|\\text\{Consequences:\}$/.test(previous.text));
    if (joins) lines[lines.length - 1] += previous.space + ' ' + text;
    else lines.push(text);
  }
  return lines;
}

function equation(source) {
  const line = (value) => '<div class="wide" tabindex="0" role="group" aria-label="Equation">' + tex(value, true) + '</div>';
  const mobile = splitDisplay(source);
  if (mobile.length === 1) return line(source);
  return '<div class="equation-desktop">' + line(source) + '</div><div class="equation-mobile">' +
    mobile.map(line).join('') + '</div>';
}

export function boxSummary(data) {
  const sorted = [...data].sort((a, b) => a - b);
  const median = (values) => (values[Math.floor((values.length - 1) / 2)] +
    values[Math.floor(values.length / 2)]) / 2;
  const half = Math.floor(sorted.length / 2);
  const q1 = median(sorted.slice(0, half));
  const q2 = median(sorted);
  const q3 = median(sorted.slice(-half));
  const iqr = q3 - q1;
  const retained = sorted.filter((x) => x >= q1 - 1.5 * iqr && x <= q3 + 1.5 * iqr);
  const outliers = sorted.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr);
  return { q1, q2, q3, low: retained[0], high: retained.at(-1), outliers };
}
const svg = (viewBox, title, body) => '<svg role="img" viewBox="' + viewBox + '"><title>' +
  escape(title) + '</title>' + body + '</svg>';
function boxPlot(data, unit) {
  const { q1, q2, q3, low, high, outliers } = boxSummary(data);
  const iqr = q3 - q1;
  const fences = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
  const min = Math.min(...data, ...fences), max = Math.max(...data, ...fences);
  const step = [1, 2, 5, 10, 20].find((tick) => (max - min) / tick <= 8);
  const first = Math.floor(min / step) * step, last = Math.ceil(max / step) * step;
  const x = (value) => 22 + 316 * (value - first) / (last - first);
  const line = (a, b, y1, y2) => '<line x1="' + a + '" x2="' + b + '" y1="' + y1 + '" y2="' + y2 + '"/>';
  const text = (value, at, y) => '<text x="' + at + '" y="' + y + '">' + value + '</text>';
  const ticks = Array.from({ length: (last - first) / step + 1 }, (_, i) => first + step * i);
  const body = '<g class="fences">' + fences.map((value) => line(x(value), x(value), 36, 112)).join('') + '</g>' +
    fences.map((value, i) => text((i === 0 ? 'Lower fence ' : 'Upper fence ') + value,
      Math.max(66, Math.min(294, x(value))), 23)).join('') +
    '<g class="plot-lines">' + line(x(low), x(high), 70, 70) +
    line(x(low), x(low), 57, 83) + line(x(high), x(high), 57, 83) +
    '<rect x="' + x(q1) + '" y="49" width="' + (x(q3) - x(q1)) + '" height="42"/>' +
    line(x(q2), x(q2), 49, 91) + '</g>' +
    '<g class="axes">' + line(x(first), x(last), 112, 112) +
    ticks.map((value) => line(x(value), x(value), 112, 119)).join('') + '</g>' +
    ticks.map((value) => text(value, x(value), 135)).join('') +
    outliers.map((value) => '<circle class="outlier" cx="' + x(value) + '" cy="70" r="4"/>').join('') +
    text(unit, 180, 158);
  return svg('0 0 360 168', 'Box plot. Quartiles ' + [q1, q2, q3] + '. Whiskers ' +
    low + ' and ' + high + '. Outliers ' + (outliers.join(', ') || 'none') + '.', body) +
    '<figcaption>Quartiles ' + [q1, q2, q3].join(', ') + ' · Whiskers ' + low + ' and ' + high +
    ' · Outliers ' + (outliers.join(', ') || 'none') + '</figcaption>';
}

function figure(id) {
  const plots = {
    'L02-S04-example': [[14,8,40,12,10,16,9,18,13,11,15], 'Response time (ms)'],
    'L02-S04': [[31,25,55,24,29,27,32,26,25,30,28,26], 'Response time (ms)'],
    'BOX-02': [[14,-10,11,40,9,13,8,16,12,15,10], 'Reading'],
    'BOX-03': [[0,1,2,3,4,5,11], 'Value'],
    'WRITE-01': [[7,5,18,10,4,8,5,9,6,7], 'Setup time (minutes)'],
  };
  if (plots[id]) return boxPlot(...plots[id]);
  if (id === 'L06-S02') {
    const panels = [
      ['0,140 0,20 120,20', 'Support'],
      ['0,140 0,80 60,80', 'Y < 0.5'],
      ['0,80 0,20 60,20 60,80', 'X < 0.5 < Y'],
    ];
    return svg('0 0 600 184', 'Joint density support and two integration regions', panels.map(
      ([points, title], i) => '<g transform="translate(' + (32 + 195 * i) +
        ' 0)"><polygon class="region" points="' + points +
        '"/><path class="axes" d="M0 10V140H133 M0 20H120V140 M0 140L120 20"/>' +
        '<text x="-12" y="17">y</text><text x="138" y="145">x</text><text x="60" y="170">' +
        escape(title) + '</text></g>'
    ).join(''));
  }
  if (id === 'L11-S07-example') {
    return svg('0 0 460 160', 'Curved residual pattern', '<path class="axes" d="M35 12V135H440 M35 76H440"/>' +
      [[50,16.6],[80,46.3],[110,70.6],[140,89.5],[170,103],[200,111.1],[230,113.8],
        [260,111.1],[290,103],[320,89.5],[350,70.6],[380,46.3],[410,16.6]]
        .map(([x,y]) => '<circle class="residual" cx="' + x + '" cy="' + y + '" r="4"/>').join('') +
      '<text x="239" y="155">Fitted value (centered scale)</text><text x="55" y="19">Residual</text>');
  }
  throw new Error('Unknown figure ' + id);
}

function renderBlocks(blocks) {
  return blocks.map((b) => {
    switch (b.t) {
      case 'p': return '<p>' + rich(b.x) + '</p>';
      case 'math': return equation(b.x);
      case 'part': return '<h5>' + rich([b.label, b.x].filter(Boolean).join(' ')) + '</h5>';
      case 'list': return '<ol>' + b.items.map((x) => '<li>' + rich(x) + '</li>').join('') + '</ol>';
      case 'fig': return '<figure>' + figure(b.id) + '</figure>';
      case 'table': return '<div class="wide" tabindex="0" role="group" aria-label="Reference table"><table><thead><tr>' +
        b.head.map((x) => '<th scope="col">' + rich(x) + '</th>').join('') + '</tr></thead><tbody>' +
        b.rows.map((row) => '<tr>' + row.map((x) => '<td>' + rich(x) + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>';
      default: throw new Error('Unknown block ' + b.t);
    }
  }).join('\n');
}

function page(title, content, className = '') {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="icon" href="/mark.svg" type="image/svg+xml">
  <title>${escape(title)} · Study Hub</title>
  <link rel="stylesheet" href="/vendor/katex/katex.min.css">
  <link rel="stylesheet" href="/hub.css">
  <script type="module" src="/statistics.js"></script>
</head>
<body>
  <header><div class="shell header">
    <a class="brand" href="/"><img src="/mark.svg" alt="" width="30" height="30"> Study Hub</a>
    <nav aria-label="Statistics"><a href="${base}">Overview</a><a href="${base}recall/">Recall</a></nav>
  </div></header>
  <main class="shell ${className}">
    <p id="storage-note" hidden role="status">Progress will not be saved in this browser.</p>
    ${content}
  </main>
  <footer class="shell">Study Hub · VGU CSE</footer>
</body>
</html>`;
}

function sectionHTML(s) {
  const render = (key) => {
    try { return renderBlocks(s[key]); }
    catch (error) { throw new Error(s.id + ' ' + key + ': ' + error.message, { cause: error }); }
  };
  return '<section class="topic" id="' + s.id + '" data-section="' + s.id + '"><h2><span>' + s.id + '</span> ' + escape(s.title) +
    '</h2>' + (s.formula.length ? render('concept') + '<div class="formula">' + render('formula') +
    '</div><h3>Worked example</h3>' + render('example') + '<aside lang="vi"><strong>Dễ nhầm</strong>' + render('tip') + '</aside>' : '') +
    '<h3>Your turn</h3>' + render('question') + '<p>Write the full solution on paper first.</p>' +
    (s.quick.length ? '<details><summary>Quick answer</summary>' + render('quick') + '</details>' : '') +
    '<details><summary>Full solution</summary>' + render('solution') + '</details>' +
    '<div class="actions" hidden data-marks><button type="button" data-mark="got" aria-pressed="false">Got it</button>' +
    '<button type="button" data-mark="redo" aria-pressed="false">Redo</button></div></section>';
}

const load = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const recallURL = (deck, n) => base + 'recall/?deck=' + deck + (n ? '&lecture=' + n : '');
const recallLinks = (n) => Object.keys(decks).map((name) => '<a href="' + recallURL(name, n) + '">' + label(name) + '</a>').join('');
const options = titles.map((title, i) => '<option value="' + (i + 2) + '">' + (i + 2) + ' · ' + title + '</option>').join('');

const selection = {
  2: [3,7], 5: [1,2,3,4,5,6,7,8], 6: [2,3,4,6,7,9], 7: [1,3,4,5,6,8,10],
  8: [1,2,3,4,6,7,8,9,10], 9: [1,2,3,4,6,7,9], 10: [1,2,3,5,7,8,9], 12: [1,2,3,4,5,7,8,9],
};

export async function buildStatistics(target) {
  const sections = await load('./content/sections.json');
  const writePage = async (dir, html) => {
    await mkdir(join(target, dir), { recursive: true });
    await writeFile(join(target, dir, 'index.html'), html);
  };
  const overviewRows = titles.map((title, i) => {
    const lecture = i + 2;
    const ids = sections.filter((s) => s.lecture === lecture).map((s) => s.id);
    return '<a class="row" href="' + lectureURL(lecture) + '"><span>Lecture ' + lecture + ' · ' + title +
      '</span><span data-lecture-progress="' + ids.join(' ') + '">0 of ' + ids.length + ' done</span></a>';
  }).join('');
  await writePage('', page('Statistics', '<h1>Statistics</h1><p><a class="button primary" id="continue" href="' +
    lectureURL(2) + '">Start with Lecture 2</a></p><h2>Written practice</h2>' + overviewRows + '<h2>Recall</h2>' +
    Object.entries(decks).map(([deck, count]) => '<a class="row" href="' + recallURL(deck) + '"><span>' +
      label(deck) + '</span><span>' + count + ' questions</span></a>').join('') +
    '<h2>Revision guide</h2><a class="row" href="' + base +
    'pdf/Statistics_Revision_Guide.pdf"><span>Statistics Revision Guide</span><span>26-page PDF</span></a>'));
  for (const [i, title] of titles.entries()) {
    const lecture = i + 2;
    const items = sections.filter((s) => s.lecture === lecture);
    await writePage('lecture-' + two(lecture), page('Lecture ' + lecture + ' · ' + title,
      '<div class="lecture"><nav class="contents" aria-label="Sections">' + items.map((s) =>
        '<a href="#' + s.id + '">' + s.id + ' ' + escape(s.title) + '</a>').join('') +
      '</nav><div class="reading"><h1>' + title + '</h1><p class="lecture-number">Lecture ' + lecture +
      '</p><label class="jump" hidden>Jump to section <select id="jump"><option value="">Choose a section</option>' +
      items.map((s) => '<option value="' + s.id + '">' + s.id + ' ' + escape(s.title) + '</option>').join('') +
      '</select></label>' + items.map(sectionHTML).join('') +
      '<nav class="actions" aria-label="Recall for this lecture">' + recallLinks(lecture) + '</nav><nav class="actions" aria-label="Lectures">' +
      (lecture > 2 ? '<a href="' + lectureURL(lecture - 1) + '">Previous lecture</a>' : '') +
      (lecture < 12 ? '<a href="' + lectureURL(lecture + 1) + '">Next lecture</a>' : '') + '</nav></div></div>', 'lecture-shell'));
  }
  await writePage('recall', page('Recall', '<h1>Recall</h1><nav id="deck-links" class="actions" aria-label="Decks">' +
    recallLinks() + '</nav><noscript><p>Enable JavaScript to practise the recall questions.</p></noscript>' +
    '<div class="actions" id="recall-controls" hidden><label>Lecture <select id="lecture-filter"><option value="">All lectures</option>' +
    options + '</select></label><label class="check"><input id="missed" type="checkbox"> Only missed</label></div>' +
    '<nav class="actions" id="modes" hidden aria-label="Formula mode"><a id="flashcard-mode">Flashcard</a><a id="choice-mode">Multiple choice</a></nav>' +
    '<section id="recall"></section>'));

  const { formulas, explain } = await load('./content/recall.json');
  const lectureOf = new Map(sections.map((s) => [s.id, s.lecture]));
  const associate = (item) => ({ ...item, lecture: lectureOf.get(item.section) });
  const overrides = new Map(Object.entries(await load('./content/calculation-overrides.json')));
  const calculate = (await load('./study.json')).slice(1).flatMap(({ chapter, quiz }) =>
    quiz.flatMap(([prompt, answers, correct, why], i) => {
      if (selection[chapter] && !selection[chapter].includes(i + 1)) return [];
      const id = 'C-L' + two(chapter) + '-Q' + two(i + 1);
      const override = overrides.get(id);
      overrides.delete(id);
      return [{ id, lecture: chapter, prompt: rich(override?.prompt ?? prompt),
        options: answers.map(rich), answer: answers[correct ?? 0], correct, why: rich(override?.why ?? why) }];
    }));
  if (overrides.size) throw new Error('Unknown calculation override IDs: ' + [...overrides.keys()].join(', '));
  await writeFile(join(target, 'recall.json'), JSON.stringify({
    formulas: formulas.map((item) => ({ ...associate(item), tex: tex(item.tex, true), options: item.options.map((opt) => tex(opt, true)),
      cue: rich(item.cue), symbols: rich(item.symbols), why: rich(item.why), trap: rich(item.trap) })),
    explain: explain.map((item) => ({ ...associate(item), prompt: rich(item.prompt), options: item.options.map(rich),
      model: rich(item.model), why: rich(item.why) })),
    calculate,
  }));
}
