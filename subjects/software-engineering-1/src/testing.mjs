import { svg, startDot, state, trans, timer, p, h, list, steps, table, fig, task, answer, tip, lp, code, keys, practice } from './content.mjs';
import { scaffold } from './scaffold.mjs';

const locker = svg(650, 268, startDot(70, 22), trans([[70, 31], [70, 62]]),
  state(10, 62, 130, 'Free'), state(260, 62, 130, 'Reserved'), state(510, 62, 130, 'Open'),
  state(510, 200, 130, 'Occupied'), state(10, 200, 130, 'Out of Service'),
  trans([[140, 76], [260, 76]], 'reserve', 200, 69), trans([[390, 84], [510, 84]], 'open', 450, 76),
  trans([[325, 62], [325, 34], [110, 34], [110, 62]], 'timeout', 220, 27),
  trans([[575, 106], [575, 200]], 'close', 583, 157, 'start'),
  trans([[510, 222], [200, 222], [200, 97], [140, 97]], 'collect', 350, 214),
  trans([[45, 106], [45, 200]], 'fault', 38, 157, 'end'), trans([[105, 200], [105, 106]], 'repair', 112, 157, 'start'));
const stock = scaffold('StockTest\n(driver)', 'NotebookStock\n(unit)', ['StockSourceStub', 'LabelPrinterStub'], 'RESULTS\nPASSED / FAILED',
  ['Interface: reserve 2', 'Local data: 2, then 3', 'Boundary: 0, 1, 4, 5, 6', 'Paths: yes / no / error', 'Error: source is down']);
const poster = scaffold('PosterQuoteTest\n(driver)', 'PosterQuote\n(unit)', ['RateTableStub'], 'RESULTS\nPASSED / FAILED',
  ['1 → 7 credits', '9, then 10 → 31, 32', '0 and 21 → InvalidCount', '9 and 10: both paths', 'Table down →', '     RateUnavailable']);

