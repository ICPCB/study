#import "exam.typ": *

#pg(1, "T", "What is the Internet?", "internet", [Internet, protocol, network edge, access network, physical media],
topic("The Internet", "Slides 1-5, 1-6 · Book 1.1",
("What, why", [The Internet is a *network of networks*. It connects billions of devices so that the programs on them can exchange data.]),
("Keywords", [
  - *Hosts = end systems*: the connected computing devices. They run network apps at the Internet’s “edge”.
  - *Packet switches*: they *forward packets* (chunks of data). The two types are *routers* and *switches*.
  - *Communication links*: fiber, copper, radio, satellite. Their transmission rate is called *bandwidth*.
  - *Network*: a collection of devices, routers and links that is managed by one organization.
  - *Internet standards*: *RFC* = Request for Comments; *IETF* = Internet Engineering Task Force.
]),
("Services", [The Internet is also an *infrastructure that provides services to applications*. Its *programming interface* lets an app send and receive data.])),
topic("What is a protocol?", "Slides 1-6, 1-7 · Book 1.1.3",
("What, why", [Two devices understand each other only if they follow the same rules. A protocol is this set of rules.]),
("Definition", fbox[Protocols define the *format*, the *order* of messages sent and received among network entities, and the *actions taken* on message transmission and receipt.]),
("Example", [Open a Web page. The browser sends a *TCP connection request*. The server sends a *TCP connection response*. Only then does the browser send the request GET …, and the server sends the file.])),
topic("Network edge: how does a host connect to the Internet?", "Slides 1-8 to 1-11 · Book 1.2.1",
("What, why", [An *access network* connects an end system to its first router, the *edge router*.]),
("Keywords", tab((112pt, 1fr), [*Access network*], [*How it works*],
  [*Home*], [A *cable modem* or *DSL modem* connects the home to the ISP. DSL uses the telephone line. Cable uses the TV cable, and homes *share* it. A router, WiFi access point and modem are often one box.],
  [*Wireless*], [A shared wireless network connects end systems to the router through a *base station*, also called *access point*. *WLAN* (WiFi, 802.11): in or around a building. *Wide-area cellular* (4G/5G): tens of km, from a mobile operator.],
  [*Enterprise*], [Company or university: a mix of wired (*Ethernet*) and wireless (*WiFi*) links. They connect *switches* and *routers*.],
  [*Data center*], [High-bandwidth links connect hundreds to thousands of servers together, and to the Internet.]))),
topic("Physical media: what carries the bits?", "Slides 1-12, 1-13 · Book 1.2.2",
("What, why", [A *physical link* lies between transmitter and receiver. Bits travel on it as signals.]),
("Guided", [The signal travels in a *solid medium*: *twisted pair* (two insulated copper wires), *coaxial cable* (two concentric copper conductors), *fiber optic cable* (glass fiber that carries light pulses; *low error rate*, immune to electromagnetic noise).]),
("Unguided", [The signal travels *freely*: *radio*, such as WiFi, 4G/5G, Bluetooth, microwave and satellite. Radio has no wire, so it suffers from *reflection*, *obstruction* by objects and *interference*.])),
)

