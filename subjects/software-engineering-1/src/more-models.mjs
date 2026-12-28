// Extra lessons for use cases, statecharts, requirements and classes.
import { svg, text, actor, boundary, uc, assoc, dep, line, box, startDot, state, trans, cls, p, h, list, steps, table, fig, task, answer, tip, lp, keys, practice } from './content.mjs';

/* ---------- use cases ---------- */
const carPark = svg(640, 190,
  boundary(120, 6, 400, 178, 'Car park system'),
  actor(52, 48, 'Driver'), actor(590, 78, 'Staff'),
  uc(240, 70, 'Exit car park', { rx: 82 }), uc(396, 142, 'Replace lost ticket', { rx: 90 }),
  assoc(72, 72, 240, 70, 82), assoc(570, 110, 396, 142, 90),
  dep([396, 142], [240, 70], 'extend', { r1: [90, 27], r2: [82, 27], lx: 338, ly: 104 }));

export const useFields = lp('fields', 'The use-case table: seven core fields',
  p('Write these seven fields in this order. This is the order of the lecture template.') +
  table(['Field', 'What to write'], [
    ['1. Use case', 'A clear verb and an object: <b>Reserve rehearsal</b>.'],
    ['2. Primary actor', 'The role that wants the result.'],
    ['3. Goal in context [mục tiêu]', 'The result the primary actor wants. Start with “To …”.'],
    ['4. Preconditions', 'What is already true before the start.'],
    ['5. Trigger', 'The event that starts the use case.'],
    ['6. Scenario', 'Numbered steps of the normal path: user action, then system response.'],
    ['7. Exceptions', 'Step number, problem and what the system does.']]) +
  p('<b>Extra fields in the template:</b> Iteration, Priority, When available, Frequency of use, Channel to actor, Secondary actors, Channels to secondary actors, Open issues. Use one only when it helps. <b>Secondary actors</b> is the most useful: it names an outside system that helps, such as a payment service.') +
  h('How to find exceptions') + p('The normal path is the <b>primary scenario</b>. Another choice or an error path is a <b>secondary scenario</b>. For each step ask:') +
  list('Can the actor do something else here?', 'Can something go wrong here?', 'Can something else happen here, such as an alarm?') +
  tip('Postconditions is common in other books, but it is not in the lecture template. You may add it as an extra row. Do not use it instead of Goal in context.'));

export const useRules = lp('rules', 'Draw only the arrows the case needs',
  p('<b>Exam rule.</b> Do not draw every check as an oval. Use «include» for a check only when two or more use cases share it. Never connect it to the human actor as a goal. If only one use case needs the check, write it as a step in the table. Each oval should be a complete story, not one small computing task.') +
  h('«extend» can also show a problem case') + p('Ask what can go wrong. A small problem stays in the Exceptions field. If handling it takes several steps, give it its own use case.') +
  fig(carPark, 'The arrow goes from the special case back to the normal use case.') +
  p('If the driver loses the ticket, staff check the car and take a payment. In the table for Exit car park, write: “The ticket is lost: see use case <b>Replace lost ticket</b>.”') +
  h('One person can be two actors') + p('A librarian who borrows a book acts as <b>Member</b>. When the same person adds a new book, the actor is <b>Librarian</b>. Draw the role, not the person.'));

export const useRulesTask = practice(lp('rules-task', 'Practice: include, extend or a step?',
  task('SkateHire lets a visitor rent skates or rent a helmet. Both always need the visitor to pay a deposit. Before skates are rented, the system checks if the size is in stock. When a visitor returns skates, staff record the return. If the skates are damaged, staff take photos, choose a repair fee and print a receipt. The shop manager sometimes rents skates too.',
    '1. Which behaviour should be an «include»? Give the arrows.<br>2. Which behaviour can be an «extend»? Give the arrow.<br>3. Which check should stay as a step in a table?<br>4. Which actor do you draw when the manager rents skates?') +
  p('<b>Words in this case:</b> deposit [tiền đặt cọc] · damaged [bị hỏng] · receipt [biên nhận]') +
  tip('Write one reason for each answer. The reason is worth more than the arrow.')));
