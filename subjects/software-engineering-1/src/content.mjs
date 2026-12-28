import { svg, text, actor, ext, boundary, uc, assoc, dep, seq, startDot, endDot, flow, act, dia, bar, state, trans, cls, card, line, box } from './uml.mjs';

const en = s => `<span lang="en">${s}</span>`;
const p = s => `<p>${s}</p>`;
const h = s => `<h2>${s}</h2>`;
const list = (...items) => `<ul>${items.map(s => `<li>${s}</li>`).join('')}</ul>`;
const steps = (...items) => `<ol>${items.map(s => `<li>${s}</li>`).join('')}</ol>`;
const table = (headers, rows) => `<table><thead><tr>${headers.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(s => `<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const fig = (shape, caption) => `<figure>${shape}<figcaption>${caption}</figcaption></figure>`;
const panel = (kind, content) => `<div class="${kind}" lang="en">${content}</div>`;
const task = (...paragraphs) => panel('problem', paragraphs.map(p).join(''));
const answer = content => panel('solution', content);
const code = s => `<pre>${s.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre>`;
// One key page for several short questions: [page key, label, answer html]
const keys = (...rows) => rows.map(([id, label, body]) => `<h2><a href="#${id}">${label}</a></h2>${answer(body)}`).join('');
const practice = q => ({ ...q, kind: 'practice' });
const tip = s => `<aside>${s}</aside>`;
const lp = (id, title, body) => ({ id, title, body });
const day = (title, ...pages) => ({ title, pages });
export { svg, text, actor, ext, boundary, uc, assoc, dep, seq, startDot, endDot, flow, act, dia, bar, state, trans, cls, card, line, box, en, p, h, list, steps, table, fig, task, answer, tip, lp, day, code, keys, practice };

const clay = svg(650, 469,
  boundary(132, 9, 391, 452, 'ClayCircle'),
  uc(222, 77, 'Reserve a wheel', { rx: 76 }), uc(222, 175, 'Cancel reservation', { rx: 76 }),
  uc(430, 135, 'Check membership', { rx: 76 }), uc(430, 65, 'Join waiting list', { rx: 72 }),
  uc(222, 263, 'View reservation', { rx: 76 }), uc(228, 346, 'Block wheel for service', { rx: 84 }), uc(228, 420, 'Reopen serviced wheel', { rx: 84 }),
  actor(60, 148, 'Member'), line([[74,170],[104,155],[104,77],[146,77]]), line([[74,170],[146,175]]), line([[74,170],[104,190],[104,263],[146,263]]),
  actor(60,356,'Technician'),line([[74,378],[104,365],[104,346],[144,346]]),line([[74,378],[104,390],[104,420],[144,420]]),
  ext(537, 113, 112, 44, 'Membership\nregistry'), assoc(537, 135, 430, 135, 76),
  dep([222, 77], [430, 135], 'include', { r1: [76, 27], r2: [76, 27], lx: 324, ly: 112 }),
  dep([222, 175], [430, 135], 'include', { r1: [76, 27], r2: [76, 27], lx: 331, ly: 165 }),
  dep([430, 65], [222, 77], 'extend', { r1: [72, 27], r2: [76, 27], lx: 328, ly: 66 }));
const a = (id, label, x) => ({ id, label, x, type: 'actor' });
const o = (id, label, x, w) => ({ id, label, x, w });
export { a, o };
const notes = seq(645, [a('u', 'Reader', 68), o('s', ':NoteScreen', 309, 143), o('n', ':Notebook', 554, 142)], [
  { m: ['u','s','saveNote(text)'] }, { m: ['s','n','addNote(text)'] },
  { m: ['n','s','note ID'], ret: true }, { m: ['s','u','confirmation'], ret: true }]);
const trail = seq(680, [a('u','Walker',68), o('s',':TrailScreen',211,130), o('l',':TrailLookup',383,140),o('g',':ElevationCatalog',583,155)], [
  { m: ['u','s','selectTrail(trailID)'] }, { m: ['s','l','lookup(trailID)'] },{m:['l','g','findElevation(trailID)']},{m:['g','l','elevation result'],ret:true},{m:['l','s','elevation result'],ret:true},
  { frame:'alt', guard:'profile found', x:9, w:473, gx:78 }, { m:['s','u','elevation chart'], ret:true, off:false },
  { els:'no profile' }, { m:['s','u','“Profile unavailable”'], ret:true }, { end:1 }]);
