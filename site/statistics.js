const multipartEquations = [...document.querySelectorAll('[data-multipart-equation]')];
if (multipartEquations.length) {
  const fitEquations = () => {
    for (const equation of multipartEquations) {
      const full = equation.querySelector('.equation-desktop > .wide');
      equation.classList.toggle('equation-reflow', full.clientWidth > 0 && full.scrollWidth > full.clientWidth + 1);
    }
  };
  const observer = new ResizeObserver(fitEquations);
  for (const equation of multipartEquations) observer.observe(equation);
  document.fonts.ready.then(fitEquations);
}

const key = 'study-hub:v2:statistics';
const emptyProgress = () => ({ sections: {}, recall: {}, last: '' });
const invalid = (items, values) => !items || Object.getPrototypeOf(items) !== Object.prototype ||
  Object.values(items).some((value) => !values.includes(value));
let progress = emptyProgress();
let storageOK = true;

function storageFailure() {
  storageOK = false;
  document.querySelector('#storage-note').hidden = false;
}

try {
  const saved = localStorage.getItem(key);
  if (saved !== null) {
    const parsed = JSON.parse(saved);
    if (!parsed || invalid(parsed.sections, ['got', 'redo']) ||
        invalid(parsed.recall, ['right', 'wrong']) || typeof parsed.last !== 'string') {
      throw new Error('Invalid progress');
    }
    progress = parsed;
  }
  localStorage.setItem(key, JSON.stringify(progress));
} catch {
  progress = emptyProgress();
  storageFailure();
}

function save() {
  if (!storageOK) return;
  try { localStorage.setItem(key, JSON.stringify(progress)); }
  catch { storageFailure(); }
}

for (const topic of document.querySelectorAll('[data-section]')) {
  const id = topic.dataset.section;
  const marks = topic.querySelector('[data-marks]');
  const update = () => {
    for (const button of marks.children) {
      button.setAttribute('aria-pressed', String(progress.sections[id] === button.dataset.mark));
    }
  };
  update();
  marks.hidden = false;
  marks.addEventListener('click', (event) => {
    const mark = event.target.dataset.mark;
    if (!mark) return;
    if (progress.sections[id] === mark) delete progress.sections[id];
    else progress.sections[id] = mark;
    progress.last = id;
    save();
    update();
  });
  for (const details of topic.querySelectorAll('details')) {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      progress.last = id;
      save();
    });
  }
}

