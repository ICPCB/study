import { a, o, seq, p, h, steps, table, fig, task, answer, tip, lp, day } from './content.mjs';
import { scaffold } from './scaffold.mjs';
const mock = (id, title, body) => ({ ...lp(id, title, body), kind: 'mock' });
const solved = (id, title, body) => ({ ...lp(id, title, body), kind: 'solution' });

const visit = seq(790, [a('u', 'An', 50), o('s', ':PetApp', 190, 100), o('b', ':BookingMgmt', 365, 124), o('v', ':VetCalendar', 545, 118), o('m', ':SmsService', 710, 118)], [
  { m: ['u', 's', 'bookVisit(vetID,\ndate, hour)'] }, { m: ['s', 'b', 'addVisit(ownerID,\nvetID, date, hour)'] },
  { m: ['b', 'v', 'checkFree(vetID,\ndate, hour)'] }, { m: ['v', 'b', 'free'], ret: true },
  { self: 'b', text: 'saveVisit(ownerID,\nvetID, date, hour)' },
  { m: ['b', 'm', 'sendMessage(phoneNumber, visitID)'], lx: 545 }, { m: ['m', 'b', 'sent'], ret: true, lx: 545 },
  { m: ['b', 's', 'visitID'], ret: true }, { m: ['s', 'u', 'confirmation'], ret: true }]);

export const shortTest = day('Short test: PetPoint',
  mock('start', 'Short test · 50 minutes · closed book',
    p('Use blank paper. This test covers five question types that Mock 1 does not have. Do not open the key.') +
    answer(table(['Section', 'Minutes', 'Points'], [['Read the case', '5', '—'], ['Q1 · System requirements', '7', '10'], ['Q2 · NFRs', '8', '9'], ['Q3 · Sequence diagram', '14', '12'], ['Q4 · Scaffolding', '9', '12'], ['Q5 · Short theory', '4', '7'], ['Check', '3', '—'], ['Total', '50', '50']])) +
    task('An animal clinic ordered PetPoint, a booking system for its own use, and approves its requirements. A pet owner opens the mobile app and chooses a vet, a date and an hour. The app sends these to the component BookingMgmt. BookingMgmt asks the component VetCalendar if the vet is free.',
      'If the vet is free, BookingMgmt saves the visit and asks the component SmsService to send the visit number to the owner’s phone. A vet can have at most 12 visits a day.') +
    p('<b>Words in this case:</b> vet [bác sĩ thú y] · clinic [phòng khám] · owner [chủ vật nuôi] · visit [lượt khám]')),
  mock('questions', 'Five questions',
    task('<b>Q1 (10 points).</b> Break this user requirement into at least five system requirements: “PetPoint shall generate weekly visit reports showing the number of visits, the number of cancelled visits and the income of each vet.”',
      '<b>Q2 (9 points).</b> Write three non-functional requirements for PetPoint. Give a metric for each.',
      '<b>Q3 (12 points).</b> An owner named An successfully books a visit. Draw a UML sequence diagram.',
      '<b>Q4 (12 points).</b> You do unit testing for BookingMgmt. Draw the scaffolding diagram with names from this case. Give one test for each of the five groups.',
      '<b>Q5 (7 points).</b> (a) Is PetPoint a generic or a customized product? Explain. (b) Which process activity is this: “The team meets the vets and writes down what they need”? Explain.') +
    tip('Write “Assumption” when the case does not give a number or a rule.')));

export const shortAnswers = day('Short test key: PetPoint',
  solved('requirements', 'Questions 1–2 · Requirements',
    h('Q1 · 2 points for each clear, different rule') + answer(steps('The system shall generate the report every Sunday at 20:00.', 'For each vet, the report shall show the number of completed visits in that week.', 'For each vet, the report shall show the number of cancelled visits in that week.', 'For each vet, the report shall show the income from paid visits in that week.', 'If a vet had no visits, the report shall show zero for that vet.', 'Only the clinic manager shall be able to open the report.')) +
    h('Q2 · 2 points for each rule, 1 for each metric') + answer(table(['Type', 'Requirement', 'Metric'], [['Product (performance)', 'The app shall show the free hours within 2 seconds in 95% of searches.', 'Search time in seconds'], ['Product (security)', 'The system shall lock an account after 3 wrong passwords in a row.', 'Test accounts locked; target 100% of 20'], ['External', 'The system shall delete the data of a former client within the time set by the privacy law.', 'Records kept too long; target 0']])) +
    p('Assumption: the times, numbers and access rule are not in the case.')),
  solved('sequence', 'Question 3 · Sequence diagram', fig(visit, 'Solid arrows are calls. Dashed arrows are results.') +
    p('<b>Marks:</b> participants 3, order 4, names and parameters 3, call and return arrows 2.') +
    tip('The question says “successfully”, so do not draw alt. Assumption: the system already knows the owner’s ID and phone number.')),
  solved('tests', 'Question 4 · Scaffolding',
    fig(scaffold('BookingMgmtTest\n(driver)', 'BookingMgmt\n(unit)', ['VetCalendarStub', 'SmsServiceStub'], 'RESULTS\nPASSED / FAILED', ['Interface', 'Local data', 'Boundary', 'Independent paths', 'Error handling']), 'Test cases feed the driver. The two stubs replace the real calendar and SMS service.') +
    answer(table(['Group', 'Test', 'Expected result'], [['Interface', 'Send a valid vet, date and hour', 'A visit ID is returned'], ['Local data', 'Book for vet A, then for vet B', 'Each visit keeps its own vet'], ['Boundary', 'The vet has 11 visits, then 12', 'The 12th visit is saved; the 13th is refused'], ['Independent paths', 'Stub says free; stub says busy', 'Visit saved; no visit saved and no message sent'], ['Error handling', 'VetCalendarStub does not answer', 'An error is returned; no visit is saved (assumption)']])) +
    p('<b>Marks:</b> driver 2, unit 1, two stubs 2, results 1, arrows 1, five tests 5.')),
  solved('theory', 'Question 5 · Short theory',
    answer(p('<b>(a) 4 points.</b> Customized, because one clinic ordered the system and controls its requirements.') + p('<b>(b) 3 points.</b> Communication, because the team collects needs from the users.')) +
    h('After marking') + p('The total is 50. Redo the question with the lowest score. These marks are a suggestion, not an official scale.')));