export const useRulesKey = lp('s-rules-task', 'Suggested solution: include, extend or a step?',
  answer(steps('Pay deposit. Rent skates «include» → Pay deposit, and Rent helmet «include» → Pay deposit. Two use cases share it.',
    'Record damage. Record damage «extend» → Record return. It takes several steps and happens only when the skates are damaged.',
    'The size check. Only Rent skates needs it, so write it as a step in that table.',
    'Visitor. In that story the manager plays the role of a visitor.')) +
  p('The boundary is named SkateHire. Visitor and Staff stand outside it.'));

/* ---------- statechart ---------- */
const coffee = svg(690, 300, startDot(75, 60), trans([[75, 69], [75, 110]]),
  state(10, 110, 130, 'Idle', ['do: display “Ready”']),
  `<rect x="250" y="40" width="425" height="150" rx="15" fill="#fff" stroke="#1a1f27" stroke-width="1.7"/>`,
  text(462, 61, 'Making Coffee', { bold: true, size: 13.5 }), line([[250, 70], [675, 70]]),
  startDot(272, 125), trans([[281, 125], [305, 125]]),
  state(305, 95, 140, 'Heating', ['do: heat water']), state(520, 95, 140, 'Pouring', ['do: fill cup']),
  trans([[445, 122], [520, 122]], 'Water hot', 482, 114), trans([[140, 125], [250, 125]], 'Start pressed', 195, 117),
  trans([[590, 95], [590, 20], [110, 20], [110, 110]], 'Cup full', 350, 14),
  trans([[300, 190], [300, 225], [75, 225], [75, 164]], 'Cancel pressed', 188, 218),
  trans([[540, 190], [540, 232]], 'Fault detected', 548, 215, 'start'), state(465, 232, 150, 'Out of Order', ['do: display error']),
  trans([[465, 262], [40, 262], [40, 164]], 'Reset pressed', 260, 255));
export const composite = lp('composite', 'A state that contains smaller states',
  p('A <b>composite state</b> [trạng thái chứa trạng thái con] helps when the same event can happen in several states. Draw one big state around them. One arrow from the <b>big border</b> works for every state inside.') +
  fig(coffee, 'Coffee machine. The user can cancel at any time while it is working. A fault stops it until someone resets it.') +
  list('Making Coffee contains Heating and Pouring. It has its own start dot, which points to Heating.', 'Cancel pressed and Fault detected start at the big border, so they work in both small states.', 'Without the big state you need four arrows: two events × two states. With it you need two.') +
  h('Try it') + p('A washing machine has the states Filling, Washing and Spinning. The event Door forced open leads from each of them to Alarm. How many arrows do you draw without a composite state, and how many with one?') +
  tip('This is optional in an answer. Separate arrows are also correct.'));
export const compositeKey = lp('s-composite', 'Suggested solution: composite state',
  answer(p('Without a composite state: three arrows, one from each state to Alarm. With a composite state, for example <b>Running</b>: one arrow from its border to Alarm.') + p('Inside Running, draw a start dot that points to Filling, then Filling → Washing → Spinning.')));

/* ---------- requirements ---------- */
export const stakeholders = lp('stakeholders', 'Stakeholders are not always actors',
  p('A <b>stakeholder</b> [bên liên quan] is any person or organisation affected by the system. An <b>actor</b> exchanges information with the system. List stakeholders first, then ask what each one needs.') +
  answer(table(['Stakeholder in a laundry app', 'Need', 'Priority', 'Actor?'], [
    ['Student', 'Reserve a machine', '5', 'Yes'], ['Technician', 'See broken machines', '4', 'Yes'],
    ['Building owner', 'Lower water costs', '2', 'No, if the owner never uses the app']])) +
  p('Priority 5 is the highest and 1 is the lowest.') +
  h('Four types of stakeholder') + table(['Type', 'Example: a parking app'], [['End user', 'Driver'], ['System manager', 'IT staff who run it'], ['System owner', 'The car park company'], ['External stakeholder', 'The city traffic office']]) +
  h('Try it') + p('A school orders a lunch-order app. Name one stakeholder of each type. Which of them is not an actor?'));