const jump = document.querySelector('#jump');
const wide = matchMedia('(min-width: 1000px)');
if (jump) {
  const toggleJump = () => { jump.parentElement.hidden = wide.matches; };
  wide.addEventListener('change', toggleJump);
  toggleJump();
  jump.addEventListener('change', () => {
    if (!jump.value) return;
    const section = document.getElementById(jump.value);
    location.hash = jump.value;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
}
for (const row of document.querySelectorAll('[data-lecture-progress]')) {
  const ids = row.dataset.lectureProgress.split(' ');
  const completed = ids.filter((id) => progress.sections[id] === 'got').length;
  row.textContent = completed + ' of ' + ids.length + ' done';
  row.nextElementSibling.value = completed;
  if (ids.includes(progress.last)) {
    const resume = document.querySelector('#continue');
    resume.href = row.closest('a').href + '#' + progress.last;
    resume.textContent = 'Continue: ' + progress.last;
  }
}

const nameControls = document.querySelector('#name-controls');
if (nameControls) {
  const search = document.querySelector('#name-search');
  const lecture = document.querySelector('#name-lecture');
  const fold = (value) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim();
  const groups = [...document.querySelectorAll('[data-name-group]')].map((group) => ({
    group,
    entries: [...group.querySelectorAll('[data-name-entry]')].map((entry) => [entry, fold(entry.textContent)]),
  }));
  function filterNames() {
    const query = fold(search.value);
    let total = 0;
    for (const {group, entries} of groups) {
      const lectureMatches = !lecture.value || lecture.value === group.dataset.nameGroup;
      for (const [entry, words] of entries) entry.hidden = !lectureMatches || !words.includes(query);
      for (const list of group.querySelectorAll('.name-list, .symbol-table, .phrase-table')) {
        list.hidden = [...list.querySelectorAll('[data-name-entry]')].every((entry) => entry.hidden);
        list.previousElementSibling.hidden = list.hidden;
      }
      group.hidden = entries.every(([entry]) => entry.hidden);
      if (!group.hidden) total++;
    }
    for (const [id, selector] of [['formulas', '.name-list'], ['symbols', '.symbol-table'], ['phrases', '.phrase-table']]) {
      document.getElementById(id)?.removeAttribute('id');
      const first = document.querySelector('[data-name-group]:not([hidden]) ' + selector + ':not([hidden])');
      if (first) first.previousElementSibling.id = id;
    }
    document.querySelector('#name-empty').hidden = total > 0;
  }
  nameControls.hidden = false;
  search.addEventListener('input', filterNames);
  lecture.addEventListener('change', filterNames);
}

const normalize = (value) => value.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');
function matchesAnswer(answer, given) {
  if (normalize(answer) === normalize(given)) return true;
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (!decimal.test(answer.trim()) || !decimal.test(given.trim())) return false;
  return Math.abs(Number(answer) - Number(given)) <= 1e-9 * Math.max(1, Math.abs(Number(answer)));
}

function shuffled(options) {
  const indices = options.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

async function recall(container) {
  let data;
  try {
    const response = await fetch('../recall.json');
    if (!response.ok) throw new Error('Recall data unavailable');
    data = await response.json();
  } catch {
    container.textContent = 'Could not load the questions. Reload the page.';
    return;
  }

  const params = new URLSearchParams(location.search);
  const deck = ['formulas', 'explain', 'calculate'].includes(params.get('deck')) ? params.get('deck') : 'formulas';
  const flash = deck === 'formulas' && params.get('mode') !== 'choice';
  const lecture = document.querySelector('#lecture-filter');
  const missed = document.querySelector('#missed');
  lecture.value = [...lecture.options].some((option) => option.value === params.get('lecture')) ? params.get('lecture') : '';
  document.querySelector('#recall-controls').hidden = false;
  const modes = document.querySelector('#modes');
  modes.hidden = deck !== 'formulas';

  let set = [];
  let answers = new Map();
  let cursor = 0;
  let flipped = false;
  let order = [];
  const button = (action, text, attrs = '') => '<button type="button" data-action="' + action + '" ' + attrs + '>' + text + '</button>';
  const scope = () => data[deck].filter((item) => !lecture.value || item.lecture === Number(lecture.value));
  const href = (name, choice) => '?deck=' + name + (lecture.value ? '&lecture=' + lecture.value : '') + (choice ? '&mode=choice' : '');
  function links() {
    for (const link of document.querySelector('#deck-links').children) {
      const name = link.textContent.toLowerCase();
      link.href = href(name, name === 'formulas' && deck === 'formulas' && !flash);
      if (name === deck) link.setAttribute('aria-current', 'page');
    }
    const flashLink = document.querySelector('#flashcard-mode');
    const choiceLink = document.querySelector('#choice-mode');
    flashLink.href = href('formulas', false);
    choiceLink.href = href('formulas', true);
    (flash ? flashLink : choiceLink).setAttribute('aria-current', 'page');
  }
  function move(index) {
    cursor = index;
    flipped = false;
    order = set[index] ? shuffled(set[index].options) : [];
  }
  function reset(items) {
    set = items;
    answers = new Map();
    move(0);
  }
  function render(focus = false) {
    const item = set[cursor];
    if (!set.length) {
      container.innerHTML = '<p tabindex="-1" data-focus>Nothing here. Choose another lecture or turn off Only missed.</p>';
    } else if (!item) {
      const score = [...answers.values()].filter((answer) => answer.right).length;
      container.innerHTML = '<h2 tabindex="-1" data-focus>Score: ' + score + ' of ' + set.length +
        '</h2><div class="actions">' + button('prev', 'Previous') + button('retry', 'Practise missed') +
        button('restart', 'Start again') + '</div>';
    } else {
      const answer = answers.get(item.id);
      const title = item.name || item.prompt;
      let activity;
      if (flash) {
        activity = '<p>' + item.cue + '</p>' + (flipped || answer ?
          '<div class="formula wide" tabindex="0">' + item.tex + '<p class="formula-name"><strong>' +
          item.name + '</strong>' + (item.vi ? '<br><span lang="vi">' + item.vi + '</span>' : '') +
          '</p></div>' + (item.symbols ? '<p>' + item.symbols + '</p>' : '') +
          '<aside lang="vi">' + item.trap + '</aside>' + (answer ? '' :
            '<div class="actions">' + button('knew', 'Knew it') + button('missed', 'Missed it') + '</div>') :
          button('show', 'Show formula'));
      } else if (item.correct === null) {
        activity = answer ? '<p>Correct answer: ' + item.options[0] + '</p>' :
          '<form><label for="answer">Your answer</label><div class="actions"><input id="answer" autocomplete="off" required>' +
          '<button class="primary">Check</button></div></form>';
      } else {
        activity = (item.cue ? '<p>' + item.cue + '</p>' : '') + '<div class="option-list">' +
          order.map((i) => {
            const right = answer && i === item.correct;
            const wrong = answer && i === answer.index && !answer.right;
            return button('choose', item.options[i] + (right ? ' · Correct' : wrong ? ' · Your choice, incorrect' : ''),
              'data-index="' + i + '" class="' + (right ? 'right' : wrong ? 'wrong' : '') + '"' + (answer ? ' disabled' : ''));
          }).join('') + '</div>';
      }
      const feedback = answer ? '<div role="status"><strong class="' + (answer.right ? 'right">Correct' : 'wrong">Incorrect') +
        '</strong>' + (flash ? '' : (item.symbols ? '<p>' + item.symbols + '</p>' : '') +
          '<p lang="vi">' + item.why + '</p>') +
        (item.model ? '<h3>Write this in the exam</h3><p>' + item.model + '</p>' : '') + '</div>' : '';
      container.innerHTML = '<p>Question ' + (cursor + 1) + ' of ' + set.length + '</p><h2 tabindex="-1" data-focus>' +
        title + '</h2>' + activity + feedback + '<div class="actions">' +
        button('prev', 'Previous', cursor === 0 ? 'disabled' : '') + button('next', 'Next') + '</div>';
    }
    if (focus) container.querySelector('[data-focus]').focus();
  }
  function start(focus = false) {
    links();
    reset(scope().filter((item) => !missed.checked || progress.recall[item.id] === 'wrong'));
    render(focus);
  }
  function record(item, right, index) {
    answers.set(item.id, { right, index });
    progress.recall[item.id] = right ? 'right' : 'wrong';
    save();
    render(true);
  }
  lecture.addEventListener('change', () => {
    history.replaceState(null, '', href(deck, deck === 'formulas' && !flash));
    start();
  });
  missed.addEventListener('change', () => start());
  container.addEventListener('submit', (event) => {
    event.preventDefault();
    const item = set[cursor];
    record(item, matchesAnswer(item.answer, container.querySelector('#answer').value));
  });
  container.addEventListener('click', (event) => {
    const control = event.target.closest('button[data-action]');
    const action = control?.dataset.action;
    const item = set[cursor];
    switch (action) {
      case 'prev': move(cursor - 1); break;
      case 'next': move(cursor + 1); break;
      case 'retry': reset(set.filter(({ id }) => progress.recall[id] === 'wrong')); break;
      case 'restart': start(true); return;
      case 'show': flipped = true; break;
      case 'knew': case 'missed': record(item, action === 'knew'); return;
      case 'choose': {
        const index = Number(control.dataset.index);
        record(item, index === item.correct, index);
        return;
      }
      default: return;
    }
    render(true);
  });
  start();
}

const container = document.querySelector('#recall');
if (container) recall(container);
