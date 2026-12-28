import { svg, text, line, box, p, h, list, steps, table, fig, task, answer, tip, lp, code, keys, practice } from './content.mjs';

const flowGrid = svg(650, 222,
  box(14, 33, 61, 30, 'A'), box(98, 33, 61, 30, 'B'), box(182, 33, 61, 30, 'C'), line([[75, 48], [98, 48]], { end: 'open' }), line([[159, 48], [182, 48]], { end: 'open' }), text(128, 23, 'Linear', { bold: true }),
  box(360, 33, 61, 30, 'A'), box(444, 33, 61, 30, 'B'), box(528, 33, 61, 30, 'C'), line([[421, 48], [444, 48]], { end: 'open' }), line([[505, 48], [528, 48]], { end: 'open' }), line([[473, 63], [473, 89], [389, 89], [389, 63]], { end: 'open' }), text(476, 23, 'Iterative', { bold: true }),
  box(14, 143, 112, 33, 'Release 1'), box(166, 143, 112, 33, 'Release 2'), line([[126, 159], [166, 159]], { end: 'open' }), text(145, 197, 'Each release is usable', { size: 12 }), text(145, 133, 'Evolutionary', { bold: true }),
  box(370, 143, 65, 33, 'Plan'), box(483, 122, 100, 33, 'Build UI'), box(483, 180, 100, 33, 'Build API'), line([[435, 157], [456, 157], [456, 138], [483, 138]], { end: 'open' }), line([[435, 163], [456, 163], [456, 196], [483, 196]], { end: 'open' }), text(385, 133, 'Parallel', { bold: true }));
const dot = (x, y, fill = '#fff') => `<circle cx="${x}" cy="${y}" r="9" fill="${fill}" stroke="#1a1f27" stroke-width="1.8"/>`;
const branches = svg(640, 196,
  text(8, 102, 'main', { bold: true, anchor: 'start' }), line([[79, 98], [251, 98]]), line([[269, 98], [441, 98]]), line([[459, 98], [600, 98]], { end: 'fill' }),
  line([[76, 91], [120, 44], [161, 44]]), line([[179, 44], [220, 44], [254, 90]], { end: 'fill' }), line([[76, 105], [120, 152], [281, 152]]), line([[299, 152], [405, 152], [444, 106]], { end: 'fill' }),
  dot(70, 98, '#174a7d'), dot(170, 44), dot(260, 98), dot(290, 152), dot(450, 98, '#174a7d'),
  text(6, 56, 'v1.0.0-baseline', { size: 12, anchor: 'start' }), text(170, 25, 'feature/weekend: 6', { size: 12 }), text(290, 182, 'feature/quiet: 2', { size: 12 }),
  text(290, 82, 'first merge works', { size: 12, anchor: 'start', halo: true }), text(462, 124, 'conflict → 3', { size: 12, anchor: 'start' }), text(462, 82, 'v1.1.0-release', { size: 12, anchor: 'start' }));