export const reqKinds = lp('req-kinds', 'Three kinds of requirement',
  table(['Kind', 'What it says', 'Example'], [
    ['Functional', 'What the system does, or must not do', 'The system shall send a receipt after payment.'],
    ['Non-functional (NFR)', 'How well it works, or which limit it follows', 'The system shall show the receipt within 2 seconds in 95% of cases.'],
    ['Domain [lĩnh vực]', 'A limit from the field where the system works', 'A medicine app must follow the rules for safe doses.']]) +
  tip('<b>“Shall not” can be functional.</b> “The system shall not accept two bookings for the same space” describes behaviour.') +
  h('Seven requirements tasks') + table(['Task', 'Plain question'], [
    ['Inception [khởi đầu]', 'What is the problem? Who is involved?'], ['Elicitation [thu thập]', 'What do people need?'], ['Elaboration [làm rõ]', 'What are the details?'], ['Negotiation [thương lượng]', 'What do we do if needs conflict?'], ['Specification [đặc tả]', 'How do we write it down?'], ['Validation [thẩm định]', 'Is it clear, correct and testable?'], ['Management [quản lý]', 'How do we follow changes?']]) +
  p('<b>Check one requirement:</b> Is it clear? Where did it come from? Does it have a number? Can we test it? Does it conflict with another rule?'));

export const sortTask = practice(lp('sort-task', 'Practice: sort eight requirements',
  p('A car-park app has these requirements. Write <b>F</b> (functional) or <b>NFR</b>. For each NFR, add the type: Product, Organizational or External.') +
  table(['#', 'Requirement'], [
    ['1', 'The app shall let a driver reserve a parking space.'], ['2', 'The app shall show free spaces within 2 seconds in 95% of searches.'], ['3', 'The system shall not accept two bookings for the same space and time.'],
    ['4', 'Staff shall log in with the company ID card.'], ['5', 'The system shall delete number-plate data within the time set by the privacy law.'], ['6', 'The system shall send a receipt after payment.'],
    ['7', 'If the camera sends an unreadable image, the system shall keep running. Target: 0 crashes in 100 tests.'], ['8', 'The team shall write the app in Java because the company requires it.']]) +
  p('<b>Words:</b> number plate [biển số xe] · unreadable [không đọc được] · receipt [biên nhận]') +
  tip('Ask two questions. Does it describe behaviour or quality? If it is a limit, where does the limit come from?')));
export const sortKey = lp('s-sort-task', 'Suggested solution: sort eight requirements',
  answer(table(['#', 'Answer', 'Reason'], [['1', 'F', 'It is a service.'], ['2', 'NFR: Product, performance', 'It limits the time.'], ['3', 'F', 'It describes behaviour, even with “shall not”.'], ['4', 'NFR: Organizational', 'The company chose this rule.'], ['5', 'NFR: External', 'The law sets the limit.'], ['6', 'F', 'It is a service.'], ['7', 'NFR: Product, robustness', 'It is about working after bad input.'], ['8', 'NFR: Organizational, development', 'It limits how the team works.']])) +
  keys(['d5-stakeholders', 'School lunch app', p('End user: pupil. System manager: school IT staff. System owner: the school. External stakeholder: the food safety office. The food safety office is not an actor if it never uses the app.')]));

export const nfrGroups = lp('nfr-groups', 'NFR types and hidden NFRs',
  table(['Type', 'Groups', 'Clue'], [['Product', 'Usability; efficiency (performance and space); dependability; security', 'How the software behaves'], ['Organizational', 'Environmental; operational; development', 'How the organisation works or builds software'], ['External', 'Regulatory; ethical; legislative (accounting, safety/security)', 'Rules from outside']]) +
  p('<b>Security can appear in two places.</b> “Lock the account after 3 wrong passwords” is Product. “Protect personal data as the law requires” is External. Say where the rule comes from.') +
  h('Explicit or implicit?') + p('<b>Explicit</b> [nêu rõ]: the case gives you the clue. <b>Implicit</b> [ngầm hiểu]: the case does not say it, but the system still needs it.') +
  task('A concert website sells tickets in three countries. At 09:00, 20,000 fans arrive in one minute. By 10:00, only 200 remain.') +
  table(['NFR', 'Kind', 'Why?'], [['Scalability [khả năng mở rộng]', 'Explicit', 'It must work for many users.'], ['Elasticity [khả năng co giãn]', 'Explicit', 'It must handle a sudden peak, then use fewer resources.'], ['Internationalization', 'Explicit', 'It needs different languages and currencies.'], ['Security', 'Implicit', 'Fans pay online, so their data must be protected.'], ['Availability', 'Implicit', 'The site must open when sales start.'], ['Reliability', 'Implicit', 'A paid order must not be lost.']]));