export const testingMain = [
  lp('learn', 'Design tests from expected behaviour',
    p('<b>Verification</b> asks: does the product follow its specification? <b>Validation</b> asks: does it do what users really need? A device can meet its written rules and still solve the wrong problem.') +
    table(['Way to choose a test', 'What you do'], [['Black-box', 'Use the specification. Do not look at the code.'], ['White-box', 'Use the paths, conditions and loops in the code.'], ['Boundary', 'Test just below, on and just above a limit.'], ['Equivalence partitions', 'Choose one value from each group that behaves alike.'], ['Requirements-based', 'Read one requirement and write tests for it.'], ['State-based', 'Follow events until every state has been visited.']]) +
    h('A short test procedure') + steps('Write the starting conditions.', 'Write the input and the action.', 'Work out the expected result from the requirement, not from the program.', 'Run the test, compare and record the result.') +
    p('<b>To record a test, write:</b> number, requirement, expected result, passed or failed, date, comment.') +
    tip('A test can show that a defect exists. Passing tests do not prove that there are no defects.')),
  lp('stages', 'Three stages of testing',
    answer(table(['Stage', 'Who tests?', 'Goal'], [['<b>Development testing</b> [khi phát triển]', 'The development team', 'Find bugs while building'], ['<b>Release testing</b> [bản phát hành]', 'A separate team', 'Check that a complete version meets its requirements and is good enough to release'], ['<b>User testing</b> [người dùng]', 'Users or customers', 'Try it in their own environment']])) +
    p('<b>Development testing has three parts:</b> unit (one class or method) → component (several units; look at their interfaces) → system (the whole system; look at how the parts work together).') +
    h('User testing has three types') + table(['Type', 'Where and who?', 'Example: a campus food app'], [['<b>Alpha</b>', 'Users work with the developers at the developers’ site', 'Ten students try it in the developers’ office'], ['<b>Beta</b>', 'A release goes to users, who report problems', '200 students install an early version and send bug reports'], ['<b>Acceptance</b>', 'The customer decides to accept or reject the system', 'The university runs agreed tests before it accepts the app']]) +
    p('<b>Developer system testing</b> looks for defects in the integrated system. <b>Release testing</b> is usually black-box: a separate team checks a complete version against its specification.') +
    p('<b>Acceptance:</b> agree on criteria, plan the work, derive and run tests, discuss the results, then accept or reject.') +
    tip('If asked for the component-testing lecture’s spiral, use unit → integration → validation → system. It is not the three-stage list above.')),
  practice(lp('stages-task', 'Practice: name the testing stage',
    p('Name the stage. For development testing, add unit, component or system. For user testing, add alpha, beta or acceptance. Give one reason each.') +
    task('1. A developer checks one method that adds tax to a price.<br>2. Two developers check how the cart and the payment part work together.<br>3. A separate team checks a complete version against every requirement.<br>4. Six guests try a hotel app with the developers in the developers’ office.<br>5. 300 people install an early version at home and report problems.<br>6. The hotel that ordered the app runs agreed tests and decides whether to take it.') +
    tip('Look for two clues: who runs the test, and where.'))),
  lp('goals', 'Two goals of testing, and checks without running',
    table(['', 'Validation testing', 'Defect testing'], [['Goal', 'Show that the software meets its requirements', 'Find faults'], ['Input', 'Normal, expected use', 'Unusual or extreme input'], ['A <b>successful</b> test', 'The system works correctly', 'The system fails, so you have found a defect']]) +
    p('Example: a ticket app sells 2 tickets (validation testing). Ask it for −1 tickets (defect testing).') +
    h('Inspection and testing') + p('<b>Inspection</b> [rà soát]: people read documents or code. The program does not run. <b>Testing</b> runs the program. Use both. An inspection works on unfinished software, but it cannot check performance or usability. Testing every possible input is impossible.') +
    h('Performance and stress testing') + p('<b>Performance testing:</b> raise the load step by step until the system becomes too slow. <b>Stress testing</b> [thử quá tải]: overload the system on purpose and see how it fails.') +
    p('<b>Use-case testing:</b> run one complete use case, including its exceptions. <b>Scenario testing:</b> follow a realistic story that may span several use cases. For example, a student signs in, reserves a room, moves the booking and checks the update.') +
    h('Try it') + p('Name each one. (a) Three people read a design to find mistakes. (b) A tester types letters into a “number of seats” field. (c) A team sends 50,000 requests to a server built for 5,000. (d) A tester books one normal seat and checks the ticket.')),
  lp('reqtest', 'Write a requirements test: Set up → action → Check',
    p('A requirements test checks one requirement. Write it in plain sentences. No code is needed.') +
    steps('<b>Set up</b> [chuẩn bị]: the starting data and state.', '<b>Action</b> [thao tác]: one thing happens.', '<b>Check that</b> [kiểm tra rằng]: the result you must see. Take it from the requirement.') +
    task('FreshBox watches the fridges of a food shop. <b>R1.</b> If a fridge stays above 8 °C for 10 minutes, the system shall send an alert to the shop manager. <b>R2.</b> When the fridge returns to 8 °C or below, the system shall clear the alert.') +
    table(['Idea', 'Test'], [['Normal', '<b>Set up</b> a fridge at 5 °C with no alert. Keep it at 5 °C for 10 minutes. <b>Check that</b> no alert is sent.'], ['Rule is broken', '<b>Set up</b> a fridge at 5 °C with no alert. Raise it to 9 °C for 10 minutes. <b>Check that</b> the manager gets one alert.'], ['On the limit', '<b>Set up</b> a fridge at 8 °C with no alert. Keep it there for 10 minutes. <b>Check that</b> no alert is sent.'], ['Two at once', '<b>Set up</b> fridges A and B at 5 °C. Raise both to 9 °C for 10 minutes. <b>Check that</b> there are two alerts, one for each.'], ['There and back', '<b>Set up</b> a fridge at 5 °C with no alert. Raise it to 9 °C for 10 minutes. <b>Check that</b> an alert is active. Lower it to 5 °C. <b>Check that</b> the alert is cleared.']]) +
    tip('Try a normal case, one violation, boundaries, multiple violations independently and together, and recovery. Check what a user can see, not a database row, JSON value or function return.')),
  lp('water-alert', 'Worked example: tests for a fish-farm alert',
    task('HarborPond reads dissolved oxygen and conductivity at each pond. Assume safe readings are at least 5.0 mg/L oxygen and at most 1500 µS/cm conductivity. The dashboard shows each pond’s current status. Entering Warning sends an alert naming the pond and the breached limits.') +
    table(['Set up', 'Action', 'Check that'], [
      ['Pond A is safe (7.0 mg/L, 800 µS/cm). Reset to this state for each trial.', 'Take both readings, then in separate trials lower oxygen to 4.0, raise conductivity to 1800, or do both.', 'Safe: no alert. Each single breach names only its own cause. Both breaches are named if they occur together.'],
      ['Pond A is safe; conductivity stays at 800.', 'Try 5.1, 5.0 and 4.9 mg/L independently.', 'Only 4.9 triggers a warning.'],
      ['Pond A is safe; oxygen stays at 7.0.', 'Try 1499, 1500 and 1501 µS/cm independently.', 'Only 1501 triggers a warning.'],
      ['Ponds A and B are safe.', 'Lower only B to 4.0 mg/L, then restore it to 7.0.', 'B alone enters Warning and is named in the alert. When B recovers, it shows Safe again.'],
      ['Pond A is safe.', 'Disconnect its oxygen sensor.', 'Show that the reading is missing; do not label A Safe. This is an assumed failure rule.']
    ]) +
    tip('Test the return to Safe. Checking only whether an alert appears would miss a warning that never clears.')),
  practice(lp('reqtest-task', 'Practice: tests for a car park',
    task('ParkEasy controls a car park with 50 spaces. When all spaces are taken, the system shall show “Full” and keep the entry gate closed. When a car leaves a full car park, the system shall show “Spaces” and allow one car to enter.',
      'Write at least four requirements tests. Use <b>Set up</b> and <b>Check that</b>.') +
    p('<b>Words in this case:</b> space [chỗ đỗ] · gate [cổng] · leave [rời đi]') +
    h('Before you check') + list('Does each test start with data, such as “49 cars”?', 'Does each test have one clear result?', 'Did you test 49 and 50 cars?', 'Did you go from “Spaces” to “Full” and back?'))),
  lp('statetest', 'Behavioral testing: visit every state',
    p('Start from a statechart. A test case is a list of events, joined by •. Together, the test cases must visit <b>every state</b> [đi qua mọi trạng thái]. Write at least three test cases.') +
    fig(locker, 'A pickup locker with five states.') +
    steps('Follow the main story once.', 'List the states you have not visited.', 'Add a test for each one. Write the states you expect.') +
    answer(table(['Test', 'Events', 'Expected states'], [['s1', 'reserve • open • close • collect', 'Free → Reserved → Open → Occupied → Free'], ['s2', 'fault • repair', 'Free → Out of Service → Free'], ['s3', 'reserve • timeout', 'Free → Reserved → Free']])) +
    p('s1 and s2 cover all five states. Adding s3 covers every transition shown. Also try <b>fault • reserve • repair</b>: if unhandled events are ignored, reserve leaves an out-of-service locker unchanged.') +
    tip('Common mistake: writing only event names. Always add the expected states.')),
  practice(lp('statetest-task', 'Practice: test the study timer',
    p('This is the statechart of the study timer from Part 4.') + fig(timer, 'Four states: Idle, Counting, Paused and Ringing.') +
    task('Write at least three test cases for the timer. For each one, write the events and the expected states. Together they must visit every state. One test must check that the remaining time does not change during a pause.') +
    tip('Use short event names, such as start and time elapsed. Join them with •.'))),
  lp('scaffold', 'Read a test scaffold before drawing one',
    task('NotebookStock reserves a positive number of notebooks if enough are available. A stock source supplies the starting count. After a reservation, a label printer prints one label. If the source is unavailable, the unit returns an error and reserves nothing.') +
    fig(stock, 'The arrow starts at the test cases and points to the driver.') +
    list('<b>Test cases</b> give data and expected results to the driver.', '<b>Driver</b> [mã gọi kiểm thử] calls the unit, compares and reports PASSED or FAILED.', '<b>Unit</b>: the one component you test.', '<b>Stub</b> [phụ thuộc giả] replaces a component that the unit calls. It gives a simple, controlled answer. Draw one stub for each such component.', '<b>Results</b> come out of the driver, not out of the unit.') +
    tip('Five parts to draw: test cases → driver → unit → stub, and driver → results. Use the names from the case.')),
  lp('scaffold-cases', 'Worked example: five groups of unit tests',
    answer(table(['Group', 'NotebookStock test', 'Expected result'], [['Interface', 'Send the whole number 2 as the quantity.', 'The unit accepts it and returns a decision.'], ['Local data structures', 'Reserve 2 out of 5; read the stock; reserve 3.', 'Stock goes 5 → 3 → 0.'], ['Boundary conditions', 'With 5 available, try 0, 1, 4, 5 and 6. Reset the stock each time.', 'Reject 0; accept 1, 4 and 5; reject 6.'], ['Independent paths', 'Try enough stock, not enough stock and no stock source.', 'Each path in the code runs at least once.'], ['Error handling', 'The stub reports that the source is down.', 'A clear error; nothing is reserved and no label is printed.']])) +
    p('A test can fit more than one group. Use the list to catch different mistakes. For local data, send two requests to the same unit and check what carries over.') +
    tip('A stub must be able to give the answer your test needs. To check that a component was not called, let the stub count its calls.')),
  lp('iface', 'Interface testing: check what goes in and out',
    task('A web page calls <b>bookRoom(roomType, date, hours, people, equipment)</b>. Hours: 1–4. People: 1–12.') +
    table(['Parameter', 'Type', 'Test'], [['roomType', 'ENUMERATION: Quiet, Group', '“Group” is accepted; “Garden” is rejected.'], ['date', 'DATE', 'A real date is accepted; 31 February is rejected.'], ['hours', 'NUMERIC', '1 and 4 are accepted; 0 and 5 are rejected.'], ['people', 'NUMERIC', '1 and 12 are accepted; 0 and 13 are rejected.'], ['equipment', 'STRING', '“projector” is accepted; test an empty value too.']]) +
    p('<b>Order test:</b> send 2 hours and 10 people. Check that the booking does not show 10 hours and 2 people. <b>Return test:</b> check that the reply has a booking number in the right format.') +
    h('Three interface errors') + list('<b>Misuse</b> [dùng sai]: parameters in the wrong order or type.', '<b>Misunderstanding</b> [hiểu sai]: the caller expects behaviour that the component does not have.', '<b>Timing error</b> [lỗi thời điểm]: one side is faster or slower and reads old data.') +
    p('<b>Four interface types:</b> parameter, shared memory, procedural, message passing.') +
    h('Try it') + p('Write a test for each parameter of sendParcel(size, weight, city). Size: S, M or L. Weight: 1–20 kg. Then name the error if a caller sends the weight first.')),
  lp('junit', 'One test function has three parts',
    code(`@Test
public void addBookTestFunction() {
    // 1. Set up
    BookShelf shelf = new BookShelf();
    shelf.addBook(new Book(11));
    shelf.addBook(new Book(12));
    int before = shelf.getBookCount();

    // 2. Call
    shelf.addBook(new Book(13));

    // 3. Assertion
    assertEquals(before + 1, shelf.getBookCount());
}`) +
    p('<b>Assertion</b> [so sánh]: if the comparison is true, the test is PASSED. If not, it is FAILED. Printing a value is not a test. In assertEquals, write the expected value first.') +
    h('Two tests for each function') + table(['Function', 'Normal case', 'Unusual case'], [['addBook', 'Add a book: the count goes up by 1.', 'Add null: the count stays the same.'], ['updateStatus', 'Existing ID: the count of that status goes up by 1.', 'Unknown ID: no status changes.']]) +
    h('Try it') + p('A shelf has book 11, and its status is AVAILABLE. Write the three parts, in words, of a test for updateStatus(11, LENT).')),
  lp('wbox', 'White-box testing: follow the paths in the code',
    code(`1  if weight <= 0:  return "error"
2  if weight > 10:  fee = 5     else:  fee = 3
3  if member:  fee = fee - 1
4  return fee`) +
    p('A new <b>basis path</b> adds an edge not covered by earlier paths. With one entry and one exit, cyclomatic complexity is <b>binary decisions + 1 = edges − nodes + 2</b>. For a planar drawing, it also equals the number of regions, including the outside. Here, choose four basis paths.') +
    table(['Path', 'Input', 'Expected result'], [['Bad weight', 'weight 0', '“error”'], ['Heavy, not a member', 'weight 12', '5'], ['Light, not a member', 'weight 4', '3'], ['Light, member', 'weight 4, member', '2']]) +
    h('A loop inside a loop') + p('Sum 10 for each free room-day pair. No rooms or no days gives 0; one room free both days gives 20. Try zero, one and several iterations. At a stated limit try maximum − 1, maximum and maximum + 1. Vary one loop while keeping the other small.') +
    p('<b>Condition testing</b> exercises Boolean conditions. <b>Data-flow testing</b> follows where variables get values and where those values are used. <b>Class testing</b> exercises an object’s operations and state changes.') +
    h('Try it') + code(`1  if age < 0:  return "error"
2  if age < 12:  price = 3     else:  price = 6
3  return price`) + p('How many paths do you choose? Give one input and one expected result for each.')),
  practice(lp('task', 'Practice: test a poster quote',
    task('PosterQuote accepts a whole number of sheets from 1 to 20. Other counts return InvalidCount, and the unit does not ask for a rate. For valid counts, PosterQuote asks RateTable for the price of one sheet. There is a fixed setup fee of 4 credits. Ten or more sheets get a 2-credit discount on the total.',
      'Draw the test scaffold: test cases, driver, unit under test, stub and results. Show the arrow from the test cases to the driver. Then give one concrete test for each of the five groups: interface, local data structures, boundary conditions, independent paths and error handling.',
      'The rate table normally gives 3 credits per sheet. If it is unavailable, PosterQuote returns RateUnavailable. A new quote must not reuse numbers from the last one.') +
    h('Remember the setup fee') + p('Work out 9, 10 and 11 sheets by hand first. Test both ends of the valid range.'))),
  lp('definitions', 'TDD, regression and two easy pairs',
    p('<b>TDD</b> (test-driven development): write a small test, see it fail, write code until it passes, then tidy the code. Remember: red → green → refactor.') +
    answer(table(['Round', 'Code', 'Result'], [['1. Write the test', 'price(3) should be 6. The code returns 0.', 'FAILED'], ['2. Make it pass', 'return count * 2', 'PASSED'], ['3. Tidy', 'Give the number 2 a name: SHEET_PRICE.', 'Still PASSED']])) +
    p('<b>Four benefits of TDD:</b> every piece of code has a test; you get regression tests; bugs are easier to find; the tests explain the code.') +
    p('<b>Regression testing</b> [kiểm thử hồi quy]: run the old tests again after every change, to check that the change did not break working parts.') +
    table(['Pair', 'Difference'], [['Verification / validation', 'Building the product right / building the right product'], ['Driver / stub', 'Calls the unit / is called by the unit']]) +
    h('Try it') + p('A quote tool gives 31 credits for 9 sheets, as the rules say. Staff say the quote arrives after the customer has left. Which is satisfied: verification or validation?')),
  practice(lp('no-code-task', 'Practice: three questions without code',
    h('1 · Requirements tests') + task('A workshop member reports a drill as damaged. Its status becomes Out of Service immediately and nobody can borrow it until a technician marks it Available. Write five tests as Set up → action → Check that.') +
    h('2 · Five measurable NFRs') + task('A library kiosk checks borrowers in using a card and a central service. Write one measurable requirement each for performance, reliability, availability, robustness and security. Mark targets not given here as assumptions.') +
    h('3 · State and transition coverage') + task('A parcel hatch starts Locked. A valid code opens it. Closing it or waiting 15 seconds locks it again. A jam while open puts it in Fault; staff reset it to Locked. An invalid code leaves it Locked and shows a message. Write event sequences and expected states covering every state and every transition.') +
    tip('Use observable outcomes rather than implementation details. One path may cover all states but still miss several transitions.'))),
  lp('errors', 'Six common testing mistakes',
    table(['Mistake', 'How to fix it'], [['Use the program’s own result as the expected result', 'Work out the expected result from the rule first.'], ['Draw the stub call backwards', 'The driver calls the unit; the unit calls the stub.'], ['Leave out the test cases or the results box', 'Test cases point to the driver. Results come out of the driver.'], ['Miss one side of the boundary', 'Test just below, on and just above the limit.'], ['Think verification is enough', 'Check real user needs too.'], ['Write event names without expected states', 'Write both for every state test.']]) +
    task('Find the three mistakes: the test uses the unit’s own output as the expected result; the stub starts the test; only count 20 is tested although 20 is the accepted maximum.') +
    p('Fix each line before opening the key.')),
];

