#import "exam.typ": *
#let ref = json("pages.json")
#let E(id) = [Ex #id, Guide p. #ref.exercises.at(id)]
#set document(title: "Computer Network 1: Quick Reference", author: ())
#show: setup.with(size: 10.2pt)
#set page(paper: "a4", margin: (x: 40pt, top: 28pt, bottom: 38pt), footer: context { set text(8.6pt, fill: grey); grid(columns: (1fr, auto), [“#E("3.1")” = full solution in the Exam Guide #h(6pt) † = not in the slides or the book], [Quick Reference · #here().page()]) })
#let T(key) = [Guide p. #ref.pages.at(key)]
#let m(body) = block(above: 0pt, below: 0pt, { set align(left); show math.equation.where(block: true): set block(spacing: 0pt); body })
#let note(t) = block(above: 5.5pt, below: 0pt, text(9.4pt, t))
#let row(q, page, f, e) = (block[#strong(q) #v(-1.5pt) #text(8.8pt, fill: blue, page)], f, e)
#let step(n, t, ..r, cols: (128pt, 1fr, 178pt), heads: ([The question asks …], [Do this], [Example]), pad: 5.2pt) = block(width: 100%, above: 0pt, below: 0pt, {
  block(width: 100%, above: 0pt, below: 0pt, sticky: true, stroke: (bottom: .9pt + blue), inset: (bottom: 4pt), text(13.5pt, weight: "bold", fill: blue)[#n #h(4pt) #t])
  table(columns: cols, align: left + horizon, inset: (x, y) => (left: if x == 0 { 0pt } else { 9pt }, right: 5pt, y: pad), stroke: (_, y) => (bottom: .4pt + rule),
    ..heads.map(t => table.cell(inset: (top: 4pt, bottom: 3pt), text(9pt, fill: grey, t))), ..r.pos().flatten()) })