export const nfrFive = lp('nfr-five', 'Five qualities worth practising',
  p('These are Product NFRs for a museum tour portal. An unmeasurable or unrelated NFR risks earning no credit. For each one, state a <b>product-specific metric, a target with units, and the conditions</b>. Label invented targets as assumptions.') +
  answer(table(['Quality', 'Requirement', 'Metric and target'], [
    ['Performance [hiệu năng]', 'With 40 concurrent users, at least 95% of searches shall return results within 1.5 seconds.', 'Percentage of searches meeting the time limit'],
    ['Security [bảo mật]', 'The portal shall lock a staff account after 3 wrong passwords in a row.', 'Test accounts locked: 100% of 20'],
    ['Reliability [độ tin cậy]', 'The portal shall save at least 99.9% of check-ins sent by working scanners during opening hours.', 'Saved check-ins divided by sent check-ins'],
    ['Availability [tính sẵn sàng]', 'From 08:00 to 18:00 on opening days, the portal shall have at most 10 minutes of downtime per month.', 'Minutes unavailable during opening hours'],
    ['Robustness [khả năng chịu lỗi]', 'If a scanner sends an unknown tour ID, the portal shall show an error and keep running.', 'Crashes in 100 invalid scans: 0']])) +
  h('How to tell them apart') + list('<b>Availability:</b> can people use it when they need it?', '<b>Reliability:</b> does it do the job correctly each time?', '<b>Robustness:</b> does it keep working after bad input?', '<b>Security:</b> does it keep the wrong people out?') +
  tip('The same outage can test two qualities. Reliability measures how often the intended operation succeeds. Robustness measures how the product handles the fault and recovers, even if the operation fails. Targets here are assumptions.'));

export const nfrTask = practice(lp('nfr-task', 'Practice: write five measured NFRs',
  task('ClearAir measures the air in 30 classrooms. Every minute, a sensor in each room sends a CO₂ value to a server. Teachers open a page to see the value for their own room. If the air is bad, the page shows “Open the windows”. The school is open from 07:00 to 17:00.',
    'Write one Product requirement for each quality: performance, security, reliability, availability and robustness. Give each one a metric and a target.',
    'Then underline the one quality that the case gives a direct clue for.') +
  h('Hints') + list('What if some values are lost?', 'What if a teacher opens the page of another room?', 'What if a sensor sends an impossible value?')));
export const nfrKey = lp('s-nfr-task', 'Suggested solution: five NFRs for ClearAir',
  answer(table(['Quality', 'Requirement', 'Metric and target'], [
    ['Performance', 'With 30 teachers online, the page shall show the current value within 2 seconds.', 'Page openings that finish in time: at least 95% of 200'],
    ['Security', 'The system shall show the values of a room only to teachers of that room.', 'Successful views by other teachers in 50 attempts: 0'],
    ['Reliability', 'The server shall store the values that working sensors send.', 'Stored values ÷ sent values: at least 99.9%'],
    ['Availability', 'The page shall be available from 07:00 to 17:00 on school days.', 'Downtime in these hours: at most 10 minutes per month'],
    ['Robustness', 'If a sensor sends an impossible value, such as −5, the server shall ignore it, show “sensor error” and keep running.', 'Crashes in 100 tests with impossible values: 0']])) +
  p('The direct clue is availability: the opening hours are in the case. All numbers except the opening hours are assumptions.'));

/* ---------- classes ---------- */
const dashed = svg(640, 176,
  text(80, 20, '«interface»', { size: 12 }), box(10, 28, 140, 36, 'PaymentMethod'), box(10, 126, 140, 36, 'CardPayment'),
  line([[80, 126], [80, 64]], { dash: true, end: 'tri' }), text(96, 100, 'realization', { anchor: 'start' }),
  box(300, 76, 130, 36, 'ReportPrinter'), box(505, 76, 130, 36, 'MonthlyReport'),
  line([[430, 94], [505, 94]], { dash: true, end: 'open' }), text(467, 84, 'uses'));