export const testingKeys = [
  lp('s-stages-task', 'Suggested solution: testing stages',
    answer(steps('Development testing, unit: one method.', 'Development testing, component: two parts work together through their interface.', 'Release testing: a separate team checks a complete version.', 'User testing, alpha: users work at the developers’ site.', 'User testing, beta: users try an early version at home.', 'User testing, acceptance: the customer decides to accept or reject.')) +
    keys(['d6-goals', 'Two goals of testing', p('(a) Inspection: the program does not run. (b) Defect testing: unusual input. (c) Stress testing: a planned overload. (d) Validation testing: normal use.')])),
  lp('s-reqtest-task', 'Suggested solution: ParkEasy tests',
    answer(steps('<b>Set up</b> a car park with 48 cars. One car enters. <b>Check that</b> the sign shows “Spaces” and the gate opens for the next car.', '<b>Set up</b> a car park with 49 cars. One car enters. <b>Check that</b> the sign shows “Full” and the gate stays closed.', '<b>Set up</b> a full car park with 50 cars. Another car arrives. <b>Check that</b> the gate stays closed and the count is still 50.', '<b>Set up</b> a full car park with 50 cars. One car leaves. <b>Check that</b> the sign shows “Spaces” and one car can enter.', '<b>Set up</b> a car park with 49 cars. One car enters, then one leaves. <b>Check that</b> the sign changes from “Spaces” to “Full” and back to “Spaces”.')) +
    p('Four of these are enough. Tests 2 and 5 are the most important: they test the limit and the way back.')),
  lp('s-statetest-task', 'Suggested solution: study timer tests',
    answer(table(['Test', 'Events', 'Expected states'], [['s1', 'start • time elapsed • dismiss', 'Idle → Counting → Ringing → Idle'], ['s2', 'start • pause • resume • time elapsed • dismiss', 'Idle → Counting → Paused → Counting → Ringing → Idle'], ['s3', 'start • pause • resume • pause • resume • time elapsed • dismiss', 'Idle → Counting → Paused → Counting → Paused → Counting → Ringing → Idle. The time stays the same during each pause.']])) +
    p('s2 alone visits all four states. s1 tests the short path. s3 checks that a second pause works too.')),
  lp('s-iface', 'Suggested solutions: interface, test function, paths',
    keys(['d6-iface', 'sendParcel', p('Size: “M” is accepted, “XXL” is rejected. Weight: 1 and 20 are accepted, 0 and 21 are rejected. City: “Da Nang” is accepted; test an empty value too. Sending the weight first is <b>misuse</b>.')],
      ['d6-junit', 'updateStatus(11, LENT)', p('<b>Set up:</b> create a shelf, add book 11 as AVAILABLE, and store the number of LENT books (0). <b>Call:</b> updateStatus(11, LENT). <b>Assertion:</b> the number of LENT books is now 0 + 1 = 1.')],
      ['d6-wbox', 'Paths for the ticket price', p('Two decisions, so choose three paths: age −1 → “error”; age 8 → 3; age 30 → 6. For the boundary, also test 0, 11 and 12: 3, 3 and 6.')],
      ['d6-definitions', 'Verification or validation', p('Verification is satisfied: the number follows the rule. Validation is not: the tool does not meet the real need of the staff.')])),
  lp('answer', 'Suggested solution: PosterQuote scaffold',
    fig(poster, 'One stub is right here, because PosterQuote calls one component.') +
    answer(table(['Sheets', 'Expected result', 'Why'], [['0, 21', 'InvalidCount', 'Below the minimum or above the maximum'], ['1', '7 credits', '4 + 1 × 3'], ['9', '31 credits', '4 + 9 × 3'], ['10', '32 credits', '4 + 10 × 3 − 2'], ['11', '35 credits', '4 + 11 × 3 − 2'], ['20', '62 credits', '4 + 20 × 3 − 2']])) +
    tip('Check your arrows: test cases → driver, driver → unit, unit → stub, driver → results.')),
  lp('s-poster-cases', 'Suggested solution: five PosterQuote test groups',
    answer(table(['Group', 'Concrete test', 'Expected result'], [['Interface', 'Send the whole number 1; the stub gives rate 3.', 'A result with the total 7 credits.'], ['Local data structures', 'On the same unit, ask for 9 and then 10 sheets.', '31, then 32. Nothing carries over from the first quote.'], ['Boundary conditions', 'Try 0 and 1; 9, 10 and 11; 20 and 21.', 'InvalidCount and 7; 31, 32 and 35; 62 and InvalidCount.'], ['Independent paths', 'Try an invalid count, no discount, and a discount.', 'Each path runs. For the invalid count, the stub counts zero calls.'], ['Error handling', 'For 10 sheets, the stub reports “unavailable”.', 'RateUnavailable; no total.']])) +
    tip('A test can fit several groups. Say which mistake each test could catch.')),
  lp('s-no-code-task', 'Suggested solutions: three questions without code',
    h('1 · Workshop drill') + table(['Set up', 'Action', 'Check that'], [
      ['Available drill; eligible member.', 'Borrow the drill.', 'The member sees a loan confirmation.'],
      ['Available drill.', 'Report it damaged.', 'Its status immediately shows Out of Service.'],
      ['Out-of-service drill; another eligible member.', 'Try to borrow the drill.', 'Borrowing is refused; no loan appears.'],
      ['Two available drills.', 'Report one damaged; borrow the other.', 'The second drill’s loan is confirmed.'],
      ['Out-of-service drill; technician and eligible member.', 'Mark it Available; borrow it.', 'The status shows Available before borrowing; the loan is confirmed.']
    ]) +
    h('2 · Library kiosk (assumed targets)') + table(['Quality', 'Example requirement'], [
      ['Performance', 'With 10 kiosks active, at least 95% of check-ins shall finish within 4 seconds of a valid card scan.'],
      ['Reliability', 'At least 99 of every 100 check-ins with valid cards shall complete on the first scan while the central service is reachable.'],
      ['Availability', 'Between 08:00 and 18:00 on opening days, each kiosk shall have at most 5 minutes of downtime per day.'],
      ['Robustness', 'If the central service is unreachable, the kiosk shall show an alternative check-in instruction within 8 seconds and resume normal service within 30 seconds of reconnection.'],
      ['Security', 'After 10 seconds of inactivity following check-in, the kiosk shall no longer display any borrower details.']
    ]) +
    p('Reliability counts successful check-ins. Robustness checks what users see when the connection fails and how quickly service recovers. A workaround is not a successful kiosk check-in.') +
    p('<b>3 · Parcel hatch:</b> Valid code • close, and separately valid code • wait 15 s: Locked → Open → Locked. Valid code • jam • staff reset: Locked → Open → Fault → Locked. Invalid code: Locked → Locked, with a rejection message. The jam path covers all states; the other tests cover both normal exits and the rejected code.')),
  lp('s-errors', 'Find-the-error key: expected results and boundaries',
    answer(steps('Work out the expected result from the specification before running the test.', 'The driver starts the test. The unit calls the stub only when it needs it.', 'At the upper limit, test 19 and 20 as accepted and 21 as rejected.')) +
    p('If 1 is the lower limit, also test 0 and 1. State the expected result for every value.')),
];
