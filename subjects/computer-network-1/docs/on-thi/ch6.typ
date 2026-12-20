#import "exam.typ": *
#let hd(x, s: 1, f: white) = grid.cell(colspan: s, fill: f, inset: 4.4pt, align: center, text(9.2pt, x))
#let bx(x, y, w, h, t, fl: white, s: 8.8pt, st: 1pt + ink, al: center + horizon, r: 0pt) = place(dx: x, dy: y, box(width: w, height: h, fill: fl, stroke: st, radius: r, inset: (x: 3pt), align(al, { set par(leading: .4em); text(s, t) })))

// ---------- link layer, parity ----------
#let par3(f) = { let (v, n, on) = f
  let D = ((1, 0, 1, 1, 1), (0, 1, 0, 0, 0), (1, 1, 0, 0, 0), (0, 0, 0, 1, 1))
  canvas(124pt, w: 234pt, {
    for (j, t) in ("1", "2", "3", "4", "parity").enumerate() { at(62pt + j * 28pt, 6pt, strong(t), w: 40pt) }
    for (i, r) in D.enumerate() { let y = 16pt + i * 21pt
      at(0pt, y + 9pt, if i == 3 { [*parity*] } else { [row #(i + 1)] }, w: 44pt, al: left)
      for (j, c) in r.enumerate() { let bad = on and i == 1 and j == 2
        bx(48pt + j * 28pt, y, 28pt, 21pt, if bad { val([1]) } else { str(c) }, fl: if i == 3 or j == 4 { pale } else { white }, s: 10pt, st: if bad { 2.2pt + blue } else { .9pt + ink }) }
      if i < 3 { at(194pt, y + 10pt, if on and i == 1 { [#val([odd]) #n(1)] } else if on { [even] } else { blank(26pt) }, w: 44pt, al: left) } }
    for j in range(4) { if on and j == 2 { at(62pt + j * 28pt, 110pt, val([odd]), w: 26pt) } else if on { at(62pt + j * 28pt, 110pt, [even], w: 28pt) } else { place(dx: 51pt + j * 28pt, dy: 104pt, blank(22pt)) } }
    if on { place(dx: 112pt, dy: 116pt, badge(2)) }
  }) }
#pg(6, "T", "Link layer services and error detection", "link", [frame, NIC, framing, parity, two-dimensional parity, checksum, CRC, Ex 6.3],
topic("What does the link layer do?", "Slides 6-2 to 6-5 · Book 6.1",
("What, why", [It transfers a datagram from one node to a *physically adjacent* node over a link. Nodes = hosts and routers. The layer-2 packet is a *frame*; it *encapsulates* the datagram. Each link on the path can use a different protocol, for example first WiFi, then Ethernet.]),
("Where", [In every host, on a chip or in the *network interface card (NIC)*: a combination of hardware, software and firmware.]),
("Services", tab((132pt, 1fr), pad: 3pt, [*Service*], [*Meaning*],
 [*framing, link access*], [add a header and a trailer; decide who may use a shared medium; use *MAC addresses*],
 [*reliable delivery*], [between adjacent nodes; seldom used on links with few bit errors; useful on *wireless* links],
 [*flow control*], [pacing between adjacent sending and receiving nodes],
 [*error detection*, *correction*], [detection: find errors, then drop the frame or ask again; correction: repair the bits *without retransmission*],
 [*half-duplex*, *full-duplex*], [both ends can transmit, but with half duplex *not at the same time*]))),
topic("Error detection", "Slides 6-6 to 6-8 · Book 6.2",
("What, why", [Noise and signal attenuation flip bits. The sender adds extra bits (EDC). The receiver checks them. Error detection is *not 100% reliable*, but a larger EDC field is better.]),
("Methods", tab((122pt, 1fr, 1fr), pad: 3pt, [*Method*], [*How*], [*Strength*],
 [*Single bit parity*], [one bit makes the number of 1s even (or odd)], [detects single bit errors],
 [*Two-dimensional parity*], [a parity bit for every row and every column], [*detects and corrects* single bit errors],
 [*Internet checksum*], [one’s complement sum of 16-bit words], [weak; UDP, TCP (#see("3.10"))],
 [*CRC*], [division by a generator G], [strong; Ethernet, WiFi (#pref("crc"))]))),
ex("6.3", "Two-dimensional parity: find the wrong bit", "Slide 6-7; numbers adapted",
question[The figure shows the *received* bits. The last row and the last column are *even* parity bits. Exactly one *data* bit is wrong. Find and correct it.],
pair(par3),
howto(cols: 3, gap: 5pt, [Count the 1s in each *row*, with parity. Row 2 has one 1: *odd*.], [Count the 1s in each *column*. Column 3 has one 1: *odd*.], [The wrong bit is where they cross. Flip it: 0 → *1*.]),
answer[Row 2, column 3: the bit must be *1*.]),
)

// ---------- CRC ----------
#let xors(D, G) = { let r = G.len() - 1; let a = (D + "0" * r).clusters().map(int); let g = G.clusters().map(int); let out = ((a, none),)
  let i = 0; while i < D.len() { if a.at(i) == 1 { for k in range(g.len()) { a.at(i + k) = calc.rem(a.at(i + k) + g.at(k), 2) }; out.push((a, i)) }; i += 1 }; out }
#let crc(f, D, G, cw: 18pt, rh: 14.5pt) = { let (v, n, on) = f; let S = xors(D, G); let r = G.len() - 1; let m = D.len() + r; let h = 14pt + rh * (2 * S.len() - 1) + 4pt
  canvas(h, w: 234pt, {
    let row(y, bits, from, show-all, hl, pl: false) = for (j, b) in bits.enumerate() { let t = str(b); bx((from + j) * cw, y, cw, rh, if show-all { t } else { [] }, fl: if hl != none and j >= hl { pale } else { white }, s: 10pt, st: .6pt + luma(120)) }
    at(0pt, 6pt, [*D*], w: 60pt, al: left); at(D.len() * cw + 2pt, 6pt, [*#r zeros*], w: 60pt, al: left)
    for (k, (a, i)) in S.enumerate() {
      if k == 0 { row(14pt, a, 0, true, D.len()) } else {
        let y = 14pt + rh * (2 * k - 1)
        let g = G.clusters()
        if on or k == 1 { for (j, b) in g.enumerate() { bx((i + j) * cw, y, cw, rh, if on and k > 1 { val(b) } else { strong(b) }, s: 10pt, st: none) }; if on { place(dx: (if i == 0 { m } else { i - 1 }) * cw + 2pt, dy: y + 2pt, badge(k)) } }
        wire(0pt, y + rh, m * cw, y + rh, s: 1.1pt + blue)
        for (j, b) in a.enumerate() { let last = k == S.len() - 1 and j >= D.len(); bx(j * cw, y + rh, cw, rh, if on { if last { val(str(b)) } else { text(fill: if j < i { grey } else { ink }, str(b)) } } else { [] }, fl: if last { pale } else { white }, s: 10pt, st: .6pt + luma(120)) }
      } }
  }) }
#pg(6, "T", "CRC: cyclic redundancy check", "crc", [generator G, remainder R, XOR division, Ex 6.1, Ex 6.2],
topic("CRC", "Slides 6-8, 6-9 · Book 6.2.3",
("What, why", [A powerful error-detection code. Sender and receiver know a bit pattern G, the *generator*. The sender adds bits R, so that the result is *exactly divisible by G*. The receiver divides by G: a *non-zero remainder* means an error.]),
("Symbols", [D = data bits. G has *r + 1 bits*. R has exactly *r bits*. The sender transmits D, then R.]),
("How", [
 + Append *r zeros* to D.
 + Write G under the *first 1* from the left. *XOR*: equal bits → 0, different → 1. No carry.
 + Repeat with the result, until no 1 is left in the D part.
 + *R = the last r bits*. Keep zeros on the left.]),
("Strength", [detects *all burst errors of fewer than r + 1 bits*. Used in Ethernet and 802.11 WiFi.])),
ex("6.1", "Find the remainder R", "Course: slide 6-9",
question[G = 10111 and D = 1010101. Find R. What does the sender transmit?],
pair(f => crc(f, "1010101", "10111")),
howto(cols: 3, gap: 5pt, [G has 5 bits, so r = 4: append 0000. Put G under the first 1. XOR.], [Now the first 1 is in position 4. Put G there. XOR again.], [Put G under position 6. Then the D part is all 0: stop.]),
answer[*R = 0110* (not “110”). Transmit *1010101 0110*. The receiver divides these 11 bits by G: remainder 0 = no error detected.]),
ex("6.2", "CRC with other numbers", "Practice",
question[D = 101110 and G = 1001. Find R and the transmitted bits.],
pair(f => crc(f, "101110", "1001", rh: 13.5pt)),
answer[G has 4 bits, so r = 3. *R = 011*. Transmit *101110 011*.]),
)

// ---------- multiple access ----------
#let mini(t, body, cap) = [#text(10pt, weight: "bold", t) #canvas(62pt, w: 100%, body) #text(9.6pt, cap)]
#pg(6, "T", "Multiple access protocols", "mac", [channel partitioning, TDMA, FDMA, random access, ALOHA, taking turns, polling, token passing, Ex 6.4],
topic("Who may use the shared channel?", "Slides 6-10 to 6-12, 6-18, 6-19 · Book 6.3",
("What, why", [On a *broadcast* link (shared wire or radio) all nodes share one channel. A *collision* happens if a node receives two or more signals at the same time. A *multiple access protocol* (MAC protocol) decides *when a node can transmit*.]),
("Ideal", [One active node sends at rate R; M active nodes send at R/M each on average; fully decentralized; simple.]),
("Classes", grid(columns: (1fr, 1fr, 1fr), column-gutter: 14pt,
 mini("Channel partitioning", { for (i, t) in ("1", "", "3", "4", "", "").enumerate() { bx(i * 22pt, 14pt, 22pt, 24pt, strong(t), fl: if t == "" { white } else { pale }) }; at(66pt, 48pt, [time slots: 2, 5, 6 idle], w: 132pt) }, [*TDMA* (time slots), *FDMA* (frequency bands). No collisions. Good at *high* load; unused parts are wasted.]),
 mini("Random access", { bx(0pt, 6pt, 46pt, 16pt, [A], fl: pale); bx(30pt, 28pt, 46pt, 16pt, [B], fl: pale); bx(88pt, 6pt, 44pt, 16pt, [A], fl: pale); at(40pt, 54pt, [✕ collision], w: 60pt) }, [*ALOHA*, *CSMA*, *CSMA/CD*, CSMA/CA. Full rate R, but *collisions* are possible. Good at *low* load.]),
 mini("Taking turns", { for (i, t) in ("A", "B", "C").enumerate() { host(16pt + i * 48pt, 18pt, t) }; arrow(31pt, 18pt, 49pt, 18pt); arrow(79pt, 18pt, 97pt, 18pt); at(66pt, 46pt, [token], w: 60pt) }, [*Polling* (a controller invites), *token passing*. No collisions, but overhead, latency, *single point of failure*.])))),
topic("ALOHA", "Slides 6-13 to 6-15 · Book 6.3.2",
("Slotted", [All frames have the same size. A node starts *only at the beginning of a slot*. After a collision it sends again in each later slot with probability _p_. Random, because otherwise the same nodes collide again.]),
("Picture", canvas(84pt, w: 100%, {
  let s = ((1, 2), (), (2,), (1, 3), (3,), (1,)); let R = ("C", "E", "S", "C", "S", "S")
  for i in range(3) { at(0pt, 10pt + i * 19pt, [node #(i + 1)], w: 50pt, al: left) }
  for (j, q) in s.enumerate() { let x = 50pt + j * 42pt; for i in range(3) { bx(x, i * 19pt, 42pt, 19pt, if (i + 1) in q { strong(str(i + 1)) } else { [] }, fl: if (i + 1) in q { pale } else { white }, st: .6pt + luma(120)) }; at(x + 21pt, 67pt, strong(R.at(j)), w: 30pt, size: 10pt) }
  at(312pt, 14pt, [*C* = collision], w: 120pt, al: left); at(312pt, 30pt, [*E* = empty slot], w: 120pt, al: left); at(312pt, 46pt, [*S* = success: exactly one node], w: 130pt, al: left) })),
("Formula", fbox($ P("a given node succeeds") &= p (1 - p)^(N - 1) \ P("any node succeeds") &= N p (1 - p)^(N - 1) $, [$N$ = number of nodes; $p$ = probability that a node transmits in a slot])),
("Efficiency", [Maximum, for many nodes: *slotted ALOHA 1/e = 0.37*. *Pure ALOHA* (no slots: transmit immediately) has more collisions: *0.18*.])),
ex("6.4", "Slotted ALOHA with 4 nodes", "Slide 6-14; numbers adapted",
question[4 nodes; each transmits with probability 0.25 in a slot. Find the probability that (a) one given node succeeds, (b) any one node succeeds, (c) no node transmits, (d) there is a collision.],
sol(("Solution", grid(columns: (1fr, 1fr), column-gutter: 10pt, subs(gap: 6pt, ("a", $0.25 times 0.75^3 = 0.105$), ("b", $4 times 0.25 times 0.75^3 = 0.422$)), subs(gap: 6pt, ("c", $0.75^4 = 0.316$), ("d", $1 - 0.422 - 0.316 = 0.262$))))),
answer[*(a)* 0.105 #h(14pt) *(b)* 0.422 #h(14pt) *(c)* 0.316 #h(14pt) *(d)* 0.262]),
)

// ---------- CSMA/CD ----------
#let coll = canvas(124pt, w: 100%, {
  host(90pt, 10pt, "A"); host(330pt, 10pt, "D"); wire(90pt, 22pt, 90pt, 122pt); wire(330pt, 22pt, 330pt, 122pt)
  place(polygon(fill: rgb("#c9d9ee"), (90pt, 30pt), (330pt, 78pt), (330pt, 108pt), (90pt, 60pt))); place(polygon(fill: luma(200), (330pt, 58pt), (90pt, 106pt), (90pt, 122pt), (330pt, 88pt)))
  arrow(90pt, 30pt, 330pt, 78pt); arrow(330pt, 58pt, 90pt, 106pt)
  at(84pt, 32pt, [A: idle, starts], w: 84pt, al: right); at(336pt, 58pt, [D: still idle, starts], w: 100pt, al: left); at(240pt, 94pt, [*collision*], w: 60pt, size: 9.6pt)
  at(84pt, 108pt, [A detects it], w: 84pt, al: right); at(336pt, 80pt, [D detects it], w: 90pt, al: left)
})
#pg(6, "T", "CSMA/CD", "csma", [carrier sensing, collision detection, jam signal, binary exponential backoff, efficiency, Ex 6.5],
topic("CSMA and CSMA/CD", "Slides 6-15 to 6-17 · Book 6.3.2",
("What, why", [*CSMA* (carrier sense multiple access): *listen before transmit*. Idle: send the whole frame. Busy: wait (defer). *CSMA/CD* also has *collision detection*: a colliding transmission is *aborted*, so less time is wasted. Easy in wired, difficult in wireless networks.]),
("Why still collisions?", [Because of the *propagation delay*: a node may not yet hear the transmission that another node has just started.]),
("Picture", coll),
("Ethernet algorithm", [
 + The NIC creates a frame from the datagram.
 + Channel *idle*: start. Channel *busy*: wait until it is idle, then transmit.
 + The entire frame is sent without a collision: *done*.
 + Another transmission is detected: *abort* and send a *jam signal*.
 + *Binary exponential backoff*: after the _m_-th collision, choose K at random from {0, 1, 2, …, $2^m - 1$}. Wait K × 512 bit times. Go back to step 2. More collisions → longer interval.]),
("Formula", fboxv($ "wait" = (K times 512) / R #h(34pt) "efficiency" = 1 / (1 + 5 times t_"prop" / t_"trans") $, [$R$ = link rate in b/s; $t_"prop"$ = maximum propagation delay between two nodes; $t_"trans"$ = time to transmit a frame of maximum size. The efficiency goes to 1 if $t_"prop" -> 0$ or $t_"trans" -> infinity$.]))),
ex("6.5", "Backoff, frame size, efficiency", "Practice; slide 6-17",
question[An Ethernet has R = 100 Mb/s.
 #subs(("a", [After the 3rd collision: which values of K are possible? How long is the wait for K = 4?]), ("b", [The cable is 2 km long, the propagation speed is $2 times 10^8$ m/s. How long must a frame be, so that the sender can always detect a collision?]), ("c", [What is the efficiency for frames of 1500 bytes?]))],
sol(("Solution", subs(gap: 8pt,
 ("a", [_m_ = 3: K is in {0, …, $2^3 - 1$} = *{0, …, 7}*. Wait = 4 × 512 bits / $10^8$ b/s = *20.48 µs*.]),
 ("b", [$t_"prop"$ = 2000 m / ($2 times 10^8$ m/s) = 10 µs. The signal must go to the far end *and back* while the sender is still sending: 2 × 10 = 20 µs. In 20 µs it sends 20 µs × 100 Mb/s = *2000 bits*.]),
 ("c", [$t_"trans"$ = 12,000 bits / $10^8$ b/s = 120 µs. #h(6pt) $"efficiency" = 1 / (1 + 5 times 10 / 120) = 0.706$])))),
answer[*(a)* 0 to 7; 20.48 µs #h(16pt) *(b)* 2000 bits = 250 bytes #h(16pt) *(c)* about 71%],
care[512 is in *bit times*: at 10 Mb/s it is 51.2 µs, at 100 Mb/s it is 5.12 µs.]),
)

// ---------- MAC, ARP ----------
#let lan(q, last: "R") = canvas(112pt, w: 209pt, {
  let (cx, cy) = (104pt, 56pt); let P = ((22pt, 18pt, "A"), (186pt, 18pt, "B"), (22pt, 92pt, "C"), (186pt, 92pt, last))
  for (x, y, t) in P { wire(x, y, cx, cy) }
  let dir(x, y, toward: false, c: blue) = { let (dx, dy) = ((cx - x) / 1pt, (cy - y) / 1pt); let l = calc.sqrt(dx * dx + dy * dy); let (ux, uy) = (dx / l, dy / l); let o = (uy * 6 * 1pt, -ux * 6 * 1pt)
    if x > cx { o = (-o.at(0), -o.at(1)) }
    let a = (x + ux * 24 * 1pt + o.at(0), y + uy * 24 * 1pt + o.at(1)); let b = (x + ux * 62 * 1pt + o.at(0), y + uy * 62 * 1pt + o.at(1))
    if toward { arrow(a.at(0), a.at(1), b.at(0), b.at(1), c: c, s: 1.8pt) } else { arrow(b.at(0), b.at(1), a.at(0), a.at(1), c: c, s: 1.8pt) } }
  if q { dir(22pt, 18pt, toward: true); dir(186pt, 18pt); dir(22pt, 92pt); dir(186pt, 92pt) } else if last == "D" { dir(186pt, 92pt, toward: true); dir(22pt, 18pt) } else { dir(186pt, 18pt, toward: true); dir(22pt, 18pt) }
  switch(cx, cy, "switch", w: 40pt); for (x, y, t) in P { if t == "R" { router(x, y, t, r: 12pt) } else { host(x, y, t) } }
})
#pg(6, "T", "MAC addresses and ARP", "arp", [48-bit MAC address, flat and hierarchical addresses, ARP table, ARP query and reply, broadcast],
topic("MAC addresses", "Slides 6-20, 6-21 · Book 6.4.1",
("What, why", [An IP datagram travels from the source to the destination over several links. The *MAC address* is used “locally”: to get a frame from one interface to another *physically connected* interface in the same subnet. Each interface on a LAN has a unique *48-bit* MAC address.]),
("Compare", tab((66pt, 1fr, 1fr), [], [*MAC address*], [*IP address* (IPv4)],
  [Size], [48 bits, hexadecimal: #box[1A-2F-BB-76-09-AD]], [32 bits, decimal: 137.196.7.78],
  [Used for], [layer 2: the next node on this LAN], [layer 3: forwarding to the final destination],
  [Where from], [in the NIC ROM; the IEEE administers the address space], [from the subnet (by hand or DHCP)],
  [Structure], [*flat* → portable: keep it in another LAN], [*hierarchical* → not portable: depends on the subnet],
  [Analogy], [Social Security Number], [postal address])),
("Broadcast", [*FF-FF-FF-FF-FF-FF*: all nodes on the LAN receive the frame.])),
topic("ARP: address resolution protocol", "Slides 6-22, 6-23 · Book 6.4.1",
("What, why", [The sender knows the *IP address* of the next node, but the frame needs its *MAC address*. ARP finds it. It works only *inside one LAN*.]),
("ARP table", [Each host and router has one: ⟨*IP address; MAC address; TTL*⟩. TTL = time after which the mapping is forgotten (typically 20 min).]),
("How", [A (137.196.7.23) wants to send a datagram to B (137.196.7.14). B is not in A’s ARP table.
  #v(3pt) #grid(columns: (1fr, 1fr), column-gutter: 16pt, row-gutter: 4pt,
  [#badge(1) *Query*: “Who has 137.196.7.14?”], [#badge(2) *Reply*: “58-23-D7-FA-20-B0”], lan(true), lan(false),
  [Destination MAC *FF-FF-FF-FF-FF-FF*: a *broadcast*. All nodes receive it.], [Only B answers. Destination MAC = A’s address: sent *only to A*.])]),
("Then", [#badge(3) A adds B to its ARP table and sends the frame to B’s MAC address.])),
topic("The destination is in another subnet. What now?", "Slides 6-24 to 6-26 · Book 6.4.1",
("Rule", [A sends the frame to the *first-hop router* (default gateway). So ARP asks for the MAC address of the *router*, not of the remote host. The destination *IP address* is still the remote host. See #see("6.6").])),
)

// ---------- 6.6 ----------
#let hop(on) = { let v = (x, w: 92pt) => if on { val(x) } else { blank(w) }; let k = i => if on { badge(i) }
 canvas(158pt, w: 100%, {
  wire(44pt, 16pt, 459pt, 16pt); host(44pt, 16pt, "A"); router(251pt, 16pt, "R", r: 14pt); host(459pt, 16pt, "B")
  let lb(x, t, al: center, w: 130pt) = { place(dx: if al == center { x - w / 2 } else if al == right { x - w } else { x }, dy: 34pt, box(width: w, align(al, { set par(leading: .4em); text(8.6pt, t) }))) }
  lb(0pt, [111.111.111.111 \ 74-29-9C-E8-FF-55], al: left); lb(246pt, [left: 111.111.111.110 \ E6-E9-00-17-BB-4B], al: right, w: 110pt); lb(257pt, [right: 222.222.222.220 \ 1A-23-F9-CD-06-9B], al: left, w: 110pt); lb(503pt, [222.222.222.222 \ 49-BD-D2-C7-56-2A], al: right)
  let frame(x, t, r) = { bx(x, 68pt, 236pt, 86pt, [], fl: luma(245)); at(x + 6pt, 78pt, strong(t), w: 220pt, al: left)
    for (i, (l, u, b)) in r.enumerate() { at(x + 6pt, 95pt + i * 16pt, l, w: 62pt, al: left); place(dx: x + 66pt, dy: 90pt + i * 16pt, text(9pt)[#v(u) #if b != none { k(b) }]) } }
  frame(0pt, [Frame on link A → R], (("source MAC", "74-29-9C-E8-FF-55 (A)", none), ("dest. MAC", "E6-E9-00-17-BB-4B (R left)", 2), ("source IP", "111.111.111.111 (A)", none), ("dest. IP", "222.222.222.222 (B)", 1)))
  frame(267pt, [Frame on link R → B], (("source MAC", "1A-23-F9-CD-06-9B (R right)", 3), ("dest. MAC", "49-BD-D2-C7-56-2A (B)", 4), ("source IP", "111.111.111.111 (A)", none), ("dest. IP", "222.222.222.222 (B)", 5)))
 }) }
#pg(6, "E", "Addresses on each hop", "e6a", [Ex 6.6 IP and MAC addresses on each link],
ex("6.6", "A sends a datagram to B through router R", "Course: slides 6-24 to 6-26",
question[A and B are in different subnets (both /24). There is no NAT. A knows the IP address of R, but A’s ARP table is empty.
 #subs(("a", [Fill in the source and destination MAC and IP addresses on each link.]), ("b", [Which IP address does A ask for with ARP?]))],
block(above: 9pt, below: 2pt, caption([Fill in the empty boxes #text(weight: "regular")[(redrawn from slides 6-24 to 6-26)]])), hop(false),
block(above: 8pt, below: 2pt, caption("Filled in: you write the blue, underlined parts")), hop(true),
howto(gap: 6pt, title: "How to fill it",
 [*IP first.* Source IP = A, destination IP = *B*. They are the ends of the whole path.],
 [B is *not* in A’s subnet, so the frame goes to the first-hop router. A uses ARP for 111.111.111.110 and gets the MAC address of *R’s left* interface.],
 [R removes the frame, finds the output link in its forwarding table, decrements the TTL and makes a *new frame*. Source MAC = *R’s right* interface.],
 [B is in the subnet on the right. R uses ARP for 222.222.222.222 and gets *B’s* MAC address.],
 [The IP addresses are the *same* as on the first link.]),
answer[*(a)* See the figure: *IP addresses stay the same, MAC addresses change on every link.* \ *(b)* 111.111.111.110, the left interface of *R*. Not the address of B.],
care[With a *switch* in place of R there is only one subnet: A would ask for B’s MAC address, and the switch would not change any address.]),
)

// ---------- Ethernet, switch ----------
#let swt(y0: 0pt) = { let (cx, cy) = (117pt, 30pt); for (x, y, t, p, px, py) in ((16pt, 12pt, "A", "1", 78pt, 15pt), (218pt, 12pt, "B", "2", 156pt, 15pt), (16pt, 50pt, "C", "3", 78pt, 44pt), (218pt, 50pt, "D", "4", 156pt, 44pt)) { wire(x, y + y0, cx, cy + y0); host(x, y + y0, t); at(px, py + y0, strong(p), w: 14pt) }; switch(cx, cy + y0, "switch", w: 42pt) }
#pg(6, "T", "Ethernet and switches", "eth", [Ethernet frame, type, CRC, unreliable, self-learning, flooding, filtering, switch and router],
topic("Ethernet", "Slides 6-28 to 6-30 · Book 6.4.2",
("What, why", [The *dominant wired LAN technology*. Today: *switched* Ethernet with a switch in the center. Older: a *bus*, where all nodes are in one collision domain.]),
("Frame", [#grid(columns: (1fr, 1.1fr, 1.1fr, .7fr, 2.2fr, .7fr), stroke: .8pt + blue, hd([preamble \ 8 bytes]), hd([dest. address \ 6 bytes]), hd([source address \ 6 bytes]), hd([type \ 2]), hd([data (payload) \ 46 to 1500 bytes]), hd([CRC \ 4])) #v(2pt) #text(9pt, fill: grey)[Sizes of the type, data and CRC fields: Book 6.4.2.]]),
("Fields", [*Preamble*: synchronizes the clock rates of receiver and sender. *Type*: higher-layer protocol, mostly IP. *CRC*: error detected → the frame is *dropped*. *Destination address*: only a frame with the own or the broadcast address goes up to the network layer.]),
("Service", [*Connectionless*: no handshake between the NICs. *Unreliable*: the receiver sends no ACKs or NAKs. Lost data are recovered only if a higher layer does it (TCP). MAC protocol: unslotted *CSMA/CD with binary backoff*.])),
topic("Switch: how does it know where to send a frame?", "Slides 6-31 to 6-35 · Book 6.4.3",
("What, why", [A *link-layer* device. It stores and forwards frames selectively. *Transparent*: hosts do not know that it is there. *Plug-and-play, self-learning*: no configuration. Each link is its own collision domain, so there are *no collisions* and several pairs can transmit at once.]),
("Table", [The *switch table* is empty at the start. Entry: ⟨*MAC address, interface, TTL*⟩ (time stamp).]),
("For each frame", [
 + *Learn*: store the *source* MAC address and the incoming interface.
 + Look up the *destination* MAC address in the table.]),
("", tab((1.2fr, 1fr), pad: 3.2pt, [*Destination in the table?*], [*Action*],
  [no, or broadcast address], [*flood*: all interfaces except the arriving one],
  [yes, on another interface], [*forward*: only to this interface],
  [yes, on the arriving interface], [*filter*: drop the frame])),
("Example", [The table is empty. First A sends a frame to D, then D answers.
  #v(3pt) #grid(columns: (1fr, 1fr), column-gutter: 16pt, row-gutter: 4pt,
  [#badge(1) *A → D: flood*], [#badge(2) *D → A: forward*], lan(true, last: "D"), lan(false, last: "D"),
  [D is not in the table. The switch *learns A* and sends the frame to B, C and D.], [A is in the table. The switch *learns D* and sends the frame *only to A*.])])),
topic("Switch or router?", "Slide 6-35 · Book 6.4.3",
("Compare", tab((86pt, 1fr, 1fr), pad: 3.2pt, [], [*Switch*], [*Router*],
  [Layer, header], [link layer; MAC addresses], [network layer; IP addresses],
  [Table is made by], [*flooding and learning*], [*routing algorithms*],
  [Broadcast frame], [passes to the whole LAN], [stops here #bk("6.4.3")]))),
)

#let st(f) = { let (v, n, on) = f; [#canvas(64pt, w: 234pt, swt()) #tab((15pt, 62pt, 60pt, 1fr), size: 9.2pt, pad: 3.8pt, [], [*Frame*], [*Learns*], [*Sends to ports*],
  ..((1, "A → D", "A: 1", "2, 3, 4"), (2, "D → A", "D: 4", "1"), (3, "C → B", "C: 3", "1, 2, 4"), (4, "B → C", "B: 2", "3"), (5, "D → all", "D: 4 again", "1, 2, 3")).map(((k, a, l, o)) => (if on { badge(k) } else { [#k] }, a, v(l, w: 44pt), v(o, w: 44pt))).flatten())] }
#pg(6, "E", "Switch table", "e6b", [Ex 6.7 self-learning; what each table stores],
ex("6.7", "Fill in the switch table", "Practice; slides 6-33, 6-34",
question[A, B, C, D are on ports 1, 2, 3, 4. The switch table is empty; entries do not expire. Five frames come in this order: A → D, D → A, C → B, B → C, D → broadcast. What does the switch learn, and to which ports does it send each frame? Give the final table.],
pair(st),
howto(gap: 5.5pt,
 [*Learn the source*: A is on port 1. D is *not* in the table: *flood* to all ports except port 1.],
 [Learn D on port 4. A *is* in the table: only port *1*.],
 [Learn C on port 3. B is not in the table yet (it has never sent a frame): *flood*.],
 [Learn B on port 2. C is in the table: only port *3*.],
 [D is already known; the TTL is refreshed. *Broadcast* address: always *flood*.]),
answer[Final table: *A → 1, B → 2, C → 3, D → 4* (each with a TTL).],
care[A switch learns only from the *source* address, never from the destination address.]),
topic("Do not confuse these tables", "Overview; pages of the theory",
("Compare", tab((92pt, 1fr, 1.1fr, 34pt), [*Table*], [*Maps*], [*How is it filled?*], [*Page*],
 [*ARP table*], [IP address → MAC address], [ARP query and reply], pref("arp"),
 [*Switch table*], [MAC address → interface], [self-learning from source addresses], pref("eth"),
 [*Forwarding table*], [IP prefix → output link], [routing algorithm or SDN controller], pref("lpm"),
 [*NAT table*], [(public IP, port) ↔ (private IP, port)], [when a datagram leaves the LAN], pref("nat"),
 [*DNS cache*], [host name → IP address], [DNS replies], pref("dns"))),
("Same idea", [Most of these entries have a *TTL*: they disappear after some time. The TTL in the *IP header* is different: it counts *hops*.])),
)

// ---------- VLAN ----------
#let vl(f) = { let (v, n, on) = f; canvas(130pt, w: 234pt, {
  let S(x, t, w) = { bx(x, 18pt, w, 20pt, strong(t), fl: luma(225)) }
  let H(x, t, p, vlan, r, k) = { wire(x, 38pt, x, 68pt); host(x, 76pt, t, w: 24pt); at(x + 8pt, 46pt, p, w: 14pt, size: 8.6pt); at(x, 95pt, text(fill: if vlan == 10 { blue } else { ink }, weight: if vlan == 10 { "bold" } else { "regular" })[VLAN #vlan], w: 46pt, size: 8.2pt)
    if r == none { at(x, 110pt, [sender], w: 40pt, size: 8.6pt) } else { at(x, if on { 109pt } else { 110pt }, v(r, w: 22pt), w: 36pt); if on and k != none { place(dx: x - 6pt, dy: 117pt, badge(k)) } } }
  S(0pt, "switch 1", 116pt); S(150pt, "switch 2", 84pt); wire(116pt, 28pt, 150pt, 28pt, s: 3pt + blue); at(133pt, 14pt, [trunk], w: 40pt); at(123pt, 37pt, [4], w: 12pt, size: 8.6pt)
  H(18pt, "A", "1", 10, none, none); H(58pt, "B", "2", 20, "no", 2); H(98pt, "C", "3", 10, "yes", 1); H(171pt, "D", "1", 10, "yes", 3); H(212pt, "E", "2", 20, "no", none)
}) }
#pg(6, "T", "Virtual LANs (VLANs)", "vlan", [broadcast domain, port-based VLAN, trunk port, 802.1Q tag, Ex 6.8],
topic("Why do we need VLANs?", "Slides 6-36, 6-37 · Book 6.4.4",
("What, why", [In one big LAN, all layer-2 broadcast traffic (ARP, DHCP, unknown MAC addresses) must cross the *entire LAN*: one *single broadcast domain*. This is bad for *efficiency, security* and *privacy*. Also, a user who moves to another office still wants to belong to the old group.]),
("Idea", [A switch with VLAN support can define *multiple virtual LANs over one physical LAN*. One physical switch works like several separate switches.])),
topic("How does a VLAN work?", "Slides 6-37 to 6-39 · Book 6.4.4",
("Port-based VLAN", [The switch *ports are grouped* by management software, for example ports 1–8 = EE and 9–15 = CS.]),
("Features", [*Traffic isolation*: frames from ports 1–8 can only reach ports 1–8. \ *Dynamic membership*: ports can be assigned to another VLAN without new cables. \ *Between VLANs*: forwarding is done by *routing*, just as with separate switches.]),
("Trunk port", [carries frames between VLANs that are defined over *several physical switches*. These frames must carry the VLAN ID. The *802.1Q* protocol adds and removes the extra header fields.]),
("802.1Q frame", [#grid(columns: (1fr, 1fr, 1fr, 1.5fr, .6fr, 1.4fr, 1.1fr), stroke: .8pt + blue, hd([preamble]), hd([dest. address]), hd([source address]), hd([*tag*: 81-00, \ *VLAN ID* (12 bits), \ priority (3 bits)], f: pale), hd([type]), hd([data]), hd([*recomputed* CRC]))]),
("Remember", [Each VLAN is its own *broadcast domain* and normally its own *IP subnet* †.])),
ex("6.8", "Who receives the broadcast?", "Practice; slides 6-37, 6-38",
question[On switch 1, ports 1 and 3 belong to VLAN 10 and port 2 to VLAN 20. Port 4 is a trunk to switch 2. Host A sends an ARP request (broadcast). (a) Which hosts receive it? (b) How can A send data to B?],
pair(vl, caps: ("Write yes or no in the boxes", "Filled in: you write the blue, underlined parts")),
howto(cols: 3, gap: 5pt, [C is in the same VLAN (10) on the same switch: *yes*.], [B is in VLAN 20: *no*, although it is on the same switch.], [The trunk carries the frame with the tag “VLAN 10” to switch 2: D *yes*, E no.]),
answer[*(a)* C and D. #h(16pt) *(b)* Only through a *router* (layer 3), because B is in another VLAN.]),
)

// ---------- day in the life ----------
#let day(f) = { let (v, n, on) = f
  tab((17pt, 62pt, 1fr), size: 9.4pt, pad: 5pt, [], [*Protocol*], [*What does the laptop get?*],
  ..((1, "DHCP", "its IP address, mask, first-hop router, DNS server"), (2, "ARP", "MAC address of the router"), (3, "DNS", "IP address of the Web server"), (4, "TCP", "an open connection (SYN, SYNACK, ACK)"), (5, "HTTP", "200 OK with the page")).map(((k, p, g)) => (if on { badge(k) } else { [#k] }, v(p, w: 44pt), if on { val(g) } else { blank(130pt) })).flatten()) }
#let dayfig = canvas(92pt, w: 100%, {
  wire(30pt, 40pt, 115pt, 40pt); wire(115pt, 40pt, 205pt, 40pt); wire(205pt, 40pt, 315pt, 40pt); wire(315pt, 40pt, 398pt, 18pt); wire(315pt, 40pt, 398pt, 66pt)
  bx(275pt, 24pt, 80pt, 32pt, [Internet \ (OSPF, BGP)], fl: pale, st: (paint: blue, thickness: 1pt, dash: "dashed"), r: 12pt)
  host(30pt, 40pt, "laptop", w: 44pt); switch(115pt, 40pt, "switch", w: 44pt); router(205pt, 40pt, "R", r: 14pt); at(205pt, 64pt, [router with \ DHCP server], w: 80pt); host(398pt, 18pt, "DNS server", w: 66pt); host(398pt, 66pt, "Web server", w: 66pt)
  at(115pt, 64pt, [campus LAN], w: 80pt)
})
#pg(6, "T", "A day in the life of a web request", "day", [DHCP, ARP, DNS, TCP and HTTP together, encapsulation, Ex 6.9],
topic("All layers work together", "Slides 6-44 to 6-47 · Book 6.7",
("What, why", [A student connects a laptop to the campus network and opens www.google.com. This looks simple, but it needs protocols of *all layers*. The order of the steps is a good check of the whole course.]),
("Picture", dayfig)),
ex("6.9", "Which protocols, and in which order?", "Course: slides 6-44 to 6-47",
question[The laptop has no configuration and no cached addresses. The URL starts with http. The DNS server and the Web server are in other networks. List the protocols up to the first HTTP response, and say what the laptop gets from each one.],
pair(day),
howto(gap: 6.5pt, title: "Why this order?",
 [*DHCP* comes first: without an IP address nothing else works. The request is a *broadcast*: DHCP in UDP, in IP, in Ethernet.],
 [The laptop must send a DNS query to another network, so through the router. The frame needs the *router’s MAC address*: ARP query (broadcast), ARP reply.],
 [The browser knows only the *name*. The DNS query goes in *UDP* to the DNS server; routers forward it with tables made by OSPF and BGP.],
 [HTTP uses *TCP*. So first the 3-way handshake with the Web server: SYN, SYNACK, ACK.],
 [GET request and response. The browser displays the page.]),
answer[*DHCP → ARP → DNS → TCP → HTTP.*],
care[ARP is needed *before* DNS: the DNS query cannot leave the LAN without the MAC address of the router. With https, a TLS handshake follows after TCP #bk("2.1.4").]),
topic("Who looks at which header?", "Slide 1-40 · Book 1.5.2",
("Compare", tab((82pt, 1fr, 1fr), pad: 3.4pt, [*Device*], [*Layers*], [*Uses*], [*Host*], [all five], [port, IP address, MAC address], [*Router*], [physical, link, network], [destination IP address], [*Switch*], [physical, link], [destination MAC address]))),
)
