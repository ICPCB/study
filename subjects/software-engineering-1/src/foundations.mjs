import { svg,text,actor,ext,boundary,uc,assoc,dep,line,seq,startDot,endDot,act,dia,bar,flow,a,o,en,p,h,list,steps,table,fig,task,answer,tip,lp } from './content.mjs';

const width = 650;
const usecase = (x,y,label,rx=82)=>uc(x,y,label,{rx});
const community = svg(width,370,
 boundary(128,8,420,354,'Community Stage'),
 actor(54,77,'Organizer'), actor(54,238,'Caretaker'),
 usecase(236,64,'Reserve rehearsal'), usecase(236,145,'Move rehearsal'), usecase(236,227,'Record room condition'),
 usecase(438,64,'Request chairs'), usecase(438,147,'Check room availability'), usecase(236,309,'Close room for repair'),
 assoc(73,99,236,64,82), assoc(73,107,236,145,82), assoc(73,258,236,227,82), assoc(73,268,236,309,82),
 dep([438,64],[236,64],'extend',{r1:[82,27],r2:[82,27],ly:55}),
 dep([236,64],[438,147],'include',{r1:[82,27],r2:[82,27],lx:334,ly:105}),
 dep([236,145],[438,147],'include',{r1:[82,27],r2:[82,27],ly:136}));
const verifySlot = svg(650,144,
 boundary(131,7,365,129,'Room portal'),actor(62,39,'Organizer'),uc(290,74,'Reserve rehearsal'),
 assoc(79,58,290,74),ext(513,55,135,38,'Calendar feed'),assoc(513,74,290,74));
const rehearsalRows = [
 ['Use case','Reserve rehearsal'],['Primary actor','Organizer'],['Goal in context','To get one room confirmed for a rehearsal at the chosen time.'],['Preconditions','The organizer has a portal account.'],['Trigger','The organizer opens the room reservation screen.'],
 ['Scenario',steps('The portal asks for a date, time and duration.','The organizer enters all three values.','The portal checks room availability and lists matching rooms.','The organizer selects a room.','The portal shows the room, time and booking conditions.','The organizer accepts the booking conditions.','The portal checks that the selected slot is still open and reserves it.','The portal shows the reference and booking details.','The organizer acknowledges the confirmation.')],
 ['Exceptions','Step 3: No room matches; show alternatives without a booking.<br>Step 6: The organizer declines the conditions; close the draft.<br>Step 7: The slot has been taken; refresh choices without issuing a reference.'],
 ['Extra row: Postconditions','On success exactly one reservation exists for the chosen room and period. An aborted attempt creates no reservation.']];

