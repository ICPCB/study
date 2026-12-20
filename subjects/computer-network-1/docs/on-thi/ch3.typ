#import "exam.typ": *

#let portfig(f) = { let (v, n, on) = f
  canvas(70pt, w: 243pt, {
    host(34pt, 34pt, "A", w: 34pt); host(209pt, 34pt, "B", w: 34pt)
    arrow(56pt, 26pt, 187pt, 26pt); arrow(187pt, 44pt, 56pt, 44pt)
    at(121pt, 13pt, [source port 9157, dest. port 80], w: 190pt); at(121pt, 58pt, [#n(1) source port #v([80], w: 28pt), dest. port #v([9157], w: 28pt)], w: 200pt) }) }
#pg(3, "T", "Transport layer: from process to process", "transport", [TCP and UDP, multiplexing, demultiplexing, port, 4-tuple],
topic("What does the transport layer do?", "Slides 3-2 to 3-5 · Book 3.1",
("What, why", [The network layer brings data to the correct *host*. But many processes run on one host. The transport layer provides *logical communication between application processes* on different hosts.]),
("How", [The *sender* breaks application messages into *segments* and passes them to the network layer. The *receiver* reassembles segments into messages and passes them to the application layer.]),
("Analogy", [Houses = hosts, children = processes, letters = messages. The postal service (network layer) goes from house to house. Ann and Bill (transport layer) give each letter to the right child.])),
topic("TCP and UDP", "Slides 3-5, 3-13, 3-14, 3-40 · Book 3.1.2, 3.3",
("Compare", tab((104pt, 1fr, 1fr), [], [*TCP: Transmission Control Protocol*], [*UDP: User Datagram Protocol*],
  [*Connection*], [connection setup (3-way handshake)], [*connectionless*: no handshaking],
  [*Delivery*], [*reliable, in-order* byte stream], [*unreliable, unordered*, “best effort”],
  [*Flow control*], [yes: does not overwhelm the receiver], [no],
  [*Congestion control*], [yes: slows down when the network is full], [no: can “blast away” as fast as desired],
  [*Header*], [20 bytes without options #bk("3.5.2")], [*8 bytes* #bk("3.3.1")],
  [*Used by*], [HTTP/1.1, HTTP/2, SMTP, FTP], [streaming multimedia, DNS, SNMP, HTTP/3])),
("Neither", [TCP and UDP give *no delay guarantees* and *no bandwidth guarantees*.]),
("Why UDP?", [*No connection establishment* (which adds RTT delay), *no connection state*, *small header size*, *no congestion control*. If an app needs reliability over UDP, it adds it in the *application layer* (example: HTTP/3).])),
block[#topic("Multiplexing and demultiplexing", "Slides 3-6 to 3-12 · Book 3.2",
("What, why", [One host has many sockets but one network connection. The port numbers in the header tell the receiver which socket gets the data.]),
("Keywords", [
  - *Multiplexing* at the sender: handle data from *multiple sockets* and *add a transport header*.
  - *Demultiplexing* at the receiver: use *header info* to deliver received segments to the *correct socket*.]),
("Compare", tab((1fr, 1fr), [*UDP socket*], [*TCP socket*],
  [uses the *destination port number (only)*], [uses a *4-tuple*: *source IP, source port, destination IP, destination port*],
  [Segments from different hosts with the same destination port go to the *same socket*], [Segments from different hosts to port 80 of one server go to *different sockets*])))
#block(above: 10pt, below: 0pt, grid(columns: (243pt, 1fr), column-gutter: 16pt, align: horizon, portfig(V), [#lab[How to fill it] #v(2pt) #grid(columns: (18pt, 1fr), badge(1), [In a *reply* the two ports change places. A asked from port 9157 to port 80, so B answers from *80* to *9157*.])]))],
)

#let bits(f) = { let (v, n, on) = f
  let r(k, l, b, q) = (text(9.4pt, l), align(right, if q { [#n(k) #v(raw(b), w: 106pt)] } else { raw(b) }))
  grid(columns: (62pt, 1fr), row-gutter: 5.5pt, align: horizon, ..r(0, "word 1", "1110 0110 0110 0110", false), ..r(0, "word 2", "1101 0101 0101 0101", false), ..r(1, "sum", "1 1011 1011 1011 1011", true), ..r(2, "wraparound", "1011 1011 1011 1100", true), ..r(3, "checksum", "0100 0100 0100 0011", true)) }
#let hd(x, s: 1, f: white) = grid.cell(colspan: s, fill: f, inset: 4.4pt, align: center, text(9.4pt, x))
#pg(3, "T", "UDP and the Internet checksum", "udp", [UDP header, checksum, wraparound, one’s complement; Ex 3.10],
topic("UDP segment", "Slides 3-13 to 3-16 · Book 3.3.1",
("What, why", [UDP is a “no frills”, “bare bones” protocol. It adds only ports and a checksum to the network layer. Each segment is handled *independently* of the others.]),
("Format", grid(columns: (232pt, 1fr), column-gutter: 14pt, align: horizon, grid(columns: (1fr, 1fr), stroke: .8pt + blue, hd([source port \#]), hd([dest port \#]), hd([length]), hd([checksum]), hd(s: 2, f: pale)[application data (payload)]), [Each header field has 16 bits. *Length* = bytes of the UDP segment, *including the header*.])),
("Example", [100 bytes of data: length = 100 + 8 = *108 bytes*.])),
topic("Internet checksum", "Slides 3-17, 3-18 · Book 3.3.2",
("What, why", [*Goal: detect errors*, for example flipped bits, in the transmitted segment.]),
("How", [
  + The *sender* treats the segment as a sequence of *16-bit integers* and adds them.
  + If there is a *carryout* from the most significant bit, add it to the result (*wraparound*).
  + The checksum is the *one’s complement* of the sum: flip every bit. Put it into the checksum field.
  + The *receiver* computes the sum again. *Not equal*: error detected. *Equal*: no error detected.]),
("Receiver test", [Add all words *and* the checksum. If the result is 1111 1111 1111 1111, no error is detected. #bk("3.3.2")]),
("Remember", [The protection is *weak*. Two bit flips can cancel each other: the numbers change but the checksum stays the same.])),
ex("3.10", "Internet checksum", "Course numbers, slide 3-18",
question[Two 16-bit words are 1110 0110 0110 0110 and 1101 0101 0101 0101.
  #subs(("a", [Compute the Internet checksum.]), ("b", [What does the receiver do to check an unchanged segment?]))],
pair(bits),
howto(cols: 3, [Add from right to left. 1 + 1 = 0, carry 1. Write all *17* bits.], [Remove the 1 on the left and *add it* at the right end.], [*Flip* all 16 bits: 0 becomes 1 and 1 becomes 0.]),
answer(subs(("a", [*0100 0100 0100 0011*]), ("b", [It adds word 1 + word 2 + checksum. The result is *all ones*, so *no error is detected*.])))),
)

#let sawfig = canvas(116pt, w: 100%, {
  let d(x0, np, t) = {
    let (a, b) = (x0 + 40pt, x0 + 130pt)
    place(dx: x0, dy: 0pt, box(width: 190pt, text(9.8pt, weight: "bold", t)))
    host(a, 26pt, "S", w: 22pt); host(b, 26pt, "R", w: 22pt); wire(a, 40pt, a, 116pt); wire(b, 40pt, b, 116pt)
    for i in range(np) { place(polygon(fill: pale, stroke: .8pt + blue, (a, 42pt + i * 8pt), (b, 70pt + i * 8pt), (b, 77pt + i * 8pt), (a, 49pt + i * 8pt))) }
    for i in range(np) { arrow(b, 77pt + i * 8pt, a, 100pt + i * 8pt, s: .9pt) }
    wire(a - 8pt, 49pt, a - 8pt, 100pt, s: 1pt + blue); at(a - 12pt, 76pt, text(fill: blue, weight: "bold")[RTT], al: right)
    at(a - 12pt, 45pt, text(fill: blue, weight: "bold")[L/R], al: right, w: 30pt)
  }
  d(0pt, 1, "Stop-and-wait: 1 packet"); d(225pt, 3, "Pipelining: N = 3 packets") })
#pg(3, "T", "Reliable data transfer (rdt)", "rdt", [rdt 1.0 to 3.0, ACK, NAK, sequence number, timer, stop-and-wait, pipelining, utilization; Ex 3.9],
topic("How to build a reliable protocol", "Slides 3-20 to 3-32 · Book 3.4.1",
("What, why", [The channel below can corrupt or lose packets. Each rdt version adds *one new tool for one new problem*.]),
("Versions", tab((34pt, 1fr, 1.35fr, 1.4fr), [*rdt*], [*Channel problem*], [*New tool*], [*Remember*],
  [*1.0*], [none], [none], [perfectly reliable channel],
  [*2.0*], [*bit errors*], [*checksum*; *ACK* (OK) and *NAK* (had errors); retransmit on NAK], [fails if the ACK or NAK is corrupted],
  [*2.1*], [corrupted ACK or NAK], [*sequence number* 0 or 1 in each packet], [the receiver can *discard a duplicate*],
  [*2.2*], [same as 2.1], [*NAK-free*: ACK with the number of the last packet received OK], [a *duplicate ACK* works like a NAK],
  [*3.0*], [bit errors *and loss*], [*countdown timer*: retransmit if no ACK arrives in time], [an early timeout causes only a duplicate])),
("Stop-and-wait", [All rdt versions send *one packet, then wait* for the receiver’s response.]),
("FSM", [A *finite state machine* shows a protocol. Each arrow has a line: *above* it the *event*, *below* it the *actions*. The arrow leads to the next state. Λ means “no action”.])),
topic("Pipelining and utilization", "Slides 3-32 to 3-34 · Book 3.4.2",
("What, why", [*Pipelining*: the sender allows *multiple, “in-flight”, yet-to-be-acknowledged packets*. This gives a higher *utilization* (fraction of time the sender is busy sending).]),
("How", sawfig),
("Formula", fbox($ U_"sender" = (N times L / R) / ("RTT" + L / R) $, [$N$ = number of packets in the window; $N = 1$ is stop-and-wait. The maximum of $U$ is 1. Pipelining needs *more sequence numbers* and *buffers*.]))),
ex("3.9", "Utilization of stop-and-wait and pipelining", "Adapted from slides 3-32 to 3-34",
question[A 1 Gb/s link has RTT = 30 ms. Packets have 8,000 bits. No losses. Find the utilization
  #grid(columns: (1fr, 1.2fr), row-gutter: 6.5pt, [*(a)* #h(4pt) for stop-and-wait,], [*(b)* #h(4pt) for a window of 3 packets.], grid.cell(colspan: 2)[*(c)* #h(4pt) Which smallest window gives at least 80% utilization?])],
sol(("Solution", [Use the same unit everywhere: $L \/ R$ = 8000 / 10#super[9] s = 8 µs = *0.008 ms*.
  #eq(gap: 8pt, $ (a) quad U &= 0.008 / 30.008 = 0.00027 #h(26pt) (b) quad U = (3 times 0.008) / 30.008 = 0.0008 \ (c) quad N &>= (0.8 times 30.008) / 0.008 = 3000.8, quad "rounded up:" N = 3001 $)])),
answer(grid(columns: 3 * (1fr,), [*(a)* *0.00027*], [*(b)* *0.0008*], [*(c)* *3001 packets*]))),
)

#let win(a, base, n, sz: 17pt, mark: (), acked: ()) = stack(dir: ltr, ..range(a).map(i => { let inw = i >= base and i < base + n; box(width: sz, height: 16pt, fill: if i in acked { luma(215) } else if inw { pale } else { white }, stroke: if inw { 1.2pt + blue } else { .6pt + rule }, align(center + horizon, text(9.4pt, weight: if inw { "bold" } else { "regular" }, str(i)))) }))
#pg(3, "T", "Go-Back-N and Selective Repeat", "gbnsr", [sender window, cumulative ACK, individual ACK, timeout, buffer, window size and sequence numbers],
topic("The sender window", "Slides 3-35 to 3-37 · Book 3.4.3",
("What, why", [The *window* limits how many packets may be sent without an ACK. Packets with numbers from base to base + _N_ − 1 may be in flight. *Base* = the oldest packet without an ACK.]),
("Rule", [The window moves only when *base is ACKed*. Then it starts at the next packet without an ACK.]),
("Example", grid(columns: (166pt, 1fr), row-gutter: 6pt, column-gutter: 12pt, align: horizon, win(9, 2, 4), [_N_ = 4, base = 2: packets 2, 3, 4, 5 may be in flight.], win(9, 3, 4), [ACK 2 arrives: the window moves to 3, 4, 5, 6. Send packet 6.]))),
topic("Compare the two protocols and TCP", "Slides 3-35 to 3-39, 3-43 to 3-45 · Book 3.4.3, 3.4.4, 3.5.4",
("What, why", [Both allow pipelining. They differ in what happens *after a loss*.]),
("Compare", tab((84pt, 1fr, 1fr, 1fr), [], [*Go-Back-N (GBN)*], [*Selective Repeat (SR)*], [*TCP*],
  [*ACK n means*], [*cumulative*: all packets *up to and including n* are OK], [*individual*: only packet *n* is OK], [*cumulative*: *n* is the *next byte expected*],
  [*Out-of-order packet*], [usually *discard*; send again the ACK with the *highest in-order* number], [*buffer* it and ACK it], [usually buffer it; send a *duplicate ACK*],
  [*Timer*], [*one*, for the oldest in-flight packet], [one for *each* unACKed packet], [one, for the oldest unACKed segment],
  [*Timeout(n)*], [retransmit packet n *and all higher* packets in the window], [retransmit *only* packet n], [retransmit only the segment that caused the timeout],
  [*Fast retransmit*], [no], [no], [yes, after 3 duplicate ACKs])),
("Note", [The slide says that a GBN receiver *can* discard or buffer out-of-order packets. In the book and in the exercises it *discards* them. #bk("3.4.3")])),
topic("What happens to the window?", "N = 4, window 2 to 5 · Slides 3-36, 3-38",
("Compare", tab((1.35fr, 1fr, 1fr), [*Event at the sender*], [*Go-Back-N*], [*Selective Repeat*],
  [ACK 2 arrives], [window 3 to 6], [window 3 to 6],
  [ACK 3 arrives, ACK 2 does not], [window *4 to 7*: ACK 3 also covers packet 2], [window stays *2 to 5*; mark 3 as received],
  [Timeout of packet 2], [resend *2, 3, 4, 5*], [resend *2* only]))),
topic("How large may the window be?", "Slides 3-38, 3-39 · Book 3.4.4; the GBN rule †",
("What, why", [Sequence numbers have only _k_ bits, so they repeat. If the SR window is too large, the receiver cannot see the difference between a *retransmitted old* packet and a *new* packet with the same number.]),
("Formula", fbox($ "SR:" quad N <= 2^(k - 1) #h(40pt) "GBN:" quad N <= 2^k - 1 $)),
("Example", [_k_ = 2 bits (numbers 0, 1, 2, 3): SR may use *N = 2*. With N = 3 it can fail. GBN may use N = 3.])),
)

// ---- window protocol figure: rows (y, window, packet, ok, badge)
#let wfig(f, h, sends, acks, timeout) = { let (v, n, on) = f
  canvas(h, w: 243pt, {
    let (a, b) = (102pt, 186pt)
    host(a, 11pt, "Sender", w: 46pt); host(b, 11pt, "Receiver", w: 50pt); wire(a, 25pt, a, h); wire(b, 25pt, b, h)
    at(26pt, 12pt, strong[window], w: 56pt)
    for (y, w, p, ok, k) in sends {
      place(dx: 0pt, dy: y * 1pt - 6pt, if w == none { [] } else { text(9pt, v([[#w]], w: 46pt)) })
      place(dx: 50pt, dy: y * 1pt - 6pt, box(width: a - 54pt, align(right, text(9pt)[#if k != none { n(k) } #v([#p], w: 14pt)])))
      arrow(a, y * 1pt, b, y * 1pt + 26pt, ok: ok) }
    for (y, t, k) in acks { arrow(b, y * 1pt, a, y * 1pt + 26pt, s: .8pt, c: luma(60)); place(dx: b + 4pt, dy: y * 1pt - 6pt, box(width: 54pt, text(9pt)[#v([ACK #t], w: 34pt) #if k != none { n(k) }])) }
    place(dx: 40pt, dy: timeout * 1pt - 17pt, box(width: 60pt, align(right, text(8.8pt, weight: "bold")[timeout]))) }) }
#let gbnfig(f) = wfig(f, 334pt,
 ((34, "0,1,2,3", 0, true, 1), (51, "0,1,2,3", 1, true, none), (68, "0,1,2,3", 2, false, none), (85, "0,1,2,3", 3, true, none), (104, "1,2,3,4", 4, true, 3), (121, "2,3,4,5", 5, true, none),
  (196, "2,3,4,5", 2, true, 5), (213, "2,3,4,5", 3, true, none), (230, "2,3,4,5", 4, true, none), (247, "2,3,4,5", 5, true, none), (266, "3,4,5,6", 6, true, 6), (283, "4,5,6,7", 7, true, none), (300, "5,6,7,8", 8, true, none)),
 ((60, 0, 2), (77, 1, none), (111, 1, 4), (130, 1, none), (147, 1, none), (222, 2, none), (239, 3, none), (256, 4, none), (273, 5, none)), 196)
#let srfig(f) = wfig(f, 312pt,
 ((34, "0,1,2,3", 0, true, 1), (51, "0,1,2,3", 1, true, none), (68, "0,1,2,3", 2, false, none), (85, "0,1,2,3", 3, true, none), (104, "1,2,3,4", 4, true, 2), (121, "2,3,4,5", 5, true, none),
  (196, "2,3,4,5", 2, true, 4), (251, "6,7,8,9", 6, true, 5), (268, "6,7,8,9", 7, true, none), (285, "6,7,8,9", 8, true, none)),
 ((60, 0, none), (77, 1, none), (111, 3, 3), (130, 4, none), (147, 5, none), (222, 2, none)), 196)
#pg(3, "E", "Go-Back-N: fill in the time diagram", "e3gbn", [Ex 3.7 packet 2 is lost, N = 4],
ex("3.7", "Go-Back-N with N = 4; packet 2 is lost", "Course: Exercises.docx Q1; slide 3-36",
question[A Go-Back-N sender has *N = 4*. The window is [0, 1, 2, 3]. Only the *first* transmission of packet 2 is lost. Fill in: the number of each packet, the ACK number of each ACK, and the sender window after each event.],
grid(columns: (286pt, 1fr), column-gutter: 14pt, [#image("figures/gbn.png", width: 100%) #credit[Original diagram, cropped for print: Kurose & Ross, 8e slide 3-74; © 1996–2025 J. F. Kurose and K. W. Ross.]], howto(gap: 7pt, [Send the whole window: *0, 1, 2, 3*.], [Packet *n* arrives in order: write ACK *n*.], [ACK 0 arrives: base = 1, window *[1,2,3,4]*, send the new packet *4*. ACK 1: send *5*.], [Packet 2 is missing. Packets 3, 4, 5 are *discarded*. Write *ACK 1* each time (last in-order packet).], [Timeout: resend *2 and all higher* packets in the window.], [ACK 2 arrives: window *[3,4,5,6]*, send *6*. ACK 3, 4, 5 move it on to *[6,7,8,9]* (9 is not drawn).])),
pair(gbnfig),
care[GBN has *no fast retransmit*: duplicate ACKs are ignored. If ACK 1 is lost but ACK 2 arrives, nothing is resent, because ACK 2 is cumulative.]),
)
#pg(3, "E", "Selective Repeat: fill in the time diagram", "e3sr", [Ex 3.8 the same loss with Selective Repeat],
ex("3.8", "The same loss with Selective Repeat", "Course: slide 3-38",
question[Selective Repeat has sender and receiver windows [0, 1, 2, 3]. Only the first transmission of packet 2 is lost. Fill in the packet numbers, ACK numbers and sender windows. Then answer:
  #grid(columns: (1fr, 1.1fr, 1.35fr), [*(a)* Which packets are buffered?], [*(b)* Which packets are sent again?], [*(c)* What is the window after ACK 2?])],
grid(columns: (286pt, 1fr), column-gutter: 14pt, [#image("figures/sr.png", width: 100%) #credit[Original diagram, cropped for print: Kurose & Ross, 8e slide 3-78; © 1996–2025 J. F. Kurose and K. W. Ross.]], howto(gap: 7pt, [Send the 4 packets of the window: *0, 1, 2, 3*.], [ACK 0 moves the window to *[1,2,3,4]*: send *4*. ACK 1: *[2,3,4,5]*, send *5*.], [Packet 2 is missing. The receiver *buffers* 3, 4, 5 and writes *their own* numbers: ACK *3, 4, 5*. The window *does not move*, because base 2 has no ACK.], [Timeout of packet 2: resend *only 2*.], [ACK 2 arrives. 3, 4, 5 are already ACKed, so the window jumps to *[6,7,8,9]*. Send *6, 7, 8, 9* (9 is not drawn).])),
pair(srfig),
answer(grid(columns: 3 * (1fr,), [*(a)* *3, 4 and 5*], [*(b)* only *2*], [*(c)* *[6, 7, 8, 9]*]))),
)

// ---- TCP sequence figures: list of (dir, seq, ack, data, y1, y2, ok, badge)
// k = number on the figure, none = blank without a number, 0 = given in the question
#let S(f, k, seq, ack, data) = { let (v, n, on) = f; if k == 0 [Seq #seq \ ACK #ack, #data B] else [#if k != none { n(k) } Seq #v([#seq], w: 27pt) \ ACK #v([#ack], w: 27pt), #data B] }
#let tcpfig(h, l, top: 24pt, notes: (), xa: 84pt, xb: 160pt) = f => sq(h, l.map(e => (e.at(4), e.at(5), e.at(0), S(f, e.at(7), e.at(1), e.at(2), e.at(3)), e.at(6))), notes: notes.map(x => if type(x.at(2)) == function { (x.at(0), x.at(1), (x.at(2))(f), x.at(3)) } else { x }), xa: xa, xb: xb, names: ("Host A", "Host B"))

#let seqbar = canvas(46pt, w: 100%, {
  let x(b) = 10pt + (b - 100) * 2.1pt
  for (a, b, t, c) in ((100, 140, "segment 1: 40 B", pale), (140, 190, "segment 2: 50 B", white), (190, 240, "segment 3: 50 B", pale)) { place(dx: x(a), dy: 2pt, box(width: x(b) - x(a), height: 20pt, fill: c, stroke: 1pt + blue, align(center + horizon, text(9.4pt, t)))) }
  for (b, t) in ((100, "Seq 100"), (140, "Seq 140"), (190, "Seq 190"), (240, "ACK 240")) { wire(x(b), 22pt, x(b), 28pt); at(x(b) + if b == 100 { 10pt } else { 0pt }, 35pt, strong(t)) }
})
#pg(3, "T", "TCP: segment, Seq and ACK numbers", "tcpseq", [byte stream, MSS, TCP header, flags, sequence number, acknowledgement number, next-value rule],
topic("TCP in short", "Slide 3-40 · Book 3.5.1",
("What, why", [TCP gives applications a reliable pipe over the unreliable network layer.]),
("Keywords", [*point-to-point* (one sender, one receiver); *reliable, in-order byte stream* (no “message boundaries”); *full duplex* (data in both directions in the same connection); *cumulative ACKs*; *pipelining*; *connection-oriented*; *flow controlled*. *MSS* = maximum segment size.])),
topic("TCP segment structure", "Slide 3-40 · Book 3.5.2",
("Format", grid(columns: (250pt, 1fr), column-gutter: 12pt, align: horizon,
  grid(columns: (1.1fr, 1.2fr, 2.3fr), stroke: .8pt + blue, hd(s: 2)[source port \#], hd([dest port \#]), hd(s: 3)[*sequence number*], hd(s: 3)[*acknowledgement number*], hd([head len]), hd([flags]), hd([*receive window*]), hd(s: 2)[checksum], hd([urg data pointer]), hd(s: 3)[options (variable length)], hd(s: 3, f: pale)[application data (variable length)]),
  [Each row has *32 bits*. Without options the header has 5 rows = *20 bytes*. #v(2pt) *Flags*: *A* = the ACK number is valid; *S* (SYN), *F* (FIN), *R* (RST) = connection management. #v(2pt) *Receive window* = bytes that the receiver is willing to accept.]))),
topic("Sequence number and ACK number", "Slide 3-41 · Book 3.5.2",
("What, why", [TCP counts *bytes*, not segments. So the receiver can put data in order and say exactly what is missing.]),
("Keywords", [
  - *Seq* = byte-stream number of the *first byte* in this segment’s data.
  - *ACK* = sequence number of the *next byte expected* from the other side. It is *cumulative*: all bytes before it have arrived.
  - A and B have *two separate* number streams, one for each direction.]),
("Picture", seqbar),
("Formula", fbox($ "next Seq" &= "Seq" + "number of data bytes" \ "ACK" &= "first byte that is still missing" $, [A segment with Seq $S$ and $n$ bytes carries the bytes $S$ to $S + n - 1$.])),
("Changes", tab((1.5fr, 1.5fr, 1.35fr), [*What a host sends*], [*Its own next Seq*], [*Example: next Seq = 500*],
  [_n_ bytes of new data], [increases by _n_], [100 bytes: 500 → 600],
  [ACK without data], [*no change*], [stays 500],
  [SYN or FIN], [increases by *1* #bk("3.5.6")], [500 → 501],
  [retransmission], [no change; it uses the *old* Seq], [sends Seq 500 again]))),
topic("How to fill in any Seq / ACK diagram", "Method for exercises 3.1 to 3.6",
("Steps", [
  + Write two numbers for each host: *next Seq* (next byte it will send) and *ACK* (next byte it expects).
  + Go through the arrows in the order in which they are *sent*. Write Seq = next Seq of the sender, ACK = what the sender expects *at this moment*. Then add the data bytes to its next Seq.
  + Change a host’s ACK only when a segment *arrives* and *no earlier byte is missing*.])),
)

#let mini(t, ev, h, notes: ()) = block(width: 100%, { block(above: 0pt, below: 4pt, text(9.8pt, weight: "bold", t)); sq(h, ev, xa: 54pt, xb: 110pt, w: 160pt, notes: notes) })
#pg(3, "T", "TCP: reliable data transfer", "tcprdt", [delayed ACK, duplicate ACK, gap, timeout, fast retransmit],
topic("What the receiver does: ACK generation", "Slide 3-44 · Book 3.5.4",
("What, why", [TCP does not send an ACK for every segment at once. These four rules say *when* it sends an ACK and *which number* it writes.]),
("Rules", tab((1.15fr, 1fr), [*Event at the receiver*], [*Action of the receiver*],
  [segment *in order*; everything before it is already ACKed], [*delayed ACK*: wait up to *500 ms* for the next segment. If none comes, send the ACK],
  [segment *in order*; one other segment has an ACK pending], [immediately send *one cumulative ACK* for both],
  [segment *out of order* (higher Seq than expected): *gap detected*], [immediately send a *duplicate ACK* = Seq of the *next expected byte*],
  [segment that *fills the gap* partially or completely], [immediately send an ACK, if the segment starts at the *lower end* of the gap])),
("In exercises", [The question often says “B sends an ACK for every segment”. Then ignore the delay of 500 ms.])),
topic("What the sender does", "Slides 3-43, 3-45 · Book 3.5.4",
("Rules", tab((118pt, 1fr, 1fr), [*Event at the sender*], [*Action*], [*Remember*],
  [*Data from the app*], [create a segment; *start the timer* if it is not running], [the timer is for the *oldest unACKed* segment],
  [*Timeout*], [*retransmit* the segment that caused the timeout; restart the timer], [only *one* segment, not the whole window],
  [*New ACK*], [update what is ACKed; start the timer if there are still unACKed segments], [one ACK can cover several segments],
  [*3 duplicate ACKs*], [*fast retransmit*: resend the unACKed segment with the *smallest Seq*], [1 original + 3 duplicates = 4 equal ACKs])),
("Why 3?", [Three duplicate ACKs show that three segments arrived *after* a missing one. The missing segment is probably lost, so the sender *does not wait for the timeout*.])),
block[#heading-line("Three retransmission cases", "Slides 3-44, 3-45 · Book 3.5.4")
#v(2pt)
#grid(columns: 3 * (1fr,), column-gutter: 8pt,
mini("The ACK is lost", ((30, 44, "r", [Seq 92 \ 8 B], true), (44, 58, "l", [ACK 100], false), (104, 118, "r", [Seq 92 \ 8 B], true), (118, 132, "l", [ACK 100], true)), 138pt, notes: ((48pt, 88, strong[timeout], right),)),
mini("Timeout too early", ((30, 44, "r", [Seq 92 \ 8 B], true), (58, 72, "r", [Seq 100 \ 20 B], true), (44, 98, "l", [ACK 100], true), (74, 114, "l", [ACK 120], true), (94, 108, "r", [Seq 92 \ 8 B], true), (108, 132, "l", [ACK 120], true)), 138pt, notes: ((48pt, 82, strong[timeout], right),)),
mini("A later ACK covers it", ((30, 44, "r", [Seq 92 \ 8 B], true), (56, 70, "r", [Seq 100 \ 20 B], true), (44, 58, "l", [ACK 100], false), (70, 84, "l", [ACK 120], true), (98, 112, "r", [Seq 120 \ 15 B], true)), 138pt))
#grid(columns: 3 * (1fr,), column-gutter: 8pt, text(10.2pt)[A resends Seq 92. B already has the data, so it discards the copy and sends ACK 100 again.], text(10.2pt)[Only Seq 92 is sent again. Seq 100 is *not* resent if ACK 120 arrives before its timeout.], text(10.2pt)[ACK 120 is cumulative. It covers the lost ACK 100, so nothing is resent.])],
)

#let hs(f) = { let (v, n, on) = f
  let L(k, fl, s, a, w: 27pt) = [#n(k) #strong(fl) \ Seq #v([#s], w: w)#if a != none [ \ ACK #v([#a], w: w)]]
  sq(232pt, (
   (32, 48, "r", L(1, "SYN", 500, none), true), (48, 64, "l", L(2, "SYN, ACK", 1200, 501), true), (70, 86, "r", L(3, "ACK", 501, 1201), true),
   (108, 124, "r", [#n(4) *100 B data* \ Seq #v([501], w: 27pt) \ ACK #v([1201], w: 27pt)], true), (124, 140, "l", L(5, "ACK", 1201, 601), true),
   (164, 180, "r", L(6, "FIN, ACK", 601, 1201), true), (180, 196, "l", L(7, "ACK", 1201, 602), true)), xa: 84pt, xb: 160pt, names: ("Client", "Server"),
   notes: ((122pt, 97, text(8.6pt, fill: grey)[open], center), (122pt, 152, text(8.6pt, fill: grey)[data sent], center), (122pt, 212, text(8.6pt, fill: grey)[client side closed], center)))
}
#pg(3, "T", "TCP: opening and closing a connection", "handshake", [3-way handshake, SYN, SYNACK, FIN, half-open connection; Ex 3.6],
topic("3-way handshake", "Slides 3-49 to 3-52 · Book 3.5.6",
("What, why", [Before data exchange, both sides must *agree to establish a connection* and agree on the *starting sequence numbers*.]),
("How", tab((14pt, 178pt, 66pt, 1fr), [], [*Segment*], [*Number*], [*What the receiver of it learns*],
  [1], [client → server: *SYN*, Seq = _x_], [], [the first number of the client is _x_],
  [2], [server → client: *SYN, ACK*, Seq = _y_], [ACK = *_x_ + 1*], [the server is live; its first number is _y_],
  [3], [client → server: *ACK*, Seq = _x_ + 1], [ACK = *_y_ + 1*], [the client is live; data may be included])),
("Why not 2?", [The server cannot see if the client is still alive. An old, retransmitted request can create a *half-open connection* (no client) or make the server *accept duplicate data*.])),
topic("Closing", "Slide 3-53 · Book 3.5.6",
("How", [Client and server *each close their side*: send a segment with *FIN = 1*. The other side answers with an *ACK*. This ACK can be combined with its own FIN. After A closes, B can still send data to A.])),
ex("3.6", "Handshake, data and closing", "Adapted from slides 3-52, 3-53",
question[A client sends SYN with Seq *500*. The server uses Seq *1200*. After the handshake the client sends *100 bytes* and gets an ACK. Then it sends FIN and gets an ACK. The server sends no data. Fill in Seq and ACK.],
pair(hs),
howto(cols: 2, gap: 6pt,
  [SYN: Seq *500* is given. No ACK number yet.],
  [Own Seq *1200*. SYN uses one number, so ACK = 500 + 1 = *501*.],
  [Next Seq *501*, ACK = 1200 + 1 = *1201*. An ACK without data does not use a number.],
  [So the data also start at Seq *501*: bytes 501 to 600.],
  [No data: Seq stays *1201*. Next expected byte = *601*.],
  [Next Seq = *601*. FIN uses one number, like SYN.],
  [ACK = 601 + 1 = *602*.]),
care[Is 500 the Seq of the *SYN* or of the *first data byte*? After SYN 500 the first data byte is 501. If the question says “first data Seq is 500”, do not add 1.])
)

#let f31(f) = { let (v, n, on) = f
  let L(k, s, d) = [#if k != none { n(k) } Seq #v([#s], w: 27pt) \ #d]
  let A(k, a) = [#if k != none { n(k) } ACK #v([#a], w: 27pt)]
  sq(184pt, ((32, 46, "r", [Seq 127 \ 80 B], true), (57, 71, "r", L(1, 207, "40 B"), true), (46, 60, "l", A(2, 207), false), (72, 146, "l", A(3, 247), true),
   (116, 130, "r", L(4, 127, "80 B"), true), (132, 164, "l", A(5, 247), true)), xa: 84pt, xb: 160pt, names: ("Host A", "Host B"), notes: ((78pt, 98, strong[timeout], right),)) }
#pg(3, "E", "TCP: two segments, lost ACK, lost segment", "e3a", [Ex 3.1 first ACK lost (time diagram); Ex 3.2 first segment lost],
ex("3.1", "Two segments; the first ACK is lost", "Practice; slides 3-41, 3-44",
question[B has received all bytes up to byte 126. A sends two segments back to back: the first has Seq *127*, *80 bytes*, source port 302, destination port 80; the second has *40 bytes*. B buffers out-of-order data and sends an ACK for every segment.
  #subs(("a", [What are the Seq and the ports of the second segment?]), ("b", [The first segment arrives first. What are the ACK number and the ports of the ACK?]), ("c", [The *second* segment arrives first. What is the ACK number?]), ("d", [Both arrive in order. The *first ACK is lost*. The second ACK arrives *after* the first timeout. Complete the time diagram.]))],
sol(("Solution", subs(
  ("a", [Second Seq = 127 + 80 = *207*. Same direction, so the same ports: *302 → 80*.]),
  ("b", [Bytes 127 to 206 arrived. Next expected byte: *207*. The ACK goes back, so the ports change places: *80 → 302*.]),
  ("c", [Byte 127 is still missing: ACK *127*. B keeps bytes 207 to 246 in its buffer.])))),
pair(f31),
howto(cols: 2, [Second segment: 127 + 80 = *207*.], [B has all bytes up to 206: *ACK 207*. This ACK is lost (✕).], [B has all bytes up to 246: *ACK 247*. It arrives *after* the timeout: one long arrow.], [*Timeout*: A resends only the oldest segment, *Seq 127, 80 B*.], [B already has these bytes. It discards them and sends *ACK 247* again.]),
answer[*(a)* Seq 207, 302 → 80. #h(6pt) *(b)* ACK 207, 80 → 302. #h(6pt) *(c)* ACK 127. #h(6pt) *(d)* A resends only *Seq 127*. ACK 247 covers both segments, so Seq 207 is *not* resent.]),
ex("3.2", "First segment is lost, second arrives", "Course: Exercises.docx Q2",
question[A sends two TCP segments back to back to B. The first has Seq 90, the second has Seq 110.
  #subs(("a", [How much data is in the first segment?]), ("b", [The first segment is lost, the second arrives. What is the ACK number in B’s acknowledgement?]))],
answer(subs(("a", [The second Seq = first Seq + data bytes, so the data are 110 − 90 = *20 bytes*.]), ("b", [*ACK 90*. Bytes 90 to 109 are missing, so 90 is still the next expected byte.])))),
)

#let f33 = tcpfig(258pt, (("r", 500, 1200, 100, 32, 46, true, 0), ("l", 1200, 600, 50, 58, 72, true, 1), ("r", 600, 1250, 60, 84, 172, true, 2), ("r", 660, 1250, 80, 115, 129, true, 3),
  ("l", 1250, 600, 0, 132, 146, true, 4), ("l", 1250, 740, 40, 176, 190, true, 5), ("r", 740, 1290, 120, 202, 216, true, 6), ("l", 1290, 860, 60, 228, 242, true, 7)))
#pg(3, "E", "TCP: a segment arrives out of order", "e3b", [Ex 3.3 A3 arrives before A2 (time diagram)],
ex("3.3", "Segment A3 arrives before A2", "Course: Exercises.docx Q4",
question[The handshake is finished. The first data Seq is *500* at A and *1200* at B.
  #grid(columns: (19pt, 1fr), row-gutter: 5.5pt,
  [1.], [A sends A1 (100 bytes).], [2.], [B answers with B1 (50 bytes).], [3.], [A sends A2 (60 bytes) and A3 (80 bytes) back to back.],
  [4.], [*A3 arrives before A2.* B buffers it and immediately sends an ACK *without data*.], [5.], [Then A2 arrives. B sends B2 (40 bytes).], [6.], [After B2, A sends A4 (120 bytes).], [7.], [After A4, B sends B3 (60 bytes).])
  #v(3pt)
  #subs(("a", [What ACK number does B send in step 4?]), ("b", [Draw the diagram with Seq, ACK and data size of every segment.]))],
pair(f33),
howto(cols: 2, gap: 7pt,
  [*B1*: Seq 1200 (first byte of B). B has bytes 500 to 599, so ACK = 500 + 100 = *600*.],
  [*A2*: next Seq of A = *600*. A has B’s bytes 1200 to 1249: ACK = *1250*. It carries 600 to 659. It is slow: draw a long arrow.],
  [*A3*: Seq = 600 + 60 = *660*, the same ACK *1250*. It carries 660 to 739.],
  [A3 arrives, but 600 to 659 is missing: *gap*. Repeat ACK *600*. Seq *1250*, no data.],
  [*A2 fills the gap.* Bytes up to 739 are complete (A3 was in the buffer): ACK *740*. Seq is still *1250*, because an ACK without data uses no number.],
  [*A4*: Seq = 660 + 80 = *740*. ACK = 1250 + 40 = *1290*.],
  [*B3*: Seq *1290*. ACK = 740 + 120 = *860*.]),
answer(grid(columns: (1fr, 1.4fr), [*(a)* *ACK 600*], [*(b)* see the filled diagram])),
care[If the question says that B *discards* out-of-order data, B sends ACK 660 after A2, and A must send A3 again. If 500 and 1200 are the numbers of the *SYN* segments, add 1 to every Seq and ACK.]),
)

#let f34 = tcpfig(306pt, (("r", 100, 300, 40, 32, 46, true, 0), ("l", 300, 140, 30, 58, 72, true, 1), ("r", 140, 330, 50, 84, 98, true, 2), ("r", 190, 330, 50, 114, 128, true, 3), ("r", 240, 330, 100, 144, 158, true, 4),
  ("l", 330, 340, 40, 162, 176, true, 5), ("r", 340, 370, 80, 188, 202, false, 6), ("r", 420, 370, 80, 218, 232, true, 7), ("l", 370, 340, 0, 235, 249, true, 8), ("r", 340, 370, 80, 261, 275, true, 9), ("l", 370, 500, 0, 281, 295, true, 10)))
#pg(3, "E", "TCP: a burst of segments with a loss", "e3c", [Ex 3.4 one cumulative ACK, A5 is lost (time diagram)],
ex("3.4", "A burst of segments; A5 is lost", "Course: Exercises.docx Q5",
question[The first data Seq is *100* at A and *300* at B.
  #grid(columns: (19pt, 1fr), row-gutter: 5.5pt,
  [1.], [A sends A1 (40 bytes).], [2.], [B answers with B1 (30 bytes).], [3.], [A sends A2, A3, A4 (50, 50, 100 bytes) back to back. All arrive.], [4.], [B sends *one* cumulative ACK in B2 (40 bytes).],
  [5.], [A sends A5 and A6 (80 bytes each).], [6.], [*A5 is lost.* A6 arrives. B buffers it and immediately sends an ACK without data.], [7.], [A sends A5 again.])
  #v(3pt)
  #subs(("a", [What ACK number does B send in step 6?]), ("b", [Fill in Seq and ACK for all steps. Which ACK follows after A5 arrives?]))],
pair(f34),
howto(cols: 2, gap: 6pt,
  [*B1*: ACK = 100 + 40 = *140*.],
  [*A2*: Seq *140*, ACK = 300 + 30 = *330*.],
  [*A3*: Seq = 140 + 50 = *190*.],
  [*A4*: Seq = 190 + 50 = *240*.],
  [*B2*: one ACK for A2, A3 and A4: 240 + 100 = *340*.],
  [*A5*: Seq *340*, ACK = 330 + 40 = *370*. Lost (✕).],
  [*A6*: Seq = 340 + 80 = *420*. A does not know about the loss.],
  [Bytes 340 to 419 are missing: *ACK 340* again.],
  [The retransmission uses the *old* Seq *340*.],
  [The gap is filled and A6 was in the buffer: 420 + 80 = *ACK 500*.]),
answer(grid(columns: (1fr, 1.6fr), [*(a)* *ACK 340*], [*(b)* see the diagram; the next ACK is *500*])),
care[This is only *one* duplicate ACK. Fast retransmit needs three, so A would normally wait for the timeout.]),
)

#let f35 = tcpfig(312pt, (("r", 0, 0, 20, 32, 46, true, 0), ("l", 0, 20, 10, 50, 64, true, 1), ("r", 20, 10, 30, 70, 84, true, 2), ("r", 50, 10, 30, 100, 114, true, none), ("l", 10, 80, 20, 117, 131, true, 3), ("l", 30, 80, 20, 147, 161, false, none),
  ("r", 80, 30, 40, 165, 179, true, 4), ("l", 50, 120, 30, 182, 196, true, 5), ("r", 120, 30, 20, 202, 216, true, 6), ("r", 140, 30, 20, 232, 246, true, none), ("r", 160, 30, 20, 262, 276, true, none), ("l", 30, 180, 20, 284, 298, true, 7)))
#pg(3, "E", "TCP: three duplicate ACKs", "e3d", [Ex 3.5 fast retransmit (time diagram)],
ex("3.5", "Which segment does B send immediately?", "Course: Exercises.docx Q3",
question[Both hosts start with first data Seq *0*.
  #grid(columns: (19pt, 1fr), row-gutter: 5.5pt,
  [1.], [A sends A1 (20 bytes).], [2.], [B sends B1 (10 bytes).], [3.], [A sends A2 and A3 (30 bytes each).], [4.], [B sends B2 and B3 (20 bytes each). *B3 is lost.*], [5.], [A sends A4 (40 bytes).], [6.], [B sends B4 (30 bytes).],
  [7.], [A sends A5, A6 and A7 (20 bytes each).], [8.], [After they arrive, B *immediately* sends a segment.])
  #v(3pt)
  #subs(("a", [Which segment does B send in step 8?]), ("b", [Fill in Seq, ACK and data size for all 8 steps.]))],
pair(f35),
howto(cols: 2, gap: 6pt,
  [*B1*: first byte of B is 0. ACK = 0 + 20 = *20*.],
  [*A2, A3*: Seq *20* and 20 + 30 = *50*. ACK *10*.],
  [*B2, B3*: ACK = 50 + 30 = *80*. Seq *10* and *30*. B3 is lost.],
  [*A4*: A has bytes up to 29: ACK *30*. This is the *original* ACK 30.],
  [*B4*: B already used 30 to 49 for B3, so Seq = *50*. ACK = 80 + 40 = *120*.],
  [*A5, A6, A7*: Seq *120, 140, 160*. A still misses byte 30, so each repeats *ACK 30*: duplicates 1, 2 and 3.],
  [*Fast retransmit* of the missing segment: *old* Seq *30*, 20 bytes. The ACK is up to date: 160 + 20 = *180*.]),
answer[*(a)* B sends *B3 again: Seq 30, ACK 180, 20 bytes*. #h(8pt) *(b)* See the filled diagram.],
care[The original ACK 30 (in A4) is not a duplicate; count the three after it. RFC 5681 † counts only ACKs *without data*. This exercise also counts segments with data.]),
)

// ---------- timeout, flow control ----------
#let fcfig(f) = { let (v, n, on) = f; canvas(96pt, w: 243pt, {
  let b(x, w, y, t, fl) = place(dx: x, dy: y, box(width: w, height: 22pt, fill: fl, stroke: 1pt + ink, align(center + horizon, text(8.8pt, t))))
  at(0pt, 6pt, [*Receiver buffer* = 9000 B], w: 200pt, al: left)
  b(0pt, 137pt, 15pt, [used: #v([5500], w: 30pt) B], pale); b(137pt, 88pt, 15pt, [free: #v([3500], w: 30pt) B], white)
  if on { place(dx: 59pt, dy: 41pt, badge(1)); place(dx: 175pt, dy: 41pt, badge(2)) }
  at(0pt, 60pt, [*Sender*: may send up to 3500 B], w: 200pt, al: left)
  b(0pt, 98pt, 69pt, [in flight: #v([2500], w: 30pt) B], pale); b(98pt, 98pt, 69pt, [new: #v([1000], w: 30pt) B], white)
  if on { place(dx: 200pt, dy: 74pt, [#badge(3) #h(1pt) #badge(4)]) }
}) }
#pg(3, "T", "TCP: timeout and flow control", "flow", [SampleRTT, EstimatedRTT, DevRTT, TimeoutInterval, receive window rwnd, flow control, Ex 3.13],
topic("How long is the timeout?", "Slides 3-42, 3-43 · Book 3.5.3",
("What, why", [The timeout must be *longer than the RTT*, but the RTT varies. *Too short*: premature timeout, unnecessary retransmissions. *Too long*: slow reaction to segment loss.]),
("How", [*SampleRTT* is the measured time from segment transmission until ACK receipt (*ignore retransmissions*). TCP keeps a smooth average of it, and adds a *safety margin*.]),
("Formula", fboxv($ "EstimatedRTT" &= (1 - alpha) times "EstimatedRTT" + alpha times "SampleRTT" \ "DevRTT" &= (1 - beta) times "DevRTT" + beta times |"SampleRTT" - "EstimatedRTT"| \ "TimeoutInterval" &= "EstimatedRTT" + 4 times "DevRTT" $, [On the right side, EstimatedRTT and DevRTT are the old values. All times have the same unit, for example ms. Typical values: $alpha = 0.125 = 1\/8$ and $beta = 0.25 = 1\/4$. $|x|$ = _x_ without a minus sign.])),
("Example", [See #see("3.12"). First timeout: 1 s. After a timeout, TCP *doubles* it #bk("3.5.3").])),
topic("Flow control", "Slides 3-46 to 3-48 · Book 3.5.5",
("What, why", [The *receiver controls the sender*, so that the sender does not overflow the receiver’s buffer by sending too much, too fast.]),
("How", [The receiver writes its free buffer space in the *rwnd* field of every segment it sends. The sender limits its unACKed (“in-flight”) data to rwnd.]),
("Formula", fboxv($ "rwnd" &= "RcvBuffer" - ("LastByteRcvd" - "LastByteRead") \ "LastByteSent" &- "LastByteAcked" <= min("cwnd", "rwnd") $, [RcvBuffer = size of the receive buffer, in bytes. rwnd = free space in it. cwnd = congestion window (#pref("cc")). If rwnd = 0, the sender keeps sending segments with 1 byte, to learn when there is space again #bk("3.5.5").]))),
ex("3.13", "How much may the sender still send?", "Practice; slides 3-46 to 3-48",
question[RcvBuffer = 9000 bytes, LastByteRcvd = 8500, LastByteRead = 3000. The sender has cwnd = 4 MSS with MSS = 1000 bytes, LastByteSent = 12,500 and LastByteAcked = 10,000. Find #h(4pt) *(a)* rwnd, #h(4pt) *(b)* the number of new bytes that the sender may send now.],
pair(fcfig),
howto(cols: 2, gap: 6pt, [Used: 8500 − 3000 = *5500 bytes*.], [rwnd = 9000 − 5500 = *3500 bytes*.], [In flight: 12,500 − 10,000 = *2500 bytes*.], [Limit = min(4000, 3500) = 3500. New: 3500 − 2500 = *1000 bytes*.]),
answer[*(a)* rwnd = *3500 bytes* #h(24pt) *(b)* *1000 bytes*]),
)

// ---------- congestion ----------
#let cgraph(t, f, yl: $lambda_"out"$, cap: true) = canvas(74pt, w: 108pt, {
  wire(22pt, 4pt, 22pt, 58pt); wire(22pt, 58pt, 104pt, 58pt)
  if cap { place(line(start: (22pt, 14pt), end: (100pt, 14pt), stroke: (paint: grey, thickness: .7pt, dash: "dashed"))) ; at(19pt, 14pt, [R/2], w: 20pt, al: right, size: 8pt) }
  place(line(start: (78pt, 8pt), end: (78pt, 58pt), stroke: (paint: grey, thickness: .7pt, dash: "dashed"))); at(78pt, 66pt, [R/2], w: 24pt, size: 8pt)
  f; at(19pt, 34pt, yl, w: 20pt, al: right, size: 8.4pt); at(48pt, 66pt, $lambda_"in"$, size: 8.4pt, w: 20pt)
})
#let pl(..p) = place(curve(stroke: 1.8pt + blue, curve.move(p.pos().at(0)), ..p.pos().slice(1).map(x => if x.len() == 2 { curve.line(x) } else { curve.quad((x.at(0), x.at(1)), (x.at(2), x.at(3))) })))
#pg(3, "T", "Congestion: causes, costs, two approaches", "cong", [causes and costs of congestion, throughput and delay, end-end and network-assisted congestion control],
topic("What is congestion?", "Slide 3c-2 · Book 3.6",
("What, why", [“Too many sources sending too much data too fast for *network* to handle.” Problems: *long delays* (queueing in router buffers) and *packet loss* (buffer overflow at routers).]),
("Not the same", tab((112pt, 1fr, 1fr), [], [*Congestion control*], [*Flow control*], [Who is too slow?], [the *network* (routers)], [*one receiver*], [The problem], [too many senders, sending too fast], [one sender too fast for one receiver], [Window], [*cwnd*, calculated by the sender], [*rwnd*, sent by the receiver]))),
topic("Causes and costs of congestion", "Slides 3c-2 to 3c-7 · Book 3.6.1",
("Symbols", [$lambda_"in"$ = rate of *original data* from the application. $lambda'_"in"$ = original data *plus retransmitted data*. $lambda_"out"$ = *throughput* at the receiver. R = link capacity. Two flows share one link, so each flow can get at most *R/2*.]),
("Graphs", grid(columns: (1fr, 1fr, 1fr), column-gutter: 8pt,
  [#cgraph("", pl((22pt, 56pt), (60pt, 54pt, 75pt, 6pt)), yl: [delay], cap: false) *Delay* grows very fast when $lambda_"in"$ comes near R/2.],
  [#cgraph("", pl((22pt, 58pt), (58pt, 26pt, 78pt, 27pt))) #text[*Retransmissions* use capacity: $lambda_"out"$ stays below R/2.]],
  [#cgraph("", pl((22pt, 58pt), (46pt, 16pt, 60pt, 34pt), (74pt, 54pt, 100pt, 56pt)), yl: $lambda_"out"$) #text[With *several hops* and much traffic, $lambda_"out"$ can fall to nearly 0.]])),
("Costs", tab((1.25fr, 1fr), [*Situation*], [*Cost of congestion*],
  [1. The arrival rate comes near the capacity], [*large queueing delays*],
  [2. The buffer is full and packets are dropped], [*retransmissions*: more work for the same throughput],
  [3. The timeout is too early], [*unneeded duplicates* fill the link],
  [4. A packet is dropped after several hops], [the *upstream capacity* used for it was *wasted*])),
("Remember", [Throughput can *never exceed* the capacity.])),
topic("Two approaches", "Slides 3c-7, 3c-8 · Book 3.6.2",
("End-end", [*No explicit feedback* from the network. The sender *infers* congestion from observed *loss and delay*. This is the approach taken by *TCP*.]),
("Network-assisted", [*Routers provide direct feedback* to the hosts. They may indicate the congestion level or set the sending rate explicitly. Examples: *TCP ECN*, *ATM*.])),
[#heading-line("Short question: cwnd and rwnd", "Slide 3c-13, Homework 1 · Book 3.7.1")
#parts(("Question", [What is the relation between cwnd and rwnd?]),
("Answer", [Both limit the in-flight data of the sender: LastByteSent − LastByteAcked ≤ *min(cwnd, rwnd)*. *cwnd* protects the network, *rwnd* protects the receiver. The *smaller* one decides.]))],
)

// Reno: general shape with labels on the drawing
#let reno-idea = canvas(152pt, w: 100%, {
  let x0 = 34pt; let y0 = 132pt
  let X(r) = x0 + r * 16.2pt; let Y(v) = y0 - v * 5.6pt
  wire(x0, 6pt, x0, y0); wire(x0, y0, 428pt, y0); at(0pt, 4pt, [*cwnd*], w: 32pt, al: left); at(428pt, 144pt, [*time (RTT)*], w: 80pt, al: right)
  let seg(..p) = { let p = p.pos(); for i in range(1, p.len()) { wire(X(p.at(i - 1).at(0)), Y(p.at(i - 1).at(1)), X(p.at(i).at(0)), Y(p.at(i).at(1)), s: 1.8pt + ink) } }
  let dash(a, b, v, t) = { place(line(start: (X(a), Y(v)), end: (X(b), Y(v)), stroke: (paint: blue, thickness: 1pt, dash: "dashed"))); at(X(a) + 2pt, Y(v) - 8pt, text(fill: blue, weight: "bold", t), w: 80pt, al: left) }
  seg((0, 1), (1, 2), (2, 4), (3, 8)); seg((3, 8), (11, 16)); seg((11, 16), (11, 11)); seg((11, 11), (16, 16)); seg((16, 16), (16, 1), (17, 2), (18, 4), (19, 8)); seg((19, 8), (23, 12))
  dash(0, 3, 8, [ssthresh])
  place(line(start: (X(11), Y(8)), end: (X(19), Y(8)), stroke: (paint: blue, thickness: 1pt, dash: "dashed"))); at(X(13), Y(8) + 9pt, text(fill: blue, weight: "bold")[new ssthresh = half], w: 100pt)
  at(X(3) + 6pt, Y(2), [*slow start*: doubles], w: 120pt, al: left); at(X(5) + 5pt, Y(16), [*congestion avoidance*: \ + 1 MSS every RTT], w: 130pt, al: center)
  at(X(11), Y(16) - 10pt, [*3 duplicate ACKs*], w: 110pt); at(X(16), Y(16) - 10pt, [*timeout*], w: 70pt); at(X(19) + 10pt, Y(2), [*slow start again*], w: 90pt, al: left)
})
#pg(3, "T", "TCP congestion control", "cc", [cwnd, TCP rate, slow start, ssthresh, congestion avoidance, AIMD, fast recovery, Tahoe and Reno],
topic("The congestion window", "Slide 3c-9 · Book 3.7.1",
("What, why", [TCP wants to send *fast, but just below the congestion level*. The sender limits its in-flight data with the *congestion window, cwnd*. It is dynamically adjusted to observed congestion: an *ACK received* means “send faster”, a *loss* means “send more slowly”.]),
("Formula", fboxv($ "LastByteSent" - "LastByteAcked" <= "cwnd" #h(26pt) "TCP rate" approx "cwnd" / "RTT" $, [cwnd in bytes, RTT in seconds, rate in bytes/s. With flow control the limit is min(cwnd, rwnd).])),
("Example", [cwnd = 20,000 bytes and RTT = 100 ms: rate ≈ 20,000 / 0.1 = 200,000 bytes/s.])),
topic("How cwnd changes (TCP Reno)", "Slides 3c-10 to 3c-12 · Book 3.7.1",
("Picture", reno-idea),
("Three phases", tab((122pt, 1fr, 1fr), [*Phase*], [*What cwnd does*], [*When it ends*],
  [*Slow start*], [starts at *1 MSS*; *doubles every RTT* (+ 1 MSS for every ACK)], [at cwnd ≥ *ssthresh*, or at a loss],
  [*Congestion avoidance*], [increases by *1 MSS every RTT* (linear)], [at a loss],
  [*Fast recovery*], [adds 1 MSS for every further duplicate ACK], [a *new ACK* comes: cwnd = ssthresh, then congestion avoidance])),
("Loss events", tab((122pt, 1fr, 1fr), [*The sender sees*], [*New values*], [*Continue with*],
  [*Timeout*], [ssthresh = cwnd / 2; *cwnd = 1 MSS*], [*slow start*],
  [*3 duplicate ACKs*], [ssthresh = cwnd / 2; *cwnd = ssthresh + 3* MSS], [fast recovery, then congestion avoidance])),
("AIMD", [*Additive Increase*: + 1 MSS every RTT until a loss is detected. *Multiplicative Decrease*: cut the sending rate *in half* at a loss event. The result looks like saw teeth.]),
("Tahoe", [The older *TCP Tahoe* sets cwnd to 1 MSS after *every* loss, also after 3 duplicate ACKs #bk("3.7.1"). Slide 3c-12 writes “Tahoe” beside the timeout rule.])),
)

// ---------- Ex 3.11 ----------
#let pts = (1, 2, 4, 8, 16, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 24, 25, 26, 27, 28, 29, 1, 2, 4, 8)
#let reno(on, h: 156pt) = canvas(h, w: 100%, {
  let x(r) = (24 + (if on { 17.6 } else { 14.9 }) * r) * 1pt
  let y(v) = (136 - v * 2.6) * 1pt
  for v in range(0, 46, step: 10) { at(19pt, y(v), str(v), w: 19pt, al: right, size: 9pt); place(line(start: (x(0), y(v)), end: (x(26.4), y(v)), stroke: .4pt + luma(170))) }
  wire(x(0), y(47), x(0), y(0)); wire(x(0), y(0), x(26.4), y(0)); at(0pt, 6pt, [*cwnd (segments)*], w: 100pt, al: left)
  for r in range(2, 27, step: 2) { at(x(r), 143pt, str(r), w: 18pt, size: 9pt) }
  at(x(26.4), 154pt, [*Transmission round*], w: 110pt, al: right)
  for (i, u) in pts.enumerate() { let r = i + 1; if i > 0 { wire(x(r - 1), y(pts.at(i - 1)), x(r), y(u), s: 1.4pt + ink) }; place(dx: x(r) - 2pt, dy: y(u) - 2pt, circle(radius: 2pt, fill: ink)) }
  let q(r, t, dx, dy) = at(x(r) + dx * 1pt, y(pts.at(r - 1)) + dy * 1pt, text(10pt, weight: "bold", t), w: 24pt)
  if not on { q(6, "32", -11, -3); q(16, "42", 0, -10); q(17, "24", -11, 5); q(22, "29", 0, -10); q(23, "1", -8, -6); q(26, "8", 0, -10) } else {
    let sst(a, b, v, t, dx) = { place(line(start: (x(a), y(v)), end: (x(b), y(v)), stroke: (paint: blue, thickness: 1.3pt, dash: "dashed"))); at(x(a) + dx * 1pt, y(v) + (if v == 14 { -7pt } else { 7pt }), text(fill: blue, weight: "bold", underline(t)), w: 90pt, al: left, size: 8.8pt) }
    sst(.2, 6, 32, "ssthresh 32", 2); sst(16.3, 22, 21, "ssthresh 21", 4); sst(22.3, 26.2, 14, "ssthresh 14", 18)
    let lb(X, Y, k, t, w: 110pt) = at(X, Y, [#badge(k) #text(fill: blue, weight: "bold", t)], w: w, al: left, size: 8.8pt)
    lb(x(6) - 8pt, y(6), 1, [slow start], w: 80pt); lb(x(8), y(26), 2, [congestion avoidance]); lb(x(15) - 54pt, 5pt, 3, [3 dup. ACKs]); lb(x(22) - 5pt, y(38), 4, [timeout], w: 70pt)
    lb(x(17) + 6pt, y(34), 2, [again], w: 60pt); lb(x(24) + 8pt, y(25), 1, [again], w: 50pt)
    wire(x(16) - 10pt, 12pt, x(16) - 2pt, y(41), s: .8pt + blue); wire(x(22) + 8pt, y(34), x(22) + 4pt, y(29), s: .8pt + blue)
  }
})
#pg(3, "E", "Read a TCP Reno graph", "e3e", [Ex 3.11 phases, loss type and ssthresh in a cwnd graph],
ex("3.11", "Phases and losses in the graph", "Slide 3c-13, Homework 2; (e), (f) added",
question[The graph shows cwnd of a *TCP Reno* sender. Explain every answer.
  #reno(false)
  #subs(gap: 5pt, ("a", [In which rounds does *slow start* operate?]), ("b", [In which rounds does *congestion avoidance* operate?]),
  ("c", [Is the loss after round *16* detected by a triple duplicate ACK or by a timeout?]), ("d", [The same question for the loss after round *22*.]),
  ("e", [What is ssthresh in rounds 1, 18 and 24?]), ("f", [In which round is segment number 70 sent?]))],
block(above: 9pt, below: 0pt, caption("Filled in: you write the blue parts on the graph")), reno(true),
howto(cols: 2, gap: 5pt, title: "How to read it",
  [cwnd *doubles* (1, 2, 4, …): slow start. Rounds *1–6* and *23–26*.],
  [cwnd *grows by 1*: congestion avoidance. Rounds *6–16* and *17–22*.],
  [cwnd falls to about half: 42 / 2 = 21, 21 + 3 = *24*. So *3 duplicate ACKs*.],
  [cwnd falls to *1*. In Reno only a *timeout* does this.]),
sol(("(e)", [ssthresh = half of cwnd at the last loss *before* that round, rounded down. Round 1: no loss yet, but doubling stops at *32*. Round 18: 42 / 2 = *21*. Round 24: 29 / 2 = 14.5 → *14*.]),
 ("(f)", [Each round sends cwnd segments. Rounds 1 to 6: 1 + 2 + 4 + 8 + 16 + 32 = 63. Round 7 sends 33 more: numbers 64 to 96. So segment 70 is in round *7*.])),
answer(grid(columns: (1.25fr, 1.05fr, .95fr), row-gutter: 6pt, column-gutter: 8pt,
  [*(a)* rounds *1–6*, *23–26*], [*(c)* *3 duplicate ACKs*], [*(e)* *32*, *21*, *14*],
  [*(b)* rounds *6–16*, *17–22*], [*(d)* *timeout*], [*(f)* round *7*]))),
)

#let seg2(w, t, f) = box(width: w, height: 20pt, fill: f, stroke: .9pt + ink, align(center + horizon, text(9.6pt, t)))
#let gap(t) = box(stroke: (bottom: .8pt + ink), inset: (x: 5pt), outset: (bottom: 2.5pt), strong(t))
#pg(3, "E", "TCP timeout: calculate and explain", "e3f", [Ex 3.12 EstimatedRTT, DevRTT, TimeoutInterval; short questions],
ex("3.12", "Compute the new timeout", "Slides 3-42, 3-43; numbers adapted",
question[A TCP sender has EstimatedRTT = 100 ms and DevRTT = 10 ms. Then it measures SampleRTT = 140 ms. Use $alpha = 1\/8$ and $beta = 1\/4$. Find
  #subs(("a", [the new EstimatedRTT,]), ("b", [the new DevRTT,]), ("c", [the new TimeoutInterval.]))],
sol(("Given", [Old EstimatedRTT = 100 ms, old DevRTT = 10 ms, SampleRTT = 140 ms.]),
("Method", [Work in the order (a), (b), (c): each step uses the result before it.]),
("Solution", subs(gap: 9pt,
  ("a", [Keep 7/8 of the old average and add 1/8 of the new sample.
   #eq($ "EstimatedRTT" &= (1 - alpha) times "EstimatedRTT"_"old" + alpha times "SampleRTT" \ &= 7/8 times 100 + 1/8 times 140 \ &= 87.5 + 17.5 \ &= 105 "ms" $)]),
  ("b", [Do the same for the difference between the sample and the *new* EstimatedRTT (105).
   #eq($ "DevRTT" &= (1 - beta) times "DevRTT"_"old" + beta times |"SampleRTT" - "EstimatedRTT"| \ &= 3/4 times 10 + 1/4 times |140 - 105| \ &= 7.5 + 8.75 \ &= 16.25 "ms" $)]),
  ("c", [Add a safety margin of four times DevRTT.
   #eq($ "TimeoutInterval" &= "EstimatedRTT" + 4 times "DevRTT" \ &= 105 + 4 times 16.25 \ &= 170 "ms" $)
   #stack(dir: ltr, seg2(170pt, [EstimatedRTT = 105 ms], white), seg2(106pt, [safety margin = 65 ms], pale), box(inset: (left: 9pt, y: 5pt), text(9.8pt, weight: "bold")[timeout at 170 ms]))])))),
answer(grid(columns: (1fr, 1fr, 1fr), [*(a)* #h(3pt) *105 ms*], [*(b)* #h(3pt) *16.25 ms*], [*(c)* #h(3pt) *170 ms*])),
care[Say which EstimatedRTT you use in (b). The standard RFC 6298 † uses the old one (100): then #box[DevRTT = 17.5 ms] and the timeout is 175 ms.]),
[#heading-line("Short questions on the timeout", "Practice; slides 3-42, 3-43")
#parts(
("Fill in", [SampleRTT is the *measured time* from segment #gap[transmission] until #gap[ACK receipt]. It ignores #gap[retransmissions]. #v(3pt) A timeout that is *too short* causes #gap[unnecessary retransmissions]. A timeout that is *too long* causes a #gap[slow reaction] to segment loss.]),
("Choose", [EstimatedRTT stays the same and DevRTT grows. What does TimeoutInterval do? #v(2pt)
  #subs(("A", [It becomes larger. #h(4pt) #text(fill: blue, weight: "bold")[Correct:] the safety margin 4 × DevRTT grows.]), ("B", [It becomes smaller. #h(4pt) Wrong: DevRTT is added, not subtracted.]), ("C", [It stays the same. #h(4pt) Wrong: this is true only if DevRTT also stays the same.]))]))],
)
