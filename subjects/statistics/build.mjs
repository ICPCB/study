import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import katex from 'katex';
import { overview, namesPage, calculatorPage } from './reference.mjs';

const base = '/subjects/statistics/';
const titles = ['Box plots', 'Probability', 'Discrete distributions', 'Continuous distributions',
  'Joint distributions', 'Point estimation and the CLT', 'Confidence intervals', 'Hypothesis tests',
  'Two-sample inference', 'Simple linear regression', 'One-way ANOVA'];
const deckNames = ['formulas', 'explain', 'calculate'];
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
      '\\wmin': 'w_{\\min}', '\\wmax': 'w_{\\max}', '\\Bin': '\\operatorname{Bin}',
      '\\NegBin': '\\operatorname{NegBin}', '\\Poi': '\\operatorname{Poisson}',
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
  const vietnamese = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯư\u1ea0-\u1ef9]/;
  let help = false;
  const prose = (part) => {
    const marker = 'Vietnamese help: ';
    const at = part.indexOf(marker);
    if (at !== -1) {
      const before = prose(part.slice(0, at));
      help = true;
      return before + marker + '<span lang="vi">' + escape(part.slice(at + marker.length)) + '</span>';
    }
    if (help) return '<span lang="vi">' + escape(part) + '</span>';
    return part.split(/(\([^()]*\))/g).map((phrase, i) =>
      i % 2 && vietnamese.test(phrase) ? '<span lang="vi">' + escape(phrase) + '</span>' : escape(phrase)).join('');
  };
  return source.split(/(?<!\\)\$(.*?)(?<!\\)\$/g).map((part, i) => i % 2 ? inlineTex(part) : prose(part))
    .join('').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function splitMath(source, separator) {
  let braces = 0, environments = 0, start = 0;
  const parts = [];
  for (const token of source.matchAll(/\\begin\b|\\end\b|\\[a-zA-Z]+|\\.|[{}&]/g)) {
    if (token[0] === '{') braces++;
    else if (token[0] === '}') braces--;
    else if (token[0] === '\\begin') environments++;
    else if (token[0] === '\\end') environments--;
    else if (!braces && !environments && token[0] === separator) {
      parts.push(source.slice(start, token.index));
      start = token.index + token[0].length;
    }
  }
  return [...parts, source.slice(start)];
}

export function splitDisplay(source) {
  const alignment = source.match(/^\\begin\{(align(?:at)?\*|gather\*)\}(?:\{(\d+)\})?([\s\S]*)\\end\{\1\}$/);
  if (alignment) {
    const rows = splitMath(alignment[3], '\\\\').map((row) =>
      splitMath(row.replace(/^\s*\[[^\]]*\]/, ''), '&'));
    const columns = Number(alignment[2] || 1);
    return Array.from({ length: columns }, (_, column) => rows.flatMap((cells) => {
      const value = (columns > 1 ? cells.slice(column * 2, column * 2 + 2) : cells).join('').trim()
        .replace(/^\\hspace\{[^}]*\}\s*/, '');
      return value ? splitDisplay(value) : [];
    })).flat();
  }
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
  const qualifier = /^(?:\\text\{(?:if\b|for\b|under\b|when\b|where\b|or\}|and\})|\\longleftarrow|\(\\tau_|\\sum_i [xp]_i=|f_X\(x\)>0|x\\ge0|x=0,|-\s*\\infty<x|\\max\(0,)/;
  for (const [index, { text }] of pieces.entries()) {
    const previous = pieces[index - 1];
    const joins = previous && (qualifier.test(text) || /\\text\{or\}$|\\longleftarrow$|\\text\{Consequences:\}$/.test(previous.text));
    if (joins) lines[lines.length - 1] += previous.space + ' ' + text;
    else lines.push(text);
  }
  return lines.filter(Boolean);
}