export const useLessons = [
 lp('drawing','Read a small use-case diagram',
  fig(verifySlot,'Find the boundary, the human actor, the external service, the use case and the association. Assumption: the calendar feed is external.')+
  h('Three questions for each action')+steps('Who benefits, and what result can they see?','Is this a goal or a step that serves another goal?','Who exchanges information across the boundary? Without an outside role, this may just be an internal step.')+
  table(['Signal in the case','First choice'],[
   ['“uses a kiosk / app”','An interface, not automatically an actor.'],['“always checks …”','If two or more use cases need it, use include. If only one needs it, write it as a step in the table.'],['“may also request …”','Consider extend if the main goal still works without this extra step.'],['“provides an external feed”','An external data source can be an actor.']])+
  tip('The word “may” is not enough. Identify the base goal and where the optional behaviour fits. Vietnamese rescue note: Include là phần bắt buộc; extend là phần thêm có điều kiện.')),
 lp('work-map','Worked example: a community stage, steps 1 and 2',
  task('An organizer reserves or moves a rehearsal. Both actions always check room availability. While making a new reservation, the organizer may request extra chairs. A caretaker records the condition of a room or closes it for repair. The portal itself manages the calendar.')+
  table(['Case wording','Name to try','Why keep it?'],[
   ['reserves a rehearsal','Reserve rehearsal','The organizer gets a confirmed room.'],['moves a rehearsal','Move rehearsal','The booking stays, but its time changes.'],['always checks availability','Check room availability','Two goals share it, so include is correct. It is not a goal of the organizer.'],['may request extra chairs','Request chairs','The room can be booked without extra chairs.'],['records room condition','Record room condition','The caretaker saves a condition report.'],['closes a room for repair','Close room for repair','The room stops accepting reservations.']])+
  p('First circle the roles. Then name each result with a verb and a clear object. This portal owns the calendar, so there is no separate Calendar actor here.')),
 lp('work-drawing','Worked example: place and connect the goals',
  fig(community,'Two roles and six use cases, including the required check and the optional extra.')+
  steps('Place actors outside the rectangle and goals inside it.','Connect the organizer to booking and moving; connect the caretaker to recording condition and closing the room.','Read both include arrows from the main goals towards the check.','Read extend from Request chairs back to Reserve rehearsal. The extra request fits at confirmation.')+
  tip('Association lines do not show time. Write the required order of checks in the scenario.')),
 lp('work-table','Worked example: write a rehearsal booking',
  answer(table(['Field','Suggested model'],rehearsalRows))+
  p('Step 3 checks the request; step 7 rechecks one slot. Another organizer could take it while the user reads the terms. Do not require a free room as a precondition.')+
  tip('Accepting and declining at step 6 are different branches. A postcondition describes the final state, not a replay of the steps.')),
 lp('errors','Seven common use-case mistakes',
  table(['Mistake','How to spot it','How to fix it'],[
   ['Vague name','Manage / handle','Name the result: Move rehearsal.'],['An internal calculation','Compare seat counts','Put it within the goal that needs it.'],['Reversed include','The shared step points to its callers','Point both arrows into the shared step.'],['Required behaviour drawn as extend','The main goal fails without the extra','Use include or put it in the normal path.'],['Internal part drawn outside','A database or booking screen is outside','Set the boundary before choosing actors.'],['Trigger listed as a precondition','“Clicks Submit” is listed as already true','A trigger happens; a precondition is already true.'],['Only system steps','No person chooses or confirms anything','Separate prompts, user actions and system responses.']])+
   tip('Count seven core fields, in this order: Use case, Primary actor, Goal in context, Preconditions, Trigger, Scenario, Exceptions.')),
 lp('spot','Find the mistakes: borrowing sheet music',
  task('The Music Archive lets a visitor borrow a score or renew a loan. Both always need the visitor to sign in with a reader card. During a normal loan, the visitor may also request a large-print copy. Spot four errors in the draft below.')+
  table(['Line','Draft'],[['1','Use case: Manage scores'],['2','Actor Visitor is drawn inside the archive portal'],['3','Sign in «include» → Borrow score'],['4','Precondition: the visitor clicks Borrow']])+
  p('For each line, name the broken rule and fix it. Then write the direction of the extension for a large-print copy.')),
];
export const useSpot = lp('s-spot','Find-the-error key: borrowing sheet music',
 answer(steps('Rename the use case Borrow score; “Manage” does not identify the visitor’s objective.','Move the Visitor actor outside the portal boundary.','Point «include» from Borrow score to Sign in. Renew loan needs it too, so draw a second «include» from Renew loan to Sign in.','Move clicking Borrow to Trigger. A suitable precondition is that the visitor has a reader card.'))+
 p('Optional arrow: '+en('Request large-print copy «extend» → Borrow score')+'. A large-print copy that is always required would not be an extension.'));
export const useExtra = lp('task2','Transfer task: get a workshop recording',
 task('A registered participant opens a media portal, selects a workshop and chooses an audio format. The portal asks an external Consent Registry if the recording can be released. If consent is missing, it denies release. If consent is present, it shows available download formats. The participant accepts the use notice, downloads a file and sees a receipt. If the chosen format has disappeared, the portal offers other formats without a receipt.',
  'Draw the use-case diagram for obtaining a recording. Then write the use-case table with the seven core fields and name at least two exceptions. Explain why converting audio does not need its own use case.')+
  tip('Optional after the main task. Assume the boundary is the media portal; do not invent a class for the team that edits recordings.'));
