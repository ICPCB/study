import { scaffold } from './scaffold.mjs';
import { svg,text,actor,ext,boundary,uc,assoc,dep,line,startDot,state,trans,cls,card,seq,a,o,box,act,dia,flow,endDot,en,p,h,list,steps,table,fig,task,answer,tip,lp,day } from './content.mjs';

const benchSchedule = [['Read and annotate the case',5,null],['Q1 · Use-case diagram',22,25],['Q2 · Use-case table',27,35],['Q3 · Statechart',30,40],['Review',6,null]];
const skySchedule = [['Read and annotate the case',5,null],['Q1 · Functional requirements',13,18],['Q2 · Three NFRs and measurements',11,15],['Q3 · Class diagram',19,22],['Q4 · Sequence diagram',17,20],['Q5 · Test scaffold',13,15],['Q6 · Short theory',7,10],['Review',5,null]];
const timing = rows => answer(table(['Section','Minutes','Suggested points'],[...rows.map(([t,m,v])=>[t,m,v??'—']),['Total',rows.reduce((a,r)=>a+r[1],0),rows.reduce((a,r)=>a+(r[2]??0),0)]]));
export const schedules = { 'day-7.pdf': benchSchedule, 'day-8-mock-2.pdf': skySchedule };
const exact = (id,title,body) => ({...lp(id,title,body), kind:'mock'});
const solved = (id,title,body) => ({...lp(id,title,body), kind:'solution'});

const boothCases=svg(650,343,boundary(126,8,389,323,'SoundCommons'),
 actor(55,73,'Host'),actor(55,217,'Technician'),
 uc(224,62,'Book booth',{rx:74}),uc(224,150,'Move booking',{rx:74}),uc(224,238,'Record session',{rx:74}),uc(224,297,'Reset console',{rx:74}),
 uc(426,62,'Send guest link',{rx:74}),uc(426,147,'Check studio credit',{rx:74}),
 assoc(75,96,224,62,74),assoc(75,104,224,150,74),assoc(75,112,224,238,74),assoc(75,250,224,297,74),
 ext(532,127,113,40,'Credit Registry'),assoc(532,147,426,147,74),
 dep([224,62],[426,147],'include',{r1:[74,27],r2:[74,27],lx:326,ly:103}),dep([224,150],[426,147],'include',{r1:[74,27],r2:[74,27],ly:135}),
 dep([426,62],[224,62],'extend',{r1:[74,27],r2:[74,27],ly:53}));
const booth=svg(700,444,startDot(88,34),trans([[88,43],[88,53]]),
 state(12,53,150,'Idle',['do: show welcome']),state(276,53,157,'Calibrating',['entry: request level sample']),state(543,53,145,'Ready',['do: show meter']),
 state(12,310,150,'Fault',['entry: show error']),state(276,310,157,'Saving',['entry: write file']),state(543,310,145,'Recording',['do: collect audio','exit: stop capture']),
 trans([[162,86],[276,86]],'Reference entered\n[valid]',219,66),trans([[162,100],[196,100],[196,128],[120,128],[120,107]],'Reference entered [invalid]\n/ show rejection',102,143,'start'),trans([[433,81],[543,81]],'Level sampled\n[acceptable]',488,59),
 trans([[320,53],[320,42],[139,42],[139,53]],'Level sampled [too high] / show warning',228,36),
 trans([[604,53],[604,22],[5,22],[5,81],[12,81]],'After 30 s [no confirmation]',472,13),
 trans([[611,107],[611,310]],'Record\npressed',621,220,'start'),
 trans([[543,339],[433,339]],'Stop pressed',488,329),
  trans([[302,310],[302,222],[75,222],[75,107]],'File saved / show file reference',190,212),
 trans([[276,337],[162,337]],'Save failed',219,327),
 trans([[612,380],[612,419],[57,419],[57,364]],'Hardware fault detected',330,407),
 trans([[32,310],[32,107]],'Reset completed\n[hardware OK]',41,276,'start'));