function equation(source) {
  const line = (value) => '<div class="wide" tabindex="0" role="group" aria-label="Equation">' + tex(value, true) + '</div>';
  const mobile = splitDisplay(source);
  if (mobile.length === 1) return line(source);
  return '<div data-multipart-equation><div class="equation-desktop">' + line(source) +
    '</div><div class="equation-mobile">' + mobile.map(line).join('') + '</div></div>';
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
      case 'p': return '<p>' + b.x.split('\n').map(rich).join('<br>') + '</p>';
      case 'math': return equation(b.x);
      case 'part': return '<h5>' + rich([b.label, b.x].filter(Boolean).join(' ')) + '</h5>';
      case 'list': return '<ol>' + b.items.map((x) => '<li>' + rich(x) + '</li>').join('') + '</ol>';
      case 'bullets': return '<ul>' + b.items.map((x) => '<li>' + rich(x) + '</li>').join('') + '</ul>';
      case 'head': return '<h4>' + rich(b.x) + '</h4>';
      case 'lesson-link': return '<p>This topic is taught in the <a href="#' + b.id + '-lesson">' + b.id + ' lesson</a>.</p>';
      case 'eng': return '<p class="lesson-gloss">' + rich(b.x) + '</p>';
      case 'concl': return '<p><strong>Conclusion</strong> ' + rich(b.x) + '</p>';
      case 'trap': return '<aside><strong>Dễ nhầm</strong> ' + rich(b.x) + '</aside>';
      case 'drawing': return '<figure><img src="' + base + 'figures/' + b.id + '.svg" alt="' +
        escape(b.title) + '"></figure>';
      case 'example': case 'optexample': {
        const contents = '<p>' + rich(b.prompt) + '</p>' + renderBlocks(b.blocks);
        return b.t === 'example' ? '<div class="lesson-example"><h4>Worked example</h4>' + contents + '</div>' :
          '<details><summary>Optional worked example</summary>' + contents + '</details>';
      }
      case 'step': return '<div class="lesson-step"><h5>' + rich(b.title) + '</h5><p>' + rich(b.reason) +
        '</p><div class="step-working">' + (b.blocks ? renderBlocks(b.blocks) :
          b.working.split('\n').map((line) => '<div>' + rich(line.trim()) + '</div>').join('')) + '</div></div>';
      case 'variant': return '<div class="lesson-variant"><p><strong>Change one condition</strong> ' +
        rich(b.prompt) + '</p><details><summary>Answer</summary><p><strong>' + rich(b.title) +
        '</strong></p>' + renderBlocks(b.answerBlocks) + '</details></div>';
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
  <header><div class="header header-bar">
    <a class="home-link" href="/">← Home</a>
    <a class="brand" href="/"><img src="/mark.svg" alt="" width="30" height="30"> Study Hub</a>
    <nav class="stats-nav" aria-label="Statistics"><a href="${base}">Overview</a><a href="${base}recall/">Recall</a><a href="${base}names/">Names</a><a href="${base}calculator/">Calculator</a></nav>
  </div></header>
  <main class="shell ${className}">
    <p id="storage-note" hidden role="status">Progress will not be saved in this browser.</p>
    ${content}
  </main>
  <footer class="shell">Study Hub · VGU CSE</footer>
</body>
</html>`;
}

function sectionHTML(s, lesson, names, calculator = []) {
  const render = (key) => {
    try { return renderBlocks(s[key]); }
    catch (error) { throw new Error(s.id + ' ' + key + ': ' + error.message, { cause: error }); }
  };
  const focus = s.formula.length || lesson;
  const formula = recurringFormulas[s.id] && lesson ? [...s.formula.filter((block) => block.t !== "math"), ...recurringFormulas[s.id]] : s.formula;
  const namesHTML = names.map((item) => '<p class="formula-name"><strong>' + escape(item.name) +
    '</strong><br><span lang="vi">' + escape(item.vi) + '</span></p>').join('');
  return '<section class="topic" id="' + s.id + '" data-section="' + s.id + '"><h2><span>' + s.id + '</span> ' + escape(s.title) +
    '</h2>' + (focus ? '<h3>In short</h3>' + render('concept') +
    (lesson ? '<div class="full-lesson" id="' + s.id + '-lesson"><h3>Lesson</h3>' + renderBlocks(lesson) + '</div>' : '') +
    (formula.length || namesHTML ? '<div class="formula"><h3>Formulas</h3>' + renderBlocks(formula) + namesHTML + '</div>' : '') +
    (s.example.length ? '<h3>Worked example</h3>' + render('example') : '') +
    (s.tip.length ? '<aside lang="vi"><strong>Dễ nhầm</strong>' + render('tip') + '</aside>' : '') : '') +
    (calculator.length ? '<nav class="calculator-links" lang="vi" aria-label="Bấm máy fx-580VN X">' +
      '<strong>Bấm máy fx-580VN X</strong> ' + calculator.map(({id, title}) =>
        '<a href="' + base + 'calculator/#' + id + '">' + escape(title) + '</a>').join(' · ') + '</nav>' : '') +
    '<h3>Your turn</h3>' + render('question') + '<p>Write the full solution on paper first.</p>' +
    (s.quick.length ? '<details><summary>Quick answer</summary>' + render('quick') + '</details>' : '') +
    '<details><summary>Full solution</summary>' + render('solution') + '</details>' +
    '<div class="actions" hidden data-marks><button type="button" data-mark="got" aria-pressed="false">Got it</button>' +
    '<button type="button" data-mark="redo" aria-pressed="false">Redo</button></div></section>';
}

// These displays already appear in the full lesson. Keep the remaining formulas in the panel.
const recurringFormulas = {
  'L02-S04': [],
  'L03-S01': [],
  'L03-S05': [],
  'L03-S06': [],
  'L03-S07': [],
  'L03-S08': [],
  'L04-S02': [],
  'L04-S03': [{ t: 'math', x: 'E[h(X)]=\\sum_x h(x)f(x)' }],
  'L04-S04': [],
  'L04-S05': [],
  'L04-S06': [],
  'L04-S07': [{ t: 'math', x: '\\max(0,n-N+K)\\le x\\le\\min(n,K)' }],
  'L04-S08': [],
  'L05-S01': [],
  'L05-S03': [{ t: 'math', x: 'E[h(X)]=\\int_{-\\infty}^{\\infty}h(x)f(x)\\,dx' }],
  'L05-S04': [],
  'L05-S05': [{ t: 'math', x: 'P(a<X<b)=\\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right)-\\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)' }],
  'L05-S07': [],
  'L06-S02': [{ t: 'math', x: 'P((X,Y)\\in A)=\\sum_{(x,y)\\in A}f_{XY}(x,y)\\quad\\text{for discrete }X,Y' }],
  'L06-S03': [],
  'L06-S04': [],
  'L06-S05': [],
  'L06-S06': [{ t: 'math', x: '\\sum_i x_i=n,\\quad\\sum_i p_i=1' }],
  'L07-S02': [],
  'L07-S03': [],
  'L07-S04': [],
  'L07-S07': [{ t: 'math', x: '\\ln L(\\theta)=\\sum_i\\ln f(x_i;\\theta)' },
    { t: 'math', x: 'V(\\hat\\theta)\\approx\\frac1{nE[(\\partial\\ln f(X;\\theta)/\\partial\\theta)^2]}=\\frac{-1}{nE[\\partial^2\\ln f(X;\\theta)/\\partial\\theta^2]}' }],
  'L08-S01': [],
  'L08-S02': [],
  'L08-S03': [],
  'L08-S04': [],
  'L08-S05': [],
  'L08-S07': [],
  'L09-S04': [{ t: 'math', x: '\\beta(\\mu_1)=\\Phi\\!\\left(\\frac{c-\\mu_1}{\\sigma/\\sqrt n}\\right)' }],
  'L09-S05': [],
  'L09-S06': [{ t: 'math', x: '\\begin{array}{ll}\\sigma^2\\ne\\sigma_0^2:&\\chi_0^2>\\chi^2_{\\alpha/2,n-1}\\text{ or }\\chi_0^2<\\chi^2_{1-\\alpha/2,n-1},\\\\\\sigma^2>\\sigma_0^2:&\\chi_0^2>\\chi^2_{\\alpha,n-1},\\\\\\sigma^2<\\sigma_0^2:&\\chi_0^2<\\chi^2_{1-\\alpha,n-1}.\\end{array}' }],
  'L09-S07': [],
  'L10-S01': [],
  'L10-S02': [],
  'L10-S03': [],
  'L10-S04': [],
  'L10-S05': [{ t: 'math', x: 'F_0\\sim F_{n_1-1,n_2-1}\\quad\\text{under }H_0:\\sigma_1^2=\\sigma_2^2' }],
  'L10-S06': [{ t: 'math', x: 's_d^2=\\frac{\\sum_i(d_i-\\bar d)^2}{n-1},\\quad H_0:\\mu_d=\\Delta_0' }],
  'L10-S07': [],
  'L11-S01': [],
  'L11-S02': [{ t: 'math', x: '\\varepsilon_i\\stackrel{\\rm iid}{\\sim}N(0,\\sigma^2)' }],
  'L11-S03': [],
  'L11-S04': [{ t: 'math', x: '\\operatorname{Cov}(\\hat\\beta_0,\\hat\\beta_1)=-\\frac{\\bar x\\sigma^2}{S_{xx}}' }],
  'L11-S05': [{ t: 'math', x: 'SS_R=\\hat\\beta_1S_{xy},\\quad F_0=\\frac{SS_R/1}{\\SSRes/(n-2)}\\sim F_{1,n-2}' },
    { t: 'math', x: 'F_0=T_0^2\\quad\\text{when }\\beta_{1,0}=0' }],
  'L11-S06': [],
  'L11-S07': [],
  'L11-S08': [{ t: 'math', x: '\\hat\\beta_1=r\\sqrt{\\frac{S_{yy}}{S_{xx}}}' }],
  'L12-S01': [],
  'L12-S03': [{ t: 'math', x: '\\varepsilon_{ij}\\stackrel{\\rm iid}{\\sim}N(0,\\sigma^2)' }],
  'L12-S04': [{ t: 'math', x: '\\bar y_{..}=\\frac{\\sum_i n_i\\bar y_{i.}}{N}' }],
  'L12-S05': [{ t: 'math', x: 'F_0=\\frac{\\MSTr}{MS_E}' }],
  'L12-S06': [{ t: 'math', x: 'N-1=(a-1)+(N-a)' }],
};

const load = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const recallURL = (deck, n) => base + 'recall/?deck=' + deck + (n ? '&lecture=' + n : '');
const recallLinks = (n) => deckNames.map((name) => '<a href="' + recallURL(name, n) + '">' + label(name) + '</a>').join('');
const options = titles.map((title, i) => '<option value="' + (i + 2) + '">' + (i + 2) + ' · ' + title + '</option>').join('');

const solveFiles = ['02-04', '05-07', '08-09', '10-12'];
const solveScope = [[4], 8, 8, 7, 6, [1, 2, 3, 4, 7], 7, 8, 7, 8, 6];

async function loadSolveCards() {
  const groups = await Promise.all(solveFiles.map(async (group) => {
    const data = await readFile(new URL(`./content/solve-${group}.tsv`, import.meta.url), 'utf8');
    return data.trim().split('\n').filter((row) => row && !row.startsWith('#')).map((row) => {
      const fields = row.split('|');
      const [section, key, prompt, formula, clue, ask, answer, work, mistake, grading] = fields;
      const [, lectureText, sectionText] = /^L(0[2-9]|1[0-2])-S(\d{2})$/.exec(section) ?? [];
      const lecture = Number(lectureText);
      const n = Number(sectionText);
      const scope = solveScope[lecture - 2];
      const decimals = answer?.split('.')[1]?.length ?? 0;
      const number = /^-?\d+(?:\.\d{1,6})?$/;
      const bracket = key.endsWith('-bracket');
      if (fields.length < 9 || fields.length > 10 || !fields.every(Boolean) ||
          !(Array.isArray(scope) ? scope.includes(n) : n >= 1 && n <= scope) ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) ||
          !number.test(answer) || !prompt.includes('[[') ||
          (bracket ? grading !== 'exact' : grading !== undefined &&
            (!decimals || !number.test(grading) || grading.split('.')[1]?.length !== decimals || Number(grading) === Number(answer)))) {
        throw new Error('Invalid solve card: ' + row);
      }
      return {
        id: `solve-${section}-${key}`, lecture, prompt: rich(prompt.replace(/\[\[([^]+?)\]\]/g, '$1')),
        formula: splitDisplay(formula).map((line) => tex(line, true)).join(''),
        clue: rich(clue), ask: rich(ask), answer, decimals,
        ...(bracket ? { exact: true } : grading ? { alternate: grading } : {}),
        work: work.split(';;').map((step) => rich(step.trim())), mistake: rich(mistake),
      };
    });
  }));
  return groups.flat();
}

const selection = {
  2: [3,7], 5: [1,2,3,4,5,6,7,8], 6: [2,3,4,6,7,9], 7: [1,3,4,5,6,8,10],
  8: [1,2,3,4,6,7,8,9,10], 9: [1,2,3,4,6,7,9], 10: [1,2,3,5,7,8,9], 12: [1,2,3,4,5,7,8,9],
};

export async function buildStatistics(target) {
  const sections = await load('./content/sections.json');
  const lessons = await load('./content/lessons.json');
  const { formulas: referenceFormulas, explain } = await load('./content/recall.json');
  const lectureOf = new Map(sections.map((s) => [s.id, s.lecture]));
  const associate = (item) => ({ ...item, lecture: lectureOf.get(item.section) });
  const formulaNames = await load('./content/formula-names.json');
  const formulas = referenceFormulas.map((item) => {
    const [vi, use] = formulaNames[item.id];
    return { ...associate(item), vi, use };
  });
  const solveCards = await loadSolveCards();
  const decks = { formulas: solveCards.length, explain: explain.length, calculate: 84 };
  const tsv = async (name, columns) => (await readFile(new URL('./content/' + name + '.tsv', import.meta.url), 'utf8'))
    .trim().split('\n').map((line) => Object.fromEntries(line.split('|').map((value, i) =>
      [columns[i], i === 0 ? Number(value) : value])));
  const symbols = await tsv('symbols', ['lecture', 'tex', 'say', 'en', 'vi']);
  const phrases = await tsv('phrases', ['lecture', 'en', 'vi']);
  const tasks = await load('./content/calculator.json');
  const calculatorLinks = {
    'L02-S04': ['stat'], 'BOX-02': ['stat'], 'BOX-03': ['stat'], 'WRITE-01': ['stat'], 'L03-S03': ['count'],
    'L04-S03': ['pmf'], 'L04-S05': ['binomial'], 'L04-S06': ['waiting'],
    'L04-S07': ['hypergeo'], 'L04-S08': ['poisson'], 'L05-S02': ['integration'],
    'L05-S03': ['integration', 'memory'], 'L05-S04': ['integration'], 'L05-S05': ['normal', 'inverse'],
    'L05-S06': ['normal', 'binomial', 'poisson'], 'WRITE-02': ['binomial'],
    'L06-S02': ['integration'], 'L06-S03': ['pmf', 'integration'], 'L06-S04': ['pmf'],
    'L06-S05': ['pmf'], 'L06-S06': ['count', 'normal'],
    'L07-S02': ['stat'], 'L07-S03': ['normal'], 'L07-S04': ['stat'], 'L07-S07': ['freq'],
    'L08-S02': ['inverse', 'freq'], 'L08-S03': ['stat'], 'L08-S04': ['stat'],
    'L08-S05': ['inverse'], 'L08-S06': ['inverse', 'stat'], 'L08-S07': ['normal'],
    'L09-S03': ['normal'], 'L09-S04': ['normal', 'inverse'], 'L09-S05': ['stat'],
    'L09-S06': ['stat'], 'L09-S07': ['normal'],
    'L10-S02': ['normal'], 'L10-S03': ['stat', 'memory'], 'L10-S04': ['stat', 'memory'],
    'L10-S05': ['stat'], 'L10-S06': ['stat'], 'L10-S07': ['count'],
    'L11-S02': ['regression'], 'L11-S03': ['regression'],
    'L11-S04': ['regression'], 'L11-S05': ['regression'], 'L11-S06': ['regression'],
    'L11-S07': ['regression'], 'L11-S08': ['regression'], 'L12-S01': ['count'],
    'L12-S04': ['anova'], 'L12-S05': ['anova'], 'L12-S06': ['anova', 'memory'],
  };
  await cp(new URL('./content/figures/', import.meta.url), join(target, 'figures'), { recursive: true });
  const writePage = async (dir, html) => {
    await mkdir(join(target, dir), { recursive: true });
    await writeFile(join(target, dir, 'index.html'), html);
  };
  await writePage('', page('Statistics', overview({base, titles, sections, decks, lectureURL, recallURL, label, svg}), 'stats-overview'));
  await writePage('names', page('Names and symbols', namesPage({titles, options, formulas, symbols, phrases, escape, equation, tex, rich}), 'reference-shell'));
  await writePage('calculator', page('Calculator', calculatorPage({tasks, lectureURL, rich, escape}), 'reference-shell'));
  for (const [i, title] of titles.entries()) {
    const lecture = i + 2;
    const items = sections.filter((s) => s.lecture === lecture);
    await writePage('lecture-' + two(lecture), page('Lecture ' + lecture + ' · ' + title,
      '<div class="lecture"><nav class="contents" aria-label="Sections">' + items.map((s) =>
        '<a href="#' + s.id + '">' + s.id + ' ' + escape(s.title) + '</a>').join('') +
      '</nav><div class="reading"><h1>' + title + '</h1><p class="lecture-number">Lecture ' + lecture +
      '</p><label class="jump" hidden>Jump to section <select id="jump"><option value="">Choose a section</option>' +
      items.map((s) => '<option value="' + s.id + '">' + s.id + ' ' + escape(s.title) + '</option>').join('') +
      '</select></label>' + items.map((s) => sectionHTML(s, lessons[s.id],
        formulas.filter((item) => item.section === s.id),
        calculatorLinks[s.id]?.map((id) => tasks.find((task) => task.id === id)))).join('') +
      '<nav class="actions" aria-label="Recall for this lecture">' + recallLinks(lecture) + '</nav><nav class="actions" aria-label="Lectures">' +
      (lecture > 2 ? '<a href="' + lectureURL(lecture - 1) + '">Previous lecture</a>' : '') +
      (lecture < 12 ? '<a href="' + lectureURL(lecture + 1) + '">Next lecture</a>' : '') + '</nav></div></div>', 'lecture-shell'));
  }
  await writePage('recall', page('Recall', '<h1>Recall</h1><nav id="deck-links" class="actions" aria-label="Decks">' +
    recallLinks() + '</nav><noscript><p>Enable JavaScript to practise in Recall.</p></noscript>' +
    '<div class="actions" id="recall-controls" hidden><label>Lecture <select id="lecture-filter"><option value="">All lectures</option>' +
    options + '</select></label><label class="check"><input id="missed" type="checkbox"> Only missed</label></div>' +
    '<section id="recall"></section>'));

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
    formulas: solveCards,
    explain: explain.map((item) => ({ ...associate(item), prompt: rich(item.prompt), options: item.options.map(rich),
      model: rich(item.model), why: rich(item.why) })),
    calculate,
  }));
}
