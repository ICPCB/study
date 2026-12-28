import { days as base, day, lp, p, table, tip } from './content.mjs';
import { useLessons, useSpot, useExtra, useExtraAnswer, sequenceLessons, seqSpot, seqExtra, activityLessons, activitySpot, activityExtra } from './foundations.mjs';
import { stateLessons, stateSpot, stateExtra, reqLessons, reqSpot } from './models.mjs';
import * as extra from './more-models.mjs';
import { testingMain, testingKeys } from './testing.mjs';
import { processMain, processKeys } from './process.mjs';
import { recall } from './recall.mjs';
import { firstMock, firstAnswers, secondMock, secondAnswers } from './assessment.mjs';
import { shortTest, shortAnswers } from './short-test.mjs';
import { finalReview, reviewSolutions } from './review.mjs';

// What to do in each part: [work, first page to open]
const outlines = [
  [['Learn the symbols and the arrows', 'learn'], ['Study a full worked example', 'work-map'], ['Learn the seven core fields', 'fields'], ['Find mistakes, then draw ClayCircle alone', 'spot'], ['Recall and fill in the blanks', 'remember']],
  [['Read lifelines and messages', 'learn'], ['Read alt and study a loop', 'drawing'], ['Find four errors', 'spot'], ['Draw the elevation map alone', 'task'], ['Recall and fill in the blanks', 'remember']],
  [['Learn the symbols with two diagrams', 'drawing'], ['Trace a loop and read the lanes', 'work-drawing'], ['Find errors before drawing', 'errors'], ['Draw the quote workflow alone', 'task'], ['Recall and fill in the blanks', 'remember']],
  [['Learn events, guards and operations', 'drawing'], ['Work through the curtain controller', 'work-map'], ['Find the errors', 'errors'], ['Draw the display mister alone', 'task2'], ['Recall and fill in the blanks', 'remember']],
  [['See who needs what, and sort requirements', 'stakeholders'], ['Split a requirement into rules', 'req-work'], ['Write NFRs with a metric and a target', 'nfr'], ['Learn class notation and one full example', 'drawing'], ['Do SeedShelf alone', 'task'], ['Recall and fill in the blanks', 'remember']],
  [['Learn the testing stages', 'stages'], ['Write tests in words and tests from states', 'reqtest'], ['Draw a scaffold and do PosterQuote', 'scaffold'], ['Practise three questions without code', 'no-code-task'], ['Name activities and umbrella activities', 'method'], ['Choose a process model', 'models'], ['Learn Scrum, XP and product types', 'agile'], ['Learn quality and SCM', 'quality'], ['Recall and fill in the blanks', 'remember']],
];
const notes = [
  'Short of time? Do the symbols, the seven fields and ClayCircle. The workshop recording is extra practice.',
  'Short of time? Do the elevation map. The playlist is extra practice with a loop.',
  'Short of time? Do the quote workflow. The meal vouchers are extra practice with a loop.',
  'Short of time? Do the study timer first, then the display mister. The composite state is extra.',
  'This part has two halves: requirements first, then classes. Rest between them.',
  'This part has two halves: testing first, then the software process. Rest between them.',
];
const label = id => id === 'answer' || id.startsWith('s-') ? 'solution' : id === 'plan' ? 'plan' : id === 'spot' || id.startsWith('review-') || /^task\d?$/.test(id) ? 'practice' : 'lesson';
const plans = outlines.map((rows, i) => lp('plan', `Part ${i + 1} · What you will do`,
  p('Use blank paper. Try each task before you open its key. You can stop after any row and continue later.') +
  table(['Work', 'Start here'], rows.map(([work, id]) => [work, `<a href="#d${i + 1}-${id}">Open page</a>`])) + tip(notes[i])));
const get = (i, id) => {
  const value = base[i].pages.find(q => q.id === id);
  if (!value) throw new Error(`Missing base page ${i + 1}/${id}`);
  return value;
};
const rest = (lessons) => lessons.filter(q => q.id !== 'task2');
const [reqWork, nfr, drawing, classMap, classWork, reqErrors] = reqLessons;
const main = [
  [get(0, 'learn'), ...useLessons.slice(0, 3), extra.useRules, extra.useRulesTask, extra.useFields, get(0, 'method'), ...useLessons.slice(3), get(0, 'task'), useExtra],
  [get(1, 'learn'), get(1, 'method'), ...rest(sequenceLessons), get(1, 'task'), sequenceLessons.at(-1)],
  [get(2, 'learn'), activityLessons[0], get(2, 'method'), ...rest(activityLessons).slice(1), get(2, 'task'), activityLessons.at(-1)],
  [extra.modelParts, get(3, 'learn'), stateLessons[0], get(3, 'method'), ...rest(stateLessons).slice(1), extra.composite, get(3, 'task'), stateLessons.at(-1)],
  [get(4, 'learn'), extra.stakeholders, extra.reqKinds, extra.sortTask, reqWork, nfr, extra.nfrGroups, extra.nfrFive, extra.nfrTask, get(4, 'method'), drawing, extra.classKinds, extra.classLines, classMap, classWork, reqErrors, get(4, 'task')],
  [...testingMain, ...processMain],
];
const solutions = [
  [extra.useRulesKey, useSpot, get(0, 'answer'), get(0, 's-reserve-table'), useExtraAnswer],
  [seqSpot, get(1, 'answer'), seqExtra],
  [activitySpot, get(2, 'answer'), activityExtra],
  [extra.modelPartsKey, stateSpot, extra.compositeKey, get(3, 'answer'), stateExtra],
  [extra.sortKey, extra.nfrKey, extra.classKindsKey, reqSpot, get(4, 'answer'), get(4, 's-seed-nfr')],
  [...testingKeys, ...processKeys],
];
const titles = [...base.map(d => d.title), 'Testing and the software process'];
// `name` is the label shown on each page and in the contents.
export const documents = [
  ...main.map((pages, i) => ({ n: i + 1, name: `Part ${i + 1}`, prefix: `d${i + 1}`, file: `day-${i + 1}.pdf`, title: titles[i], pages: [plans[i], ...pages, ...recall[i].slice(0, 2), ...solutions[i], recall[i][2]] })),
  { n: 7, name: 'Mock 1', prefix: 'd7', file: 'day-7.pdf', ...firstMock },
  { n: 7, name: 'Short test', prefix: 'short', file: 'day-7-extra.pdf', ...shortTest },
  { n: 8, name: 'Final review', prefix: 'd8', file: 'day-8.pdf', ...day('Final review and error correction', ...finalReview, ...reviewSolutions) },
  { n: 8, name: 'Mock 2', prefix: 'mock2', file: 'day-8-mock-2.pdf', ...secondMock },
  { n: 7, name: 'Mock 1 key', prefix: 'sol7', file: 'day-7-answers.pdf', ...firstAnswers },
  { n: 7, name: 'Short test key', prefix: 'solshort', file: 'day-7-extra-answers.pdf', ...shortAnswers },
  { n: 8, name: 'Mock 2 key', prefix: 'sol8', file: 'day-8-answers.pdf', ...secondAnswers },
].map(d => ({ ...d, pages: d.pages.map(q => ({ ...q, n: d.n, name: d.name, doc: d.file, prefix: d.prefix, topic: d.title, key: `${d.prefix}-${q.id}`, kind: q.kind ?? label(q.id) })) }));