export const firstMock = day('Mock 1: SoundCommons',
 exact('start','Mock 1 · 90 minutes',
  p('Use blank paper. Read the case and answer all three questions. Do not open the key or your notes. You can move a few minutes between questions without changing the total.')+timing(benchSchedule)+
  tip('At minute 84 start checking. Review actor placement, arrow direction, exception outcomes, guards and recovery.')),
 exact('case','SoundCommons: a community recording studio',
  task('A host can book a booth or move an existing booking. Both operations always check studio credit using an external Credit Registry. While booking, the host may send a guest link. A host can also record a session on a booth console. A technician can reset a faulty console. The console belongs to SoundCommons; the Credit Registry does not.',
   'For recording, the host opens the console and enters the session reference. The console validates that the booking belongs to the host and is currently usable. If validation fails, it shows a rejection and stays idle. If accepted, it samples the microphone level. A high sample returns the console to Idle with a warning; an acceptable sample makes it Ready. In Ready, the host sees the level meter and can press Record. No confirmation for 30 seconds returns the console to Idle.',
   'While Recording, the console captures audio until the host presses Stop. It then saves the file and displays its reference on success before returning to Idle. A hardware fault during Recording stops capture and enters Fault. A save failure also enters Fault. A technician can return Fault to Idle by completing a reset after the hardware passes checks.')+
  p('Scope for the state question: one console; do not model the full booking service as a state.')),
 exact('questions','Three questions',
  task('Q1 (25 points). Draw a use-case diagram for SoundCommons. Name each use case with a clear verb and an object. Each use case must be a complete story, not one small system step. State your boundary in one sentence.',
   'Q2 (35 points). Describe the use case Record session in a table. Use the seven core fields and include at least three exceptions.',
   'Q3 (40 points). Draw a UML statechart for one console. Describe all state transitions and the operations of each state.')+
  p('Label any extra assumptions. You do not need to design a file format, database or network protocol.')),
);
export const firstAnswers = day('Mock 1 key: SoundCommons',
 solved('rubric','Suggested marking · SoundCommons',
  table(['Question','Points by part','Total'],[['1','Boundary and actors 7; goals and associations 8; shared credit check with «include», or a clear written reason 6; guest link with «extend», or a clear written reason 4.','25'],['2','Seven fields 7; success path 14; three valid exceptions 12; consistency 2.','35'],['3','Six states and initial node 10; main transitions and guards 16; timeout and recovery 8; entry, do and exit behaviour 6.','40']])+
  p('Total: 100. Accept different names or line routes if the meaning holds. Count each root mistake once rather than at every step it affects.')+
  h('Mark in order')+steps('Mark the diagrams and table separately.','Circle the first point that changes the behaviour, and give one case that shows it.','Close the key, redraw the wrong part from the paper and check it again.')+
  tip('Fix only what needs fixing. Return to the relevant lesson if you do not know where to start.')),
 solved('q1','Question 1 · Use-case diagram',fig(boothCases,'The console is part of SoundCommons. Credit Registry is an external service actor.')+
  answer(p('The Host books, moves and records. The Technician resets the faulty console. Both Book booth and Move booking include Check studio credit. Send guest link extends Book booth when the host requests it.'))+
  p('Two goals share the credit check, so «include» is correct. Calibrate microphone and Save file are steps within Record session, not separate Host goals here.')),
 solved('q2','Question 2 · Record session table',
  answer(table(['Field','Suggested specification'],[['Use case','Record session'],['Primary actor','Host'],['Goal in context','To record a session in the booked booth and get a file reference.'],['Preconditions','A session reference has been issued, and the console is Idle.'],['Trigger','The host opens the booth console to record.'],
   ['Scenario',steps('The console asks for a session reference.','The host enters the reference.','The console validates ownership and the permitted time.','The console samples the microphone and shows an acceptable level on its meter.','The host presses Record within the confirmation window.','The console captures audio.','The host presses Stop.','The console stops capture and saves the file.','The console shows the file reference and returns to Idle.')],
   ['Exceptions','Step 3: invalid reference → show rejection, stay Idle. Step 4: level too high → warn, return Idle. Step 5: no confirmation for 30 s → return Idle. Step 6: hardware fault → stop capture, show fault. Step 8: save fails → show fault, issue no file reference.'],['Extra row: Postconditions','On success the saved file has a reference shown to the host. A failed attempt does not show a success reference.']]))+
  p('An issued reference is not necessarily valid. Requiring a valid reference up front would rule out the exception at step 3.')),
 solved('q3','Question 3 · Six console states',fig(booth,'Leaving Recording by either Stop or a fault runs exit: stop capture.')+
   answer(p('Read each arrow as event [guard] / effect. An invalid reference shows a rejection and stays in Idle; a high level shows a warning and returns to Idle; a saved file shows its reference before returning to Idle. Other actions, such as stopping capture, belong to the states as drawn. Only a completed reset with hardware OK leaves Fault.'))+
  p('The 30-second timeout starts on entry to Ready, not when the host opens the console.')),
 solved('trace','Trace four paths and log a mistake',
  table(['Pass','Path'],[['Successful session','Idle → Calibrating → Ready → Recording → Saving → Idle.'],['No Record press','Idle → Calibrating → Ready → Idle after 30 s.'],['Hardware fault during recording','Recording → Fault. Capture stops before the error is shown.'],['Save failure','Saving → Fault, no reference. A finished reset with working hardware takes Fault → Idle.']])+
  p('Combining Calibrating and Ready hides what happens on a high sample. Combining Saving and Idle hides the period before a file has been saved and given a reference.')+
  tip('Log one real error and try the part again after review. Do not copy the whole diagram.')),
);