export const processMain = [
  lp('method', 'Five activities build the product',
    table(['Activity', 'What it looks like'], [['Communication', 'Ask users about their needs and clarify them.'], ['Planning', 'Estimate effort, set priorities and make the schedule.'], ['Modeling', 'Draw the structure or behaviour before building.'], ['Construction', 'Write the code and test it.'], ['Deployment', 'Release a version, watch it and collect feedback.']]) +
    h('How to answer') + answer(p('“The team draws the statechart of a ticket gate.” → <b>Modeling</b>, because the team describes behaviour before coding.')) +
    p('Name the activity, then give the reason from the sentence. Look at the main purpose of the work, not at one word like “check”.') +
    tip('Unit tests belong to Construction. Asking users for feedback after a release belongs to Deployment.')),
  practice(lp('process-drill', 'Ten questions on activities',
    task('Is each action Communication, Planning, Modeling, Construction or Deployment? Give one reason for each.') +
    (steps('Ask a venue coordinator which fields a visitor must fill in.', 'Estimate how many workdays the export feature takes.', 'Sketch the messages between the desk screen and a printer service.', 'Write the code that counts PDF pages.', 'Run the integration tests before adding a change.', 'Install the approved release in a test venue and collect feedback.', 'Agree with users what a cancelled event should show.', 'Set the order of features for the next cycle.', 'Draw the state transitions of a display controller.', 'Send the stable version to school administrators and watch for problems.')))),
  lp('umbrella', 'Umbrella activities cover the whole project',
    p('The five activities build the product. <b>Umbrella activities</b> [hoạt động bao trùm] continue <b>through the whole project</b>, like an umbrella over all five.') +
    answer(table(['Umbrella activity', 'Plain meaning'], [['Project tracking and control', 'Compare progress with the plan and act if you are late.'], ['Risk management', 'Find what could go wrong and prepare.'], ['Software quality assurance (SQA)', 'Define and do the work that keeps quality high.'], ['Technical reviews', 'Check documents and code to find errors early.'], ['Measurement', 'Collect numbers about the process and the product.'], ['Software configuration management (SCM)', 'Control the effects of change.'], ['Reusability management', 'Decide what can be used again.'], ['Work product preparation', 'Write models, documents, logs and forms.']])) +
    p('<b>Memory line:</b> Track, Risk, Quality, Review, Measure, Change, Reuse, Documents.') +
    p('<b>Example.</b> “Each Friday the team compares finished work with the schedule.” This is project tracking and control. <i>Making</i> the schedule at the start is Planning.') +
    tip('If the question says “five activities”, answer with one of the five. Use an umbrella name only if the question asks for one.') +
    h('Try it') + p('(a) Three people read a design together to find errors. (b) The team lists what to do if a supplier is late. (c) A developer writes a unit test.')),
  lp('taskset', 'A task set: the small jobs in one activity',
    p('A <b>task set</b> [bộ công việc] is the list of small jobs a team does for one activity. A small project needs a short list.') +
    h('Example: Communication for a dental clinic app') +
    answer(steps('List the stakeholders: patient, receptionist, dentist, clinic owner.', 'Invite them to an informal meeting.', 'Ask each one for the functions they need. Patient: book and cancel a visit. Receptionist: see today’s list.', 'Discuss and agree on one final list.', 'Give each item a priority from 1 to 5. Book a visit: 5. Send a birthday message: 1.', 'Note what is still unclear. Can a parent book for a child?')) +
    p('<b>Pattern to remember:</b> who → meet → ask → agree → rank → unclear points.') +
    p('<b>For a large project:</b> interview each stakeholder separately, hold several led meetings, write user scenarios, deliver requirements in parts, and plan how to check the system.') +
    h('Try it') + p('A music school wants a small app to book practice rooms. Write six Communication tasks for this project.')),
  lp('flows', 'Four process flows',
    fig(flowGrid, 'A, B and C are example activities. A flow shows how work is arranged.') +
    table(['Flow', 'Question to ask'], [['Linear', 'Does each activity run once, in order?'], ['Iterative', 'Does the team repeat an activity to improve its result?'], ['Evolutionary', 'Does each cycle produce a more useful version?'], ['Parallel', 'Do some activities run at the same time?']]) +
    p('One project can use several flows. Teams can work in parallel, repeat tasks and release in cycles.')),
  lp('models', 'Four process models: steps to remember',
    table(['Model', 'Steps', 'Watch out'], [['Waterfall', 'Requirements → design → code and unit test → integration and system test → operation and maintenance', 'Late changes send you back and cost a lot.'], ['Prototyping', 'Communication → quick plan → quick design → build a prototype → get feedback → repeat', 'A screen mock-up is usually thrown away. A hardware simulator may be kept.'], ['Incremental', 'Build and deliver one useful part after another: first, middle and final versions', 'Users get useful parts early. Test old parts again after each new part.'], ['Spiral', 'Go round the activities many times. Study the risks in each round.', 'It mixes repeated prototypes with the control of waterfall. Each round gives a more complete version.']]) +
    h('How to choose') + answer(table(['Clue in the case', 'Model'], [['Requirements are clear and will not change', 'Waterfall'], ['Users do not know what they want to see', 'Prototyping'], ['One useful part is needed soon; the rest can wait', 'Incremental'], ['Large project with a serious technical risk', 'Spiral']])) +
    p('<b>Worked example.</b> “A city wants bus tickets on the phone this spring. Monthly passes can come later.” → <b>I would choose</b> incremental delivery <b>because the case says</b> that one part is needed first and the rest can wait.')),
  practice(lp('models-task', 'Practice: choose a process model',
    p('Choose one model for each case. Give one reason from the case. Use this pattern: <b>I would choose … because the case says …</b>') +
    task('1. A tax office has fixed, approved rules that will not change this year.<br>2. A museum wants a children’s guide, but nobody knows what the screens should look like.<br>3. A shop needs online orders next month and can wait for loyalty points.<br>4. A rail company will spend three years on a new control system. It is not sure that the main sensor technology will work.') +
    p('<b>Words in these cases:</b> approved [đã được duyệt] · loyalty points [điểm thưởng] · sensor [cảm biến]') +
    tip('Do not answer with a general advantage only. Point to words in the case.'))),
  lp('agile', 'Scrum terms',
    table(['Scrum term', 'Meaning'], [['Product Owner', 'Decides what is most valuable and orders the Product Backlog.'], ['Scrum Master', 'Makes sure the team follows Scrum and removes obstacles. Not a project manager.'], ['Development team', 'Organises its own work. At most 7 people.'], ['Sprint', 'One development cycle, usually 2–4 weeks.'], ['Product Backlog', 'The ordered to-do list for the product.'], ['Sprint Backlog', 'The work chosen for this sprint.'], ['Increment', 'The finished, usable result of a sprint.'], ['Daily Scrum', 'A short daily meeting to check progress and plan the day.'], ['Velocity [tốc độ của nhóm]', 'An <b>estimate</b> of how much backlog work the team can finish in one sprint.']]) +
    p('<b>One sprint:</b> plan the work → build it, with a Daily Scrum each day → review the result → improve the way of working.') +
    tip('Velocity is an estimate, not a target set by a manager.') +
    h('Try it') + p('A team finished 18, 22 and 20 points in its last three sprints. The backlog has 60 points left. What velocity can it use, and about how many sprints does it need?')),
  lp('xp', 'XP and DevOps',
    p('<b>XP</b> has four activities: planning → design → coding → testing. Planning uses <b>user stories</b> [mô tả nhu cầu ngắn]. Design uses CRC cards (class, responsibility, collaborator).') +
    table(['Ten XP practices', 'Meaning'], [['Incremental planning', 'Choose stories by priority and time.'], ['Small releases', 'Release a small useful part often.'], ['Simple design', 'Design only for today’s needs.'], ['Test-first development', 'Write the test before the code.'], ['Refactoring', 'Clean the code without changing what it does.'], ['Pair programming', 'Two people work together and check each other.'], ['Collective ownership', 'Anyone may change any code.'], ['Continuous integration', 'Add finished work at once. All unit tests must pass.'], ['Sustainable pace', 'Avoid long overtime.'], ['On-site customer', 'A user representative works with the team.']]) +
    p('<b>DevOps loop:</b> plan → code → build → test → integrate → deploy → operate → monitor → plan again.') +
    tip('One difference: Scrum organises the work. XP says how to write the code. DevOps joins development and operations.') +
    h('Try it') + p('Name the XP practice: (a) Lan and Tuan share one screen. (b) A teacher works with the team every day. (c) A long method is split into three short ones; the results stay the same.')),
  lp('product', 'Generic or customized product?',
    table(['Type', 'Who owns the specification?', 'Example'], [['<b>Generic</b> [bán cho nhiều khách]', 'The developer decides what it does and when it changes.', 'A drawing app sold to anyone'], ['<b>Customized</b> [làm theo đặt hàng]', 'One customer orders it and decides what it does.', 'Traffic control software for one city']]) +
    h('Worked example') + task('A print shop orders a quote calculator for its own staff. The shop decides the rules. What type of product is it? Explain.') +
    answer(p('It is a <b>customized</b> product, because one print shop ordered it and decides its requirements.')) +
    p('Do not count the users or the installations. Ask who controls the specification.') +
    p('<b>Device software:</b> the lecture lists embedded control systems [hệ thống điều khiển nhúng] as customized. Give the reason: “One machine company ordered it and owns the specification.” If the developer owns the specification and sells the same software to many companies, it is generic.') +
    h('Try it') + p('Name the type and give a reason. (a) A company sells one timetable app to many schools and decides its features. (b) A hospital orders a system that follows its own rules. (c) One lift maker orders the control software for its lifts.')),
  lp('myths', 'Diversity, heterogeneity and software myths',
    p('<b>Diversity</b> [đa dạng]: one product must run on different hardware and operating systems. Example: a payment app on old phones, new phones and shop terminals.') +
    p('<b>Heterogeneity</b> [không đồng nhất]: different systems must work together. Example: a new shop app connects to an old stock system and two payment services.') +
    table(['Myth [hiểu lầm]', 'A short answer'], [['More developers always make a late project faster.', 'New people need training and more communication.'], ['If we buy software, we need no engineers.', 'We must still check, connect and maintain it.'], ['Agile means no plan.', 'Agile teams plan often, in small steps.'], ['Vague requirements are fine because software is easy to change.', 'Late changes can cost a lot.'], ['Microservices solve every scaling problem.', 'They also add communication and maintenance work.'], ['Passing unit tests means the system is secure.', 'Unit tests check small parts. They do not prove security.'], ['AI writes the code, so we need not understand it.', 'The team is still responsible for correct and safe code.']]) +
    p('<b>Software</b> = programs + data structures + documents. <b>Software engineering</b> is a systematic, disciplined and measurable way to build, operate and maintain software. Its layers, from bottom to top: quality focus → process → methods → tools.')),
  lp('quality', 'Software quality and its cost',
    table(['McCall group', 'Question', 'Factors'], [['Operation', 'Does it work well when we use it?', 'Correctness, reliability, usability, integrity, efficiency'], ['Revision', 'Can we fix or change it?', 'Maintainability, flexibility, testability'], ['Transition', 'Can we move it to a new setting?', 'Portability, reusability, interoperability']]) +
    h('Three kinds of cost') + table(['Cost', 'What belongs here'], [['Prevention [phòng ngừa]', 'Planning, training and <b>test planning</b>'], ['Appraisal [đánh giá]', 'Reviews, testing and <b>debugging</b>'], ['Failure [hỏng]', 'Costs that would disappear if no errors appeared before shipping']]) +
    p('Some books split failure cost into internal (before release) and external (after release).') +
    p('A <b>bug</b> is a coding mistake. A <b>flaw</b> [lỗi thiết kế] is a design mistake. <b>SQA</b> covers standards, reviews and audits, testing, defect analysis, change control, training, suppliers, security, safety and risk.') +
    h('Try it') + p('Name the cost: (a) a course on safe coding; (b) writing the test plan; (c) running tests and debugging; (d) paying customers back after a crash.')),
  lp('goodenough', '“Good enough” software',
    p('<b>“Good enough” software</b> [phần mềm đủ tốt] does its main jobs well but has known bugs in less important features. Perfect software costs too much and arrives too late. Very poor software does not sell.') +
    tip('Be careful. Known bugs can damage a company’s reputation. In medical, aircraft or car software they can be dangerous, and even illegal.') +
    h('How critical is it?') + p('Give a number from 1 (a bug is annoying) to 5 (a bug can kill). Always give the reason.') +
    answer(table(['Application', 'Critical (1–5)', 'Reason'], [['Photo filter app', '1', 'A bug is annoying, not dangerous.'], ['Online shop', '3', 'A bug can lose money.'], ['Insulin pump', '5', 'A bug can kill.']])) +
    h('Try it') + p('Give a number and a reason: (a) a quiz game; (b) the brakes of a train; (c) a payroll system for 300 workers. For which one is “good enough” acceptable?')),
  lp('scm', 'Software configuration management (SCM)',
    p('SCM has four jobs: <b>identify</b> change, <b>control</b> change, <b>make sure</b> that change is done properly, and <b>report</b> change.') +
    p('<b>Software configuration</b> [cấu hình phần mềm]: all information made during the project. It has three parts: programs, documents that describe them, and data. One controlled item is a <b>software configuration item (SCI)</b> [mục cấu hình], such as a design, a source file or a test plan.') +
    p('<b>Five layers around the SCIs, inside to outside:</b> identification → change control → version control → configuration auditing → reporting. Some books call reporting “status accounting”.') +
    h('The repository answers questions') + table(['Feature of the repository [kho lưu trữ]', 'What it answers'], [['Versioning', 'Which version is this?'], ['Dependency tracking and change management', 'What else does this change affect?'], ['Requirements tracing', 'Which requirement does this item serve?'], ['Configuration management', 'Which versions belong to this release?'], ['Audit trail', 'Who changed what, when and why?']]) +
    p('<b>Four elements of an SCM system:</b> component (tools that store items), process (procedures), construction (tools that build the right version), human (how the team uses them).') +
    p('<b>Continuous integration (CI)</b> [tích hợp liên tục]: keep variants few, integrate small changes early and often, then build and test automatically. Benefits: faster feedback, better quality, lower risk and better reporting.')),
  lp('scm-change', 'Baselines and change requests',
    h('Worked example: when does a design become a baseline?') +
    answer(p('The team writes a design. Before review, anyone on the team may change it quickly. A technical review finds two errors. They are fixed and the design is approved. <b>Now it is a baseline</b> [mốc đã được duyệt]. From now on, each change needs a formal request, a check and approval.')) +
    h('What happens to a change request?') + steps('A user asks for a change. The developer evaluates it.', '<b>Denied:</b> tell the user and stop. <b>Accepted:</b> put it in the queue and assign people.', '<b>Check out</b> [lấy ra để sửa] the items. Make the change. Review it.', '<b>Check in</b> [đưa lại vào kho] the changed items.', 'Set a baseline for testing. Test.', 'Rebuild, review all changes, and release the new version.') +
    tip('Not every saved version is a baseline. A baseline is approved.') +
    h('Try it') + p('(a) Lan changes a design one hour before its review. Does she need a formal request? (b) She changes it again after approval. What must happen first? (c) A manager asks who changed the price rule, and why. Which repository feature helps?')),
  lp('scm-merge', 'Worked example: two branches change one setting',
    p('A cinema kiosk sells at most 4 tickets per customer. The limit is in a settings file, not in the code: <code>{ "maxTickets": 4, "openHour": 8 }</code>') +
    fig(branches, 'Both branches start from the same baseline and change the same line.') +
    table(['Step', 'What the team does'], [['1', 'Commit the approved file. Tag it v1.0.0-baseline.'], ['2', 'An makes the <b>branch</b> [nhánh] feature/weekend and sets the limit to 6.'], ['3', 'Binh starts from the same main, makes feature/quiet and sets it to 2.'], ['4', '<b>Merge</b> [gộp] An’s branch into main. It works.'], ['5', 'Merge Binh’s branch. Git stops: a <b>merge conflict</b> [xung đột khi gộp].'], ['6', 'The team chooses 3, saves the file and runs all tests.'], ['7', 'Commit the merge. Tag it v1.1.0-release.']]) +
    code(`<<<<<<< HEAD
  "maxTickets": 6,
=======
  "maxTickets": 2,
>>>>>>> feature/quiet`) +
    p('The top part is already in main. The bottom part is coming in. Choose the value and delete the three marker lines. <b>Git finds the conflict. People decide the answer.</b>')),
  practice(lp('scm-task', 'Practice: explain the settings file and the tags',
    p('Answer in one or two sentences. Use the cinema kiosk example.') +
    task('1. Why do we keep settings outside the code?<br>2. Why do we run the unit tests after we resolve a conflict?<br>3. Why do we tag a release?<br>4. Two branches change <i>different</i> files. Will Git report a conflict? What must the team still do?') +
    p('<b>Words:</b> setting [giá trị cài đặt] · resolve [giải quyết] · tag [nhãn phiên bản]') +
    tip('Start each answer with the reason: “Because …”.'))),
];

