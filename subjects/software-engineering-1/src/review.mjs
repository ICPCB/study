import { p,h,list,steps,table,task,tip,answer,lp,fig,svg,startDot,state,trans,cls,card,line } from './content.mjs';
const clicker=svg(650,240,startDot(90,17),trans([[90,26],[90,54]]),
 state(14,54,153,'Disconnected',['do: wait for pairing']),state(290,54,150,'Discovering',['entry: start discovery']),
 state(290,172,150,'Connected',['do: send commands']),state(14,172,153,'Warning',['entry: show notice']),
 trans([[167,75],[290,75]],'Pair pressed',230,66),
 trans([[363,54],[363,27],[121,27],[121,54]],'After 10 s [not paired]',244,19),
 trans([[365,108],[365,172]],'Pairing succeeded',377,146,'start'),
 trans([[290,197],[167,197]],'Low battery detected',229,188),
 trans([[90,172],[90,108]],'Battery replaced',101,150,'start'));
const shows=svg(640,165,
 cls(20,8,148,'OutdoorVenue'),cls(20,94,148,'Venue',['name']),cls(246,94,148,'Show',['title']),cls(472,94,148,'Program',['publishedAt']),
 line([[94,36],[94,94]],{end:'tri'}),line([[168,116],[246,116]]),card(176,134,'1'),card(239,134,'0..*','end'),
 line([[394,116],[472,116]]),card(402,134,'1'),card(465,134,'0..1','end'));
