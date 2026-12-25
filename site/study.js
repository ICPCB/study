const $ = (id) => document.getElementById(id);
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rich = (value) => escape(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const plain = (value) => value.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
const source = (ref) => `<small class="source">${escape(ref.startsWith('Lecture ') ? ref : ref.split(', ').map((page) => page === '†' ? '†' : `Slide ${page}`).join(' · '))}</small>`;
const chapterLabel = document.body.dataset.chapterLabel || 'Chapter';
const empty = (text) => `<p class="empty">${text}</p>`;

const base = '/subjects/computer-network-1/';
const storageKey = 'study-hub:v1:/subjects/computer-network-1/';
const deck = $('deck');
const quiz = $('quiz-body');
const chooser = $('chapter');
let progress = {};
let storageAvailable = true;
try { progress = JSON.parse(localStorage.getItem(storageKey)) ?? {}; }
catch { storageAvailable = false; }

let deckItems = [];
let position = 0;
let flipped = false;
let activeQuiz = [];
let fullQuiz = [];
let results = [];
let cursor = 0;
let reviewing = false;
let retrying = false;

function renderDeck(focus) {
  if (!deckItems.length) {
    deck.innerHTML = empty('No flashcards in this chapter.');
    return;
  }
  const card = deckItems[position];
  const status = progress[card.id];
  const known = deckItems.filter(({ id }) => progress[id] === 'known').length;
  const unknown = deckItems.filter(({ id }) => progress[id] === 'unknown').length;
  deck.innerHTML = `
    <div class="practice-top"><span class="practice-meta">${chapterLabel} ${card.chapter} · Card ${position + 1}/${deckItems.length}</span><button type="button" class="quiet" data-deck="shuffle" ${deckItems.length < 2 ? 'disabled' : ''}>Shuffle ⤨</button></div>
    <p class="deck-progress">Known <strong>${known}</strong> <span>·</span> Still learning <strong>${unknown}</strong> <span>·</span> Unmarked <strong>${deckItems.length - known - unknown}</strong></p>
    <button type="button" class="flashcard${flipped ? ' flipped' : ''}" data-deck="flip">
      <span class="card-kicker">${flipped ? 'Answer' : 'Question'}</span>
      <span class="card-text">${rich(flipped ? card.definition : card.prompt)}</span>
      ${flipped ? `<span class="card-note">${rich(card.note)}</span>${source(card.ref)}` : ''}
      <span class="flip-hint">${flipped ? '↶ Flip to question' : '↻ Flip to reveal answer'}</span>
    </button>
    <div class="practice-foot"><div class="actions" aria-label="Card navigation"><button type="button" class="quiet" data-deck="prev" ${deckItems.length < 2 ? 'disabled' : ''}>← Prev</button><button type="button" class="quiet" data-deck="next" ${deckItems.length < 2 ? 'disabled' : ''}>Next →</button></div>
    <div class="actions" aria-label="Mark card"><button type="button" class="mark unknown" data-deck="unknown" aria-pressed="${status === 'unknown'}">Still learning</button><button type="button" class="mark known" data-deck="known" aria-pressed="${status === 'known'}">Known</button></div></div>
    ${storageAvailable ? '' : '<p class="preview-hint">Browser storage is unavailable; progress will not persist after closing this page.</p>'}`;
  if (focus) deck.querySelector(`[data-deck="${focus}"]`).focus();
}

deck?.addEventListener('click', (event) => {
  const action = event.target.closest('[data-deck]')?.dataset.deck;
  if (!action) return;
  if (action === 'known' || action === 'unknown') {
    progress[deckItems[position].id] = action;
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { storageAvailable = false; }
  } else if (action === 'flip') {
    flipped = !flipped;
  } else {
    flipped = false;
    if (action === 'shuffle') {
      const previous = deckItems[position];
      for (let i = deckItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deckItems[i], deckItems[j]] = [deckItems[j], deckItems[i]];
      }
      if (deckItems[0] === previous) [deckItems[0], deckItems[1]] = [deckItems[1], deckItems[0]];
      position = 0;
    } else {
      position = (position + (action === 'next' ? 1 : -1) + deckItems.length) % deckItems.length;
    }
  }
  renderDeck(action);
});

const normalize = (value) => value.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');
function matchesAnswer(answer, given) {
  if (normalize(answer) === normalize(given)) return true;
  if (document.body.dataset.numericAnswers !== 'true') return false;
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (!decimal.test(answer.trim()) || !decimal.test(given.trim())) return false;
  return Math.abs(Number(answer) - Number(given)) <= 1e-9 * Math.max(1, Math.abs(Number(answer)));
}
const correctLabel = ({ answers, correct }) => answers[correct ?? 0];
const wrongResults = () => results.filter(({ ok }) => !ok);
function startQuiz(items, retry = false) {
  activeQuiz = items;
  results = [];
  cursor = 0;
  reviewing = false;
  retrying = retry;
}

