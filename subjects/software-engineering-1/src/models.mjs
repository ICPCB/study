import { svg,text,line,box,startDot,state,trans,cls,card,en,p,h,list,steps,table,fig,task,answer,tip,lp } from './content.mjs';

const stateKey=svg(650,129,startDot(48,63),trans([[57,63],[106,63]]),
 state(106,19,160,'Parked',['entry: show “Ready”','do: monitor button','exit: clear display']),state(484,19,147,'Moving',['do: move slowly','exit: stop motor']),
 trans([[266,61],[484,61]],'Start pressed [path clear]\n/ startMotor()',373,39),trans([[484,80],[266,80]],'Destination reached',372,98));
const curtain=svg(650,325,startDot(96,13),trans([[96,22],[96,49]]),
 state(22,49,150,'Open',['do: monitor sensor']),state(250,49,150,'Closing',['entry: start motor','exit: stop motor']),state(478,49,150,'Closed',['do: monitor button']),
 state(250,223,150,'Opening',['entry: start motor','exit: stop motor']),state(478,223,150,'Stopped',['entry: show warning']),
 trans([[172,75],[250,75]],'Close\npressed',211,54),trans([[400,75],[478,75]],'End reached',439,65),
 trans([[553,103],[553,165],[365,165],[365,223]],'Open pressed',498,156),
 trans([[283,119],[283,170],[304,170],[304,223]],'Obstacle\ndetected',293,144,'start'),
 trans([[397,119],[397,193],[539,193],[539,223]],'Motor fault',451,183),
 trans([[250,251],[96,251],[96,103]],'End reached',177,243),
 trans([[478,254],[400,254]],'Reset\npressed',439,233));
const mister = svg(690,434,startDot(78,15),trans([[78,24],[78,54]]),
 state(12,54,149,'Idle',['do: show “Ready”']),state(276,54,148,'Priming',['entry: start pump']),state(527,54,150,'Misting',['do: spray mist','exit: stop spray']),
 state(12,294,149,'Purging',['entry: stop pump,','open drain','exit: close drain']),state(276,294,148,'Fault',['entry: cut power','do: show error']),state(527,294,150,'Paused',['do: keep spray off']),
 trans([[161,81],[276,81]],'Start pressed\n[water present]',219,59),trans([[424,81],[527,81]],'Flow detected',476,71),
 trans([[332,108],[332,294]],'After 8 s [no flow]',325,204,'end'),
 trans([[527,108],[477,108],[477,257],[391,257],[391,294]],'Flow lost',470,245,'end'),
 trans([[584,124],[584,294]],'Pause pressed',575,194,'end'),trans([[636,294],[636,124]],'Resume\npressed',643,244,'start'),
 trans([[527,336],[507,336],[507,414],[86,414],[86,380]],'After 60 s',268,406),
 trans([[276,321],[230,321],[230,167],[94,167],[94,108]],'Service reset\n[water present]',222,231,'end'),
 trans([[45,294],[45,108]],'Drain complete',53,275,'start'));