const printQuote = svg(640, 455,
  startDot(301, 10), flow([[301,19],[301,37]]), act(301,57,'Check page count',182,40), flow([[301,77],[301,97]]), dia(301,113,16),
  flow([[285,113],[102,113],[102,153]], '[page count invalid]',197,104), act(102,174,'Return validation error',176), flow([[102,195],[102,233]]), endDot(102,244),
  flow([[301,129],[301,167]],'[page count valid]',313,152,'start'), bar(197,171,251),
  flow([[212,174],[212,224]]), flow([[420,174],[420,224]]),
  act(212,247,'Make a preview',159,46), act(420,247,'Compute the price',171,46),
  flow([[212,270],[212,320]]), flow([[420,270],[420,320]]), bar(197,323,251),
  flow([[301,326],[301,367]]), act(301,388,'Return preview and price',200), flow([[301,409],[301,433]]), endDot(301,444));
export const timer = svg(650, 276,
  startDot(100,14), trans([[100,23],[100,48]]),
  state(22,48,155,'Idle',['do: show set duration']), state(255,48,155,'Counting',['do: count down']),
  state(472,48,155,'Paused',['do: show remaining time']), state(255,194,155,'Ringing',['entry: sound once','do: show “Done”']),
  trans([[177,80],[255,80]],'Start pressed\n/ load preset',216,40),
  trans([[410,66],[472,66]],'Pause\npressed',443,47), trans([[472,101],[410,101]],'Resume\npressed',441,119),
  trans([[334,102],[334,194]],'Time elapsed',345,159,'start'),
  trans([[255,228],[100,228],[100,102]],'Dismiss pressed',179,220));
const seeds = svg(650, 379,
  cls(17,10,153,'SeedShelf',['label'],['listAvailable()']), cls(253,10,163,'SeedPacket',['packetId','availableGrams'],['reserveAmount()']), cls(504,18,135,'VegetablePacket',['sowingMonth'],['showSowingTime()']),
  cls(17,151,153,'Gardener',['memberId'],['placeRequest()']), cls(253,147,163,'PickupRequest',['requestedGrams','status'],['confirmPickup()']),
  cls(504,155,135,'PickupSlot',['startsAt'],['isOpen()']),cls(504,285,135,'CollectionPoint',['location'],['listSlots()']),
  line([[170,51],[253,51]],{start:'dia'}), card(178,69,'1'), card(247,69,'0..*','end'),
  line([[504,36],[416,36]],{end:'tri'}),
  line([[170,187],[253,187]],{label:'places',lx:212,ly:176}), card(177,204,'1'), card(247,204,'0..*','end'),
  line([[335,147],[335,99]],{label:'concerns',lx:364,ly:121}), card(346,113,'1'), card(346,142,'0..*'),
  line([[416,189],[504,189]],{label:'scheduled for',lx:460,ly:178}),card(422,207,'0..*'),card(498,207,'1','end'),
  line([[573,229],[573,285]],{label:'held at',lx:581,ly:258,anchor:'start'}),card(581,242,'0..*'),card(581,281,'1'));