function renderQuiz(focus) {
  if (!activeQuiz.length) {
    quiz.innerHTML = empty('No quiz questions in this chapter.');
    return;
  }
  const score = results.reduce((total, { ok }) => total + Number(ok), 0);
  const wrong = wrongResults();
  if (cursor === activeQuiz.length) {
    const answered = results.length;
    const partial = answered < activeQuiz.length ? ` (answered ${answered} of ${activeQuiz.length})` : '';
    quiz.innerHTML = `
      <div class="quiz-result"><p class="practice-meta">${retrying ? 'RETRY ROUND RESULT' : 'QUIZ ROUND RESULT'}</p><h3 tabindex="-1" data-focus>Score: ${score}/${answered}${partial}</h3><p>${wrong.length ? `${wrong.length} missed question${wrong.length === 1 ? '' : 's'}. Review answers or retry only the missed ones.` : 'You answered every question in this round correctly!'}</p></div>
      <div class="actions"><button type="button" class="primary" data-quiz="restart">Restart set</button>${wrong.length ? `<button type="button" class="quiet" data-quiz="review" aria-expanded="${reviewing}" aria-controls="wrong-review">${reviewing ? 'Hide missed' : `Review missed (${wrong.length})`}</button><button type="button" class="quiet" data-quiz="retry">Retry missed (${wrong.length})</button>` : ''}</div>
      ${wrong.length ? `<div id="wrong-review" ${reviewing ? '' : 'hidden'}>${wrong.map(({ item, given }) => `<article class="wrong-item"><span class="practice-meta">${chapterLabel} ${item.chapter}</span><h4>${rich(item.prompt)}</h4><p>Your answer: ${rich(given)}</p><p>Correct answer: <strong>${rich(correctLabel(item))}</strong></p><p>${rich(item.note)}</p>${source(item.ref)}</article>`).join('')}</div>` : ''}`;
  } else {
    const item = activeQuiz[cursor];
    const result = results[cursor];
    const fill = item.correct === null;
    quiz.innerHTML = `
      <div class="practice-top"><span class="practice-meta">${chapterLabel} ${item.chapter} · ${fill ? 'Fill in the blank' : 'Multiple choice'}${retrying ? ' · Retry' : ''}</span><span class="quiz-count">Question ${cursor + 1}/${activeQuiz.length} · Correct ${score}${wrong.length ? ` · Missed ${wrong.length}` : ''}</span></div>
      <progress aria-label="Questions answered" value="${results.length}" max="${activeQuiz.length}"></progress>
      <h3 class="quiz-question" tabindex="-1" data-focus>${rich(item.prompt)}</h3>
      ${fill ? `<form id="fill-answer" class="fill-form"><label for="answer">Your answer</label><div class="actions"><input id="answer" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="160" required ${result ? `disabled value="${escape(result.given)}"` : ''}><button type="submit" class="primary" ${result ? 'disabled' : ''}>Check</button></div></form>` :
    `<div class="option-list">${item.answers.map((answer, index) => `<button class="option${result && index === item.correct ? ' option-correct' : ''}${result && index === result.index && !result.ok ? ' option-wrong' : ''}" type="button" data-quiz="choose" data-index="${index}" ${result ? 'disabled' : ''}><span>${String.fromCharCode(65 + index)}</span><span class="option-text">${rich(answer)}</span>${result && index === item.correct ? '<span class="option-state">Correct</span>' : ''}${result && index === result.index && !result.ok ? '<span class="option-state">Your choice</span>' : ''}</button>`).join('')}</div>`}
      ${result ? `<div class="feedback ${result.ok ? 'correct' : 'incorrect'}" tabindex="-1"><h4>${result.ok ? 'Correct!' : 'Incorrect'}</h4>${result.ok ? '' : `<p>Correct answer: <strong>${rich(correctLabel(item))}</strong></p>`}<p>${rich(item.note)}</p>${source(item.ref)}</div>` : ''}
      ${result || wrong.length || results.length ? `<div class="practice-foot"><div class="actions">${result ? `<button type="button" class="primary" data-quiz="next">${cursor + 1 === activeQuiz.length ? 'See results' : 'Next question →'}</button>` : ''}</div><div class="actions">${wrong.length ? `<button type="button" class="quiet" data-quiz="retry">Retry missed (${wrong.length})</button>` : ''}${results.length && cursor + 1 < activeQuiz.length ? `<button type="button" class="quiet" data-quiz="finish">Finish &amp; review</button>` : ''}${retrying ? `<button type="button" class="quiet" data-quiz="restart">Full set</button>` : ''}</div></div>` : ''}`;
  }
  if (focus) quiz.querySelector(focus)?.focus();
}