export const stateLessons = [
 lp('drawing','Read the states and the transition labels',fig(stateKey,'An initial dot points to the first state. A divider separates its name from the behaviour. The effect after / runs along the transition.')+
  table(['Part','When it runs'],[['entry','Once each time the state is entered.'],['do','While in the state. It can run or keep a setting in effect.'],['exit','Leaving the state, before the new state’s entry.'],['event [guard] / effect','When the event arrives and the guard is true, leave the source state and run the effect. No guard means no extra condition.']])+
  p('This is a teaching model, not a safety design. Moving is a mode; speed and position are attribute values.')),
 lp('work-map','Worked example: a gallery curtain',
  task('The curtain starts fully open. Closing starts when Close is pressed. A detected obstacle during Closing makes the curtain reverse and open. A motor fault while closing stops the curtain and shows a warning. Reset after the fault starts opening again. Reaching the destination completes opening or closing. The Open button is accepted when fully closed.')+
  steps('Scope: the curtain controller, not the room.','Start with Open, Closed and Stopped. Add Opening and Closing because movement takes time.','Separate an event from a mode. Obstacle detected occurs during Closing.','Place behaviour in its lifecycle: start movement on entry and stop it on exit.','Draw the initial dot and label real transitions with what triggers them.','Trace the normal and recovery paths.')+
  tip('The case only describes a fault during Closing. Do not add fault transitions to every state without a new requirement.')),
 lp('work-drawing','Worked example: two routes back',fig(curtain,'Model one device. Do not turn users or sensors into states.')+
  table(['Event sequence','Trace','Check'],[['Close, End reached, Open, End reached','Open → Closing → Closed → Opening → Open','The motor stops at each end.'],['Close, Obstacle, End reached','Open → Closing → Opening → Open','Exit from Closing stops the old motion before entry to Opening starts new motion.'],['Close, Motor fault, Reset, End reached','Open → Closing → Stopped → Opening → Open','The warning appears in Stopped.']])+
  tip('Putting stopMotor in exit stops old motion on a normal arrival, on an obstacle or on a fault.')),
 lp('errors','Six common statechart mistakes',
  table(['Mistake','Fix'],[['A state named after a button press','Recording is a mode. Record pressed is the event.'],['A guard written like an event','Write [lid closed] after Start pressed.'],['Several objects in one diagram','Choose one object to follow.'],['Timeout with no starting point','Say which state entry starts the timer.'],['No recovery path','If the case allows a reset from Fault, add its event and guard.'],['One-time work put in do','Use entry for every arrival or a transition effect for just one path.']])+
  task('Spot and fix three errors: (1) a state called Press Start, (2) an edge labelled [lid closed] / run fan with no event although the rule says “press Start”, (3) Warning plays a one-shot chime as a continuous do action.')+
  p('Fix it on paper before checking. A final state is not a bug if the device really has finished its whole lifecycle.')),
 lp('task2','Main practice: display mister',
  task('One display mister starts Idle. When Start is pressed and water is present, it primes the pump. Detected flow starts spraying. If no flow is detected within 8 seconds of entering Priming, or flow is lost while spraying, the controller cuts power and shows a fault. A technician may reset the unit if water is present.',
   'While spraying, Pause stops the spray; Resume starts it again. After 60 seconds in Paused with no resume, the unit purges through its drain. When draining ends, it returns to Idle.',
   'Draw a six-state model. Mark both timers, the guarded start and reset, and recovery from a flow fault. Trace a successful paused timeout and a failed priming attempt followed by reset.')+
  p('Assumption: the 60 seconds run from entry into Paused. Only a Resume event can take the guarded resume path.')),
];
export const stateSpot=lp('s-errors','Find-the-error key: events and operations',answer(steps('Name the state Ready or Running, depending on what the object is doing.','Label the edge Start pressed [lid closed] / runFan().','Use entry: play chime once in Warning.'))+p('The initial arrow needs no event. The arrow out of Ready here needs one because the case says when the button is pressed.'));
export const stateExtra=lp('s-task2','Suggested solution: display mister',fig(mister,'Six states. Reset leaves Fault only when water is present. Drain complete returns it to Idle.')+
 answer(p('Normal timeout: Idle → Priming → Misting → Paused → Purging → Idle. No-flow fault: Idle → Priming → Fault → Idle after a technician resets with water present. Resume before the paused timeout returns to Misting. The pump stops when Purging starts, and the power cut stops it in Fault.'))+
 p('In Idle, Start without water does not pass the guard. If the case requires a warning, add an internal response rather than inventing a state.'));

const classKey=svg(650,250,
 cls(22,4,160,'Folder',['label'],['listFiles()']),cls(279,4,160,'Document',['name'],['open()']),cls(506,11,134,'ImageDocument'),
 line([[182,45],[279,45]],{start:'dia'}),card(203,61,'1'),card(273,61,'0..*','end'),line([[506,30],[439,30]],{end:'tri'}),
 cls(22,134,160,'Reader',['name'],['requestReview()']),cls(279,134,160,'Review',['status'],['approve()']),
 line([[182,173],[279,173]],{label:'requests',lx:230,ly:160}),card(190,191,'1'),card(271,191,'0..*','end'));
const wardrobe=svg(650,447,
 cls(12,10,156,'Wardrobe',['label'],['listStock()']),cls(244,10,156,'Costume',['tag'],['markReady()']),cls(478,17,160,'OutdoorCostume',['rainRating']),
 cls(12,159,156,'Member',['memberNo'],['requestLoan()']),cls(244,159,156,'Loan',['returnBy'],['recordReturn()']),cls(478,159,160,'PickupWindow',['startsAt'],['isAvailable()']),
 cls(244,333,156,'Inspection',['condition'],['recommendRepair()']),cls(478,333,160,'Volunteer',['staffCode'],['inspect()']),
 line([[168,51],[244,51]],{start:'dia'}),card(187,69,'1'),card(238,69,'0..*','end'),line([[478,36],[400,36]],{end:'tri'}),
 line([[321,84],[321,159]],{label:'uses',lx:332,ly:120,anchor:'start'}),card(329,103,'1'),card(329,153,'0..*'),
 line([[168,197],[244,197]],{label:'takes',lx:206,ly:187}),card(173,214,'1'),card(238,214,'0..*','end'),
 line([[400,197],[478,197]],{label:'booked for',lx:439,ly:187}),card(405,214,'0..*'),card(472,214,'1','end'),
 line([[321,233],[321,333]],{label:'inspected by',lx:333,ly:285,anchor:'start'}),card(329,252,'1'),card(329,327,'0..1'),
 line([[400,373],[478,373]],{label:'done by',lx:439,ly:363}),card(405,390,'0..*'),card(472,390,'1','end'));