const skyClasses=svg(650,491,
 cls(10,10,156,'Observatory',['siteName'],['listInstruments()']),cls(248,10,156,'Instrument',['serialNo'],['checkAvailability()']),cls(489,10,150,'OpticalInstrument',['aperture']),
 cls(10,175,156,'Observer',['memberNo'],['submitBooking()']),cls(248,175,156,'Booking',['status','duration'],['confirm()']),cls(489,175,150,'ObservationSlot',['startsAt'],['hasCapacity()']),
 cls(10,348,156,'SkyTarget',['catalogNo'],['showPosition()']),cls(248,348,156,'DecisionLog',['decision'],['stamp()']),cls(489,348,150,'Coordinator',['role'],['review()']),
 line([[166,51],[248,51]],{start:'dia'}),card(187,69,'1'),card(242,69,'0..*','end'),line([[489,40],[404,40]],{end:'tri'}),
 line([[166,205],[248,205]],{label:'submits',lx:206,ly:194}),card(172,223,'1'),card(242,223,'0..*','end'),
 line([[404,205],[489,205]],{label:'uses',lx:447,ly:194}),card(410,223,'0..*'),card(482,223,'1','end'),
 line([[381,84],[381,127],[568,127],[568,175]],{label:'scheduled on',lx:475,ly:117}),card(388,100,'1'),card(575,166,'0..*'),
 line([[248,236],[198,236],[198,382],[166,382]],{label:'targets',lx:190,ly:315,anchor:'end'}),card(242,251,'0..*','end'),card(172,401,'1'),
 line([[324,264],[324,348]],{label:'has decision log',lx:332,ly:307,anchor:'start'}),card(332,282,'1'),card(332,341,'0..1'),
 line([[404,382],[489,382]],{label:'reviewed by',lx:448,ly:372}),card(410,401,'0..*'),card(482,401,'0..1','end'));
const skySeq=seq(790,[a('u','Observer',68),o('s',':BookingScreen',206,115),o('b',':ReservationService',366,139),o('p',':ReservationPolicy',535,138),o('f',':ForecastSource',703,129)],[
  {m:['u','s','submitRequest(data)']},{m:['s','b','requestBooking(data)']},{m:['b','p','evaluate(data)']},
  {self:'p',left:true,text:'checkCapacity(slot)'},
 {m:['p','f','cloudCover(slot)']},{m:['f','p','cloud reading'],ret:true},{m:['p','b','policy decision'],ret:true},
 {frame:'alt',x:8,w:454,gx:79,guard:'accepted'}, {self:'b',left:true,text:'confirm()'}, {m:['b','s','booking reference'],ret:true,off:false},{m:['s','u','confirmation'],ret:true,off:false},
 {els:'rejected'},{m:['b','s','rejection reason'],ret:true},{m:['s','u','rejection notice'],ret:true},{end:1}]);
const skyScaffold=scaffold('PolicyTest\n(driver)','ReservationPolicy\n(unit)',['SlotCatalogStub','ForecastSourceStub'],'RESULTS\nPASSED / FAILED',['Duration 4, 5, 45, 46','Cloud 64, 65, 66','Slot full','No forecast','Request A, then B']);

