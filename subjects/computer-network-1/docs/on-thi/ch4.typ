#import "exam.typ": *
#let hd(x, s: 1, f: white) = grid.cell(colspan: s, fill: f, inset: 4.4pt, align: center, text(9.4pt, x))
#let bx(x, y, w, h, t, fl: white, s: 8.8pt, st: 1pt + ink) = place(dx: x, dy: y, box(width: w, height: h, fill: fl, stroke: st, inset: (x: 2pt), align(center + horizon, { set par(leading: .4em); text(s, t) })))

// ---------- overview ----------
#pg(4, "T", "Network layer: overview", "net", [data plane, control plane, forwarding, routing, SDN, service models, best effort, generalized forwarding, flow table],
topic("Two key network-layer functions", "Slides 4a-2 to 4a-4 · Book 4.1.1",
("What, why", [The network layer moves a transport segment *from the sending host to the receiving host*. There are network layer protocols in *every* Internet device: hosts and routers.]),
("Picture", canvas(86pt, w: 100%, {
  bx(120pt, 0pt, 150pt, 20pt, [*routing algorithm*], fl: pale); at(280pt, 10pt, [control plane: fills the table], w: 160pt, al: left)
  arrow(195pt, 20pt, 195pt, 36pt)
  bx(120pt, 36pt, 150pt, 20pt, [*forwarding table* 0111 → 2]); at(280pt, 46pt, [data plane: uses the table], w: 160pt, al: left)
  arrow(195pt, 56pt, 195pt, 66pt); router(195pt, 76pt, "", r: 9pt)
  arrow(60pt, 76pt, 185pt, 76pt); at(56pt, 76pt, [packet, header 0111], w: 56pt, al: right)
  arrow(204pt, 76pt, 300pt, 76pt); at(304pt, 76pt, [output link 2], al: left)
})),
("Compare", tab((76pt, 1fr, 1fr), [], [*Forwarding* (data plane)], [*Routing* (control plane)],
  [What], [move a packet from a router’s *input link* to the appropriate *output link*], [determine the *route* taken by packets from source to destination],
  [Where], [*local*, per-router function], [*network-wide* logic],
  [Time], [nanoseconds, in hardware], [milliseconds, in software],
  [Like a trip], [getting through *one interchange*], [*planning the trip* from source to destination])),
("Two ways", [*Traditional*: a routing algorithm runs in every router. *SDN* (software-defined networking): a *remote controller* computes the forwarding tables and installs them in the routers.])),
topic("Network service model", "Slides 4a-5, 4a-6 · Book 4.1.2",
("What, why", [A service model says what the network *promises* for the transport of datagrams. Possible promises: guaranteed delivery, a maximum delay, in-order delivery, a guaranteed minimum bandwidth.]),
("Internet", [*Best effort*: *no guarantees* on (i) successful delivery, (ii) timing or order of delivery, (iii) bandwidth for the end-to-end flow. It is successful because the mechanism is *simple*, and enough bandwidth makes it “good enough” most of the time.]),
("Compare", tab((1.7fr, 1.4fr, 1fr, 1fr, 1fr), [*Service model*], [*Bandwidth*], [*No loss?*], [*Order?*], [*Timing?*],
  [Internet: *best effort*], [none], [no], [no], [no],
  [ATM: Constant Bit Rate], [constant rate], [yes], [yes], [yes],
  [ATM: Available Bit Rate], [guaranteed min], [no], [yes], [no],
  [Intserv Guaranteed], [yes], [yes], [yes], [yes],
  [Diffserv], [possible], [possibly], [possibly], [no]))),