export const reqLessons = [
 lp('req-work','Worked example: from one goal to six requirements',
  task('Visitor coordinators want a daily list of completed tours so that they can check attendance. Check-in records already contain a tour ID and the number of visitors. The system has an access role called Coordinator.')+
  h('Five questions to ask')+p('WHEN: when to generate it? WHAT: which data? HOW: how to group, calculate or show it? WHAT IF: what if data is missing? WHO: who may read it?')+
  answer(table(['Focus','Suggested system requirement'],[['WHEN','At the end of each operating day, the system shall generate a tour attendance report.'],['WHAT','The system shall include only tours marked Completed that day.'],['WHAT','Each tour row shall show the tour ID and visitor count.'],['HOW','The system shall sum check-ins by tour ID to calculate each count.'],['WHAT IF','If no tours were completed, the system shall show “No completed tours” rather than the previous day’s rows.'],['WHO','Only signed-in users with the Coordinator role shall view the report.']]))+
  tip('Assumption: the operating day end can be configured. One WHAT rule selects rows; the other names columns.')),
 lp('nfr','Worked example: three NFRs you can measure',
  p('For each NFR write the type, measure, target and sampling conditions. Decide the type by where the constraint comes from.')+
  answer(table(['Type','Requirement','Metric'],[['Product','With 40 simulated users, at least 95% of the tour searches shall complete within 1.5 seconds.','Percent of end-to-end search requests finishing within 1.5 s over 20 minutes.'],['Organizational','All staff exports shall be recorded according to the museum’s internal audit checklist.','Audit log coverage: logged exports / attempted successful exports × 100%; target 100%.'],['External','Under the assumed venue agreement, identifiable visitor records shall be removed within 10 days of a removal request.','Percent of eligible requests with all matching identifiable records removed within 10 days; target 100%.']]))+
  p('The load, targets and agreement here are assumptions. If there are no observations, do not count 0/0 as a pass. Run a test or report that no data was available.')+
  task('Rewrite “the portal is fast”, “staff follow the manual”, and “the site complies with a contract”. Assign each a category, metric, target and measurement condition.') ),
 lp('drawing','Read class symbols before drawing many classes',fig(classKey,'Three sections: name, attributes and operations. The diamond touches Folder. The triangle touches Document.')+
  table(['Start with','Read at','Example'],[['One Folder','The Document end','0..*: it can contain no documents yet.'],['One Document','The Folder end','1: assume each document belongs to one folder.'],['One Reader','The Review end','0..*: this reader may have requested no reviews.'],['A team of 2 to 5 people','The Person end','2..5: a fixed range is allowed too.'],['ImageDocument','No multiplicity','A subtype is a kind of the parent, not a collection of it.']])+
  tip('Generalization points from the child to the parent. Do not repeat inherited attributes. Add a distinct child attribute only when the case needs it.')),
 lp('class-map','Worked example: a costume wardrobe',
  task('The wardrobe keeps costumes, including outdoor costumes with rain ratings. A member can take many loans. Each loan concerns one costume and is assigned one pickup window; a window can serve many loans. On return, a volunteer may perform an inspection, at most one per loan. One volunteer can perform many inspections.')+
  steps('Underline the eight types that hold data or do useful work.','Rain rating and return date are attributes of OutdoorCostume and Loan, not classes.','Wardrobe contains Costume. OutdoorCostume is a kind of Costume. The other links are associations.','Trace a new Loan. It has a Member, Costume and PickupWindow, but may have no Inspection yet.')+
  p('State only the assumptions you need: each costume has one wardrobe, and each loan has one member. Do not turn a Database or a button into a domain class.')),
 lp('class-work','Worked example: read the complete class diagram',fig(wardrobe,'Eight classes. Read from Loan: it uses one Costume and one PickupWindow and can have one Inspection.')+
  list('A Loan that has not been returned has no Inspection yet, so use 0..1. Every Inspection belongs to exactly one Loan.','A new PickupWindow can have zero Loans, so the Loan end is 0..*. Using 1..* would forbid an empty schedule.','A Costume can exist without a Loan. Closing the last loan does not delete the costume.')+
  tip('Other solutions may use different names if they keep the same facts and constraints. A label for the Inspection–Volunteer link can change without changing its numbers.')),
 lp('errors','Requirements and classes: check a new object',
  table(['Mistake','Spot and fix it'],[['Vague requirement','“Fast” is not measurable. Name the time limit, fraction, sample size and load.'],['Several rules in one line','Separate calculation, access and empty-data handling so each can be checked.'],['A function called an NFR','“Show count” is a function. “Within 2 s” is about quality.'],['Triangle points to the child','Read “A is a kind of B”; the triangle touches B.'],['Multiplicity at the wrong end','Pick one object at the opposite end and ask how many it can link to.'],['Diamond put on every link','Use it only for a justified whole–part link.']])+
  task('Fix these three drafts: “The branch dashboard works well”; “Member 0..* — 1 Loan” where one member may have several loans and each loan has one member; an inheritance arrow pointing from Costume to OutdoorCostume.')+
  p('Can your diagram represent a new Member with no Loans?')),
];
export const reqSpot=lp('s-errors','Find-the-error key: vague targets and reversed links',
 answer(steps('Example Product NFR: At 20 simultaneous users, 95% of 200 dashboard loads finish within 2 seconds. Metric: fast loads / all loads.','Member 1 — 0..* Loan: a new member may have no loans.','Place the triangle against Costume; OutdoorCostume is the subclass.'))+
 p('Speed is Product. Following an internal handbook is Organizational. An outside contract can be External. State assumptions and say which items or time period you measure.'));