export const useExtraAnswer = lp('s-task2','Suggested solution: workshop recording',
 fig(svg(650,128,boundary(135,5,365,119,'Media portal'),actor(60,30,'Participant'),uc(315,74,'Obtain recording'),assoc(79,49,315,74),ext(536,54,108,40,'Consent\nRegistry'),assoc(536,74,315,74)),'The Consent Registry is outside the boundary. Converting a file is not a separate goal.')+
 answer(table(['Field','Suggested answer'],[['Use case','Obtain recording'],['Primary actor','Participant'],['Goal in context','To get a workshop recording in the chosen audio format.'],['Preconditions','The participant is registered and has the portal open.'],['Trigger','The participant selects a workshop.'],
 ['Scenario',steps('The portal displays the audio formats.','The participant chooses a format.','The portal asks the Consent Registry if the recording can be released.','The Consent Registry confirms consent.','The portal displays the available download formats and the use notice.','The participant accepts the use notice.','The participant downloads the file.','The portal displays a receipt.')],
 ['Exceptions','Step 4: Consent is missing. Deny release; no file or receipt.<br>Step 5: The chosen format is no longer available. Offer other formats; show no receipt until a download succeeds.<br>Step 6: The participant declines the notice. Send no file (assumption).'],['Secondary actors','Consent Registry'],['Postconditions','On success the participant has the file and a receipt; otherwise neither is issued.']])));

const chartAlt = seq(650,[a('p','Visitor',68),o('s',':CaptionScreen',270,147),o('q',':CaptionIndex',520,150)],[
 {m:['p','s','chooseLanguage(code)']},{m:['s','q','findCaptions(code)']},{m:['q','s','lookup result'],ret:true},
 {frame:'alt',x:8,w:628,gx:80,guard:'captions exist'},{m:['s','p','captions'],ret:true,off:false},{els:'not found'},{m:['s','p','unavailable notice'],ret:true},{end:1}]);
const workSeq = seq(790,[a('r','Reader',68),o('s',':BundleScreen',211,116),o('c',':BundleBuilder',371,116),o('i',':PageCatalog',531,110),o('x',':ZipWriter',691,114)],[
 {m:['r','s','exportBundle(ids)']},{m:['s','c','buildBundle(ids)']},{frame:'loop',x:290,w:315,gx:95,guard:'for each page ID'},
 {m:['c','i','fetchPage(id)']},{m:['i','c','page data'],ret:true},{end:1},
 {self:'c',text:'sortPages()'},{m:['c','x','writeZip(pages)'],lx:608},{m:['x','c','archive bytes'],ret:true,lx:608},
 {m:['c','s','archive bytes'],ret:true},{m:['s','r','download'],ret:true}]);
const secondSeq = seq(760,[a('l','Listener',68),o('s',':PlaylistView',221,119),o('p',':PlaylistBuilder',379,126),o('c',':TrackCatalog',552,138)],[
 {m:['l','s','createPlaylist(ids)']},{m:['s','p','build(ids)']},{frame:'loop',x:300,w:320,gx:95,guard:'for each selected ID'},
 {m:['p','c','readTrack(id)']},{m:['c','p','track metadata'],ret:true},{end:1},{self:'p',text:'computeLength()'},
 {m:['p','s','playlist, duration'],ret:true},{m:['s','l','playlist summary'],ret:true}]);