topic("What does the router look at?", "Slide 4a-9 · Book 4.2.1, 4.4",
("Two kinds", [*Destination-based forwarding* (traditional): forward based only on the *destination IP address*. \ *Generalized forwarding*: forward based on *any set of header field values* (“*match plus action*”).]),
("Example", [One line of a *flow table*: match “IP Src = 10.3.\*.\*, IP Dst = 10.2.0.3” → action “Forward(3)”. Possible actions: *forward, drop, modify* a header field. No entry for other sources: this works like a *firewall* #bk("4.4.2, 4.4.3").])),
)

// ---------- router ----------
#let routerfig = canvas(150pt, w: 100%, {
  bx(190pt, 4pt, 120pt, 22pt, [*routing processor*], fl: pale); at(316pt, 15pt, [control plane: software, milliseconds], w: 180pt, al: left)
  place(line(start: (0pt, 34pt), end: (503pt, 34pt), stroke: (paint: grey, thickness: .8pt, dash: "dashed"))); at(316pt, 42pt, [data plane: hardware, nanoseconds], w: 180pt, al: left)
  for y in (54pt, 104pt) {
    bx(40pt, y, 34pt, 30pt, [bits]); bx(74pt, y, 34pt, 30pt, [link layer]); bx(108pt, y, 60pt, 30pt, [*lookup*, queue], fl: pale)
    bx(332pt, y, 60pt, 30pt, [*queue, scheduling*], fl: pale); bx(392pt, y, 34pt, 30pt, [link layer]); bx(426pt, y, 34pt, 30pt, [bits])
    arrow(8pt, y + 15pt, 40pt, y + 15pt); arrow(168pt, y + 15pt, 202pt, y + 15pt); arrow(298pt, y + 15pt, 332pt, y + 15pt); arrow(460pt, y + 15pt, 494pt, y + 15pt)
  }
  bx(202pt, 54pt, 96pt, 80pt, [*high-speed switching fabric*], fl: luma(225), s: 10pt)
  arrow(250pt, 26pt, 250pt, 54pt)
  at(104pt, 143pt, [*input ports*], w: 90pt); at(396pt, 143pt, [*output ports*], w: 90pt)
})
#pg(4, "T", "Inside a router", "router", [input port, switching fabric, output port, queueing, HOL blocking, buffer size, tail drop],
topic("Router architecture", "Slides 4a-7 to 4a-9 · Book 4.2",
("What, why", [A packet goes through three parts: an *input port*, the *switching fabric*, and an *output port*.])),
routerfig,
parts(("Input port", [Receives bits (physical layer) and frames (link layer). Then *lookup, forwarding*: it uses header field values to find the output port in its own copy of the forwarding table. Goal: work at “*line speed*”.]),
("Fabric", [Transfers the packet from the input link to the appropriate output link. With N inputs, a *switching rate* of N times the line rate is desirable.]),
("Output port", [Buffers datagrams. The *scheduling discipline* chooses which one is sent next.])),
topic("Three types of switching fabric", "Slides 4a-10 to 4a-12 · Book 4.2.2",
("Types", tab((122pt, 1fr, 1fr), [*Via*], [*How*], [*Limit*],
  [*memory*], [the CPU copies the packet to the system’s memory], [memory bandwidth: 2 bus crossings per datagram],
  [*a bus*], [from input port memory to output port memory via a *shared* bus], [*bus contention*: bus bandwidth],
  [*an interconnection network*], [crossbar or multistage switch; packets can cross *in parallel*], [two packets for the *same* output port still wait #bk("4.2.2")]))),
topic("Where do packets wait?", "Slides 4a-13 to 4a-15 · Book 4.2.4",
("Input queue", [If the fabric is *slower than all input ports combined*. *Head-of-the-Line (HOL) blocking*: the datagram at the front of the queue prevents others in the queue from moving forward.]),
("Output queue", [If datagrams arrive from the fabric *faster than the link transmission rate*. Then there is queueing *delay*, and *loss* when the buffer overflows. *Tail drop* = drop the arriving packet. *Marking* (ECN, RED) = mark packets to signal congestion.]),
("Buffer size", fbox($ "buffer" = "RTT" times C #h(20pt) "or, with" N "flows:" #h(6pt) "buffer" = ("RTT" times C) / sqrt(N) $, [$C$ = link capacity in b/s; RTT in seconds])),
("Example", [RTT = 250 ms, C = 10 Gb/s: 0.25 × 10 = *2.5 Gb*. Too much buffering increases delays.])),
)

// ---------- scheduling ----------
#let pk(t, c) = box(width: 19pt, height: 17pt, fill: if c == 1 { blue } else { white }, stroke: 1pt + blue, align(center + horizon, text(9.4pt, weight: "bold", fill: if c == 1 { white } else { blue }, t)))
#let order(..x) = stack(dir: ltr, spacing: 2pt, ..x.pos().map(((t, c)) => pk(t, c)))
#let wfqfig(f) = { let (v, n, on) = f; canvas(70pt, w: 243pt, {
  at(0pt, 6pt, [Link: 12 Mb/s. Sum of weights: #v([6], w: 16pt) #n(1)], w: 220pt, al: left)
  let x = 0pt
  for (i, (w, r)) in ((1, 2), (2, 4), (3, 6)).enumerate() {
    let wd = w * 38pt; bx(x, 16pt, wd, 26pt, [w = #w], fl: if calc.rem(i, 2) == 0 { pale } else { white })
    at(x + wd / 2, 53pt, [#v([#r], w: 16pt) Mb/s], w: 50pt); x += wd }
  if on { place(dx: 216pt, dy: 46pt, badge(2)) }
}) }
#pg(4, "T", "Packet scheduling", "sched", [FCFS, priority, round robin, weighted fair queueing (WFQ), Ex 4.13],
topic("Which packet is sent next?", "Slides 4a-15 to 4a-17 · Book 4.2.5",
("What, why", [Several packets wait for one link. The *scheduling discipline* decides the order, so it decides who gets the best performance.]),
("Example", [Packets 1, 2, 3, 4, 5 wait together. Filled boxes (1, 3, 4) are *high priority*, class 1. White boxes (2, 5) are *low priority*, class 2. All packets have the same size.]),
("Policies", tab((112pt, 1fr, 112pt), [*Policy*], [*Rule*], [*Order on the link* →],
  [*FCFS* (first come, first served), also *FIFO*], [send in order of arrival to the output port], order(("1", 1), ("2", 2), ("3", 1), ("4", 1), ("5", 2)),
  [*Priority*], [send from the *highest priority queue* that has packets; FCFS within a class. Low priority may wait a long time.], order(("1", 1), ("3", 1), ("4", 1), ("2", 2), ("5", 2)),
  [*Round robin (RR)*], [scan the class queues cyclically; send *one complete packet* from each class (if available) in turn], order(("1", 1), ("2", 2), ("3", 1), ("5", 2), ("4", 1)),
  [*Weighted fair queueing (WFQ)*], [generalized round robin: each class gets a *weighted* amount of service in each cycle], [here w#sub[1] = 2, w#sub[2] = 1: #v(2pt) #order(("1", 1), ("3", 1), ("2", 2), ("4", 1), ("5", 2))]))),
topic("How much does each class get with WFQ?", "Slide 4a-17 · Book 4.2.5",
("Formula", fbox($ "rate of class" i = R times w_i / (sum_j w_j) $, [$R$ = link rate, for example in Mb/s \ $w_i$ = weight of class $i$ \ $sum_j w_j$ = sum of the weights of the classes that have packets waiting])),
("Remember", [This is a *minimum bandwidth guarantee* per class. If a class has no packets, its turn is skipped and the others share its part.])),
ex("4.13", "Share of a link with WFQ", "Practice; slide 4a-17",
question[Three classes *always* have packets waiting. Their weights are 1, 2 and 3. The link rate is 12 Mb/s. What rate does each class get?],
pair(wfqfig),
howto(cols: 2, [Sum of the weights: 1 + 2 + 3 = *6*.], [Rate = 12 × _w_ / 6: \ 12 × 1/6 = *2*, 12 × 2/6 = *4*, 12 × 3/6 = *6*. Check: 2 + 4 + 6 = 12.]),
answer[*2, 4 and 6 Mb/s.* #h(14pt) (With round robin and equal packet sizes: 4 Mb/s for each class.)]),
)

// ---------- addresses ----------
#let bits4 = canvas(64pt, w: 100%, {
  for (i, (b, d)) in (("10000000", "128"), ("10001111", "143"), ("10001001", "137"), ("10010000", "144")).enumerate() {
    bx(i * 106pt, 0pt, 106pt, 18pt, raw(b), s: 10.4pt, fl: if i < 2 { pale } else { white }); at(i * 106pt + 53pt, 28pt, strong(d), w: 60pt, size: 10.4pt) }
  wire(2pt, 40pt, 210pt, 40pt, s: 1.2pt + blue); wire(214pt, 40pt, 422pt, 40pt, s: 1.2pt + ink)
  at(106pt, 51pt, [*network prefix*: 16 bits], w: 180pt); at(318pt, 51pt, [*host number*: 32 − 16 = 16 bits], w: 190pt) })
#let cls(n, b, net) = { let w = 2.1pt; box(width: 100%, height: 16pt, { place(box(width: net * 5.4pt, height: 16pt, fill: pale, stroke: .8pt + blue, inset: (left: 3pt), align(left + horizon, text(9pt)[#strong(b) #if net < 32 [network] else [#n]]))); if net < 32 { place(dx: net * 5.4pt, box(width: (32 - net) * 5.4pt, height: 16pt, stroke: .8pt + blue, align(center + horizon, text(9pt)[host]))) } }) }
#pg(4, "T", "IPv4 addresses", "ip", [32 bits, interface, network prefix, host number, mask, classes A to E, network and broadcast address, private addresses, CIDR, route aggregation],
topic("What is an IP address?", "Slides 4b-3, 4b-4 · Book 4.3.2",
("What, why", [An IPv4 address is a *32-bit identifier* for each host or router *interface* (the connection between a host or router and the physical link). A router has *one address for each interface*.]),
("How", [*Dotted decimal notation*: each of the 4 bytes is written as a decimal number from 0 to 255. The *network prefix* identifies the network, the *host number* identifies the interface on it.]),
("Example", [128.143.137.144*\/16*: #bits4]),
("Mask", [The *subnet mask* has 1 in all prefix bits and 0 in all host bits: /16 = 255.255.0.0. Today this is written *a.b.c.d/x*, where x = number of prefix bits. This is *CIDR* (Classless Interdomain Routing): the prefix length is *arbitrary* #sl("4b-14").])),
topic("Special addresses", "Slides 4b-7, 4b-8, 4b-30",
("In a network", tab((122pt, 1fr), [*Address*], [*How to recognise it*],
  [*Network address*], [all host bits are 0. It is the *first* address. Do not give it to a host.],
  [*Broadcast address*], [all host bits are 1. It is the *last* address. Do not give it to a host.],
  [*Usable hosts*], [all addresses between them: #box[$2^h - 2$], with $h$ = 32 − prefix length])),
("Private", [*Nonroutable* addresses [RFC 1918]: *10.0.0.0/8*, *172.16.0.0/12* (172.16 to 172.31), *192.168.0.0/16*. Internet routers ignore them. Use them inside, together with NAT (#pref("nat")).])),
topic("The old way: classful addresses", "Slides 4b-5 to 4b-10 · Book 4.3.2",
("What, why", [Before 1993, the first bits of the address gave the length of the network prefix.]),
("Classes", tab((42pt, 178pt, 70pt, 46pt, 1fr), [*Class*], [*32 bits*], [*1st number*], [*Prefix*], [*Hosts*],
  [*A*], cls("", "0", 8), [0–127], [/8], [$2^24 - 2$], [*B*], cls("", "10", 16), [128–191], [/16], [$2^16 - 2$ = 65,534], [*C*], cls("", "110", 24), [192–223], [/24], [$2^8 - 2$ = 254],
  [*D*], cls("multicast group id", "1110", 32), [224–239], [–], [multicast], [*E*], cls("reserved for future use", "1111", 32), [240–255], [–], [reserved])),
("Example", [23.56.7.91 is class A: network 23.0.0.0, broadcast 23.255.255.255. \ 201.180.56.5 is class C: network 201.180.56.0, broadcast 201.180.56.255 #sl("4b-9").]),
("Problems", [A company needs 2,000 addresses: class C is too small, class B is far too big. Routing tables also grew too much. *Subnetting* and *CIDR* solve this.])),
topic("Route aggregation", "Slides 4a-24, 4b-14, 4b-29 · Book 4.3.2",
("What, why", [One shorter prefix *replaces several neighbor prefixes*. So the routing tables stay small: the rest of the Internet needs only one entry for a whole ISP.]),
("Rule", [The group must have $2^k$ equal blocks, and it must *start at a multiple of its total size*.])),
)

// ---------- block method ----------
#let blk(f, ip, net, first, last, bc, nx, ks) = { let (v, n, on) = f; canvas(62pt, w: 243pt, {
  let b(x, w, t, fl) = bx(x, 18pt, w, 24pt, t, fl: fl)
  b(0pt, 44pt, v(net, w: 30pt), pale); b(44pt, 39pt, v(first, w: 28pt), white); b(83pt, 28pt, [#ip], white); b(111pt, 39pt, v(last, w: 28pt), white); b(150pt, 44pt, v(bc, w: 30pt), pale)
  at(22pt, 8pt, [network], w: 60pt, size: 8.6pt); at(63pt, 8pt, [first], w: 40pt, size: 8.6pt); at(97pt, 8pt, [IP], w: 30pt, size: 8.6pt); at(130pt, 8pt, [last], w: 40pt, size: 8.6pt); at(172pt, 8pt, [broadcast], w: 60pt, size: 8.6pt); at(216pt, 8pt, [next net], w: 44pt, size: 8.6pt)
  place(dx: 198pt, dy: 18pt, box(width: 37pt, height: 24pt, stroke: (paint: ink, thickness: .8pt, dash: "dashed"), align(center + horizon, text(8.8pt, v(nx, w: 28pt)))))
  if on { for (x, k) in ((17pt, ks.at(0)), (210pt, ks.at(1)), (166pt, ks.at(2)), (57pt, ks.at(3)), (124pt, ks.at(4))) { place(dx: x, dy: 46pt, badge(k)) } }
}) }
#pg(4, "T", "Find the network and broadcast address", "mask", [mask table /17 to /30, powers of 2, block size, Ex 4.1],
topic("Mask table", "Slides 4b-15, 4b-16 · Book 4.3.2",
("What, why", [*Block* = the step from one network to the next. Count it in the *4th* number for /25 to /30, and in the *3rd* number for /17 to /24.]),
("Table", tab((.5fr, 1.55fr, .65fr, .8fr, .85fr, .15fr, .5fr, 1.55fr, .65fr, .9fr, .9fr), size: 9.3pt, pad: 3.2pt, [*\/p*], [*Mask*], [*Block*], [*Total*], [*Usable*], [], [*\/p*], [*Mask*], [*Block*], [*Total*], [*Usable*],
[*\/30*], [255.255.255.252], [4], [4], [2], [], [*\/23*], [255.255.254.0], [2], [512], [510],
[*\/29*], [255.255.255.248], [8], [8], [6], [], [*\/22*], [255.255.252.0], [4], [1024], [1022],
[*\/28*], [255.255.255.240], [16], [16], [14], [], [*\/21*], [255.255.248.0], [8], [2048], [2046],
[*\/27*], [255.255.255.224], [32], [32], [30], [], [*\/20*], [255.255.240.0], [16], [4096], [4094],
[*\/26*], [255.255.255.192], [64], [64], [62], [], [*\/19*], [255.255.224.0], [32], [8192], [8190],
[*\/25*], [255.255.255.128], [128], [128], [126], [], [*\/18*], [255.255.192.0], [64], [16384], [16382],
[*\/24*], [255.255.255.0], [1], [256], [254], [], [*\/17*], [255.255.128.0], [128], [32768], [32766])),
("Powers of 2", tab((1.1fr,) + (1fr,) * 13, size: 9.3pt, al: center + horizon, pad: 3pt, [$h$], ..range(2, 15).map(i => strong(str(i))), [$2^h$], ..range(2, 15).map(i => str(calc.pow(2, i)))))),
topic("Method with the block size", "Slides 4b-17 to 4b-22 (there in binary)",
("Steps", [
  + Find the first mask number that is below 255. *Block size = 256 − that number.*
  + In the same place of the IP address, round *down* to a multiple of the block size. Set all later numbers to 0. This is the *network address*.
  + Add one block: this is the *next network*.
  + *Broadcast* = next network − 1. *First host* = network + 1. *Last host* = broadcast − 1.])),
ex("4.1", "Network, first host, last host, broadcast", "Course: slide 4b-31, HW1",
question[Given IP 172.16.20.45/28. Find the network address, the first usable host, the last usable host and the broadcast address. (The figure shows the 4th number.)],
pair(f => blk(f, [.45], [.32], [.33], [.46], [.47], [.48], (1, 2, 3, 4, 5))),
howto(cols: 2, gap: 5pt, [/28 = 255.255.255.240, so block = 256 − 240 = *16*. Multiples: 0, 16, *32*, 48. Round 45 down: *.32*.], [Next network: 32 + 16 = *.48*.], [Broadcast: 48 − 1 = *.47*.], [First host: 32 + 1 = *.33*.], [Last host: 47 − 1 = *.46*.]),
answer[Network *172.16.20.32*, first host *172.16.20.33*, last host *172.16.20.46*, broadcast *172.16.20.47*. Usable hosts: $2^4 - 2$ = *14*.]),
)

// ---------- 4.2 4.3 4.4 ----------
#let bitrow(b, v, n-net) = for (i, c) in b.clusters().enumerate() { }
#let bitfig(f) = { let (v, n, on) = f; canvas(134pt, w: 243pt, {
  let X(i) = 55pt + i * 17pt
  for (i, w) in (128, 64, 32, 16, 8, 4, 2, 1).enumerate() { at(X(i) + 8.5pt, 8pt, str(w), w: 20pt, size: 8pt) }
  at(0pt, 8pt, [4th number], w: 60pt, al: left, size: 8.4pt)
  let rows = (("Address", "10100000", "160", 0), ("Mask", "11000000", "192", 1), ("Subnet", "10000000", "128", 2), ("Broadcast", "10111111", "191", 3), ("First host", "10000001", "129", 4), ("Last host", "10111110", "190", 5))
  for (r, (l, b, d, k)) in rows.enumerate() { let y = 18pt + r * 19pt
    at(0pt, y + 8pt, l, w: 60pt, al: left)
    for (i, c) in b.clusters().enumerate() { bx(X(i), y, 17pt, 16pt, if k <= 1 { c } else if on { text(fill: blue, weight: "bold", c) } else { "" }, fl: if i < 2 { pale } else { white }, s: 9.6pt, st: .8pt + ink) }
    if k <= 1 { at(195pt, y + 8pt, d, w: 24pt, al: left) } else { place(dx: 194pt, dy: y + 2pt, text(8.8pt, v(d, w: 24pt))); if on { place(dx: 219pt, dy: y + 1pt, badge(k - 1)) } }
  }
  place(line(start: (X(2), 14pt), end: (X(2), 131pt), stroke: 1.8pt + blue))
}) }
#pg(4, "E", "Address exercises", "e4a", [Ex 4.2 binary AND, Ex 4.3 third number, Ex 4.4 same subnet?],
ex("4.2", "The same question in binary (AND)", "Slides 4b-17 to 4b-22",
question[Given 172.16.2.160 with mask 255.255.255.192. Find the subnet address, the broadcast address and the host range.],
pair(bitfig),
howto(cols: 2, gap: 6pt, [*Subnet* = address AND mask: keep the 2 network bits, all host bits *0*: 128.], [*Broadcast*: the same network bits, all host bits *1*: 128 + 63 = 191.], [*First* = subnet + 1 = 129.], [*Last* = broadcast − 1 = 190.]),
answer[Subnet *172.16.2.128/26*, broadcast *172.16.2.191*, hosts *172.16.2.129 to 172.16.2.190* ($2^6 - 2$ = 62 hosts).]),
ex("4.3", "The block is in the third number", "Practice",
question[For 132.239.47.87/20, find the subnet address, the broadcast address, the first and last usable host, and the number of usable addresses.],
sol(("Solution", [Mask 255.255.240.0: block = 256 − 240 = *16* in the *3rd* number. Round 47 down to a multiple of 16: *32*. So the network is 132.239.*32.0*. The next network is 132.239.*48.0*; one address before it is 132.239.*47.255*. Hosts: $2^12 - 2$ = 4094. The whole 4th number belongs to the host part, so the last host is .47.*254*.])),
answer[Network *132.239.32.0/20*, broadcast *132.239.47.255*, hosts *132.239.32.1 to 132.239.47.254*, *4094* usable.],
more(title: "More practice, same method.")[#v(3pt) #tab((1.6fr, 1fr, 1.4fr, 2.1fr, 1.2fr, .75fr), size: 9.8pt, pad: 3.2pt, [*Address*], [*Block*], [*Network*], [*Hosts*], [*Broadcast*], [*Usable*],
[192.168.20.121/29], [8 (4th)], [192.168.20.120], [.121 to .126], [.127], [6],
[192.168.77.190/27], [32 (4th)], [192.168.77.160], [.161 to .190], [.191], [30],
[172.16.37.211/20], [16 (3rd)], [172.16.32.0], [.32.1 to .47.254], [.47.255], [4094],
[10.45.200.17/21], [8 (3rd)], [10.45.200.0], [.200.1 to .207.254], [.207.255], [2046])]),
ex("4.4", "Are two hosts in the same subnet?", "Course: slide 4b-31, HW2",
question[Are 10.0.0.5/24 and 10.0.0.250/25 in the same subnet?],
sol(("Solution", [Host 1 with /24: network 10.0.0.0, range .0 to .255. Host 2 with /25: block 128, network 10.0.0.128, range .128 to .255. Host 2 thinks that .5 is *not* in its subnet.])),
answer[*No.* The networks are different: 10.0.0.0/24 and 10.0.0.128/25.]),
)

// ---------- planning ----------
#let island = canvas(112pt, w: 100%, {
  let cloud(x, y, w, h, t, tx, ty) = { place(dx: x, dy: y, box(width: w, height: h, radius: 12pt, fill: pale, stroke: (paint: blue, thickness: 1pt, dash: "dashed"))); at(tx, ty, text(fill: blue, weight: "bold", t), w: 90pt) }
  cloud(0pt, 14pt, 124pt, 76pt, [subnet 1], 60pt, 101pt); cloud(163pt, 34pt, 92pt, 36pt, [subnet 2], 209pt, 80pt); cloud(294pt, 14pt, 124pt, 76pt, [subnet 3], 358pt, 101pt)
  wire(20pt, 30pt, 75pt, 52pt); wire(20pt, 76pt, 75pt, 52pt); wire(75pt, 52pt, 143pt, 52pt); wire(143pt, 52pt, 275pt, 52pt); wire(275pt, 52pt, 343pt, 52pt); wire(343pt, 52pt, 398pt, 30pt); wire(343pt, 52pt, 398pt, 76pt)
  host(22pt, 30pt, "H1"); host(22pt, 74pt, "H2"); switch(78pt, 52pt, "switch", w: 40pt); router(143pt, 52pt, "R1", r: 13pt); router(275pt, 52pt, "R2", r: 13pt); switch(340pt, 52pt, "switch", w: 40pt); host(396pt, 30pt, "H3"); host(396pt, 74pt, "H4")
  at(209pt, 46pt, [point-to-point link], w: 90pt, size: 8.6pt)
})
#pg(4, "T", "Subnets and address planning", "plan", [what is a subnet, counting subnets, equal subnets, VLSM, Ex 4.7],
topic("What is a subnet?", "Slides 4b-11 to 4b-14, 4b-26, 4b-27 · Book 4.3.2",
("What, why", [A *subnet* = device interfaces that can physically reach each other *without passing through an intervening router*. Subnetting splits the host number into a *subnet number* and a smaller host number.]),
("Picture", island),
("How to count", [Detach each interface from its host or router. Each isolated “island” is one subnet: *every LAN* is one, and *every router-to-router link* is one. A *switch does not* make a new subnet.])),
topic("Two ways to divide a block", "Slides 4b-23 to 4b-25",
("Compare", tab((56pt, 1fr, 1.15fr), [], [*Equal subnets*], [*VLSM* (Variable Length Subnet Mask)],
  [Use it if], [the question says “divide into _n_ equal subnets”], [the subnets need different numbers of hosts],
  [How], [borrow $b$ host bits so that $2^b >= n$; new prefix = old prefix + $b$], [sort from *largest to smallest*; give each the smallest block with $2^h - 2 >=$ hosts; new prefix = 32 − $h$])),
("VLSM example", [192.168.10.0/24 #sl("4b-25"): A needs 100 → *\/25* (.0 to .127); B needs 50 → *\/26* (.128 to .191); C needs 25 → *\/27* (.192 to .223); D needs 10 → *\/28* (.224 to .239). No overlap.]),
("Sizes", [Hosts ≤ 2 → /30, ≤ 6 → /29, ≤ 14 → /28, ≤ 30 → /27, ≤ 62 → /26, ≤ 126 → /25, ≤ 254 → /24, ≤ 510 → /23.]),
("Be careful", [Does the number already include the router’s interface? 62 computers + 1 router = 63 addresses: /26 (62 usable) is too small, use /25.])),
ex("4.7", "Divide a network into 20 equal subnets", "Slide 4b-23; last question added",
question[Divide 192.168.5.0/24 into 20 equal subnets. Give the first, the second and the 20th subnet. Can each subnet have 10 hosts?],
sol(("Solution", [
  #grid(columns: (1.05fr, 1fr), column-gutter: 10pt, [$2^4 = 16 < 20$ and $2^5 = 32 >= 20$: borrow *5* bits. \ New prefix: 24 + 5 = *\/29*; host bits: 32 − 29 = *3*.], [Addresses: $2^3$ = 8; usable: 8 − 2 = *6*. \ Subnet number _n_ starts at 8 × (_n_ − 1): the 20th at 8 × 19 = 152.])
  #v(2pt) #tab((.7fr, 1.5fr, 1.4fr, 1.4fr), pad: 3.2pt, [*Subnet*], [*Network*], [*Usable range*], [*Broadcast*],
[1st], [192.168.5.0/29], [.1 to .6], [192.168.5.7], [2nd], [192.168.5.8/29], [.9 to .14], [192.168.5.15], [20th], [192.168.5.152/29], [.153 to .158], [192.168.5.159])])),
answer[20 subnets of *\/29*, *6* hosts each (12 subnets are left). *No*: 10 hosts need /28, but a /24 has only $2^4$ = 16 subnets of size /28.]),
)

// ---------- 4.5: topology ----------
#let iface(x, y, t, al: center, w: 60pt) = at(x, y, t, w: w, al: al, size: 8.6pt)
#let t45(on) = { let v = (x, w: 50pt) => if on { val(x) } else { blank(w) }; let k = i => if on { badge(i) }
 canvas(150pt, w: 100%, {
  let (x1, x2, ya, yb) = (165pt, 338pt, 30pt, 114pt)
  for (x, y, r) in ((x1, ya, "A"), (x2, ya, "C"), (x1, yb, "B"), (x2, yb, "D")) { let lx = if x == x1 { 58pt } else { 445pt }; wire(lx, y, x, y) }
  wire(x1, ya, x2, ya); wire(x1, yb, x2, yb); wire(x1, ya, x1, yb); wire(x2, ya, x2, yb)
  for (x, y, l, h, net, bd) in ((58pt, ya, "LAN A", 500, "172.16.0.0/23", 1), (58pt, yb, "LAN B", 200, "172.16.2.0/24", 2), (445pt, ya, "LAN C", 100, "172.16.3.0/25", 3), (445pt, yb, "LAN D", 50, "172.16.3.128/26", 4)) {
    bx(x - 48pt, y - 13pt, 96pt, 26pt, [*#l* \ #h hosts], fl: luma(225)); at(x, y + if y == ya { -22pt } else { 23pt }, [#k(bd) #v(net, w: 78pt)], w: 120pt, size: 9pt) }
  for (x, y, t) in ((x1, ya, "R1"), (x2, ya, "R2"), (x1, yb, "R3"), (x2, yb, "R4")) { router(x, y, t, r: 13pt) }
  // WAN networks
  let m = (x1 + x2) / 2
  at(m, ya - 11pt, [#k(8) #v("172.16.3.204/30", w: 78pt)], w: 120pt, size: 9pt); at(m, yb + 11pt, [#k(6) #v("172.16.3.196/30", w: 78pt)], w: 120pt, size: 9pt)
  at(x1 - 6pt, 72pt, [#k(5) #v("172.16.3.192/30", w: 78pt)], w: 120pt, al: right, size: 9pt); at(x2 + 6pt, 72pt, [#v("172.16.3.200/30", w: 78pt) #k(7)], w: 120pt, al: left, size: 9pt)
  // interface addresses (last two numbers)
  if on {
    iface(x1 - 16pt, ya - 7pt, [.0.1], al: right); iface(x1 - 16pt, yb - 7pt, [.2.1], al: right); iface(x2 + 16pt, ya - 7pt, [.3.1], al: left); iface(x2 + 16pt, yb - 7pt, [.3.129], al: left)
    iface(x1 + 16pt, ya + 8pt, [.3.206], al: left); iface(x2 - 16pt, ya + 8pt, [.3.205], al: right); iface(x1 + 16pt, yb - 7pt, [.3.197], al: left); iface(x2 - 16pt, yb - 7pt, [.3.198], al: right)
    iface(x1 + 4pt, 52pt, [.3.193], al: left); iface(x1 + 4pt, 93pt, [.3.194], al: left); iface(x2 - 4pt, 52pt, [.3.202], al: right); iface(x2 - 4pt, 93pt, [.3.201], al: right)
  }
 }) }
#pg(4, "E", "IP planning: LANs and WAN links", "e4b", [Ex 4.5 VLSM plan with topology and interface addresses],
ex("4.5", "Four LANs and four WAN links", "Course: slide 4b-31, HW3",
question[From 172.16.0.0/12, allocate LANs A (500 hosts), B (200), C (100) and D (50), and every router-to-router link (use /30). Give the prefix, network, usable range and broadcast of each subnet. Blocks must not overlap. Start with the largest.],
block(above: 9pt, below: 2pt, caption([Fill in the empty boxes #text(weight: "regular")[(topology redrawn from slide 4b-31; router names added)]])), t45(false),
block(above: 4pt, below: 2pt, caption("Filled in: you write the blue, underlined networks. Black = interface address, for example .3.193 = 172.16.3.193")), t45(true),
howto(cols: 2, gap: 4.5pt, title: "How to fill it",
  [*Count*: 4 LANs + 4 router links = 8 subnets. *LAN A*: $2^9 - 2 = 510 >= 500$, so 32 − 9 = *\/23*. Start at 172.16.0.0.],
  [*LAN B*: 200 ≤ 254, so *\/24*. A ends at 172.16.1.255, so B starts at 172.16.2.0.],
  [*LAN C*: 100 ≤ 126, so *\/25*. Next free: 172.16.3.0.],
  [*LAN D*: 50 ≤ 62, so *\/26*. Next free: 172.16.3.128.],
  [R1–R3: *\/30* has 2 usable hosts. Next free: .3.192.],
  [R3–R4: add 4 → .3.196.], [R4–R2: add 4 → .3.200.], [R2–R1: add 4 → .3.204. Interface addresses: give the usable addresses of each subnet to its routers.]),
answer[#tab((1fr, .7fr, 1.25fr, 2.3fr, 1.25fr), size: 9.8pt, pad: 2.9pt, [*Subnet*], [*Prefix*], [*Network*], [*Usable range*], [*Broadcast*],
[LAN A], [/23], [172.16.0.0], [172.16.0.1 to 172.16.1.254], [172.16.1.255],
[LAN B], [/24], [172.16.2.0], [172.16.2.1 to 172.16.2.254], [172.16.2.255],
[LAN C], [/25], [172.16.3.0], [172.16.3.1 to 172.16.3.126], [172.16.3.127],
[LAN D], [/26], [172.16.3.128], [172.16.3.129 to 172.16.3.190], [172.16.3.191],
[R1–R3], [/30], [172.16.3.192], [172.16.3.193 to 172.16.3.194], [172.16.3.195],
[R3–R4], [/30], [172.16.3.196], [172.16.3.197 to 172.16.3.198], [172.16.3.199],
[R4–R2], [/30], [172.16.3.200], [172.16.3.201 to 172.16.3.202], [172.16.3.203],
[R2–R1], [/30], [172.16.3.204], [172.16.3.205 to 172.16.3.206], [172.16.3.207])]),
)

#let t46(on) = { let v = (x, w: 50pt) => if on { val(x) } else { blank(w) }; let k = i => if on { badge(i) }
 canvas(160pt, w: 100%, {
  let (kx, ky, yb) = (251pt, 49pt, 97pt); let xs = (70pt, 251pt, 432pt)
  for x in xs { wire(kx, ky, x, yb); wire(x, yb, x, 130pt) }
  wire(kx, ky, kx, 22pt)
  bx(kx - 52pt, 0pt, 104pt, 24pt, [*LAN KL* \ 28 hosts], fl: luma(225)); at(kx + 58pt, 12pt, [#v("192.168.10.64/27", w: 82pt) #k(2)], w: 130pt, al: left, size: 9pt)
  for (x, l, h, net, bd) in ((xs.at(0), "LAN Perth", 60, "192.168.10.0/26", 1), (xs.at(1), "LAN Sydney", 12, "192.168.10.96/28", 3), (xs.at(2), "LAN Singapore", 12, "192.168.10.112/28", 4)) { bx(x - 52pt, 120pt, 104pt, 24pt, [*#l* \ #h hosts], fl: luma(225)); at(x, 153pt, [#k(bd) #v(net, w: 82pt)], w: 130pt, size: 9pt) }
  router(kx, ky, "KL", r: 14pt); for (x, t) in ((xs.at(0), "P"), (xs.at(1), "Sy"), (xs.at(2), "Si")) { router(x, yb, t, r: 13pt) }
  at(146pt, 59pt, [#k(7) #v("192.168.10.136/30", w: 82pt)], w: 120pt, al: right, size: 9pt); at(kx + 5pt, 79pt, [#v(".132/30", w: 40pt) #k(6)], w: 70pt, al: left, size: 9pt); at(356pt, 59pt, [#v("192.168.10.128/30", w: 82pt) #k(5)], w: 120pt, al: left, size: 9pt)
  if on { iface(kx + 5pt, 31pt, [.65], al: left); iface(xs.at(0) + 5pt, 115pt, [.1], al: left); iface(xs.at(1) + 5pt, 115pt, [.97], al: left); iface(xs.at(2) + 5pt, 115pt, [.113], al: left)
    iface(kx - 24pt, 44pt, [.137], al: right); iface(xs.at(0) + 22pt, 99pt, [.138], al: left); iface(kx - 4pt, 71pt, [.133], al: right, w: 22pt); iface(xs.at(1) - 5pt, 82pt, [.134], al: right, w: 22pt); iface(kx + 24pt, 44pt, [.129], al: left); iface(xs.at(2) - 22pt, 99pt, [.130], al: right) }
 }) }
#pg(4, "E", "IP planning: one center, three branches", "e4c", [Ex 4.6 VLSM plan for a hub-and-spoke topology],
ex("4.6", "One center router and three branch routers", "Course: slide 4b-28",
question[From 192.168.10.0/24, allocate LANs for Perth (60 hosts), Kuala Lumpur (28), Sydney (12) and Singapore (12), and one WAN link (/30) from each branch to Kuala Lumpur. Give prefix, network, usable range and broadcast.],
block(above: 9pt, below: 2pt, caption([Fill in the empty boxes #text(weight: "regular")[(redrawn from slide 4b-28; KL = Kuala Lumpur, P = Perth, Sy = Sydney, Si = Singapore)]])), t46(false),
block(above: 4pt, below: 2pt, caption("Filled in: you write the blue, underlined networks. Black = last number of an interface address")), t46(true),
howto(cols: 2, gap: 5pt,
  [*Count*: 4 LANs + 3 WAN links = 7 subnets. Sort: 60, 28, 12, 12, WANs. *Perth*: 60 ≤ 62, so *\/26* (block 64): starts at .0.],
  [*KL*: 28 ≤ 30, so *\/27* (block 32). Next free: .64.],
  [*Sydney*: 12 ≤ 14, so *\/28* (block 16). Next free: 64 + 32 = .96.],
  [*Singapore*: *\/28*. Next free: 96 + 16 = .112.],
  [WAN Singapore–KL: *\/30* (block 4). Next free: 112 + 16 = .128.], [WAN Sydney–KL: 128 + 4 = .132.], [WAN Perth–KL: 132 + 4 = .136.]),
answer[#tab((1.55fr, .65fr, 1.35fr, 1.35fr, 1fr), size: 9.8pt, pad: 3.2pt, [*Subnet*], [*Prefix*], [*Network*], [*Usable range*], [*Broadcast*],
[LAN Perth], [/26], [192.168.10.0], [.1 to .62], [.63], [LAN Kuala Lumpur], [/27], [192.168.10.64], [.65 to .94], [.95],
[LAN Sydney], [/28], [192.168.10.96], [.97 to .110], [.111], [LAN Singapore], [/28], [192.168.10.112], [.113 to .126], [.127],
[WAN Singapore–KL], [/30], [192.168.10.128], [.129 to .130], [.131], [WAN Sydney–KL], [/30], [192.168.10.132], [.133 to .134], [.135], [WAN Perth–KL], [/30], [192.168.10.136], [.137 to .138], [.139])],
care[Other plans can be correct too. Check each block: large enough, starts at a multiple of its size, no overlap.]),
)

// ---------- LPM ----------
#let lpm(f) = { let (v, n, on) = f
  tab((92pt, 34pt, 1fr, 46pt), size: 9.6pt, pad: 4.2pt, [*Prefix*], [*Interf.*], [*Match?*], [*Length*],
  [128.0.0.0/4], [5], [#v([yes]) #n(1)], v([4]), [128.128.0.0/9], [2], [#v([yes]) #n(2)], v([9]), [128.143.128.0/17], [1], [#v([yes]) #n(3)], v([17]),
  table.cell(colspan: 4)[Outgoing interface: #v([interface 1], w: 60pt) #n(4)]) }
#pg(4, "T", "Longest prefix match and aggregation", "lpm", [forwarding table, longest prefix match, default route, aggregation exercise, Ex 4.8, Ex 4.9],
topic("Longest prefix match", "Slide 4b-30 · Book 4.2.1",
("What, why", [A forwarding table stores *prefixes*, not single addresses. Several entries can match one destination address. The router then uses the entry with the *longest* prefix, because it is the most specific.]),
("How", [Compare the first x bits of the destination with each prefix /x. From the matching entries choose the *largest number after “/”*. No match: use the default route 0.0.0.0/0. The router compares *bits*; the order of the rows does not matter.])),
ex("4.8", "Which outgoing interface?", "Slide 4b-30",
question[The table has 128.0.0.0/4 → interface 5, 128.128.0.0/9 → interface 2 and 128.143.128.0/17 → interface 1. Which entries match 128.143.137.144, and which interface is used?],
pair(lpm),
howto(cols: 2, gap: 5pt, [First 4 bits: 128 = *1000*\0000. Same number, so yes.], [First 9 bits: 128 is equal; 143 = *1*\0001111 starts with 1, like 128 = *1*\0000000: yes.], [First 17 bits: 128.143 is equal; 137 = *1*\0001001 starts with 1: yes.], [The longest is 17: *interface 1*.]),
answer[All three entries match. The longest prefix is /17: *interface 1*.],
more(title: "More practice.")[Table: 11.1.0.0/16 → A, 11.1.2.0/24 → B, 11.1.2.128/25 → C, default → D. \ 11.1.2.200: /16, /24, /25 match → *C*. #h(6pt) 11.1.2.5: /16, /24 (5 < 128, so not /25) → *B*. #h(6pt) 11.1.3.9: only /16 → *A*. #h(6pt) 11.2.0.1: none → *D*.]),
ex("4.9", "Can networks become one route?", "Slides 4a-24, 4b-30; numbers partly added",
question[(a) Aggregate 200.10.4.0/24, 200.10.5.0/24, 200.10.6.0/24 and 200.10.7.0/24. (b) Can 200.10.5.0/24 to 200.10.8.0/24 also become one route? (c) Divide 200.23.16.0/20 into 8 equal blocks.],
sol(("Solution", subs(gap: 5pt, ("a", [3rd number in binary: 4 = *000001*\00, 5 = *000001*\01, 6 = *000001*\10, 7 = *000001*\11. The first 6 bits are the same: 8 + 8 + 6 = *22* bits.]),
 ("b", [The group starts at 5, which is not a multiple of 4. 5 = *0000*\0101 and 8 = *0000*\1000 share only 4 bits.]),
 ("c", [8 = $2^3$: borrow 3 bits, 20 + 3 = *23*. Each /23 moves the 3rd number by 2.])))),
answer[*(a)* *200.10.4.0/22* #h(8pt) *(b)* *No*, not as one exact route. \ *(c)* 200.23.*16*.0/23, 200.23.*18*.0/23, 200.23.*20*.0/23, …, 200.23.*30*.0/23],
care[Slide 4b-30 joins 128.143.0.0/16 and 128.144.0.0/16 into 128.142.0.0/15. This is not exact: that /15 contains 128.142 and 128.143 only.]),
)

// ---------- datagram, fragmentation ----------
#let frag(f) = { let (v, n, on) = f; canvas(150pt, w: 234pt, {
  bx(0pt, 0pt, 234pt, 20pt, [one datagram: length 4000 = header 20 + data #v([3980], w: 28pt)], fl: pale)
  let y0 = 34pt
  for (i, (w, a, b, d, l, o, fl)) in ((82, 0, 1479, 1480, 1500, 0, 1), (82, 1480, 2959, 1480, 1500, 185, 1), (58, 2960, 3979, 1020, 1040, 370, 0)).enumerate() {
    let x = i * 88pt; let W = w * 1pt
    arrow(x + W / 2, 20pt, x + W / 2, y0)
    bx(x, y0, W, 54pt, { set par(leading: .35em); align(center)[*fragment #(i + 1)* \ bytes #a \ to #b \ data #v([#d], w: 26pt)] }, fl: luma(240))
    bx(x, y0 + 54pt, W, 50pt, { set par(leading: .42em); align(left)[ length #v([#l], w: 26pt) \ offset #v([#o], w: 22pt) \ flag #v([#fl], w: 14pt)] }, fl: white)
  }
  if on { place(dx: 216pt, dy: -12pt, badge(1)); at(0pt, 146pt, [#badge(2) data #h(6pt) #badge(3) length #h(6pt) #badge(4) offset #h(6pt) #badge(5) flag], w: 234pt, al: left) }
}) }
#pg(4, "T", "IPv4 datagram and fragmentation", "frag", [IP header fields, TTL, MTU, identifier, offset, fragment flag, Ex 4.10],
topic("IPv4 datagram format", "Slide 4a-19 · Book 4.3.1",
("Format", grid(columns: (236pt, 1fr), column-gutter: 12pt, align: horizon,
  grid(columns: (.7fr, .8fr, 1.3fr, .6fr, 2.2fr), stroke: .8pt + blue, hd([ver]), hd([head. len]), hd([type of service]), hd(s: 2)[length],
   hd(s: 3)[*16-bit identifier*], hd([*flgs*]), hd([*fragment offset*]), hd(s: 2)[*time to live*], hd([upper layer]), hd(s: 2)[header checksum], hd(s: 5)[32-bit source IP address], hd(s: 5)[32-bit destination IP address], hd(s: 5)[options (if any)], hd(s: 5, f: pale)[payload data (typically a TCP or UDP segment)]),
  [One row = 32 bits. Header = *20 bytes* without options. *Length* = header + data. \ *TTL* = remaining max hops; *each router decrements it*. \ *Upper layer*: 6 = TCP, 17 = UDP #bk("4.3.1"). \ TCP + IP headers = 40 bytes of overhead.]))),
topic("IP fragmentation and reassembly", "Slides 4a-19, 4a-20",
("What, why", [Links have an *MTU* (max. transfer size): the largest datagram that fits in one frame, header included. A larger datagram is divided (*fragmented*) into several datagrams. They are *reassembled only at the destination*.]),
("Rules", tab((74pt, 1fr), pad: 3.2pt, [*Field*], [*Value in each fragment*], [*ID*], [the same in all fragments: “these belong together”], [*Length*], [data bytes in this fragment + 20], [*Offset*], [data bytes *before* this fragment, divided by 8], [*Fragflag*], [*1* = more fragments follow; *0* = last fragment])),
("Formula", fbox($ "max data per fragment" = 8 times floor(("MTU" - 20) / 8) $, [bytes; $floor(x)$ = round *down*, because the offset counts units of 8 bytes]))),
ex("4.10", "Fragment a datagram", "Slide 4a-20",
question[A 4000-byte IPv4 datagram (header 20 bytes, no options) reaches a link with MTU = 1500 bytes. Give the data size, the total length, the offset and the fragment flag of each fragment.],
pair(frag),
howto(cols: 2, gap: 5pt, [Data: 4000 − 20 = *3980* bytes.], [Max data: 8 × ⌊1480 / 8⌋ = *1480*. Split: 1480 + 1480 + *1020* = 3980.], [Length = data + 20: *1500, 1500, 1040*.], [Offset: 0 / 8 = *0*, 1480 / 8 = *185*, 2960 / 8 = *370*.], [Flag: *1, 1*, and *0* in the last one.]),
more(title: "Other numbers.")[2400 bytes, MTU 700: data 680, 680, 680, 340; length 700, 700, 700, 360; offset 0, 85, 170, 255; flag 1, 1, 1, 0. #h(4pt) MTU 1000: 980 / 8 = 122.5, so max 8 × 122 = 976.]),
)

// ---------- DHCP, NAT ----------
#let dhcp = sq(160pt, ((32, 46, "r", [*discover* \ src 0.0.0.0, 68 \ dest 255.255.255.255, 67], true), (66, 80, "l", [*offer*: address 223.1.2.4 \ src 223.1.2.5, 67 \ dest 255.255.255.255, 68], true), (96, 110, "r", [*request*: 223.1.2.4 \ src 0.0.0.0, 68 \ dest 255.255.255.255, 67], true), (128, 142, "l", [*ACK*: 223.1.2.4 \ src 223.1.2.5, 67 \ dest 255.255.255.255, 68], true)), xa: 140pt, xb: 250pt, w: 435pt, names: ("Arriving client", "DHCP server"), size: 9pt)
#let natfig(f) = { let (v, n, on) = f; canvas(170pt, w: 234pt, {
  let w = 84pt
  wire(20pt, 84pt, 214pt, 84pt); host(22pt, 84pt, "Host", w: 36pt); router(117pt, 84pt, "NAT", r: 15pt); host(212pt, 84pt, "Server", w: 42pt)
  let sd(x, y, k, s, d, given) = { let g(t) = if given { text(8.2pt, t) } else { text(8.2pt, v([#t], w: 72pt)) }
    bx(x, y, 110pt, 42pt, align(left)[#if on and not given { badge(k) } else { strong[#k] } #h(1pt) S: #h(1pt) #g(s.at(0)) \ #h(16pt) D: #h(1pt) #g(d.at(0))], fl: if given { pale } else { white }) }
  sd(0pt, 8pt, 1, ("10.0.0.1, 3345",), ("128.119.40.186, 80",), true); sd(124pt, 8pt, 2, ("138.76.29.7, 5001",), ("128.119.40.186, 80",), false)
  arrow(30pt, 60pt, 96pt, 60pt); arrow(138pt, 60pt, 204pt, 60pt); arrow(204pt, 108pt, 138pt, 108pt); arrow(96pt, 108pt, 30pt, 108pt)
  sd(0pt, 113pt, 4, ("128.119.40.186, 80",), ("10.0.0.1, 3345",), false); sd(124pt, 113pt, 3, ("128.119.40.186, 80",), ("138.76.29.7, 5001",), false)
  at(117pt, 164pt, [table: 138.76.29.7, 5001 ↔ 10.0.0.1, 3345], w: 234pt, size: 8.6pt)
}) }
#pg(4, "T", "DHCP and NAT", "nat", [discover, offer, request, ACK, lease; NAT translation table, Ex 4.11],
topic("DHCP: Dynamic Host Configuration Protocol", "Slides 4a-20 to 4a-23 · Book 4.3.2",
("What, why", [A host *dynamically obtains* its IP address from a server when it “joins” the network. The address is a *lease*: it can be renewed and reused.]),
("How", [#dhcp]),
("Remember", [The client gets: IP address, *network mask*, *first-hop router*, *DNS server*. Before that it has no address, so it uses *0.0.0.0* and *broadcasts*. DHCP runs over *UDP*.])),
topic("NAT: network address translation", "Slides 4a-25 to 4a-27 · Book 4.3.3",
("What, why", [All devices in a local network share *just one public IPv4 address*. Inside they use *private* addresses. The router separates the connections with *port numbers*.]),
("Good, bad", [*Good*: one address is enough; inside hosts are not directly visible from outside. *Bad*: routers should process only up to layer 3; it violates the *end-to-end argument*; a client outside cannot easily reach a server behind NAT (*NAT traversal*).])),
ex("4.11", "NAT in both directions", "Slide 4a-26",
question[Host 10.0.0.1, port 3345, sends a request to Web server 128.119.40.186, port 80. NAT router: 138.76.29.7, new port 5001. Fill in source S and destination D of 2, 3, 4.],
pair(natfig),
howto(cols: 3, gap: 5pt, start: 2, [*Outgoing*: new *source* = (NAT IP, new port). Write the pair in the table.], [The server answers to the source that it saw: *swap S and D*.], [*Incoming*: the router looks in the table and replaces the *destination*.]),
answer[NAT changes the *source* of outgoing and the *destination* of incoming datagrams.]),
)

// ---------- IPv6 ----------
#let tun(f) = { let (v, n, on) = f; canvas(170pt, w: 234pt, {
  let xs = (12pt, 54pt, 96pt, 138pt, 180pt, 222pt)
  place(dx: 42pt, dy: 2pt, box(width: 150pt, height: 42pt, radius: 10pt, stroke: (paint: blue, thickness: 1pt, dash: "dashed"))); at(117pt, 52pt, text(fill: blue, weight: "bold")[IPv4 tunnel], w: 90pt)
  wire(12pt, 24pt, 222pt, 24pt); for (x, t) in xs.zip(("A", "B", "C", "D", "E", "F")) { router(x, 24pt, t, r: 10pt) }
  let inner(x, y, W) = bx(x, y, W, 34pt, [*IPv6* src #v([A], w: 14pt) dest #v([F], w: 14pt) \ length #v([1240], w: 28pt)], fl: pale, s: 8.4pt)
  at(0pt, 68pt, [*A to B* and *E to F*: only IPv6], w: 234pt, al: left); inner(0pt, 76pt, 112pt)
  at(0pt, 120pt, [*B to E*: IPv6 inside IPv4], w: 234pt, al: left)
  bx(0pt, 128pt, 234pt, 40pt, [], fl: white); inner(118pt, 131pt, 112pt)
  at(4pt, 141pt, [*IPv4* src #v([B], w: 14pt) dest #v([E], w: 14pt)], w: 112pt, al: left, size: 8.4pt); at(4pt, 156pt, [length #v([1260], w: 28pt)], w: 110pt, al: left, size: 8.4pt)
  if on { place(dx: 116pt, dy: 87pt, badge(1)); place(dx: 92pt, dy: 134pt, badge(2)); place(dx: 92pt, dy: 150pt, badge(3)) }
}) }
#pg(4, "T", "IPv6 and tunneling", "ipv6", [IPv6 header, differences from IPv4, tunneling, Ex 4.12],
topic("IPv6", "Slides 4a-27, 4a-28 · Book 4.3.4",
("What, why", [32-bit IPv4 addresses would be completely used. IPv6 has *128-bit* addresses. Its *40-byte fixed-length header* also makes processing at routers faster, and it allows a different treatment of “*flows*”.]),
("Format", grid(columns: (236pt, 1fr), column-gutter: 12pt, align: horizon,
  grid(columns: (.6fr, .6fr, 1fr, 1.1fr, 1.1fr), stroke: .8pt + blue, hd([ver]), hd([pri]), hd(s: 3)[flow label], hd(s: 3)[payload len], hd([next hdr]), hd([hop limit]), hd(s: 5)[source address (128 bits)], hd(s: 5)[destination address (128 bits)], hd(s: 5, f: pale)[payload (data)]),
  [*pri*: priority among datagrams in a flow \ *flow label*: datagrams in the same “flow” \ *next hdr*: upper-layer protocol, as in IPv4 \ *hop limit*: like TTL])),
("Not in IPv6", [*No checksum* (faster processing at routers), *no fragmentation/reassembly* in routers, *no options* in the header (only as a “next header”).])),
topic("Tunneling", "Slides 4a-28 to 4a-30 · Book 4.3.4",
("What, why", [Not all routers can be upgraded at the same time (no “flag day”). So IPv4 and IPv6 routers must work together.]),
("How", [The IPv6 datagram is carried as *payload in an IPv4 datagram* among IPv4 routers: a “packet within a packet”. The routers at both ends of the tunnel know IPv6 *and* IPv4. The IPv4 routers between them see only a normal IPv4 datagram.])),
ex("4.12", "IPv6 through an IPv4 tunnel", "Slides 4a-29, 4a-30; sizes added",
question[A sends an IPv6 datagram with a payload of 1200 bytes to F. B and E are the ends of an IPv4 tunnel; C and D know only IPv4. Headers: IPv6 40 bytes, IPv4 20 bytes. Give source, destination and total length of each datagram.],
pair(tun),
howto(cols: 3, gap: 5pt, [IPv6: from *A* to *F* on the whole path. Length: 1200 + 40 = *1240* bytes.], [IPv4 header: the *ends of the tunnel*, from *B* to *E*.], [The payload of IPv4 is the whole IPv6 datagram: 1240 + 20 = *1260* bytes.]),
answer[IPv6: A → F, *1240 bytes*, never changed. IPv4 (only in the tunnel): B → E, *1260 bytes*. B adds the IPv4 header, E removes it.]),
)