#let core-fig = net(((30, 14, "A"), (120, 14, "R1", 30), (220, 14, "R2", 30), (310, 14, "B")), ((0, 1, ""), (1, 2, ""), (2, 3, "")), 27pt)
#pg(1, "T", "Network core: how packets cross the Internet", "core", [packet switching, store-and-forward, forwarding, routing, circuit switching, FDM, TDM; Ex 1.4 how many users],
topic("Packet switching", "Slides 1-14 to 1-17 · Book 1.3.1",
("What, why", [The *network core* is a *mesh of interconnected routers*. A host breaks a message into *packets*. Routers pass each packet to the next link, so many users can share the links.]),
("Two functions", [
  - *Forwarding* (also “switching”) is a *local* action: move an arriving packet from the router’s input link to the correct output link. The router looks up the packet’s destination address in its *forwarding table*.
  - *Routing* is a *global* action: find the source-destination paths. *Routing algorithms* fill the tables.]),
("Keywords", [
  - *Store-and-forward*: the *entire packet* must arrive at a router before it can be transmitted on the next link.
  - *Queueing and loss*: packets wait in the router’s *buffer* when they arrive faster than the output link can send them. If the buffer *fills up*, packets are *dropped (lost)*.]),
("Formula", fbox($ "time over" N "links" = N times L / R $, [$L$ = packet length in bits, $R$ = rate of each link in b/s, $N$ = number of links. One packet, no queueing, no propagation delay. #bk("1.3.1")])),
("Example", [_L_ = 10 kb, _R_ = 100 Mb/s: one link takes *0.1 ms*; three links take 3 × 0.1 = *0.3 ms*.])),
topic("Circuit switching, the alternative", "Slides 1-18, 1-19 · Book 1.3.2",
("What, why", [End-end resources are *reserved* for a “call”, as in old telephone networks. The call gets a *guaranteed* rate, but its circuit is *idle* when the user is silent.]),
("How", [One link is divided into circuits. *FDM* (frequency division multiplexing): each call gets its own *frequency band* all the time. *TDM* (time division multiplexing): each call gets periodic *time slots* and uses the whole band in its slot.]),
("Compare", tab((92pt, 1fr, 1fr), [], [*Packet switching*], [*Circuit switching*],
  [*Resources*], [shared, on demand; no call setup], [dedicated, no sharing; call setup],
  [*Good for*], [*bursty* data, many users], [steady data, guaranteed rate],
  [*Problem*], [*congestion*: packet delay and loss], [unused capacity is wasted]))),
ex("1.4", "How many users can share the link?", "Course example, slide 1-19",
question[Users share a 1 Gb/s link. Each user needs 100 Mb/s when active, and is active 10% of the time.
  #subs(("a", [How many users can the link serve with *circuit switching*?]), ("b", [With *packet switching* there are 35 users. When is the link overloaded? How probable is this?]))],
sol(("Solution", subs(gap: 7pt,
  ("a", [Every user needs a reserved circuit, active or not: 1000 / 100 = *10 users*.]),
  ("b", [Only active users use the link. Ten active users fill it, so it is overloaded when *11 or more* of the 35 are active at the same time. Use the binomial distribution:
   #eq(gap: 6pt, $ P(X >= 11) = sum_(k=11)^35 binom(35, k) times 0.1^k times 0.9^(35 - k) approx 0.0004 $)])))),
answer(subs(("a", [*10 users*]), ("b", [when *more than 10* users are active; probability about *0.0004*, because links are *shared on demand*])))),
)

#let delayfig = block(width: 100%, height: 62pt, above: 5pt, below: 5pt, {
  let b(x, w, t, f) = place(dx: x, dy: 18pt, box(width: w, height: 22pt, fill: f, stroke: .9pt + blue, align(center + horizon, text(9.4pt, weight: "bold", t))))
  b(0pt, 74pt, "processing", white); b(80pt, 74pt, "queueing", pale); b(160pt, 82pt, "transmission", white)
  place(line(start: (242pt, 29pt), end: (372pt, 29pt), stroke: 2pt + ink))
  place(dx: 268pt, dy: 12pt, text(9.4pt, weight: "bold")[propagation])
  b(372pt, 40pt, "next", pale)
  place(dx: 0pt, dy: 1pt, text(9.4pt)[in the router])
  place(dx: 268pt, dy: 34pt, text(9.4pt)[on the cable])
  place(dx: 0pt, dy: 47pt, text(9.4pt)[read header]); place(dx: 80pt, dy: 47pt, text(9.4pt)[wait in buffer]); place(dx: 160pt, dy: 47pt, text(9.4pt)[push bits out])
})
#pg(1, "T", "Packet delay and loss", "delay", [four delays, caravan, traffic intensity, packet loss],
topic("Four sources of packet delay", "Slides 1-25, 1-26 · Book 1.4.1",
("What, why", [At every node (host or router) a packet loses time in four different ways. Add them to get the delay of one node.]),
("How", delayfig),
("Formula", fbox($ d_"nodal" &= d_"proc" + d_"queue" + d_"trans" + d_"prop" \ d_"trans" &= L / R \ d_"prop" &= d / s $, [$L$ = packet length in *bits* \ $R$ = link transmission rate in b/s \ $d$ = length of the physical link in m \ $s$ = propagation speed, about $2 times 10^8$ m/s])),
("Keywords", [
  - *Processing*: *check bit errors*, *determine output link*. Very small, typically less than microseconds.
  - *Queueing*: time *waiting at the output link* for transmission. It depends on the congestion level.
  - *Transmission*: time to push *all bits* of the packet onto the link. It depends on _L_ and _R_, *not* on the distance.
  - *Propagation*: time for *one bit* to travel along the link. It depends on the distance, *not* on _L_ or _R_.]),
("Example", [1,500 bytes on a 200 km link at 10 Mb/s: transmission 12,000 b / (10#super[7] b/s) = *1.2 ms*; propagation (2 × 10#super[5] m) / (2 × 10#super[8] m/s) = *1 ms*. Full solution: #see("1.2").])),
topic("The caravan example", "Slides 1-26, 1-27 · Book 1.4.1",
("What, why", [It shows why transmission and propagation are different. Ten cars = a packet of ten bits. A toll booth = the link transmitter. The road = the cable.]),
("Example", [The booth needs *12 s per car*. The cars drive at 100 km/h to the next booth, 100 km away.
  + *Transmission*: all cars pass the first booth in 12 × 10 = 120 s = 2 minutes.
  + *Propagation*: the last car then drives 100 km at 100 km/h = 60 minutes.
  + The whole caravan is at the second booth after *62 minutes*.]),
("Other case", [Cars drive at 1,000 km/h and the booth needs 1 minute per car. Driving takes 6 minutes, so the first car arrives after *7 minutes*, while *three cars are still at the first booth*. In the same way, the first bit of a packet can arrive before the last bit has left.])),
topic("Queueing delay and packet loss", "Slides 1-25, 1-27, 1-29 · Book 1.4.2",
("What, why", [The *traffic intensity* tells you how busy a link is: arriving bits per second divided by the bits it can send.]),
("Formula", fbox($ "traffic intensity" = (L a) / R $, [$a$ = average packet arrival rate in packets/s])),
("Meaning", [Near *0*: the average queueing delay is *small*. Near *1*: it is *large*. *Greater than 1*: more work arrives than can be served, so the average delay grows without limit. A packet that arrives at a *full buffer* is *lost*.])),
)

#pg(1, "T", "Internet structure, throughput, security", "loss", [ISP, IXP, throughput, bottleneck, bytes and bits, sniffing, IP spoofing, DoS, firewall],
topic("Internet structure: a network of networks", "Slides 1-20 to 1-24 · Book 1.3.3",
("What, why", [Hosts connect through *access ISPs* (Internet Service Providers). Any two hosts must be able to exchange packets, so the ISPs must also be connected. To connect every ISP directly to every other ISP *does not scale*: it needs O(_N_#super[2]) connections.]),
("How", [A hierarchy solves this. A customer ISP pays its provider ISP. #bk("1.3.3")
  #block(above: 6pt, below: 6pt, grid(columns: 5, column-gutter: 5pt, align: horizon, ..("hosts", "→", "access ISP", "→", "regional ISP").map(s => if s == "→" { text(12pt, fill: blue, s) } else { box(inset: (x: 8pt, y: 5pt), fill: pale, stroke: .8pt + blue, text(9.8pt, weight: "bold", s)) })) + v(-1pt) + grid(columns: 4, column-gutter: 5pt, align: horizon, h(60pt), text(12pt, fill: blue)[→], box(inset: (x: 8pt, y: 5pt), fill: pale, stroke: .8pt + blue, text(9.8pt, weight: "bold")[tier-1 ISP]), text(9.8pt)[at the “center”; tier-1 ISPs connect to each other]))]),
("Keywords", [
  - *Tier-1 ISPs*: a small number of large, well-connected ISPs with national and international coverage.
  - *IXP* (Internet exchange point): a place where several ISPs meet and exchange traffic.
  - *Peering link*: a direct link between two ISPs. Usually neither of them pays the other. #bk("1.3.3")
  - *Content provider network* (Google, Facebook): a *private network* that connects its data centers to the Internet, often *bypassing* tier-1 and regional ISPs.])),
topic("Throughput", "Slides 1-29, 1-30 · Book 1.4.4",
("What, why", [*Throughput* = rate (bits per time unit) at which bits are sent from sender to receiver. *Instantaneous*: at one point in time. *Average*: over a longer time.]),
("Rule", [The slowest link on the path limits the throughput. This link is the *bottleneck link*. With $R_s$ = 20 Mb/s and $R_c$ = 12 Mb/s, the throughput is min(20, 12) = *12 Mb/s*. Shared link: #see("1.3").])),
topic("Network security", "Slides 1-31 to 1-34 · Book 1.6",
("What, why", [The Internet was first designed for “mutually trusting users”. Today we must know how networks are attacked and how to defend them.]),
("Attacks", [
  - *Packet sniffing*: on broadcast media (shared Ethernet, wireless), a network interface *reads and records all packets* that pass by, including passwords. *Wireshark* is a packet sniffer.
  - *IP spoofing*: injection of a packet with a *false source address*.
  - *Denial of Service (DoS)*: attackers make a server or bandwidth *unavailable* by overwhelming it with *bogus traffic*. They select a target, break into hosts (a *botnet*) and send packets from these hosts.]),
("Defenses", tab((1fr, 1.5fr), [*Line of defense*], [*What it does*],
  [*Authentication*], [proves that you are who you say you are],
  [*Confidentiality*], [uses *encryption*, so others cannot read the data],
  [*Integrity checks*], [*digital signatures* prevent or detect tampering (changes)],
  [*Access restrictions*], [password-protected *VPNs*],
  [*Firewall*], [filters incoming packets to restrict senders, receivers and applications; detects and reacts to DoS attacks]))),
)

#let encap(f) = {
  let (v, n, on) = f
  let bx(w, t, p: false) = box(width: w, height: 18pt, fill: if p { pale } else { white }, stroke: .9pt + ink, align(center + horizon, text(9.6pt, t)))
  let h(t) = bx(27pt, if on { val(t) } else { [ ] }, p: true)
  let r(k, l, hs, name) = (text(9.4pt, weight: "bold", l), stack(dir: ltr, ..hs.map(h), bx(44pt, strong[M])), [#n(k) #v(name, w: 46pt)])
  grid(columns: (56pt, 1fr, 74pt), row-gutter: 5pt, align: (left + horizon, right + horizon, left + horizon), column-gutter: 6pt,
    ..r(1, "application", (), "message"), ..r(2, "transport", ("Ht",), "segment"), ..r(3, "network", ("Hn", "Ht"), "datagram"), ..r(4, "link", ("Hl", "Hn", "Ht"), "frame"))
}
#pg(1, "T", "Protocol layers and encapsulation", "layers", [stack, message, segment, datagram, frame, encapsulation, OSI],
topic("The Internet protocol stack", "Slides 1-36, 1-37 · Book 1.5.1",
("What, why", [A network is complex, so its work is divided into *layers*. Each layer *implements a service* and relies on the services of the layer *below*.]),
("Layers", tab((76pt, 1fr, 62pt, 96pt, 104pt), [*Layer*], [*Service*], [*Data unit*], [*Address* †], [*Protocols*],
  [*Application*], [supporting network applications], [*message*], [name, URL], [HTTP, IMAP, SMTP, DNS],
  [*Transport*], [*process-process* data transfer], [*segment*], [port number], [TCP, UDP],
  [*Network*], [routing of datagrams from source to destination], [*datagram*], [IP address], [IP, routing protocols],
  [*Link*], [data transfer between *neighboring* network elements], [*frame*], [MAC address], [Ethernet, 802.11 (WiFi), PPP],
  [*Physical*], [bits “on the wire”], [bits], [none], [none])),
("Why layers?", [The *explicit structure* shows the pieces of a complex system. *Modularization* makes maintenance easier: a change inside one layer is *transparent* to the rest of the system.])),
topic("Encapsulation", "Slides 1-37 to 1-40 · Book 1.5.2",
("What, why", [Each layer adds its own *header* to the data from the layer above. The header carries the information that the same layer needs at the other side.]),
("At the nodes", [The destination removes the headers in the opposite order. A *switch* works up to the *link* layer. A *router* works up to the *network* layer. Only *hosts* use all five layers.])),
block[#pair(encap)
#howto(cols: 2, [Application: the data is M. Write *message*.], [Transport: put header *Ht* in front of M. Write *segment*.], [Network: put *Hn* in front. Write *datagram*.], [Link: put *Hl* in front. Write *frame*. The newest header is always on the *left*.])],
topic("The ISO/OSI model has seven layers", "Slide 1-44 · Not in Book 1.5",
("What, why", [OSI is an older reference model. It has *two layers that the Internet stack does not have*, between application and transport:]),
("Keywords", [
  - *Presentation*: lets applications interpret the *meaning of data*: *encryption*, *compression*, machine-specific conventions.
  - *Session*: *synchronization*, *checkpointing*, *recovery* of data exchange.]),
("Remember", [In the Internet, these services, *if needed*, must be implemented *in the application*.])),
)

#let saf(f) = {
  let (v, n, on) = f
  canvas(132pt, {
    let (a, r, b) = (62pt, 122pt, 182pt); let y(t) = 26pt + t * 21pt
    host(a, 10pt, "A"); router(r, 10pt, "R", r: 10pt); host(b, 10pt, "B")
    let pk(x, t1, t2, p, k) = place(dx: x, dy: y(t1), box(width: 60pt, height: (t2 - t1) * 21pt, fill: if not on { white } else if p == "P1" { pale } else { luma(225) }, stroke: .8pt + if on { blue } else { white }, align(center + horizon, if on [#n(k) #val(p)])))
    pk(a, 0, 1, "P1", 1); pk(a, 1, 2, "P2", 1); pk(r, 1, 3, "P1", 2); pk(r, 3, 5, "P2", 3)
    for x in (a, r, b) { wire(x, 24pt, x, 132pt) }
    for t in range(0, 6) { wire(a - 4pt, y(t), a, y(t)); at(a - 7pt, y(t), [#t ms], al: right); if not on { wire(a, y(t), b, y(t), s: (paint: rule, thickness: .5pt, dash: "dashed")) } }
    at(b + 5pt, y(3), [P1 at #v([3 ms], w: 26pt)], al: left); at(b + 5pt, y(5) - 1pt, [P2 at #v([5 ms], w: 26pt)], al: left)
  })
}
#pg(1, "E", "Store-and-forward time diagram; units", "e1a", [Ex 1.1 two packets cross one router; bytes, bits, MiB, ms],
ex("1.1", "Two packets cross one router", "Adapted from slide 1-16",
question[Host A sends *two packets* of 1,000 bytes each, back to back, to host B. The packets go through one *store-and-forward* router R. Link A–R has a rate of 8 Mb/s. Link R–B has a rate of 4 Mb/s. Ignore processing and propagation delay. A starts at time 0.
  #subs(("a", [Complete the time diagram: which packet is on each link, and when?]), ("b", [When does B receive the last bit of packet 2?]), ("c", [How long does packet 2 wait at R?]))],
sol(
("Given", [_L_ = 1,000 bytes = 8,000 bits. Rates: 8 × 10#super[6] b/s and 4 × 10#super[6] b/s.]),
("Method", [Compute the time to push one packet onto each link. Then fill the diagram. R may send a packet only when (1) it has the *whole* packet and (2) the link R–B is *free*.]),
("Solution", eq(gap: 2pt, $ "link A–R:" quad L / R &= 8000 / (8 times 10^6) = 1 "ms" \ "link R–B:" quad L / R &= 8000 / (4 times 10^6) = 2 "ms" $))),
pair(saf),
howto(cols: 3, [A sends P1 and then P2 at once. Each one takes 1 ms.], [R has all of P1 at *1 ms*. P1 is on link R–B for 2 ms: from 1 to 3 ms.], [R has P2 at 2 ms, but the link is busy until 3 ms. P2 goes from 3 to *5 ms*.]),
answer(grid(columns: (1fr, .8fr, 1.3fr), [*(a)* see the diagram], [*(b)* #h(3pt) *5 ms*], [*(c)* #h(3pt) 3 − 2 = *1 ms* (queueing delay)])),
more(title: "General rule.")[_P_ equal packets over _K_ links with the *same* rate need (_K_ + _P_ − 1) × _L_ / _R_. Add the propagation delays if they are given. Example: 3 packets, 2 links, _L_ / _R_ = 4 ms: (2 + 3 − 1) × 4 = *16 ms*. †]),
block[
  #heading-line("Units", "Not on the slides †")
  #tab((1fr, 1fr, 1.15fr, 1.1fr), [*Bytes and bits*], [*Decimal prefixes*], [*Binary prefixes*], [*Time and distance*],
  [*1 byte (B) = 8 bits (b)*], [1 kB = $10^3$ B], [1 KiB = $2^10$ = 1,024 B], [1 ms = $10^(-3)$ s],
  [1 MB/s = 8 Mb/s], [1 MB = $10^6$ B], [1 MiB = $2^20$ = 1,048,576 B], [1 µs = $10^(-6)$ s],
  [1 Mb/s = $10^6$ b/s], [1 GB = $10^9$ B], [1 GiB = $2^30$ B], [1 km = $10^3$ m])
  #v(6pt)
  File sizes are usually given in *bytes*. Link rates are given in *bits* per second. Multiply bytes by 8 before you divide by _R_.],
)

#pg(1, "E", "Delay on one link; shared link", "e1b", [Ex 1.2 total delay on one link; Ex 1.3 shared bottleneck],
ex("1.2", "Total delay on one link", "Adapted from slides 1-25, 1-26",
question[A 1,500-byte packet crosses a link of 200 km at 10 Mb/s. The propagation speed is #box[2 × 10#super[8] m/s]. The processing delay is 0.1 ms and the queueing delay is 2 ms. Find the total delay
  #subs(("a", [for this link,]), ("b", [if the link is twice as long and everything else stays the same.]))],
sol(
("Given", [_L_ = 1,500 × 8 = 12,000 bits, _R_ = 10#super[7] b/s, _d_ = 2 × 10#super[5] m, _s_ = 2 × 10#super[8] m/s.]),
("Method", [Find the two missing delays, then add all four.]),
("Solution", subs(gap: 8pt,
  ("a", [Transmission depends on the packet length and the rate. Propagation depends on the distance.
    #eq($ d_"trans" &= L / R = 12000 / 10^7 = 1.2 "ms" \ d_"prop" &= d / s = (2 times 10^5) / (2 times 10^8) = 1 "ms" \ d_"nodal" &= 0.1 + 2 + 1.2 + 1 = 4.3 "ms" $)]),
  ("b", [Only the propagation delay changes. It doubles from 1 ms to 2 ms.
    #eq($ d_"nodal" &= 0.1 + 2 + 1.2 + 2 = 5.3 "ms" $)])))),
answer(grid(columns: (1fr, 1fr), [*(a)* #h(3pt) *4.3 ms*], [*(b)* #h(3pt) *5.3 ms*])),
care[A faster link makes *transmission* shorter. It does not change *propagation*.]),

ex("1.3", "Throughput on a shared link", "Adapted from slide 1-30",
question[Ten transfers share one 60 Mb/s backbone link equally. One of them uses a server access link of 20 Mb/s and a client access link of 12 Mb/s.
  #subs(("a", [What is the end-to-end throughput of this transfer?]), ("b", [How long does a 15 MB file take? Use 1 MB = 10#super[6] bytes and ignore headers.]))],
sol(
("Given", [$R_s$ = 20 Mb/s, $R_c$ = 12 Mb/s, backbone $R$ = 60 Mb/s for 10 connections, file = 15 MB.]),
("Method", [Find the rate that each of the three links can give to this transfer. The *smallest* rate is the throughput. Then divide the file size in *bits* by this rate.]),
("Solution", subs(gap: 8pt,
  ("a", [Each connection gets 1/10 of the backbone.
   #eq($ "throughput" &= min(R_s, R_c, R / 10) \ &= min(20, 12, 6) = 6 "Mb/s" $)]),
  ("b", [Link rates are in bits, so change the file size to bits: 15 × 8 = 120 Mb.
   #eq($ "time" = (120 "Mb") / (6 "Mb/s") = 20 "s" $)])))),
answer(grid(columns: (1fr, 1fr), [*(a)* #h(3pt) *6 Mb/s*; bottleneck: backbone], [*(b)* #h(3pt) *20 s*])),
care[A faster server link does not help here, because it is not the bottleneck.]),
)