quiz?.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('answer');
  const given = input.value.trim();
  if (!given) {
    input.setCustomValidity('Enter an answer before checking.');
    input.reportValidity();
    return;
  }
  const item = activeQuiz[cursor];
  const ok = item.answers.some((answer) => matchesAnswer(plain(answer), given));
  results.push({ item, ok, given });
  renderQuiz('.feedback');
});
quiz?.addEventListener('input', (event) => {
  if (event.target.id === 'answer') event.target.setCustomValidity('');
});
quiz?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-quiz]');
  if (!button) return;
  switch (button.dataset.quiz) {
    case 'choose': {
      const index = Number(button.dataset.index);
      const item = activeQuiz[cursor];
      results.push({ item, ok: index === item.correct, given: item.answers[index], index });
      renderQuiz('.feedback');
      break;
    }
    case 'next': cursor++; renderQuiz('[data-focus]'); break;
    case 'finish': cursor = activeQuiz.length; renderQuiz('[data-focus]'); break;
    case 'restart': startQuiz(fullQuiz); renderQuiz('[data-focus]'); break;
    case 'retry': startQuiz(wrongResults().map(({ item }) => item), true); renderQuiz('[data-focus]'); break;
    case 'review': reviewing = !reviewing; renderQuiz('[data-quiz="review"]'); break;
  }
});

const chapterGroups = document.querySelectorAll('[data-essay-chapter]');
const chapterProgress = document.querySelectorAll('[data-progress]');
const legacyRoutes = { '#flashcards': 'flashcards/', '#quiz': 'quiz/', '#tu-luan': 'essays/' };

function followLegacyLink() {
  const route = Object.hasOwn(legacyRoutes, location.hash) && legacyRoutes[location.hash];
  if (route) location.replace(base + route);
}

function chapterFromURL() {
  const value = new URLSearchParams(location.search).get('chapter');
  return /^[1-6]$/.test(value ?? '') ? value : '';
}

function setupChapterFilter(update) {
  function applyChapter() {
    chooser.value = chapterFromURL();
    update(Number(chooser.value));
    for (const link of document.querySelectorAll('.practice-nav a')) {
      const url = new URL(link.href);
      if (chooser.value) url.searchParams.set('chapter', chooser.value);
      else url.searchParams.delete('chapter');
      link.href = url;
    }
  }

  chooser.addEventListener('change', () => {
    const url = new URL(location.href);
    if (chooser.value) url.searchParams.set('chapter', chooser.value);
    else url.searchParams.delete('chapter');
    history.replaceState(null, '', url);
    applyChapter();
  });
  window.addEventListener('popstate', applyChapter);
  applyChapter();
  $('chapter-filter').hidden = false;
}

if (chapterProgress.length) {
  followLegacyLink();
  window.addEventListener('hashchange', followLegacyLink);
}

if (chapterGroups.length) {
  setupChapterFilter((chapter) => {
    for (const group of chapterGroups) {
      group.hidden = Boolean(chapter && Number(group.dataset.essayChapter) !== chapter);
    }
  });
}

if (deck || quiz || chapterProgress.length) {
  const panel = deck ?? quiz;
  try {
    const response = await fetch(`${base}study.json`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const chapters = await response.json();
    if (chapterProgress.length) {
      for (const status of chapterProgress) {
        const { chapter, cards } = chapters.find(({ chapter }) => chapter === Number(status.dataset.progress));
        const known = cards.filter(([id]) => progress[`${chapter}:${id}`] === 'known').length;
        status.textContent = `${known} of ${cards.length} flashcards known`;
        status.hidden = false;
      }
    }
    if (deck) {
      const allCards = chapters.flatMap(({ chapter, cards }) => cards.map(([id, prompt, definition, note, ref]) => ({ chapter, id: `${chapter}:${id}`, prompt, definition, note, ref })));
      setupChapterFilter((chapter) => {
        deckItems = allCards.filter((item) => !chapter || item.chapter === chapter);
        position = 0;
        flipped = false;
        renderDeck();
      });
    }
    if (quiz) {
      const allQuiz = chapters.flatMap(({ chapter, quiz }) => quiz.map(([prompt, answers, correct, note, ref]) => ({ chapter, prompt, answers, correct, note, ref })));
      setupChapterFilter((chapter) => {
        fullQuiz = allQuiz.filter((item) => !chapter || item.chapter === chapter);
        startQuiz(fullQuiz);
        renderQuiz();
      });
    }
    if (panel) panel.hidden = false;
  } catch (error) {
    console.error('Failed to load study content:', error);
    if (panel) {
      panel.innerHTML = empty('Failed to load study content. Please reload the page.');
      panel.hidden = false;
    }
  }
}