export const sequenceLessons = [
 lp('drawing','An alt frame: one result, two paths',fig(chartAlt,'The lookup result arrives before the guard is checked. Only one branch runs.')+
  steps('Write alt in the upper-left tab.','Write each guard in square brackets.','The dashed divider separates the branches. It is not a return.','If there is only one optional part with no else, consider opt.')+
  p('Do not put two steps that both run into separate alt branches.')),
 lp('work-map','Worked example: export several pages as one file',
  task('A reader chooses archive page IDs and exports a bundle. The screen asks a builder to fetch each page from a catalog. The builder sorts the loaded pages, then sends them to a ZIP writer. The file becomes available to the reader. Assume all requested pages exist.')+
  table(['Step','Participant and data','Why'],[
   ['Select the IDs','Reader → BundleScreen: exportBundle(ids)','The reader does not call the archive directly.'],['Pass on the request','BundleScreen → BundleBuilder: buildBundle(ids)','The screen is not the builder.'],['Read each page','BundleBuilder ↔ PageCatalog','One call per ID.'],['Sort and pack','BundleBuilder calls its own sortPages(), then calls ZipWriter.','Sorting and writing the file are separate jobs.'],['Return the result','ZipWriter → BundleBuilder → BundleScreen → Reader','Results travel back through the callers.']])+
  tip('Assumption: all pages exist. Do not add an alt for missing pages on this path.')),
 lp('work-drawing','Worked example: loop and self-message',fig(workSeq,'Five lifelines. Fetch each page in the loop. The self-message is outside it.')+
  p('Put fetchPage and page data inside loop. Call sortPages once after collecting everything. The ZIP writer gets sorted pages, not IDs from the screen.')+
  p('With two IDs, expect two calls and results from the catalog but only one ZIP file. Trace both groups on paper.')),
 lp('errors','Sequence: check labels and arrow direction',
  table(['Mistake','Fix'],[['Lifeline named as a verb','Name the role or the object that does the work.'],['Actor calls a data object','Use the interface unless the actor really calls that API.'],['Return points the wrong way','Find the original caller and return to it.'],['Repeated action is outside loop','Put the repeated call and result inside the frame.'],['Guards overlap','Use disjoint conditions that cover all outcomes in scope.'],['Self-message drawn as a return','A self-call goes back to the same lifeline. A result for another participant still uses a return.']])+
  tip('Read down, not across. Keep all lifelines, even if some are unused at a step.')),
 lp('spot','Find four mistakes in a list export',
  task('Expected: a viewer sends the selected list ID to the screen. The screen asks the ListStore for the entries. The store returns entries to the screen, which returns the list view to the viewer. Only the first request crosses the product boundary.')+
  table(['Line','Sender → receiver','Label and line style'],[['1','Viewer → ListStore','openList(id), solid'],['2','Screen → ListStore','entries, solid'],['3','ListStore → Screen','entries, solid'],['4','Viewer → Screen','list view, dashed']])+
  p('Each line has one error: wrong receiver, wrong call label, wrong line style or wrong return direction. Change only what is wrong.')),
 lp('task2','Practice: build a playlist and total its duration',
  task('A listener selects two or more track IDs. PlaylistView sends the list to PlaylistBuilder. For each ID, PlaylistBuilder calls TrackCatalog and receives one track and its duration. After collecting all tracks, PlaylistBuilder itself computes the total duration once, then returns the playlist and duration to the view. The view shows the finished summary. Assume the catalog finds every selected ID.',
  'Draw the interaction including the loop, a self-message and the return to the listener. Show which participants are active.')+
  tip('Trace three IDs. Which arrows run three times? How many times do you total the duration?')),
];
export const seqSpot = lp('s-spot','Find-the-error key: list export',
 answer(table(['Line','Corrected interaction'],[['1','Viewer → Screen: openList(id), solid.'],['2','Screen → ListStore: findEntries(id), solid.'],['3','ListStore → Screen: entries, dashed.'],['4','Screen → Viewer: list view, dashed.']]))+
 p('Use the order Viewer, Screen, ListStore to read the diagram easily. Error 4 is direction, not line style.'));