export const days = [
 day('Use cases and scenarios',
  lp('learn','Start with the user’s goal',
   p('A use case shows how someone gets a result. Submitting a portfolio gets an application to its destination; compressing a photo is only an internal step. Ask who wants what and what they get at the end.') +
   table(['Symbol','How to read it'], [
    ['Actor','A role that interacts with the system. It can be a person, a service or a device outside the chosen boundary.'],
    ['System boundary','A named rectangle for what you are building. It is not a physical location.'],
    ['Use case','An oval named with a verb and an object, such as '+en('Submit portfolio')+'.'],
    ['Association','A solid line between an actor and a use case. It does not show order.'],
    ['«include»','Required behaviour that two or more use cases share. The arrow points from the calling use case to the required one.'],
    ['«extend»','Extra behaviour under a condition. The arrow points back to the base use case. The base use case still makes sense alone.']]) +
   tip('An application screen usually belongs inside its system. An outside service may be an actor if it exchanges information with the system. State your boundary assumption if it is not given.') +
   h('Quick check') + p('At a ticket desk, visitors change a time and the system compares seat counts. Who has a goal? Answer: '+en('Visitor — Reschedule visit')+'; comparing seat counts is a check inside the goal.')),
  lp('method','Worked example: a small use-case table',
   p('A diagram lists goals. A table gives the order of user and system actions. Write the success path first, then attach each exception to its step.') +
   answer(table(['Field','Example'],[
    ['Use case','Pick up a print job'],['Primary actor','Visitor'], ['Goal in context','To collect the correct printout.'], ['Preconditions','The print job is ready. The visitor received a pickup code.'], ['Trigger','The visitor selects pickup at the counter screen.'],
    ['Scenario',steps('The screen asks for a pickup code.','The visitor enters the code.','The system verifies the code and shows the tray number.','The visitor collects the printout and confirms pickup.','The system marks the job as collected.')],
    ['Exceptions','Step 3: If the code does not match, the screen displays an error and asks for the code again.'], ['Extra row: Postconditions','On success, the job is marked as collected.']])) +
   tip('Having a code is not the same as entering the correct code. Do not put a check in the preconditions if the case expects it to fail during the scenario.') +
   p('If the user skips step 4, can the system mark the print job collected? State the result without guessing how it is saved.')),
  lp('task','Practice: community pottery workshop',
   task('ClayCircle lets a member reserve a pottery wheel, cancel their own reservation or view its details using a receipt reference. Reserve and Cancel always query a separate Membership Registry. A technician can block a wheel for service and reopen a serviced wheel. The web form belongs to ClayCircle; the registry does not.',
   'When reserving, the member enters a membership ID and a preferred slot. The system checks the ID and lists free wheels. The member selects a wheel, reviews the cancellation conditions and confirms. The system rechecks wheel availability, creates the reservation and displays a reference. A blocked wheel counts as unavailable.',
   'If membership is inactive, reject the request. If the selected wheel is no longer free, offer a waiting-list entry. The member may decline the conditions or decline the waiting list; neither action creates a reservation. Save at most one waiting-list entry per member per slot.',
   '1. Draw the complete use-case diagram; show actors, boundary, include and extend. 2. Write a use-case table with the seven core fields for Reserve a wheel. Use 8–10 steps and at least three exceptions.') +
   h('How to work on paper') + list('Circle the roles in the first sentence. Keep checks separate from goals.', 'For each exception, state the condition, response and result.', 'State an assumption if the case does not specify an interface detail.')),
  lp('answer','Suggested solution: ClayCircle diagram',
   fig(clay,'The form is inside; the membership service is outside.') +
   p('View reservation uses the receipt reference, so do not assume a membership check there. Blocking and reopening both give the technician a result. Counting free wheels is internal. Joining the waiting list is optional on a failed booking.')+
   tip('Check both mandatory arrows. Joining the waiting list is not mandatory.')),
  lp('s-reserve-table','Suggested solution: Reserve a wheel table',
   answer(table(['Field','Suggested specification'],[
    ['Use case','Reserve a wheel'],['Primary actor','Member'],['Goal in context','To reserve one pottery wheel for the chosen time slot.'],['Preconditions','The member has a membership ID.'],
    ['Trigger','The member opens the reservation form.'],['Scenario',steps('The form asks for membership ID and preferred slot.','The member enters both values.','The system verifies active membership.','The system lists wheels available for the slot.','The member selects a wheel.','The system presents the cancellation conditions.','The member confirms.','The system verifies availability again and creates the reservation.','The system shows the reservation reference.')],
    ['Exceptions','Step 3: inactive membership → deny. Step 7: conditions declined → abandon draft. Step 8: wheel now unavailable → offer a waiting-list entry; create it only if accepted and not already present. No exception here creates a reservation.'],
    ['Extra row: Postconditions','On success one wheel is reserved for the member and slot; a reference is displayed.']]))+
   p('Having an ID does not make membership active. Recheck at step 8: another member or technician could make the wheel unavailable while the terms are on screen.'))),
 day('Sequence diagram',
  lp('learn','Read an interaction in time order',
   p('Each column is a participant. The dashed line is its lifeline. Time moves from top to bottom. Each arrow sends a request or returns a result.') +
   fig(notes,'A save request goes from the reader through the screen to the notebook.') +
   table(['What you see','What it means'],[
    ['Reader','The actor talks to the screen, not directly to the data object.'],[':NoteScreen','An unnamed object of the NoteScreen class.'],['addNote(text)','What the receiver should do, plus the inputs it needs.'],['note ID','A result. Use a dashed arrow and a noun, not a command.'],['Narrow bar on the lifeline','The time when an object is doing work.']]) +
   tip('Check the receiver aloud: “Notebook, add note.” Can that object do the work?')),
  lp('method','Branches, repetition and calls to self',
   p('Do not draw every keystroke. Write the order, choose the participants who do the work, then turn the main actions into messages.') +
   table(['Situation','Symbol','Example'],[
    ['Exactly one of two outcomes','alt','[input valid] or [input invalid]'],['One optional part','opt','[extra copy requested]'],['A repeated part','loop','[for each selected item]'],['An object calls its own operation','Self-message','The scheduler calls its own claimNextTask().']]) +
   h('Place a guard') + p('A guard is a condition you can check. Put it after the data it needs. Look for an input that takes both branches or neither; if one exists, fix the guards.') +
   h('When can you omit a return?') + p('Keep results the caller uses. You can omit a return with no useful result if the diagram still reads clearly.') +
   tip('If a message crosses another lifeline, put its label in clear space instead of on the line.')),
  lp('task','Practice: elevation map',
   task('A walker selects one trail in TrailGauge. The screen delegates the request to TrailLookup, which asks the elevation catalog for a profile using the selected trail ID. The catalog returns a list of elevation samples if a profile exists, or a missing result if not. TrailLookup passes the result back to the screen. The screen shows a chart in the first case and “Profile unavailable” in the second.',
   'Draw the sequence for one selection, including both possible results. Use Walker, TrailScreen, TrailLookup and ElevationCatalog. Show how the screen tells the walker the result.') +
   h('Check before opening the key') + list('Does the walker get a result in both branches?', 'Does the guard have the needed result yet?', 'Did you name a return like a command?')),
  lp('answer','Suggested solution: TrailGauge',
   fig(trail,'One lookup, then two possible ways for the screen to use the result.') +
   answer(p('The catalog returns an elevation result before the screen branches. A found profile carries samples; a missing result does not. The actor receives either the chart or the unavailable message.')) +
   h('Trace the diagram') + list('Profile found: use the upper branch only.', 'Profile missing: display the message. Do not try to chart empty data.', 'The walker does not need to know how the catalog stores its data.'))),
 day('Activity diagram',
  lp('learn','Draw steps, not a conversation',
   p('An activity diagram follows a job. An action is a step such as “Check dimensions”. An arrow shows what can run after it.') +
   table(['Symbol','How to read it'],[
    ['Solid black dot','The start of the activity.'], ['Rounded box','An action, named with a verb.'], ['Decision diamond','Choose one path using a [guard]. Guards should not overlap.'], ['Merge diamond','Accept one of several alternatives; do not wait for all of them.'], ['Fork / join bar [thanh tách / gộp song song]','A fork starts parallel paths. A join waits for all paths the fork started.'], ['Double circle','Ends the whole activity.']]) +
   h('Small example') + p('Check an image’s size. If it is invalid, report an error and stop. If valid, create a preview and calculate storage in parallel. Report completion only after both finish.') +
   tip('Do not send the error path into the successful join. The error did not start the two tasks.')),
  lp('method','Draw a loop and show who does the work',
   h('Make the loop stop') + steps('Make the repeated step an action.', 'Give the decision a guard for repeating and a guard for leaving.', 'Draw the return path before the action. If it meets a first-entry path there, use a merge.', 'Trace zero turns and several turns.') +
   answer(p('Example: While another page exists, scan the next page. When no page remains, assemble the scanned pages. If the first check finds an empty tray, report that there is nothing to scan.')) +
   h('A swimlane shows who does what') + p('Give each responsible role its own lane. An arrow can cross lanes. Do not use lanes just to show time or decorate the page.') +
   tip('If you are unsure, ask “one path or all paths?” Vietnamese rescue note: Merge gộp đường thay thế; join đợi các việc song song.')),
  lp('task','Practice: print-shop quote',
   task('QuoteDesk receives a requested page count. A count smaller than 1 or greater than 50 is invalid. If the count is invalid, the operation returns a validation error and stops. Otherwise it creates a preview and computes the price. The last two tasks can run independently, but the quote must include both results.',
    'Draw an activity diagram for the quote operation. Show where a request with 0 pages ends and where both valid results are collected.') +
   h('Trace these inputs') + list('For 0 pages, can a preview be made?', 'For 50 pages, can you return the quote when only the price is ready?', 'Does a 51-page request pass the same check as 50?')),
  lp('answer','Suggested solution: QuoteDesk',
   fig(printQuote,'Assumption: both preview and price complete successfully after validation.') +
   answer(table(['Input','Path','Outcome'],[
    ['0 or 51 pages','Invalid guard; bypass both parallel tasks.','Validation error.'], ['1 or 50 pages','Valid guard; fork; create preview and compute price; join.','Return both results together.']])) +
   tip('The guards split 1–50 from all other counts. If you later allow errors inside parallel work, design the exit explicitly. A join does not handle errors by itself.'))),
 day('Statechart',
  lp('learn','Follow one device through events',
   p('Pick one object before drawing. A state lasts for a while. An event happens at a point in time and can change the state.') +
   table(['Term','Example for a powered curtain'],[
    ['State','Open, Closed, Opening'], ['Event','Close button pressed'], ['Guard','[path clear]'], ['Transition effect','stopMotor() when taking the obstacle transition'], ['entry / do / exit','Turn a light on at entry; run while in the state; stop the motor at exit.']]) +
   h('Read a transition as a sentence') + answer(p('Open → Closing: Close button pressed [path clear] / startMotor().')) +
   h('Two meanings of state') + p('A value such as '+en('batteryPercent = 72')+' is stored data. '+en('Closing')+' is a mode the controller is in. Put a value in a guard only if the value changes what the device does.') +
   tip('Do not name a state after pressing a button. Pressing is an event; waiting or running is a state.')),
  lp('method','Read guards, time limits and recovery',
   p('An event takes the device to the target if the guard is true. If one event has different outcomes, use non-overlapping guards.') +
   table(['Suppose the device is Closing','Transition'],[
    ['Motion finished [path clear]','Closed'],['Obstacle detected','Opening'],['Stop pressed','Stopped']]) +
   h('Two ways to use time') + p('“15 seconds after entering” restarts on entry. A stored deadline is a separate point in time and need not restart. Name the clock you use.') +
   h('Trace before polishing the drawing') + steps('Start at the initial dot.','Run the normal path and try a repeated event.','Trace a rejection, a timeout or a recovery path.','Check that entry runs once on each arrival. Use do for behaviour within the state.') +
   tip('You need not list unrelated events. When an event has an effect without leaving the state, use internal behaviour rather than an external self-transition that reruns exit and entry.')),
  lp('task','Practice: study timer',
   task('A study timer starts idle with a preset positive duration. Start begins the countdown. Pause freezes the remaining time. Resume continues the same remaining time, not the preset duration. If the countdown reaches zero, the timer sounds once and shows Done. Dismiss returns the timer to idle.',
   'Draw a state machine for one timer, with the initial state, named transitions and the operations in its states. Trace Start → Pause → Resume → time elapses → Dismiss.') +
   h('Questions to guide you') + list('Which state preserves the remaining seconds?', 'Does the bell ring once or while the state lasts?', 'Which operation loads the preset seconds to start again?')),
  lp('answer','Suggested solution: study timer',
   fig(timer,'One device. Remaining time does not fall in Paused.') +
   answer(p('Assumption: the preset duration is loaded only on Start from Idle. Resuming does not load it again. The timer beeps on entry into Ringing, not repeatedly.')) +
   answer(p('Idle → Counting → Paused → Counting → Ringing → Idle. In Paused the stored remaining time is unchanged. Dismiss clears the Done view by entering Idle.')) +
   tip('The arrow label Start pressed / load preset answers the last question. Do not load the preset at entry to Counting. Resume also enters Counting and must keep the remaining time.'))),
 day('Requirements and class diagrams',
  lp('learn','Write requirements you can test',
   p('A user requirement states a goal. System requirements say what the software will do. “Show what supplies we have” does not say who may see the list, when it updates or what an empty list shows.') +
   table(['Ask','Write down'],[
    ['Who and when?','The role or event that triggers the rule.'],['What must the system do?','Inputs, outputs, order and formulas where needed.'],['What if the operation cannot finish?','A testable problem and the response.'],['How well must it work?','Measure, target, unit and conditions.']]) +
   h('Quick example') + answer(p('The dashboard shall show the available quantity in grams for each packet.') +
   p('At 50 concurrent users, at least 95% of inventory searches shall return within 1 second. Metric: percentage of searches with response time ≤ 1 second during the load test.')) +
   p('The first statement is a function. The second describes product quality. An internal rule can be Organizational. A storage limit set by an outside agreement can be External.') +
   tip('Never present an invented number as a real rule. Mark it as an assumption and say how to measure it.')),
  lp('method','Connect classes and read multiplicity',
   p('A class is a type of object that shares data and work. A registration can be a class; “12 grams” is a value. Keep classes that have a useful role in the model.') +
   table(['Relationship','Meaning and notation'],[
    ['Association','A domain link. Use a solid line and an optional verb label.'],['Shared aggregation','A shared whole–part link. Put the hollow diamond at the whole. Do not use it just because one object knows about another.'],
    ['Generalization','A child is a kind of its parent. Put the hollow triangle at the parent. Do not put multiplicity on inheritance.']]) +
   h('Read it from the other end') + p('With 1 at A and 0..* at B, each B has one A; each A may have zero or many Bs. Check new objects first. A new request may have no reviewer yet.') +
   h('Separate attributes from operations') + list('Attribute: data the class keeps, such as '+en('requestedQuantity')+'.', 'Operation: work the class does, such as '+en('confirmPickup()')+'.', 'Leave out buttons, charts and database connections.','<b>Keep</b> the main devices and servers, such as a ticket machine or a booking server. One class can stand for the whole device.','Use at most ten classes.')),
  lp('task','Practice: community seed shelf',
   task('SeedShelf manages packets of seeds on shelves, including vegetable packets with a recommended sowing month. Each packet belongs to one shelf. Each request is made by one gardener, refers to one packet, and names one pickup slot at a collection point. Gardeners, packets, slots and collection points may exist before any request; each slot belongs to one collection point. A request has a quantity and status.',
    'Reject requests for a closed slot, a non-positive quantity or a quantity above the available amount. An accepted request reserves the quantity immediately. An internal audit rule covers all quantity changes. For this fictional venue, an external collection agreement sets a retention limit for completed pickup contact records.',
    '1. Write at least five system requirements. 2. Propose one Product, one Organizational and one External NFR, each with a metric and target. 3. Draw the classes, including relationships and multiplicities.') +
   h('Try concrete inputs') + p('Try 0 grams, the exact stock and 1 gram more. A request connects a gardener to a packet; do not replace it with a direct gardener-to-packet link.')),
  lp('answer','Suggested solution: SeedShelf',
   fig(seeds,'Seven classes. Each request is for one packet and one slot. The triangle points to SeedPacket.') +
   answer(steps('The system shall record the gardener, packet, requested quantity, pickup slot and status for each submitted request.',
    'If the requested quantity is zero or negative, the system shall reject the request without decreasing availability.',
    'If the requested quantity exceeds availability, the system shall reject the request without decreasing availability.',
    'If the selected slot is closed, the system shall reject the request without reserving anything.',
    'Otherwise, the system shall mark the request accepted and reserve the requested amount atomically.') )+
   tip('Each request has one gardener, one packet and one slot. Each of these can exist with no requests.')),
  lp('s-seed-nfr','Suggested solution: three SeedShelf NFRs',
    answer(table(['Category','Requirement','Metric and target'],[
     ['Product','During a load test with 30 simultaneous submissions, responses shall meet the latency target whether accepted or denied.','≥95% with end-to-end response time ≤2 s.'],
     ['Organizational','Every successful stock change shall generate an audit entry under the internal rule.','100% of committed changes represented once in audit log.'],
     ['External','Under the fictional collection agreement, contact data for completed pickups shall be removed after at most 14 days.','100% of completed pickup contact records removed within 14 days.']
    ])) + p('Assumptions: 30 submissions, 2 seconds and 14 days are invented targets or conditions. Count all eligible samples, not just the ones that passed.'))),
];