export const processKeys = [
  lp('s-process-drill', 'Key: ten questions on activities',
    answer(table(['Item', 'Activity', 'Reason'], [['1', 'Communication', 'Collect needs from a user.'], ['2', 'Planning', 'Estimate effort.'], ['3', 'Modeling', 'Draw interactions before coding.'], ['4', 'Construction', 'Write code.'], ['5', 'Construction', 'Test while building.'], ['6', 'Deployment', 'Install and learn from real use.'], ['7', 'Communication', 'Clarify a need with users.'], ['8', 'Planning', 'Set priorities.'], ['9', 'Modeling', 'Draw states.'], ['10', 'Deployment', 'Release and watch.']])) +
    p('An activity can include several tasks. Each item here has one main purpose.')),
  lp('s-umbrella', 'Suggested solutions: umbrella activities and task sets',
    keys(['d6-umbrella', 'Umbrella or one of the five?', p('(a) Technical review. (b) Risk management. (c) Construction: this is one of the five, not an umbrella activity.')],
      ['d6-taskset', 'Music school', steps('List the stakeholders: student, teacher, receptionist, school owner.', 'Invite them to an informal meeting.', 'Ask each one for functions. Student: book a room. Receptionist: see all bookings.', 'Agree on one final list.', 'Rank it: book a room 5, choose a room colour 1.', 'Note unclear points: how long can one booking be?')])),
  lp('s-models-task', 'Suggested solution: choose a process model',
    answer(steps('<b>I would choose waterfall because the case says</b> the rules are fixed and approved. The requirements are clear and stable.', '<b>I would choose prototyping because the case says</b> nobody knows what the screens should look like. Users must see something before they can decide.', '<b>I would choose incremental delivery because the case says</b> online orders are needed next month and loyalty points can wait.', '<b>I would choose spiral because the case says</b> the project is long and the sensor technology may not work. A major risk must be studied in each round.')) +
    p('Another model can be correct if your reason fits the case.')),
  lp('s-agile', 'Suggested solutions: Scrum, XP and product type',
    keys(['d6-agile', 'Velocity', p('(18 + 22 + 20) ÷ 3 = 20 points per sprint. 60 ÷ 20 = about 3 sprints. It is an estimate, so it can change.')],
      ['d6-xp', 'XP practices', p('(a) Pair programming. (b) On-site customer. (c) Refactoring.')],
      ['d6-product', 'Product type', p('(a) Generic, because the company decides the features and sells to many schools. (b) Customized, because the hospital orders it and sets the rules. (c) Customized, because one lift maker orders it and owns the specification.')])),
  lp('s-quality', 'Suggested solutions: quality',
    keys(['d6-quality', 'Kinds of cost', p('(a) Prevention. (b) Prevention: test planning. (c) Appraisal. (d) Failure.')],
      ['d6-goodenough', 'How critical?', p('(a) 1: a bug is annoying. (b) 5: a bug can kill. (c) 3: wrong pay hurts people and costs money, but it can be corrected. “Good enough” is acceptable only for the quiz game. The numbers can differ by one if your reason is clear.')])),
  lp('s-scm-task', 'Suggested solutions: SCM',
    keys(['d6-scm-change', 'Baselines', p('(a) No. The design is not a baseline yet. (b) She needs a formal change request, a check and approval. (c) The audit trail.')],
      ['d6-scm-task', 'Settings, tests and tags', steps('The team can change a value without changing and recompiling the program. Each change to the file is also recorded.', 'A person edited the file by hand, so it may now be wrong. The tests check that the old behaviour still works.', 'The tag names one exact version. The team can see what was released and go back to it.', 'Normally no, because no line was changed twice. Run the tests anyway: the two changes may still not work together.')])),
];