export const secondMock=day('Mock 2: SkySessions',
 exact('start','Mock 2 · 90 minutes',p('Work without notes. Do not open Mock 1 or either key. Keep the reading and checking time so you do not miss quantities or cross-boundary roles.')+timing(skySchedule)+
 tip('Read the whole case, then read each question. In Question 5, do both the diagram and the test cases.')),
 exact('case','SkySessions: book an observation slot',
  task('A community observatory uses SkySessions for observation planning. Each Observatory houses zero or more Instruments, each of which belongs to one observatory. An OpticalInstrument is a kind of Instrument. Each ObservationSlot is scheduled on one instrument. An instrument may have several slots or none.',
   'An Observer can submit a Booking for one slot and one SkyTarget; each booking has one observer, one slot and one target. A slot or target may be referenced by many bookings. A new Booking may have no DecisionLog yet; once evaluated, it has at most one decision log. A Coordinator may review many logs. A log can be unreviewed or reviewed by at most one coordinator.',
   'When the observer submits a request on BookingScreen, ReservationService asks ReservationPolicy to evaluate it. A request duration must be an integer from 5 to 45 minutes inclusive. For a valid duration, the policy checks capacity through SlotCatalog. If capacity is available, it obtains cloud percentage from the external ForecastSource. The policy accepts only if cloud is at most 65%; no forecast produces a distinct unavailable result.',
   'If accepted, ReservationService confirms the booking and BookingScreen shows its reference. If rejected, the screen displays the reason without a confirmed booking. Assume the selected slot and target IDs exist; do not model how forecasts are calculated. An internal rule requires accepted or rejected decisions to leave exactly one log. An external venue agreement limits retention of observer contact details after the visit; the case does not state the limit.') ),
 exact('questions-a','Questions 1–3 · Requirements and structure',
  task('Q1 (18 points). Starting with “An observer can request a usable observing slot”, write at least five specific, testable functional requirements for valid and invalid requests, including the order of policy checks and a distinct result for a missing forecast.',
   'Q2 (15 points). Write one Product, one Organizational, and one External NFR. For each, identify the metric, target, and measurement conditions. Mark invented targets as assumptions.',
   'Q3 (22 points). Draw a 7–9-class domain class diagram. Show key attributes or operations, multiplicities on the associations, and the domain structure. Keep UI components and ForecastSource out of this domain view.')+
  p('If you combine details into another class, show how the model still allows an unreviewed log and an unevaluated new booking, and limits each to at most one link.')),
 exact('questions-b','Questions 4–6 · Interaction, testing and theory',
  task('Q4 (20 points). Draw a 4–5-lifeline sequence for a 20-minute request with capacity available. Focus on the forecast check and the two outcomes (a safe forecast and a forecast above the limit). Treat capacity checking as an internal operation of the policy in this sequence.',
   'Q5 (15 points). Test ReservationPolicy in isolation. Draw the test cases, driver, unit, stubs and results. Give at least one example each for interface, local data structures, boundary, independent paths and error handling. Assume the transient evaluation record must not retain a prior request’s rejection reason.',
   'Q6 (10 points). (a) A company sells SkySessions to any observatory and decides its features. Is it a generic or a customized product? Explain. (b) Which process activity fits each task? Explain. Task 1: “The team draws the classes for bookings and slots.” Task 2: “A developer corrects the 65% rule and runs the unit tests.” (c) What is regression testing, and when do you run it?')+
  tip('Check the units, inclusive limits and the order of checks before handing in your work.')),
);
export const secondAnswers=day('Mock 2 key: SkySessions',
 solved('rubric','Suggested marking · SkySessions',
  table(['Question','Points by part','Total'],[['1','Five testable rules 10; order and capacity or forecast handling 8.','18'],['2','Correct category plus a clear target 3; metric and test conditions 2, for each of three NFRs.','15'],['3','Classes and scope 6; attributes or operations 4; relationships 6; multiplicities 6.','22'],['4','Lifelines 4; calls and returns 6; alt 6; both actor outcomes 4.','20'],['5','Test cases, driver, unit, stubs and results 5; five test groups at 2 each.','15'],['6','Three parts worth 3, 4 and 3.','10']])+
  tip('Total: 100. Give credit to a different representation if it keeps the rules and has clear, consistent assumptions.')),
 solved('requirements','Questions 1–2 · Testable and measurable requirements',
   answer(h('Q1 · Functional requirements')+steps('If the duration is not an integer from 5 to 45 minutes inclusive, the system shall reject the request, show the reason, and check neither capacity nor forecast.','For a valid duration, the system shall check slot capacity before it asks for the forecast.','If the slot has no capacity, the system shall reject the request without asking for the forecast.','If no forecast is available, the system shall show “Forecast unavailable” and shall not confirm a booking.','If capacity is available and the returned cloud value is at most 65%, the system shall confirm the booking and show its reference.','If the cloud value is above 65%, the system shall reject the request and show the cloud limit as the reason.','The system shall record exactly one log entry for each accepted or rejected decision.')+
  h('Q2 · NFRs')+table(['Type','Suggested requirement','Verification'],[['Product','During a 15-minute run at 30 concurrent requests, ≥95% of responses finish within 2 seconds.','Wall-clock response time from submission to visible confirmation/rejection; count both outcomes.'],['Organizational','Every completed decision shall satisfy the internal audit rule.','Compare booking references against logs; exactly one log for 100% of completed decisions.'],['External','Under the fictional venue agreement, remove visit contact details within 30 days.','100% of completed-visit contacts absent by the target age; compare against known completed visits.']]))+
  p('Assumptions: load, time, percentages and the 30-day limit are examples.')),
 solved('classes','Question 3 · Domain class diagram',fig(skyClasses,'Nine classes. An unevaluated Booking can have no DecisionLog. An unreviewed log can have no Coordinator.')+
  list('Read from one Booking: exactly one SkyTarget, Observer and ObservationSlot.','The diamond touches Observatory. The triangle touches Instrument.','ForecastSource appears in the interaction and test scaffold, not in this domain view.')),
 solved('sequence','Question 4 · Sequence diagram with two outcomes',fig(skySeq,'Duration 20 is valid and capacity is available. The policy checks capacity internally. Show what happens when it gets the forecast.')+
  answer(p('Assumptions: the forecast is available in this question, and “accepted” means a valid request with a safe returned forecast. A 65% reading enters the accepted branch; 66% enters the rejected branch. Only the accepted branch calls confirm(). Writing the decision log is part of evaluate(data) and is not shown.'))+
  tip('The forecast does not go directly to the Observer. The policy returns a decision, then the service returns either a reference or a reason to the screen.')),
 solved('tests','Question 5 · Driver, stubs and five test groups',fig(skyScaffold,'Test the policy on its own. The driver sets responses in SlotCatalogStub and ForecastSourceStub and compares results with the expected decision.')+
  answer(table(['Group','Input, setup, expected result'],[['Interface','Pass slot ID and integer duration. A complete response contains a decision and a reason when rejected.'],['Local data structures','Run request A with cloud 66, then B with cloud 65 using the same unit. B has no leftover rejection reason.'],['Boundary','Try duration 4/5 and 45/46 in separate runs with space and clear sky; deny 4 and 46. For duration 20 use cloud 64/65/66; accept 64 and 65, reject 66.'],['Independent paths','Cover invalid, full, safe and cloudy paths; in the first two, assert that the forecast stub was not called.'],['Error handling','ForecastSourceStub supplies missing forecast. Return “Forecast unavailable”, distinct from cloud above 65, and do not return acceptance.']]))),
 solved('theory','Question 6 · Theory and next steps',
  answer(p('<b>(a)</b> Generic, because it is sold to many customers and the developer controls the requirements.')+p('<b>(b)</b> Task 1 is Modeling, because the team draws a design before coding. Task 2 is Construction, because it includes coding and testing.')+p('<b>(c)</b> Run the old tests again after every change, to check that the change did not break working parts.'))+
  h('Choose one priority error')+p('If you got 65% wrong, write the comparison and test both sides before editing the diagram. To check multiplicity, start with a new booking that has no log. For test doubles, follow the call that leaves the unit.')+
  tip('These are practice answers. Other answers can score if they preserve the rules and state their assumptions.')),
);