const review=(i,title,body)=>lp(`review-${i}`,title,p('First recall the method. Then write your answer. Open the key last.')+body);
export const finalReview = [
 {...lp('plan','Final review: fix mistakes first',
  h('Four steps to fix a mistake')+steps('Find the first error that changes the result.','Say why it is wrong. Give an input or a trace that shows the problem.','Close the key and redo it on blank paper.','Make one row in the blank mistake sheet. Plan to try again without notes.')+
  h('What to do here')+list('Correct Mock 1 first. Redo two root mistakes.','Do the seven short review questions. Start with your weak topics. You need not finish all of them at once.','Then take a timed paper with the notes closed.')+
  tip('Do not shorten a timed mock. If you are tired, rest and take it later.')),kind:'lesson'},
 lp('expect','What to expect on an exam paper',
  p('Nobody can promise the exact questions. Prepare for a new paper in this way.')+
  list('<b>The case will probably be new.</b> Use the same method with the new names.','<b>The number of questions can change.</b> Read all of them before you start, then share out your minutes.','<b>Look first for four signals:</b> “all”, “at least”, “successfully” and “following a template”.','<b>The paper may show an example.</b> Copy its format, not its words.')+
  h('What each signal asks for')+table(['Signal','What to do'],[['“all state transitions”','Look for timeouts, faults, invalid input and repair, not only the normal path.'],['“at least five”','Number your answers. Write one rule in each sentence.'],['“successfully”','Draw only the success path. Do not add alt.'],['“following a template”','Write the seven core fields in order, with Goal in context.']])+
  tip('If the case leaves a choice open, write one line: “Assumption: …”.')),
 lp('map','Choose a model and check your work',
  table(['If the question asks…','Choose…','Last check'],[['Who uses the system, and for what goal?','Use case diagram','Where is the boundary? Are actors outside it?'],['What happens in one full interaction?','Use-case table','Do your preconditions rule out an exception you listed?'],['Who sends what, in what order?','Sequence','Are results and guards placed correctly?'],['What are the steps, branches and parallel jobs?','Activity','Does merge accept one path and join wait for all required paths?'],['How does one object change modes in response to events?','Statechart','When does the timer start? Can the device recover?'],['How are domain objects related?','Class diagram','For one object here, how many can be linked at the other end?'],['What is the rule, and how is it measured?','System reqs / NFR','Can you write a test and name the expected result?'],['How do you isolate and test one unit?','Scaffolding','Who calls the unit? Which dependencies does the unit call?']])+
  tip('A diagram’s name does not make its behaviour right. Trace a concrete path before polishing it.')),
 review(1,'Review 1 · Use cases and the use-case table',
  task('A visitor reserves an audio tour. The visitor first enters a ticket number, and the system checks it. When confirming, the visitor may request printed directions. A draft marks “Ticket is valid” as a precondition but puts ticket rejection in the same scenario.',
   'Draw the arrow for the printed directions. Decide if the ticket check needs its own oval. Fix the contradictory precondition. Give the goal in context, the trigger and the ticket failure outcome.')+
  p('How many use cases need the ticket check?')),
 review(2,'Review 2 · Sequence diagrams and alt',
  task('A player sends a nickname to ProfileScreen. The screen asks NameRegistry if it is available. The screen shows a welcome if available, or a rename prompt otherwise. A sketch draws “available?” on a solid arrow returning to the player, then starts alt before the registry responds.',
   'Redraw the three lifelines and correct both errors. Mark who owns the decision.')+
  p('Each guard selects one outcome. Do not bypass the screen when returning a result to the actor.')),
 review(3,'Review 3 · Activity diagrams, loops and parallel work',
  task('A kiosk processes each pending poster. For each, it waits for both image resize and text layout before exporting one preview. A draft uses a merge after the two parallel actions and loops back whether or not any poster remains.',
   'Replace the wrong join/merge symbol, add both guards at the top of the loop, and trace a queue of two posters.')+
  p('Trace an empty queue. Would you resize a poster that is not there?')),
 review(4,'Review 4 · Statechart with a timeout',
  task('A presentation clicker starts Disconnected. Pair starts a Bluetooth discovery attempt. If paired, it enters Connected. If no pairing succeeds within 10 seconds it returns to Disconnected. Low battery while Connected enters Warning; Battery replaced returns Warning to Disconnected. A draft names a state “Press Pair” and writes only “[battery low]” on the warning transition.',
   'Repair the state and warning labels; show the initial arrow, the timeout and the recovery. Give one entry or do action per state.')+
  p('The 10 seconds start at each discovery attempt, not when the device first turns on.')),
 review(5,'Review 5 · Break down a requirement and measure it',
  task('A workshop supervisor wants a report of completed inspections and an audit of who exported it. Write one WHEN, one WHAT, one WHAT IF and one WHO requirement. Replace “reports should open fast” with a Product NFR and a verification metric. State any assumption you invent.')+
  p('Give WHAT IF a concrete empty-input case. Name a target and test conditions, not just an average.')),
 review(6,'Review 6 · Class relationships and multiplicity',
  task('Each Show has one Venue; a Venue may have several shows or none yet. Each Show may have at most one published Program. Before publishing it has no Program. An OutdoorVenue is a kind of Venue. Sketch the four classes and write multiplicities, with the triangle on the correct end.')+
  p('Start from a Show with no Program yet. If the diagram forbids that, a multiplicity is wrong.')),
 review(7,'Review 7 · Scaffolding, Scrum and SCM',
  task('A LabelPolicy unit accepts a sheet width from 50 through 100 mm inclusive and gets the paper type from PaperSource. Draw the scaffold: test cases, driver, unit, stub and results. Propose three upper-boundary values. Identify the Scrum role responsible for product value and pick one SCM action before releasing a change to the width limit.')+
  p('Explain why a single test exactly at a limit is not enough.')),
 lp('room','Before, during and after a timed mock',
  table(['When','What to check'],[['Before starting the timer','Get paper, pen and timer. Open only the paper, not the answers or review.'],['While reading','Circle scope, roles and boundary values. Look for “all”, “at least” and “template”. State assumptions only when the question leaves a choice.'],['While writing','Draw the basic frame or table first. Add error paths before polishing. Mark parts to revisit.'],['While checking','Check arrows, guards, multiplicities, units and boundaries. Do not erase a sound answer because it differs from the example.'],['After finishing','Mark with the rubric and choose one error to redo. Only then open the worked key.']])+
  tip('Use software-engineering-review.pdf for final recall. Fill the chooser before checking the key. Focus on two topics you cannot do from memory yet.')),
];
export const reviewSolutions = [
 lp('s-review-1','Quick key 1–2 · Use cases and sequence',
  h('1 · Book an audio tour')+answer(p('Request printed directions «extend» → Reserve audio tour. Validate ticket is a step inside Reserve audio tour, because only one use case needs it. If you draw it separately, the arrow is Reserve audio tour «include» → Validate ticket. Goal in context: to get an audio tour for the visit. Precondition: the visitor holds a ticket. Trigger: the visitor submits the tour request. Invalid ticket: show rejection and create no reservation.'))+
  h('2 · Choose a nickname')+answer(p('Player → ProfileScreen: submitName(name). ProfileScreen → NameRegistry: checkName(name). NameRegistry ⇢ ProfileScreen: availability result. After that, the screen selects [available] → welcome or [not available] → rename prompt; both are dashed returns to Player.'))+
  tip('In 1, having a ticket is not the same as having a valid ticket. In 2, wait for the data before testing the guard; use a dashed return for a result.')),
 lp('s-review-3','Quick key 3–4 · Activity diagram and statechart',
  h('3 · Kiosk poster')+answer(p('Merge the initial flow and the loop-back flow before the decision. At the decision, [poster remains] consumes one item; [none remains] exits. Fork resize and layout, join both completions, then export the preview and return to the merge. Two items produce exactly two exports. An empty queue launches no parallel work.'))+
  h('4 · Presentation remote')+fig(clicker,'Measure the timeout from entry into Discovering. Disconnected and Warning are modes, not actions.')+
  p('Initial → Disconnected. Use the event Low battery detected rather than writing only a guard.')),
 lp('s-review-5','Quick key 5–6 · Requirements and classes',
  h('5 · Inspection report')+answer(steps('When a supervisor selects a period, the system shall generate the report for that period.','The report shall show the ID and status of each inspection completed in that period.','If no inspection was completed, the report shall show “No completed inspections”.','The system shall allow only supervisors to export the report.','The system shall record the account name and time of each export.')+p('<b>Product requirement (performance):</b> With 20 users at the same time, at least 95% of reports shall open within 1.5 seconds. <b>Metric:</b> percentage of 100 test openings that finish within 1.5 seconds. <b>Assumption:</b> the case does not give these numbers.'))+
  h('6 · Show schedule')+fig(shows,'The case gives no rule that Program must share a Show’s lifecycle, so use an association.')+
  tip('A Venue can have no Shows. An unpublished Show can have no Program. Start at the opposite end to read each number.')),
 lp('s-review-7','Quick key 7 · Testing and process',
  answer(steps('Test cases → LabelPolicyTest (driver) → LabelPolicy (unit) → PaperSourceStub, and driver → results. The stub supplies a controlled paper type.','99 and 100 mm are accepted; 101 mm is rejected, assuming the other conditions pass.','The Product Owner is accountable for maximising product value.','For change control, record the new width proposal, its impact on existing templates and boundary tests, and obtain approval before changing the baseline configuration.'))+
  p('At 100 alone, both “≤ 100” and “no upper limit” could pass. The 101 test tells the two behaviours apart.')),
];