export const seqExtra = lp('s-task2','Suggested solution: playlist and total duration',
 fig(secondSeq,'Four lifelines. Total the duration once after collecting track details.')+
 answer(p('The loop contains only the catalog lookup and its return. The self-message runs on PlaylistBuilder after the loop. For lengths 35, 45 and 50 seconds the summary gives 130 seconds, not the last track’s 50 seconds.'))+
 tip('For a missing ID, the case would need to say whether to skip it or cancel the playlist. Do not invent the rule.'));

const parallel = svg(640,269,startDot(320,12),flow([[320,21],[320,42]]),bar(173,45,294),
 flow([[198,48],[198,84]]),flow([[442,48],[442,84]]),act(198,105,'Prepare title card'),act(442,105,'Encode audio'),
 flow([[198,126],[198,164]]),flow([[442,126],[442,164]]),bar(173,167,294),flow([[320,170],[320,192]]),act(320,210,'Assemble clip',170,34),flow([[320,227],[320,242]]),endDot(320,253));
const stampLoop = svg(650,476,
 line([[15,35],[643,35],[643,459],[15,459],[15,35]]),line([[257,35],[257,459]]),line([[15,61],[643,61]]),text(132,53,'Operator',{bold:true}),text(445,53,'Receipt scanner',{bold:true}),
 startDot(124,84),flow([[124,93],[124,109]]),act(124,130,'Load a batch',156),flow([[202,130],[368,130]]),dia(384,130,16),
 flow([[384,146],[384,170]]),dia(384,186,16),
 flow([[384,202],[384,216]],'[a slip remains]',394,213,'start'),act(384,237,'Read next slip',160),flow([[384,258],[384,278]]),dia(384,294,16),
 flow([[368,294],[124,294],[124,318]],'[unreadable]',180,283),act(124,339,'Set slip aside',156),flow([[124,360],[124,405],[299,405]]),
 flow([[384,310],[384,328]],'[readable]',394,323,'start'),act(384,349,'Save one receipt',160),flow([[384,370],[384,405],[331,405]]),dia(315,405,16),
 flow([[315,421],[315,444],[632,444],[632,101],[384,101],[384,114]]),
 flow([[400,186],[546,186],[546,329]],'[none remains]',506,176),act(546,350,'Show total saved',150),flow([[546,371],[546,403]]),endDot(546,414));
const scanPractice = svg(650,380,
 startDot(309,12),flow([[309,21],[309,39]]),act(309,60,'Open checklist',154),flow([[309,81],[309,101]]),dia(309,117,16),flow([[309,133],[309,155]]),dia(309,171,16),
 flow([[325,171],[510,171],[510,197]],'[none remains]',430,162),act(510,218,'Issue counts',156),flow([[510,239],[510,263]]),endDot(510,274),
 flow([[309,187],[309,217]],'[entry remains]',321,207,'start'),act(309,238,'Check next entry',158),flow([[309,259],[309,281]]),dia(309,297,16),
 flow([[293,297],[109,297],[109,317]],'[match]',206,286),act(109,338,'Increment passed',151),flow([[109,359],[19,359],[19,117],[293,117]]),
 flow([[325,297],[524,297],[524,317]],'[no match]',429,286),act(524,338,'Increment flagged',151),flow([[524,359],[629,359],[629,117],[325,117]]));
const branchDemo = svg(646,223,
 startDot(322,13),flow([[322,22],[322,36]]),act(322,57,'Check label',132),flow([[322,78],[322,92]]),dia(322,106,14),
 flow([[308,106],[161,106],[161,128]],'[legible]',230,97),flow([[336,106],[492,106],[492,128]],'[illegible]',416,97),
 act(161,149,'Keep label',130),act(492,149,'Print replacement',162),flow([[161,170],[161,187],[308,187]]),flow([[492,170],[492,187],[336,187]]),dia(322,187,14),flow([[322,201],[322,208]]),endDot(322,211));