#let watch(t) = block(above: 0pt, below: 0pt, width: 100%)[*Be careful.* #t]
#let panel(title, body) = block(width: 100%, above: 0pt, below: 0pt, fill: pale, inset: (x: 10pt, y: 8pt))[#text(13pt, weight: "bold", fill: blue, title) #v(1pt) #body]
#let qp(title, ..items) = { pagebreak(weak: true)
  let items = items.pos()
  let head = block(width: 100%, above: 0pt, below: 0pt, stroke: (bottom: 1.4pt + blue), inset: (bottom: 5pt), grid(columns: (1fr, auto), align: bottom, [#text(9.5pt, fill: grey)[Quick Reference · Computer Network 1] #v(-1pt) #text(19pt, weight: "bold", title)], text(26pt, weight: "bold", fill: blue, context str(here().page()))))
  head
  layout(size => {
    let free = size.height - measure(block(width: size.width, head)).height - 1pt - items.map(i => measure(block(width: size.width, i)).height).sum()
    [#metadata((key: title, free: free / 1pt, n: items.len()))<fill>]
    let gap = calc.min(20pt, calc.max(8pt, (free - 1pt) / items.len()))
    for i in items { v(gap, weak: false); block(width: 100%, above: 0pt, below: 0pt, i) }
  }) }

// 1 ------------------------------------------------------------
#qp("Delay and Web page time",
[*How to use these pages.* #h(3pt) *1.* Change the units. #h(3pt) *2.* Find your question in the left column. #h(3pt) *3.* Copy the formula and put in your numbers. #h(3pt) *4.* For the full solution, open the Exam Guide at the page shown.],
panel([Change the units first], grid(columns: (1.25fr, 1fr, 1.1fr, 1.1fr), column-gutter: 12pt, row-gutter: 6pt,
  [*1 byte (B) = 8 bits (b)*], [1 kB = $10^3$ B], [1 KiB = $2^10$ B = 1,024 B], [1 ms = $10^(-3)$ s],
  [1 MB/s = 8 Mb/s], [1 MB = $10^6$ B], [1 MiB = $2^20$ B], [1 µs = $10^(-6)$ s],
  [1 Mb/s = $10^6$ b/s], [1 GB = $10^9$ B], [1 GiB = $2^30$ B], [1 km = $10^3$ m],
  [1 Gb/s = $10^9$ b/s], grid.cell(colspan: 3)[*Example:* a 15 MB file has 15 × 8 = 120 Mb.])),
step("A", "Delay of packets",
row([Time to push a packet onto a link], E("1.2"), [#m($ d_"trans" = L / R $) #note[$L$ = packet length in bits, $R$ = link rate in b/s]], [1,500 B on a 10 Mb/s link #v(3pt) #m($ (1500 times 8) / 10^7 = 1.2 "ms" $)]),
row([Time to travel along a cable], E("1.2"), [#m($ d_"prop" = d / s $) #note[$d$ = cable length in m, $s$ = signal speed in m/s]], [200 km cable, $s = 2 times 10^8$ m/s #v(3pt) #m($ (2 times 10^5) / (2 times 10^8) = 1 "ms" $)]),
row([Total delay at one node], E("1.2"), [#m($ d_"nodal" = d_"proc" + d_"queue" + d_"trans" + d_"prop" $)], [0.1 + 2 + 1.2 + 1 = *4.3 ms*]),
row([P packets over K links, store-and-forward †], E("1.1"), [#m($ "time" = (K + P - 1) times L / R $) #note[All links have the same rate. Add the propagation delay if it is given.]], [3 packets, 2 links, $L\/R$ = 4 ms #v(3pt) (2 + 3 − 1) × 4 = *16 ms*]),
row([Many users share one link: throughput], E("1.3"), [#m($ "throughput" = min(R_s, R_c, R / n) $) #note[$R_s$ = server link, $R_c$ = client link, $R$ = shared link, $n$ = number of connections. The smallest is the *bottleneck*.]], [$R_s$ = 20, $R_c$ = 12, $R$ = 60, $n$ = 10 #v(3pt) min(20, 12, 6) = *6 Mb/s*]),
row([How many users with circuit switching?], E("1.4"), [link rate / rate of one user], [1 Gb/s, 100 Mb/s each: *10 users*]),
),
step("B", "Time to get a Web page: 1 HTML file + n objects",
row([Non-persistent, one object at a time], E("2.1"), [#m($ 2(1 + n) "RTTs" $) #note[1 + $n$ TCP connections]], [$n$ = 5: #h(3pt) 2 × 6 = *12 RTTs*]),
row([Non-persistent, k connections in parallel †], E("2.1"), [#m($ 2 + 2 ceil(n / k) "RTTs" $) #note[1 + $n$ TCP connections; round $n\/k$ *up*]], [$n$ = 5, $k$ = 3: #h(3pt) 2 + 2 × 2 = *6 RTTs*]),
row([Persistent (HTTP/1.1)], E("2.1"), [one at a time †: #h(2pt) $2 + n$ RTTs #v(1pt) all requests at once: #h(2pt) $2 + 1$ RTTs], [$n$ = 5: #h(3pt) *7 RTTs*; all at once: *3 RTTs*]),
row([DNS lookup first, then HTTP], E("2.2"), [Add every DNS RTT once. Then add the HTTP time.], [10 + 20 + 30 + 2 × 40 = *140 ms*]),
),
watch[“5 images” and “6 objects *including* the HTML file” both mean $n$ = 5.],
)

// 2 ------------------------------------------------------------
#qp("Web cache, DNS, P2P and ports",
step("A", "Web cache and HTTP",
row([Hit rate and access link], E("2.5"), [#m($ "utilization" = ((1 - h) times a times L) / R $) #note[$h$ = hit rate, $a$ = requests per second, $L$ = object size in bits, $R$ = access link rate]], [$h$ = 0.4, $a L$ = 1.5 Mb/s, $R$ = 1.54 Mb/s #v(3pt) #m($ (0.6 times 1.5) / 1.54 = 0.58 $)]),
row([Average delay with a cache], E("2.5"), [#m($ h times T_"hit" + (1 - h) times T_"miss" $) #note[$T_"hit"$ = delay from the cache, $T_"miss"$ = delay from the origin server]], [0.4 × 0.01 + 0.6 × 2.01 = *1.21 s*]),
row([Is my cached copy still good?], T("httpmsg"), [*Conditional GET* with If-modified-since. Not changed: 304, no object. Changed: 200 OK with the object.], [cached copy is up to date: *304*]),
row([Which status code?], T("httpmsg"), [*200* OK, *301* Moved Permanently, *304* Not Modified, *400* Bad Request, *404* Not Found, *505* HTTP Version Not Supported], [the page has a new URL: *301*]),
row([How does a site remember a user?], T("cookies"), [HTTP is *stateless*. *Cookie*: set-cookie line in the response, cookie line in later requests, cookie file in the browser, database at the site.], [ID 1678 in the cookie; the shopping cart is in the database]),
),
step("B", "DNS",
row([How many messages, how long?], E("2.3"), [*Iterated*: the local DNS server asks root, TLD and authoritative server, one after the other. Each query has one reply. Add all RTTs.], [host–local 2 ms, root 30, TLD 20, authoritative 15: #v(1pt) 4 pairs = *8 messages*, *67 ms*]),
row([Who does the work?], T("dns"), [*Iterated*: “I don’t know, but ask this server.” *Recursive*: the contacted server finds the answer itself.], [root gives only the address of the TLD server: iterated]),
row([Which record type?], T("dnsrec"), [*A*: host name → IP address. *NS*: domain → authoritative name server. *CNAME*: alias → canonical name. *MX*: name → mail server.], [“Which server gets the mail?” *MX*]),
),
step("C", "P2P or client-server: time to give a file to N peers",
row([Client-server], E("2.6"), [#m($ D >= max { (N F) / u_s, F / d_"min" } $) #note[$F$ = file size in bits, $u_s$ = upload rate of the server, $d_"min"$ = slowest download rate]], [$F$ = 1 Gb, $N$ = 10, $u_s$ = 20 Mb/s, $d_"min"$ = 5 Mb/s: #v(1pt) max(500, 200) = *500 s*]),
row([P2P], E("2.6"), [#m($ D >= max { F / u_s, F / d_"min", (N F) / (u_s + sum u_i) } $) #note[$u_i$ = upload rate of peer $i$]], [$sum u_i$ = 10 × 1 = 10 Mb/s: #v(1pt) max(50, 200, 333.3) = *333.3 s*]),
),
step("D", "E-mail and ports", cols: (128pt, 1fr),  heads: ([The question asks …], [Answer]),
([#strong[Which mail protocol?] #v(-1.5pt) #text(8.8pt, fill: blue, T("email"))], [*SMTP* pushes mail: sender → own server → receiver’s server. *IMAP* (or HTTP) pulls mail: receiver’s server → receiver.]),
([#strong[Which port?] #v(-1.5pt) #text(8.8pt, fill: blue, T("p2p"))], [*TCP:* HTTP 80, HTTPS 443 †, SMTP 25, IMAP 143, BGP 179. *UDP:* DNS 53, DHCP 67 (server) and 68 (client), HTTP/3 443 †.]),
),
)

// 3 ------------------------------------------------------------
#let seqmini = canvas(96pt, w: 100%, {
  host(130pt, 10pt, "A"); host(290pt, 10pt, "B"); wire(130pt, 22pt, 130pt, 96pt); wire(290pt, 22pt, 290pt, 96pt)
  arrow(130pt, 30pt, 290pt, 42pt); arrow(130pt, 48pt, 290pt, 60pt); arrow(290pt, 64pt, 130pt, 76pt); arrow(290pt, 80pt, 130pt, 92pt)
  at(123pt, 30pt, [Seq 127, 80 B], w: 120pt, al: right); at(123pt, 48pt, [#val("Seq 207"), 40 B], w: 120pt, al: right)
  at(297pt, 64pt, val("ACK 207"), w: 120pt, al: left); at(297pt, 81pt, val("ACK 247"), w: 120pt, al: left)
  at(360pt, 64pt, [(127 + 80)], w: 140pt, al: left); at(360pt, 81pt, [(207 + 40)], w: 140pt, al: left)
})
#qp("TCP sequence and ACK numbers",
panel([Four rules], grid(columns: (92pt, 1fr), column-gutter: 8pt, row-gutter: 6pt,
 [*Seq*], [number of the *first data byte* in this segment],
 [*Next Seq*], [Seq + number of data bytes. SYN and FIN count as 1 byte. A pure ACK counts 0.],
 [*ACK*], [number of the *next byte expected* = first missing byte. ACKs are cumulative.],
 [*Ports*], [same direction: same ports. Reply: exchange source and destination port.])),
[*Pattern:* A sends two segments back to back; both arrive in order. #v(2pt) #seqmini],
step("A", "Two segments from A to B",
row([Both arrive in order], E("3.1"), [Seq₂ = Seq₁ + data₁. After each segment: ACK = last byte + 1.], [80 B from 127, then 40 B: #v(1pt) *ACK 207*, then *ACK 247*]),
row([Data in the first segment?], E("3.2"), [data₁ = Seq₂ − Seq₁], [Seq 90, then Seq 110: *20 bytes*]),
row([First one lost or late], E("3.2"), [There is a gap. ACK = first missing byte = Seq₁. B buffers the second segment.], [Seq 110 arrives first: *ACK 90*]),
row([First ACK lost, second in time], T("tcprdt"), [The second ACK arrives before the timeout and is *cumulative*. Resend nothing.], [ACK 247 covers bytes 127 to 246]),
row([First ACK lost, second too late], E("3.1"), [Timeout. Resend only the *oldest* unACKed segment with its *old* Seq.], [resend *Seq 127, 80 B*; B sends *ACK 247* again]),
),
step("B", "Data in both directions and bursts",
row([Both hosts send data], E("3.3"), [Keep two numbers for each host: next Seq to send, next byte expected.], [A: Seq 500, 100 B. B answers Seq 1200, *ACK 600*.]),
row([A3 arrives before A2], E("3.3"), [B repeats the ACK of the gap. When A2 fills the gap, the ACK jumps over A3.], [*ACK 600*, then *ACK 740*]),
row([One ACK for several segments], E("3.4"), [ACK = last in-order byte + 1], [bytes 140 to 339 arrived: *ACK 340*]),
row([Three duplicate ACKs], E("3.5"), [1 original + 3 equal ACKs: *fast retransmit* of the segment with this Seq, before the timeout.], [ACK 30 comes 4 times: send *Seq 30* again]),
),
step("C", "Open and close",
row([SYN, SYNACK, ACK], E("3.6"), [SYNACK: ACK = client Seq + 1. First data byte = initial Seq + 1.], [500 and 1200: SYNACK has Seq 1200, *ACK 501*]),
row([FIN], E("3.6"), [ACK = FIN Seq + 1], [FIN Seq 601: *ACK 602*]),
),
)

// 4 ------------------------------------------------------------
#let win(a, b, t) = box(width: 100%, { text(9pt, t); v(-3pt); grid(columns: 10 * (18pt,), ..range(10).map(i => box(width: 18pt, height: 16pt, stroke: .7pt + ink, fill: if i >= a and i <= b { pale } else { white }, align(center + horizon, text(9.2pt, weight: if i >= a and i <= b { "bold" } else { "regular" }, str(i)))))) })
#qp("Reliable transfer: GBN, SR, checksum",
step("A", "Go-Back-N and Selective Repeat", heads: ([Question], [Go-Back-N (GBN)], [Selective Repeat (SR)]), cols: (118pt, 1fr, 1fr),
row([What does the ACK mean?], T("gbnsr"), [*Cumulative*: all packets up to n are received.], [*Individual*: only packet n is received.]),
row([An out-of-order packet arrives], T("gbnsr"), [Receiver *discards* it and repeats the ACK of the last in-order packet.], [Receiver *buffers* it and sends its own ACK.]),
row([Which timer?], T("gbnsr"), [one, for the *oldest* unACKed packet], [one for *each* unACKed packet]),
row([Timeout: what is sent again?], T("gbnsr"), [the packet *and all later* packets in the window], [*only* this packet]),
row([Packet 2 is lost, N = 4: what is sent again?], [#E("3.7") \ #E("3.8")], [*2, 3, 4, 5*], [*2*]),
row([An ACK is lost, a later ACK arrives], T("gbnsr"), [The later ACK covers it. Window moves on.], [The window waits at the missing ACK.]),
row([Largest window with k-bit numbers], T("gbnsr"), [$N <= 2^k - 1$ #h(6pt) ($k$ = 3: 7)], [$N <= 2^(k-1)$ #h(6pt) ($k$ = 3: 4)]),
),
[*Sender window, N = 4:* base = oldest unACKed packet; window = base to base + N − 1.
 #grid(columns: (1fr, 1fr), column-gutter: 16pt, win(0, 3, [At the start: packets 0 to 3 may be sent]), win(2, 5, [ACK 0 and ACK 1 arrived: packets 2 to 5]))],
step("B", "Utilization and checksum",
row([Utilization of the sender], E("3.9"), [#m($ U = (N times L\/R) / ("RTT" + L\/R) $) #note[Stop-and-wait: $N$ = 1. $U$ cannot be larger than 1.]], [8,000 b, 1 Gb/s, RTT = 30 ms: $L\/R$ = 0.008 ms #v(3pt) #m($ 0.008 / 30.008 = 0.00027 $)]),
row([Which N gives utilization U?], E("3.9"), [#m($ N >= (U times ("RTT" + L\/R)) / (L\/R) $) #note[Round *up*.]], [$U$ = 0.8: #h(2pt) 3000.8, so *N = 3001*]),
row([Internet checksum], E("3.10"), [Add the 16-bit words. Add the carry at the right (wraparound). Flip all bits.], [sum 1011 1011 1011 1100 #v(1pt) → *0100 0100 0100 0011*]),
row([Receiver checks], T("udp"), [Add all words *and* the checksum. All bits 1: no error detected.], [1111 1111 1111 1111: accept]),
),
step("C", "rdt: which problem needs which tool?", cols: (128pt, 1fr), heads: ([Version], [New problem → new tool]),
([#strong[rdt 2.0, 2.1, 2.2, 3.0] #v(-1.5pt) #text(8.8pt, fill: blue, T("rdt"))], [*2.0:* bit errors → checksum, ACK, NAK. *2.1:* damaged ACK → sequence numbers 0 and 1. *2.2:* no NAK; duplicate ACK instead. *3.0:* loss → countdown timer.])),
watch[GBN has no fast retransmit in the slides: it waits for the timeout. The window moves when the *ACK reaches the sender*.],
)

// 5 ------------------------------------------------------------
#let reno = canvas(112pt, w: 100%, {
  let X(r) = 30pt + r * 18pt; let Y(c) = 92pt - c * 1.8pt
  wire(30pt, 92pt, 500pt, 92pt); wire(30pt, 6pt, 30pt, 92pt); at(26pt, 4pt, [cwnd], w: 30pt, al: right, size: 8.8pt); at(500pt, 102pt, [round], w: 40pt, al: right, size: 8.8pt)
  let P = ((1, 1), (2, 2), (3, 4), (4, 8), (5, 16), (6, 32), (7, 33), (8, 34), (9, 35), (10, 36), (11, 37), (12, 38), (13, 39), (14, 40), (15, 41), (16, 42), (17, 24), (18, 25), (19, 26), (20, 27), (21, 28), (22, 29), (23, 1), (24, 2), (25, 4))
  for i in range(P.len() - 1) { let (a, b) = (P.at(i), P.at(i + 1)); wire(X(a.at(0)), Y(a.at(1)), X(b.at(0)), Y(b.at(1)), s: 1.4pt + blue) }
  for p in P { place(dx: X(p.at(0)) - 1.8pt, dy: Y(p.at(1)) - 1.8pt, circle(radius: 1.8pt, fill: blue)) }
  at(68pt, 46pt, [*slow start*], w: 60pt, size: 8.8pt); at(210pt, 13pt, [*congestion avoidance*], w: 110pt, size: 8.8pt)
  at(352pt, 18pt, [3 duplicate ACKs], w: 90pt, al: left, size: 8.8pt); at(440pt, 46pt, [timeout], w: 50pt, al: left, size: 8.8pt); at(325pt, 62pt, [congestion avoidance], w: 110pt, al: left, size: 8.8pt)
  for r in (6, 16, 22) { at(X(r), 102pt, str(r), w: 20pt, size: 8.8pt) }
})
#qp("TCP timeout, flow and congestion control",
step("A", "Timeout",
row([New estimate after a SampleRTT], E("3.12"), [#m($ &"EstimatedRTT" = 0.875 times "EstimatedRTT" \ &quad + 0.125 times "SampleRTT" $)], [Est 100, Sample 140: #v(1pt) 87.5 + 17.5 = *105 ms*]),
row([New deviation], E("3.12"), [#m($ &"DevRTT" = 0.75 times "DevRTT" \ &quad + 0.25 times |"SampleRTT" - "EstimatedRTT"| $)], [Dev 10, new Est 105: #v(1pt) 7.5 + 0.25 × 35 = *16.25 ms*]),
row([Timeout], E("3.12"), [#m($ &"TimeoutInterval" = \ &quad "EstimatedRTT" + 4 times "DevRTT" $)], [105 + 4 × 16.25 = *170 ms*]),
cols: (122pt, 1fr, 150pt)),
step("B", "Flow control",
row([Free space in the receive buffer], E("3.13"), [#m($ &"rwnd" = "RcvBuffer" \ &quad - ("LastByteRcvd" - "LastByteRead") $)], [9000 − (8500 − 3000) = #box[*3,500 B*]]),
row([How many more bytes may the sender send?], E("3.13"), [#m($ &min("cwnd", "rwnd") \ &quad - ("LastByteSent" - "LastByteAcked") $)], [min(4000, 3500) − 2500 = *1,000 B*]),
row([Which one protects what?], T("flow"), [*Flow control* (rwnd) protects the *receiver*. *Congestion control* (cwnd) protects the *network*.], [in flight ≤ min(cwnd, rwnd)]),
cols: (122pt, 1fr, 150pt)),
[*Read a TCP Reno graph:* name the shape, then the event. Numbers in MSS. #h(4pt) #text(8.8pt, fill: blue, E("3.11")) #reno],
step("C", "What does the graph show?",
row([cwnd doubles each round], E("3.11"), [*Slow start*, until cwnd reaches ssthresh or a loss], [1, 2, 4, 8, 16, 32: rounds 1 to 6]),
row([cwnd grows by 1 each round], E("3.11"), [*Congestion avoidance* (additive increase)], [32, 33, …, 42: rounds 6 to 16]),
row([cwnd falls to about half], E("3.11"), [*3 duplicate ACKs*: ssthresh = cwnd / 2, then cwnd = ssthresh + 3], [42: ssthresh *21*, cwnd *24*]),
row([cwnd falls to 1], E("3.11"), [*Timeout*: ssthresh = cwnd / 2, cwnd = 1, slow start again], [29: ssthresh *14*, cwnd *1*]),
row([In which round is segment x sent?], E("3.11"), [Add the cwnd of all rounds until the sum is ≥ x.], [segment 70: the sum after round 6 is 63, so *round 7*]),
row([TCP Tahoe], T("cc"), [*Every* loss: ssthresh = cwnd / 2, cwnd = 1], [3 duplicate ACKs at 12: ssthresh 6, cwnd *1*]),
),
watch[Write the unit of every window: MSS, segments or bytes.],
)

// 6 ------------------------------------------------------------
#let mt = { set text(9.6pt); table(columns: (64pt,) + 14 * (1fr,), align: center + horizon, inset: (x: 0pt, y: 3.6pt), stroke: (_, y) => (bottom: .4pt + rule),
 table.cell(align: left)[*Prefix*], ..("/30", "/29", "/28", "/27", "/26", "/25", "/24", "/23", "/22", "/21", "/20", "/19", "/18", "/17").map(strong),
 table.cell(align: left)[*Mask*], ..("252", "248", "240", "224", "192", "128", "0", "254", "252", "248", "240", "224", "192", "128").map(x => [#x]),
 table.cell(align: left)[*Block*], ..("4", "8", "16", "32", "64", "128", "1", "2", "4", "8", "16", "32", "64", "128").map(x => [#x]),
 table.cell(align: left)[*Usable*], ..("2", "6", "14", "30", "62", "126", "254", "510", "1022", "2046", "4094", "8190", "16382", "32766").map(x => text(8.6pt, x))) }
#qp("IP addresses and IP planning",
panel([Mask table], [#mt #v(3pt) /25 to /30: mask number and block are in the *4th* number. /17 to /24: in the *3rd* number (4th mask number = 0). Usable = $2^h - 2$, where $h$ = 32 − prefix.]),
step("A", "Find addresses",
row([Network, broadcast, hosts from IP/prefix], E("4.1"), [Round *down* to a multiple of the block = network. Broadcast = next network − 1. The hosts are between them.], [172.16.20.45/28, block 16: network *.32*, hosts *.33 to .46*, broadcast *.47*]),
row([Prefix from /17 to /23], E("4.3"), [Do the same in the *3rd* number. Network ends in .0, broadcast ends in .255.], [132.239.47.87/20, block 16: *132.239.32.0*, broadcast *132.239.47.255*]),
row([Use the mask in binary], E("4.2"), [Network = IP *AND* mask. Broadcast: all host bits = 1.], [160 AND 192 = *128*; broadcast *191*]),
row([Same subnet?], E("4.4"), [Each host: IP AND its *own* mask. Compare the results.], [10.0.0.5/24 → .0; 10.0.0.250/25 → .128: *no*]),
row([Private address?], T("ip"), [10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16], [172.31.5.1 *yes*; 172.32.5.1 *no*]),
row([Address class?], T("ip"), [First number: A 0–127, B 128–191, C 192–223, D 224–239 (multicast), E 240–255], [172.16.0.0: class *B*]),
),
step("B", "Plan addresses (VLSM)",
row([LANs with different sizes], E("4.5"), [
 *1.* Count all LANs *and* all router–router links. #v(1pt)
 *2.* Sort from the *largest* to the smallest. #v(1pt)
 *3.* Smallest block with $2^h - 2 >=$ hosts; prefix = 32 − $h$. #v(1pt)
 *4.* Next network = network + block. #v(1pt)
 *5.* Router–router (WAN) link = #strong[/30].], [172.16.0.0, LANs 500, 200, 100, 50: #v(1pt) 172.16.0.0/23 #v(0pt) 172.16.2.0/24 #v(0pt) 172.16.3.0/25 #v(0pt) 172.16.3.128/26 #v(0pt) WAN: 172.16.3.192/30]),
row([One center, n branches], E("4.6"), [Each branch has 1 LAN + 1 WAN link. The center LAN also counts.], [3 branches: 4 LANs + 3 WAN links = *7 subnets*]),
row([n equal subnets], E("4.7"), [Borrow $b$ bits: $2^b >= n$. New prefix = old prefix + $b$. Subnet number $i$ starts at block × ($i$ − 1).], [/24 into 20: $b$ = 5, #strong[/29], 6 hosts each; 20th starts at 8 × 19 = *.152*]),
row([One route for several networks], E("4.9"), [Write the numbers in binary and count the *common bits*. The group must start at a multiple of its size.], [200.10.4.0/24 to 200.10.7.0/24 = *200.10.4.0/22*]),
),
watch[After 172.16.0.0/23 the next network is 172.16.*2*.0. If the host count does not include the router interface, add 1.],
)

// 7 ------------------------------------------------------------
#qp("Forwarding, fragmentation, NAT, IPv6",
step("A", "Forwarding and scheduling",
row([Which outgoing interface?], E("4.8"), [Find all entries that match. Use the *longest prefix*. No match: default route 0.0.0.0/0.], [128.143.137.144 matches /4, /9 and /17: use #strong[/17]]),
row([Rate of a class with WFQ], E("4.13"), [#m($ "rate of class" i = R times w_i / (sum_j w_j) $) #note[$R$ = link rate, $w_i$ = weight of class $i$]], [12 Mb/s, weights 1, 2, 3: #v(1pt) *2, 4 and 6 Mb/s*]),
row([Order of the packets], T("sched"), [*FCFS*: order of arrival. *Priority*: highest class first. *Round robin*: one packet from each class in turn.], [1, 2, 3 wait, 2 has priority: priority sends *2, 1, 3*]),
),
step("B", "Datagram larger than the MTU",
row([How many fragments, which lengths?], E("4.10"), [data = length − 20. Maximum data per fragment: #v(3pt) #m($ 8 times floor(("MTU" - 20) / 8) $) #note[Length of a fragment = its data + 20. All fragments keep the same identifier.]], [4,000 B, MTU 1,500: data 3,980 = 1480 + 1480 + 1020 #v(1pt) lengths *1500, 1500, 1040*]),
row([Offset and flag], E("4.10"), [offset = data bytes before this fragment / 8. #v(1pt) flag = 1, but 0 in the *last* fragment.], [offsets *0, 185, 370*; flags *1, 1, 0*]),
),
step("C", "NAT and DHCP",
row([Which addresses change with NAT?], E("4.11"), [*Out*: source IP and port → public IP and new port. *In*: destination IP and port → private IP and port (NAT table).], [10.0.0.1:3345 ↔ 138.76.29.7:5001]),
row([How does a host get an IP address?], T("nat"), [DHCP: *discover → offer → request → ACK*. UDP ports 67 (server) and 68 (client).], [It also gives the mask, the first-hop router and the DNS server.]),
),
step("D", "IPv6",
row([IPv6 datagram through an IPv4 tunnel], E("4.12"), [The IPv6 datagram is the *payload*. IPv4 addresses = the two *ends of the tunnel*. Add 40 B (IPv6) and 20 B (IPv4).], [1,200 B payload, tunnel B–E: #v(1pt) IPv4 length 1200 + 40 + 20 = #box[*1,260 B*]]),
row([IPv4 or IPv6?], T("ipv6"), [*IPv6*: 128-bit addresses, fixed 40 B header, no header checksum, no fragmentation in routers, hop limit. *IPv4*: 32 bits, 20 B header without options, TTL.], [faster processing in routers: no checksum]),
),
step("E", "Explain",
row([Forwarding or routing?], T("net"), [*Forwarding* (data plane): from input port to output port of *one router*. *Routing* (control plane): the path from source to destination.], [forwarding: nanoseconds; routing: milliseconds]),
row([Why are packets lost in a router?], T("router"), [Arrival is faster than sending: the packet waits in the *queue* (delay). The *buffer* is full: the packet is dropped (loss).], [output port queueing; HOL blocking at the input port]),
),
)

// 8 ------------------------------------------------------------
#let g52 = net(((14, 14, "A"), (90, 14, "B"), (166, 14, "C"), (14, 78, "E"), (166, 78, "D")), ((0, 1, "7"), (1, 2, "1"), (0, 3, "1"), (1, 3, "8"), (3, 4, "2"), (2, 4, "2")), 94pt, w: 182pt)
#qp("Routing: Dijkstra, distance vector, BGP",
step("A", "Dijkstra (link state)",
row([Least-cost paths from one node], E("5.1"), [*Start*: write the direct costs, others ∞. *Each step*: finish the node $a$ with the smallest cost, then update its neighbors: #v(3pt) #m($ D(b) = min(D(b), space D(a) + c_(a,b)) $)], [u, with x finished (cost 1): #v(1pt) $D(w)$ = min(5, 1 + 3) = *4, via x*]),
row([Path and forwarding table], E("5.1"), [Read the predecessors *backwards*. The table stores the *first link* of the path.], [z ← y ← x ← u: path *u x y z*, link *(u, x)*]),
),
[#grid(columns: (190pt, 1fr), column-gutter: 16pt, align: horizon, [*Pattern: Dijkstra from A* \ #text(8.8pt, fill: blue, E("5.2")) #g52],
 tab((28pt, 66pt, 1fr, 1fr, 1fr, 1fr), pad: 3.4pt, size: 9.8pt, [*Step*], [*Finished*], [*B*], [*C*], [*D*], [*E*], [0], [A], [7, A], [∞], [∞], val("1, A"), [1], [A E], [7, A], [∞], val("3, E"), [], [2], [A E D], [7, A], val("5, D"), [], [], [3], [A E D C], val("6, C"), [], [], [], [4], [A E D C B], [], [], [], []))],
step("B", "Distance vector",
row([Costs round by round], E("5.3"), [Round 0: direct costs, others ∞. Each round use the values of the *previous* round: #v(3pt) #m($ D_x (y) = min_v { c_(x,v) + D_v (y) } $) #note[Stop when nothing changes.]], [A to C: round 1: 7 + 1 = 8 via B; #v(1pt) round 2: 1 + 4 = *5 via E*]),
row([One Bellman-Ford step], E("5.4"), [For each neighbor: link cost + its cost. The minimum wins. This neighbor is the *next hop*.], [min(2 + 5, 1 + 3, 5 + 3) = *4 via x*]),
row([A link cost changes], E("5.5"), [Decrease: *good news travels fast*. Increase: *bad news travels slow*: count-to-infinity, a routing loop.], [x–y from 4 to 60: 6, 7, 8, …; at the end z = 50, y = 51]),
),
step("C", "Protocols", cols: (128pt, 1fr, 1fr, 1fr), heads: ([], [RIP], [OSPF], [BGP]), pad: 4pt,
([#strong[Type] #v(-1.5pt) #text(8.8pt, fill: blue)[Guide p. #ref.pages.ospf and #ref.pages.bgp]], [distance vector], [link state, Dijkstra], [path vector + policy]),
([*Where?*], [intra-AS], [intra-AS], [inter-AS (eBGP, iBGP)]),
([*Carried in*], [UDP †], [directly in IP], [TCP, port 179]),
),
step("D", "BGP and ICMP",
row([Which BGP route is chosen?], E("5.6"), [*1.* highest local preference #h(3pt) *2.* shortest AS-PATH #h(3pt) *3.* closest NEXT-HOP (hot potato)], [B and C: both 120 and 3 ASes; inside cost 8 and 4: *C*]),
row([Traceroute], E("5.7"), [UDP with TTL = 1, 2, 3, … Router: *TTL expired* (11, 0). Destination: *port unreachable* (3, 3).], [3 routers: TTL 1 to 3 → 11, 0; TTL 4 → 3, 3]),
),
watch[Do not use a value that changed in the *same* round. Two equal costs are a tie: both next hops are correct.],
)

// 9 ------------------------------------------------------------
#qp("Link layer",
step("A", "Error detection",
row([CRC: find R], E("6.1"), [G has $r + 1$ bits. Append $r$ zeros to D. XOR with G under the first 1. Repeat. *R = last $r$ bits.* Send D, then R.], [G = 10111, D = 1010101: #v(1pt) *R = 0110*, send 1010101 0110]),
row([CRC: is the received frame correct?], E("6.1"), [Divide *all* received bits by G. Do not append zeros. Remainder 0: no error detected.], [1010101 0110 : 10111, remainder *0000*]),
row([Parity], E("6.3"), [Even parity: the number of 1s is even. *Two-dimensional*: the wrong row and the wrong column cross at the wrong bit.], [1011 → parity bit *1* #v(1pt) row 2 and column 3 wrong: flip this bit]),
),
step("B", "Shared channel",
row([ALOHA: N nodes, probability p], E("6.4"), [one given node: $p(1 - p)^(N-1)$ #v(2pt) any node (efficiency): $N p(1 - p)^(N-1)$ #v(2pt) empty slot: $(1 - p)^N$ #v(2pt) collision: 1 − efficiency − empty], [$N$ = 4, $p$ = 0.25: #v(1pt) *0.105; 0.422; 0.316; 0.262*]),
row([Maximum efficiency], T("mac"), [slotted ALOHA: $1\/e$ = 0.37 #h(8pt) pure ALOHA: $1\/(2e)$ = 0.18], [best $p$ for slotted ALOHA: $1\/N$]),
row([Backoff after the m-th collision], E("6.5"), [Choose $K$ from 0 to $2^m - 1$ ($m$ at most 10). Wait $K times 512\/R$.], [$m$ = 3: 0 to 7. $K$ = 4, 100 Mb/s: *20.48 µs*]),
row([Smallest frame], E("6.5"), [#m($ L_"min" = 2 times t_"prop" times R $)], [2 km, 100 Mb/s: 20 µs × $10^8$ = 2,000 b = *250 B*]),
row([CSMA/CD efficiency], E("6.5"), [#m($ 1 / (1 + 5 times t_"prop" \/ t_"trans") $)], [$t_"prop"$ = 10 µs, $t_"trans"$ = 120 µs: *0.706*]),
),
step("C", "Addresses and devices",
row([ARP in the same subnet], T("arp"), [Query: *broadcast* to FF-FF-FF-FF-FF-FF. Reply: only to the sender.], [A learns B’s MAC address]),
row([Destination in another subnet], E("6.6"), [ARP for the *first-hop router*. The router makes a *new frame*.], [IP source and destination stay; *MAC changes on every link*]),
row([Fill in the switch table], E("6.7"), [Learn the *source* and its port. Destination unknown or broadcast: *flood*. Known: forward to one port. Same port: drop.], [A → D, empty table: learn *A: 1*, send to *2, 3, 4*]),
row([Who gets a VLAN broadcast?], E("6.8"), [Only ports of the *same VLAN*, also over the trunk (802.1Q tag). VLAN to VLAN: through a router.], [VLAN 10: ports of VLAN 10 on both switches]),
row([New laptop opens a Web page], E("6.9"), [*DHCP → ARP → DNS → TCP → HTTP*], [ARP first: the DNS query must leave the LAN]),
),
step("D", "Which table stores what?", cols: 5 * (1fr,), heads: ([*ARP table*], [*Switch table*], [*Forwarding table*], [*NAT table*], [*DNS cache*]), pad: 4pt,
([IP → MAC], [MAC → interface], [IP prefix → interface], [public IP, port ↔ private IP, port], [name → IP])),
)