export const classKinds = lp('class-kinds', 'What can be a class?',
  p('Seven kinds of thing in a case can become an analysis class. The example is a city library.') +
  answer(table(['Category', 'Library example'], [['External entity [thực thể bên ngoài]', 'PaymentService'], ['Thing [vật hoặc thông tin]', 'LoanReceipt'], ['Occurrence or event [sự kiện]', 'BookReturn'], ['Role [vai trò]', 'Librarian'], ['Organizational unit [đơn vị tổ chức]', 'ChildrenDepartment'], ['Place [địa điểm]', 'ReadingRoom'], ['Structure [cấu trúc]', 'SelfServiceKiosk']])) +
  p('Underline nouns, merge synonyms and sort candidates by kind. Ask whether the system retains information about each candidate, whether it provides needed services, whether it has several attributes of its own, whether instances share those attributes and operations, and whether it supplies or consumes essential information. Verbs help identify operations and relationships.') +
  p('For example, keep Kiosk because it has a location, status and work to do. Treat a kiosk serial number as an attribute, not a separate class.') +
  p('<b>Four kinds of operation:</b> change data, calculate, ask about a state, watch for an event.') +
  tip('Do not make many classes for people and forget the devices. Keep the main device or server, leave out buttons and database connections, and use at most ten classes.') +
  h('Try it') + p('Name the category of each class: Borrower, LateFeeNotice, BookReservation, MainBranch.'));
export const classLines = lp('class-lines', 'Two dashed lines to recognise',
  fig(dashed, 'Left: a dashed line with a hollow triangle. Right: a dashed line with an open arrow.') +
  table(['Name', 'Drawing', 'Read it as'], [['Realization [hiện thực hóa]', 'Dashed line, hollow triangle at the interface', 'CardPayment does what PaymentMethod promises.'], ['Dependency [phụ thuộc]', 'Dashed line, open arrow at the thing that is used', 'ReportPrinter uses MonthlyReport.']]) +
  p('An <b>interface</b> is a list of operations without the code. It is not a user screen. Write «interface» above its name.') +
  p('Compare the lines. <b>Solid</b> line + triangle: generalization (is a kind of). <b>Dashed</b> line + triangle: realization (keeps a promise).') +
  tip('Association, aggregation and generalization are enough for most analysis models. Learn to recognise the two dashed lines.') +
  h('Try it') + p('Choose the line. (a) EmailSender does what MessageSender, an interface, promises. (b) ElectricCar is a kind of Car. (c) InvoicePage uses TaxTable for one calculation.'));
export const classKindsKey = lp('s-class-kinds', 'Suggested solutions: categories and lines',
  keys(['d5-class-kinds', 'Categories', p('Borrower: role, or external entity. LateFeeNotice: thing. BookReservation: occurrence. MainBranch: place. It can be an organizational unit if you mean the team, not the building.')],
    ['d5-class-lines', 'Lines', p('(a) Realization: dashed line, triangle at MessageSender. (b) Generalization: solid line, triangle at Car. (c) Dependency: dashed line, open arrow at TaxTable.')]));

export const modelParts = lp('model-parts', 'Three parts of an analysis model',
  p('An <b>analysis model</b> [mô hình phân tích] is a picture of the requirements at one point in time. It can change. It connects the description of the system to the design.') +
  table(['Part', 'Question it answers', 'Diagrams'], [['Scenario-based', 'How do users work with the system?', 'Use case, activity'], ['Class-based', 'What things does the system know about?', 'Class'], ['Behavioral', 'How does it react to events?', 'Statechart, sequence']]) +
  h('Two levels of a function') + p('<b>User-observable functionality</b> is what the user sees, such as the final price. A <b>class operation</b> is the work inside, such as calculatePrice(). An activity diagram can show the steps inside one operation.') +
  h('Four modeling principles') + list('Know why you need each model.', 'Make no more models than you need.', 'Keep each model simple.', 'Make it easy to change.') +
  tip('Use the same names in all your diagrams. If a class has reserveRoom(), do not call it bookRoom() in the sequence diagram.') +
  h('Try it') + p('Which part of the model answers each question? (a) What happens in the lift when the door sensor fails? (b) How many rooms can one hotel have? (c) How does a guest check in?'));
export const modelPartsKey = lp('s-model-parts', 'Suggested solution: parts of a model',
  answer(p('(a) Behavioral: a statechart of the lift. (b) Class-based: read the multiplicity. (c) Scenario-based: a use case with a table or an activity diagram.')));