export const activityLessons = [
 lp('drawing','Small diagrams, six symbols to find',fig(branchDemo,'Start, action, decision with guards, merge and activity final. Alternative paths meet at the merge.')+
  fig(parallel,'The thick bar is the sixth mark. A fork starts two paths and a join waits for both.')+
  table(['Question','Answer'],[['How many paths run after the split?','A decision chooses one. A fork starts all.'],['How many inputs must arrive?','A merge takes one; a join waits for all started paths.']])+
  tip('Even if audio is ready first, the clip cannot be assembled until the title card is ready.')),
 lp('work-drawing','Worked example: scan a stack of receipts',fig(stampLoop,'Two lanes show responsibility. Each pass consumes one slip, even if it cannot be read.')+
  steps('The operator loads the stack. A merge takes the first path and every loop back.','Check whether a slip remains before reading. Each read removes one slip from the queue.','The operator sets an unreadable slip aside; the scanner saves a readable one. Both routes return to the merge.','Show totals only when no slips remain. An empty tray takes that exit immediately.')),
 lp('work-trace','Trace the loop with a table',
  table(['Pass','Slips left before reading','Condition','Saved after this pass'],[['0','3','Not read yet','0'],['1','3','Legible','1'],['2','2','Unreadable, set aside','1'],['3','1','Legible','2'],['4','0','Exit via none remains','2']])+
  p('Count read attempts separately from saved slips. If the number left drops only on success, an unreadable slip can repeat forever.')+
  h('Try to break it')+list('One bad slip: one attempt, nothing saved, but the activity still ends.','Empty tray: never reach Read next slip.','Set slip aside is in the operator lane; the scanner cannot do that by hand.')+
  tip('Choose start and end, list actions, place decisions, connect merges and loops, add lanes and parallel paths if needed, then trace.')),
 lp('errors','Activity: check each branch',
  table(['Common mistake','Fix'],[['Decision has no guards','Write a condition on each outgoing path.'],['Two guards are true for one input','Trace the boundary and make the choices complete and disjoint.'],['Two alternatives enter a join','Use a merge; the other alternative does not run.'],['An error enters a parallel join','Give it its own exit or explicitly cancel parallel work.'],['The loop does not make progress','Increase an index or remove an entry before looping.'],['Lanes are in time order','Use responsibility to choose the lane.']])+
  task('A draft workflow reads a parcel, then checks whether any parcel remains. If yes, both “assign shelf A” and “assign shelf B” run even though the size selects only one shelf. If no, the draft loops back. Identify three errors and state how to correct them.')+
  p('Mark three errors first. Trace an empty tray and an oversized parcel separately.')),
 lp('task2','Practice: check meal vouchers',
  task('MealCount opens a checklist of meal vouchers. It processes each unchecked entry exactly once. It compares the voucher to the prepared order; increase Passed for a match, otherwise increase Flagged. When no entry remains, issue both counts. The checklist can be empty.',
   'Draw the activity diagram using a loop with an exit and a guarded decision for the match. Trace an empty list and a list of three entries with one mismatch.')+
  tip('“Is there another item?” and “Does this item match?” are different decisions.')),
];
export const activitySpot = lp('s-errors','Find-the-error key: sort parcels',
 answer(steps('Check for a remaining parcel before attempting to read the next one.','Use a decision for shelf A versus B; size determines one branch. Merge the alternatives before going back.','Exit when no parcels remain; do not return to the read step.'))+
 p('An empty tray reads nothing. One large parcel gets one shelf and the loop stops when the tray is empty.'));
export const activityExtra = lp('s-task2','Suggested solution: check meal vouchers',fig(scanPractice,'There are two decisions. The upper diamond merges the first and later passes.')+
 answer(table(['Input','Passed','Flagged'],[['Empty checklist','0','0'],['Match, mismatch, match','2','1']]))+
 p('Check next entry marks that entry as checked. Either branch reduces the unchecked count by one before the next pass.'));
