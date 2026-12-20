#import "exam.typ": *
#let bx(x, y, w, h, t, fl: white, s: 8.8pt, st: 1pt + ink, al: center + horizon, r: 0pt) = place(dx: x, dy: y, box(width: w, height: h, fill: fl, stroke: st, radius: r, inset: (x: 2pt), align(al, { set par(leading: .4em); text(s, t) })))
// Network graph: routers as circles, link costs beside the lines. edge = (a, b, cost, side)
#let gr(h, nodes, edges, tree: (), w: 100%, r: 11pt, arc: none) = canvas(h, w: w, {
  if arc != none { arc }
  for (i, e) in edges.enumerate() { let (a, b) = (nodes.at(e.at(0)), nodes.at(e.at(1))); wire(a.at(0) * 1pt, a.at(1) * 1pt, b.at(0) * 1pt, b.at(1) * 1pt, s: if i in tree { 3pt + blue } else { 1.1pt + ink }) }
  for e in edges { let (a, b) = (nodes.at(e.at(0)), nodes.at(e.at(1))); let (dx, dy) = (b.at(0) - a.at(0), b.at(1) - a.at(1)); let l = calc.sqrt(dx * dx + dy * dy); let o = 9 * e.at(3); let f = if e.len() > 4 { e.at(4) } else { .5 }
    at((a.at(0) + dx * f - dy / l * o) * 1pt, (a.at(1) + dy * f + dx / l * o) * 1pt, strong(e.at(2)), w: 24pt, size: 10pt) }
  for n in nodes { router(n.at(0) * 1pt, n.at(1) * 1pt, n.at(2), r: r) }
})
// Dijkstra table. rows = (step, N', cells); cell = none | (text, chosen?)
#let dij(f, names, rows) = { let (v, n, on) = f
  tab((21pt, 46pt) + (1fr,) * names.len(), size: 9pt, pad: 3.6pt, al: center + horizon, [*Step*], [*N′*], ..names.map(strong),
  ..rows.map(((s, N, cs)) => (if on { badge(s) } else { [#s] }, v(N, w: 40pt), ..cs.map(c => if c == none { text(fill: grey)[–] } else if on and c.at(1) { box(stroke: 1.1pt + blue, inset: 2pt, radius: 3pt, v(c.at(0))) } else { v(c.at(0), w: 25pt) }))).flatten()) }

#pg(5, "T", "Routing and Dijkstra’s algorithm", "ls", [least-cost path, link state, distance vector, D(v), p(v), N′, forwarding table, oscillations],
topic("The routing problem", "Slides 5-4, 5-5 · Book 5.2",
("What, why", [A *routing protocol* determines “*good*” paths (routes) from sending hosts to the receiving host through the network of routers. Good = *least cost, fastest* or *least congested*.]),
("Symbols", [Graph G = (N, E): N = set of routers, E = set of links. $c_(a,b)$ = cost of the *direct link* between $a$ and $b$; $c_(a,b) = infinity$ if there is no direct link. The network operator defines the costs: always 1, or inversely related to bandwidth, or related to congestion #bk("5.2").]),
("Two kinds", tab((92pt, 1fr, 1fr), [], [*Link state* (LS)], [*Distance vector* (DV)],
  [Information], [*global*: all routers have complete topology and link costs], [*decentralized*: at first a router knows only the costs to its neighbors],
  [Algorithm], [*Dijkstra*; protocol example: OSPF], [*Bellman-Ford*; protocol example: RIP],
  [Messages], [link costs to *all* routers: $O(n^2)$], [own vector to *neighbors* only],
  [Convergence], [$O(n^2)$ algorithm; may have *oscillations*], [time varies; *routing loops*, *count-to-infinity*],
  [A router is wrong], [it can advertise a wrong *link* cost; each router computes only its own table], [it can advertise a wrong *path* cost; the error *propagates* through the network])),
("Source", [Comparison: slide 5-26.])),
topic("Dijkstra’s link-state algorithm", "Slides 5-6 to 5-14 · Book 5.2.1",
("What, why", [Computes the least-cost paths from *one node* (the source) to all other nodes. This gives the *forwarding table* of that node. After _k_ iterations, the least-cost paths to _k_ destinations are known.]),
("Symbols", [$D(v)$ = current estimate of the cost of the path to $v$. $p(v)$ = *predecessor*: the node just before $v$ on this path. $N'$ = set of nodes whose least-cost path is definitively known.]),
("How", [
  + *Start*: $N'$ = {source}. Write the link cost for each neighbor and ∞ for all other nodes.
  + *Choose* the node $a$ that is not in $N'$ and has the *smallest* $D(a)$. Add $a$ to $N'$.
  + *Update* every neighbor $b$ of $a$ that is not in $N'$, with the formula below. If the cost gets smaller, write $a$ as the new predecessor.
  + *Repeat* 2 and 3 until all nodes are in $N'$. Then go back along the predecessors to find each path.]),
("Formula", fbox($ D(b) = min(D(b), #h(4pt) D(a) + c_(a,b)) $, [old cost of $b$, or the path to $b$ through the new node $a$])),
("Remember", [Ties can be broken arbitrarily. *Oscillations*: if link costs depend on traffic, all routers move to the cheap path, it becomes expensive, and they all move back #sl("5-15").])),
)

#let N1 = ((20, 72, "u"), (110, 38, "v"), (110, 104, "x"), (240, 38, "w"), (240, 104, "y"), (330, 72, "z"))
#let arc1(k, m) = { place(curve(stroke: 1.1pt + ink, curve.move((20pt * k, 72pt * m)), curve.cubic((40pt * k, -8pt * m), (170pt * k, -8pt * m), (240pt * k, 38pt * m)))); at(160pt * k, 5pt, [*5*], w: 20pt, size: 10pt) }
#let E1 = ((0, 1, "2", -1), (0, 2, "1", 1), (1, 2, "2", -1), (1, 3, "3", -1), (2, 3, "3", 1), (2, 4, "1", 1), (3, 4, "1", -1), (3, 5, "5", -1), (4, 5, "2", 1))
#let D1(f) = dij(f, ("v", "w", "x", "y", "z"), ((0, "u", (("2, u", false), ("5, u", false), ("1, u", true), ("∞", false), ("∞", false))), (1, "ux", (("2, u", false), ("4, x", false), none, ("2, x", true), ("∞", false))), (2, "uxy", (("2, u", true), ("3, y", false), none, none, ("4, y", false))), (3, "uxyv", (none, ("3, y", true), none, none, ("4, y", false))), (4, "uxyvw", (none, none, none, none, ("4, y", true))), (5, "uxyvwz", (none, none, none, none, none))))
#pg(5, "E", "Dijkstra: fill in the table", "e5a", [Ex 5.1 Dijkstra from node u (graph, table, forwarding table)],
ex("5.1", "Dijkstra from node u", "Course: slides 5-7 to 5-13",
question[Run Dijkstra’s algorithm from *u*. Fill in the table (cost, predecessor). Then give the least-cost path, the cost and the first outgoing link for each destination. #v(5pt) #gr(118pt, N1, E1, arc: arc1(1, 1)) #text(8.8pt, fill: grey)[Redrawn from slides 5-7 to 5-13, same links and costs.]],
pair(D1),
howto(start: 0, gap: 5.5pt,
  [*Start at u.* Direct links: v = 2, w = 5, x = 1. No direct link to y and z: ∞. “5, u” = cost 5, predecessor u. The frame marks the *smallest* value: *x*.],
  [*Add x.* v: 1 + 2 = 3, not smaller than 2, so keep “2, u”. w: 1 + 3 = *4* < 5. y: 1 + 1 = *2*. Smallest: v and y (tie). Choose one, here *y*.],
  [*Add y.* w: 2 + 1 = *3* < 4. z: 2 + 2 = *4*. Smallest: *v*.],
  [*Add v.* w: 2 + 3 = 5, not smaller than 3. Smallest: *w*.],
  [*Add w.* z: 3 + 5 = 8, not smaller than 4. Only *z* is left.],
  [*Add z.* All nodes are in N′: finished.]),
block(above: 8pt, below: 0pt, breakable: false, grid(columns: (1fr, 1fr), column-gutter: 18pt, align: horizon,
  [#caption("Least-cost-path tree (thick lines)") #{ let s = N1.map(n => (n.at(0) * .62, n.at(1) * .85, n.at(2))); gr(102pt, s, E1, tree: (0, 1, 5, 6, 8), r: 9.5pt, arc: arc1(.62, .85)) }],
  [#caption("Forwarding table in u") #tab((1fr, .7fr, 1.3fr, 1.1fr), pad: 3pt, [*Dest.*], [*Cost*], [*Path*], [*First link*], [v], [2], [u–v], [*(u, v)*], [w], [3], [u–x–y–w], [*(u, x)*], [x], [1], [u–x], [*(u, x)*], [y], [2], [u–x–y], [*(u, x)*], [z], [4], [u–x–y–z], [*(u, x)*])])),
care[To find the path to z, go back: z ← y ← x ← u. The forwarding table needs the *first* link from u: (u, x). It does not need the predecessor y.]),
)

// ---------- 5.2 + DV theory ----------
#let N2 = ((14, 44, "A"), (82, 14, "B"), (164, 14, "C"), (164, 76, "D"), (82, 76, "E"))
#let E2 = ((0, 1, "7", -1), (0, 4, "1", 1), (1, 4, "8", -1), (1, 2, "1", -1), (2, 3, "2", -1), (3, 4, "2", 1))
#let D2(f) = dij(f, ("B", "C", "D", "E"), ((0, "A", (("7, A", false), ("∞", false), ("∞", false), ("1, A", true))), (1, "AE", (("7, A", false), ("∞", false), ("3, E", true), none)), (2, "AED", (("7, A", false), ("5, D", true), none, none)), (3, "AEDC", (("6, C", true), none, none, none)), (4, "AEDCB", (none, none, none, none))))
#pg(5, "E", "Dijkstra: second graph", "e5b", [Ex 5.2 Dijkstra from node A],
ex("5.2", "Dijkstra from node A", "Practice",
question[#grid(columns: (1fr, 180pt), column-gutter: 10pt, align: horizon, [Run Dijkstra from *A*. For each destination give the minimum cost and the first hop. Give the full path to B.], gr(90pt, N2, E2))],
pair(D2),
howto(cols: 2, start: 0, gap: 6pt,
  [Direct links of A: B = 7, E = 1. C and D: ∞. Smallest: *E*.],
  [*Add E.* B: 1 + 8 = 9, not smaller than 7. D: 1 + 2 = *3*. Smallest: *D*.],
  [*Add D.* C: 3 + 2 = *5*. B is not a neighbor of D. Smallest: *C*.],
  [*Add C.* B: 5 + 1 = *6* < 7, new predecessor C. Only *B* is left.],
  [*Add B.* Finished.]),
answer[Costs from A: B = *6*, C = *5*, D = *3*, E = *1*. First hop: always *E*. Path to B: *A → E → D → C → B*. The direct link A–B (cost 7) is not used.]),
topic("Distance vector algorithm", "Slides 5-16 to 5-21 · Book 5.2.2",
("What, why", [Each node knows only its own links and what its neighbors tell it. From time to time it sends its *distance vector* (its cost to every destination) *to its neighbors*. No node needs the complete map.]),
("Formula", fbox($ D_x (y) = min_v {c_(x,v) + D_v (y)} $, [*Bellman-Ford equation*. $D_x (y)$ = cost from $x$ to $y$; $v$ = each neighbor of $x$; $c_(x,v)$ = cost of the link to $v$; $D_v (y)$ = cost that $v$ advertises. The $v$ with the minimum is the *next hop*.])),
("How", [(1) *Wait* for a change in a link cost or for a vector from a neighbor. (2) *Recompute* the own vector with the equation. (3) If a value has changed, *notify the neighbors*.]),
("Remember", [The algorithm is *iterative, asynchronous, distributed* and *self-stopping*: no change, no message. A node computes all destinations at once; Dijkstra finishes one node per step.])),
)

#let bf(f) = { let (v, n, on) = f
  tab((50pt, 42pt, 1fr, 72pt), size: 9.6pt, [*Neighbor*], [*Link*], [*Its cost to z*], [*Sum*],
  [v], [2], [5], [#v([2 + 5 = 7], w: 52pt)], [x], [1], [3], [#v([1 + 3 = 4], w: 52pt)], [w], [5], [3], [#v([5 + 3 = 8], w: 52pt)],
  table.cell(colspan: 4)[#n(1) #h(2pt) D#sub[u]\(z) = #v([4], w: 22pt) #n(2) #h(10pt) next hop #v([x], w: 22pt) #n(3)]) }
#let b(x) = (x, true)
#let dv(f, name, rows) = { let on = f.on; [#block(above: 0pt, below: 3pt, text(9.8pt, weight: "bold", fill: if on { blue } else { ink }, name))
  #tab((1.05fr, 1fr, 1fr, 1fr, 1fr, 1fr), size: 9.2pt, pad: 3.1pt, al: center + horizon, [*from*], [*A*], [*B*], [*C*], [*D*], [*E*], ..rows.enumerate().map(((i, r)) => (strong("ABCDE".at(i)), ..r.map(c => if not on and c != 0 { blank(30pt) } else if type(c) == array { val(c.at(0)) } else { [#c] }))).flatten())] }
#pg(5, "E", "Distance vector: equation and tables", "e5c", [Ex 5.4 Bellman-Ford once, Ex 5.3 vectors round by round],
ex("5.4", "Use the Bellman-Ford equation once", "Slide 5-16",
question[Node u has the neighbors v, x, w with $c_(u,v) = 2$, $c_(u,x) = 1$, $c_(u,w) = 5$. They advertise $D_v (z) = 5$, $D_x (z) = 3$, $D_w (z) = 3$. Find $D_u (z)$ and the next hop.],
pair(bf),
howto(cols: 3, [Add the cost of *your own link* to the advertised cost.], [Take the *smallest* sum.], [The neighbor with the smallest sum is the *next hop*.])),
ex("5.3", "Distance vector with synchronous updates", "Practice",
question[#grid(columns: (1fr, 180pt), column-gutter: 10pt, align: horizon, [In round 0 each node knows only itself and its direct neighbors. In round _k_ all nodes use their neighbors’ vectors of round _k_ − 1. Give the cost and the (next hop) for every round until nothing changes.], gr(90pt, N2, E2))],
block(above: 9pt, below: 0pt, grid(columns: (1fr, 1.1fr), column-gutter: 14pt, align: horizon,
  dv(B, "Draw this table for every round and fill it in", ((0, 1, 1, 1, 1), (1, 0, 1, 1, 1), (1, 1, 0, 1, 1), (1, 1, 1, 0, 1), (1, 1, 1, 1, 0))),
  howto(gap: 4pt, title: "How to fill one cell: A has neighbors B (7) and E (1)",
 [Round 1, A to C: via B 7 + 1 = *8*; via E 1 + ∞ = ∞. Write *8 (B)*.], [Round 2, A to C: via B 7 + 1 = 8; via E 1 + 4 = *5*. Write *5 (E)*.], [Round 3, A to B: via B 7 + 0 = 7; via E 1 + 5 = *6*. Write *6 (E)*.], [Use only values of the *previous* round. Stop after a round with no change.]))),
block(above: 8pt, below: 5pt, caption("Filled in. Blue, underlined = new in this round")),
grid(columns: (1fr, 1fr), column-gutter: 14pt, row-gutter: 7pt,
dv(V, "Round 0: neighbors only", ((0, "7 (B)", "∞", "∞", "1 (E)"), ("7 (A)", 0, "1 (C)", "∞", "8 (E)"), ("∞", "1 (B)", 0, "2 (D)", "∞"), ("∞", "∞", "2 (C)", 0, "2 (E)"), ("1 (A)", "8 (B)", "∞", "2 (D)", 0))),
dv(V, "Round 1", ((0, "7 (B)", b("8 (B)"), b("3 (E)"), "1 (E)"), ("7 (A)", 0, "1 (C)", b("3 (C)"), "8 (E)"), (b("8 (B)"), "1 (B)", 0, "2 (D)", b("4 (D)")), (b("3 (E)"), b("3 (C)"), "2 (C)", 0, "2 (E)"), ("1 (A)", "8 (B)", b("4 (D)"), "2 (D)", 0))),
dv(V, "Round 2", ((0, "7 (B)", b("5 (E)"), "3 (E)", "1 (E)"), ("7 (A)", 0, "1 (C)", "3 (C)", b("5 (C)")), (b("5 (D)"), "1 (B)", 0, "2 (D)", "4 (D)"), ("3 (E)", "3 (C)", "2 (C)", 0, "2 (E)"), ("1 (A)", b("5 (D)"), "4 (D)", "2 (D)", 0))),
dv(V, "Round 3 (round 4: no change, converged)", ((0, b("6 (E)"), "5 (E)", "3 (E)", "1 (E)"), (b("6 (C)"), 0, "1 (C)", "3 (C)", "5 (C)"), ("5 (D)", "1 (B)", 0, "2 (D)", "4 (D)"), ("3 (E)", "3 (C)", "2 (C)", 0, "2 (E)"), ("1 (A)", "5 (D)", "4 (D)", "2 (D)", 0)))),
),
)

// ---------- count to infinity ----------
#let cti(f) = { let (v, n, on) = f; let m(k, c, b) = [#if b != none { n(b) } message #k: #v([#c], w: 22pt)]
  sq(214pt, ((32, 44, "r", m(1, 6, 1), true), (50, 62, "l", m(2, 7, 2), true), (68, 80, "r", m(3, 8, 3), true), (86, 98, "l", m(4, 9, none), true),
   (134, 146, "l", m(44, 49, none), true), (152, 164, "r", m(45, 50, none), true), (170, 182, "l", m(46, 50, 4), true), (188, 200, "r", m(47, 51, 5), true)), xa: 92pt, xb: 140pt, w: 234pt, names: ("y", "z"), notes: ((116pt, 116, [⋮], center),)) }
#pg(5, "E", "Distance vector: link cost changes", "e5d", [good news and bad news, Ex 5.5 count-to-infinity],
topic("What happens when a link cost changes?", "Slide 5-25 · Book 5.2.2",
("How", [A node detects the local change, updates its own vector, and notifies its neighbors if the vector has changed.]),
("Two cases", [*Good news travels fast*: a cost *decrease* is known after a few messages. \ *Bad news travels slow*: after a cost *increase*, two nodes may use each other’s *old* estimate. This is a *routing loop*, and the costs grow step by step: the *count-to-infinity problem*.]),
("A repair", [*Poisoned reverse*: if z routes through y to x, then z tells y that its distance to x is ∞. So y does not route back through z. It does not solve loops with three or more nodes #bk("5.2.2").])),
ex("5.5", "Count-to-infinity", "Slide 5-25",
question[The costs are x–y 4, y–z 1, x–z 50. The network has converged. Then the cost of x–y becomes *60*. There is no poisoned reverse. y sends the first message. Fill in the cost to x in messages 1 to 4 and 44 to 47. What are the final costs and next hops of y and z?
 #v(4pt) #grid(columns: (140pt, 1fr), column-gutter: 14pt, align: horizon, image("figures/count-to-infinity.png", width: 100%), text(8.8pt, fill: grey)[Original topology, cropped: Kurose & Ross, 8e slide 5-51 (gaia.cs.umass.edu/kurose_ross/ppt.php); © 1996–2025 J. F. Kurose and K. W. Ross.])],
pair(cti),
howto(cols: 2, gap: 6pt,
 [*Before the change*: y reaches x directly (4), and z reaches x via y: 1 + 4 = 5. Now y has min(60, 1 + 5) = *6* via z. But z still uses y: this is a *loop*.],
 [z uses the new value of y: min(50, 1 + 6) = *7*.], [Each message adds 1: *8, 9, …*],
 [y says 50, so via y costs 1 + 50 = 51. The direct link costs *50*: z changes to it.], [y uses z: 1 + 50 = *51* < 60. Now the loop has ended.]),
answer[Messages 1 to 4: *6, 7, 8, 9*. Final: z to x = *50*, direct. y to x = *51*, next hop *z*.]),
)

// ---------- AS, OSPF ----------
#let asfig = canvas(126pt, w: 100%, {
  let AS(x, w, t) = { bx(x, 14pt, w, 84pt, [], fl: pale, st: (paint: blue, thickness: 1pt, dash: "dashed"), r: 14pt); at(x + w / 2, 110pt, text(fill: blue, weight: "bold", t), w: 80pt, size: 10pt) }
  AS(0pt, 120pt, "AS 1"); AS(158pt, 120pt, "AS 2"); AS(316pt, 119pt, "AS 3")
  let p = (a1: (28pt, 36pt), b1: (28pt, 78pt), c1: (96pt, 56pt), a2: (180pt, 56pt), b2: (218pt, 82pt), c2: (256pt, 56pt), a3: (338pt, 56pt), b3: (406pt, 36pt), c3: (406pt, 78pt))
  let L(a, b, s) = { let (u, v) = (p.at(a), p.at(b)); wire(u.at(0), u.at(1), v.at(0), v.at(1), s: s) }
  for (a, b) in (("a1", "b1"), ("a1", "c1"), ("b1", "c1"), ("a2", "b2"), ("b2", "c2"), ("a2", "c2"), ("a3", "b3"), ("a3", "c3"), ("b3", "c3")) { L(a, b, 1.1pt + ink) }
  L("c1", "a2", 2.6pt + blue); L("c2", "a3", 2.6pt + blue)
  for (k, t) in (("a1", "1a"), ("b1", "1b"), ("c1", "1c"), ("a2", "2a"), ("b2", "2b"), ("c2", "2c"), ("a3", "3a"), ("b3", "3b"), ("c3", "3c")) { router(p.at(k).at(0), p.at(k).at(1), t, r: 11pt) }
  at(139pt, 5pt, [*inter-AS* link], w: 90pt); arrow(139pt, 11pt, 139pt, 53pt, s: .8pt); at(62pt, 5pt, [intra-AS], w: 60pt); arrow(62pt, 11pt, 62pt, 43pt, s: .8pt)
})
#pg(5, "T", "Autonomous systems and OSPF", "ospf", [AS, intra-AS, inter-AS, gateway router, RIP, OSPF, areas, backbone],
topic("Why not one routing protocol for the whole Internet?", "Slides 5-27, 5-28 · Book 5.3",
("What, why", [*Scale*: billions of destinations do not fit in one table, and the routing messages would swamp the links. *Administrative autonomy*: each network admin wants to control the routing in its own network.]),
("How", [Routers are grouped into *autonomous systems (AS)*, also called domains. *Intra-AS* routing: among routers *within the same AS*. *Inter-AS* routing: *among ASes*. A *gateway router* is at the edge of its AS and has a link to a router in another AS. It runs both kinds.]),
("Picture", asfig),
("Remember", [1c, 2a, 2c and 3a are gateway routers. For destinations *inside* the AS, intra-AS routing fills the forwarding table. For *external* destinations, inter-AS and intra-AS routing do it together.])),
topic("Why are intra-AS and inter-AS routing different?", "Slide 5-38 · Book 5.4.6",
("Compare", tab((76pt, 1fr, 1fr), [], [*Intra-AS*], [*Inter-AS*],
  [*Policy*], [single admin, so policy is less of an issue], [admin wants control over *who routes through its network*],
  [*Scale*], [only the routes of one AS], [hierarchical routing saves table size and update traffic],
  [*Performance*], [can focus on performance], [policy dominates over performance]))),
topic("Intra-AS protocols", "Slides 5-29, 5-30 · Book 5.3",
("RIP, EIGRP", [*RIP*: classic distance vector; vectors are exchanged every 30 seconds; no longer widely used. *EIGRP*: also based on distance vector.]),
("OSPF", [*Open Shortest Path First*: classic *link state*. Each router *floods* link-state advertisements to all other routers in the AS, *directly over IP* (no TCP or UDP). Then each router has the full topology and uses *Dijkstra’s algorithm*. All OSPF messages are *authenticated*.]),
("Hierarchy", [Two levels: *local areas* and one *backbone*. Link-state advertisements are flooded only in the area or in the backbone. *Area border routers* “summarize” the distances to destinations in their own area and advertise them in the backbone. *Boundary routers* connect to other ASes.])),
)

// ---------- BGP ----------
#let bgpfig = canvas(124pt, w: 100%, {
  let AS(x, w, t) = { bx(x, 26pt, w, 78pt, [], fl: pale, st: (paint: blue, thickness: 1pt, dash: "dashed"), r: 14pt); at(x + w / 2, 114pt, text(fill: blue, weight: "bold", t), w: 80pt, size: 10pt) }
  AS(0pt, 100pt, "AS 1"); AS(160pt, 120pt, "AS 2"); AS(340pt, 95pt, "AS 3")
  wire(412pt, 65pt, 412pt, 65pt); wire(25pt, 80pt, 80pt, 50pt); wire(180pt, 50pt, 220pt, 86pt); wire(220pt, 86pt, 260pt, 50pt); wire(180pt, 50pt, 260pt, 50pt); wire(80pt, 50pt, 180pt, 50pt); wire(260pt, 50pt, 360pt, 50pt); wire(360pt, 50pt, 398pt, 82pt)
  for (x, y, t) in ((25pt, 80pt, "1a"), (80pt, 50pt, "1c"), (180pt, 50pt, "2a"), (220pt, 86pt, "2d"), (260pt, 50pt, "2c"), (360pt, 50pt, "3a")) { router(x, y, t, r: 11pt) }
  bx(386pt, 72pt, 40pt, 20pt, [net *X*])
  arrow(345pt, 36pt, 276pt, 36pt, c: blue, s: 1.6pt); at(310pt, 24pt, text(fill: blue)[*AS3, X*], w: 60pt, size: 9.6pt); at(310pt, 62pt, [eBGP], w: 40pt)
  arrow(165pt, 36pt, 96pt, 36pt, c: blue, s: 1.6pt); at(130pt, 24pt, text(fill: blue)[*AS2, AS3, X*], w: 80pt, size: 9.6pt); at(130pt, 62pt, [eBGP], w: 40pt)
  at(220pt, 60pt, [iBGP], w: 40pt)
})
#let sel(f) = { let (v, n, on) = f
  tab((28pt, 34pt, 1fr, 34pt, 68pt), size: 9.2pt, pad: 3.6pt, [*Exit*], [*Pref.*], [*ASes in path*], [*Cost*], [*Result*],
  [A], [90], v([1], w: 20pt), [2], [#v([out], w: 44pt) #n(1)], [B], [120], [#v([3], w: 20pt) #n(2)], [8], [#v([out], w: 44pt) #n(3)], [C], [120], v([3], w: 20pt), [4], [#v([chosen], w: 44pt) #n(3)]) }
#pg(5, "T", "BGP: routing among ASes", "bgp", [eBGP, iBGP, AS-PATH, NEXT-HOP, policy, hot potato routing, route selection, Ex 5.6],
topic("BGP: Border Gateway Protocol", "Slides 5-31 to 5-35 · Book 5.4",
("What, why", [BGP is the *de facto inter-domain routing protocol*, the “glue that holds the Internet together”. A network tells the rest of the Internet: “I am here, here is who I can reach, and how.”]),
("Picture", bgpfig),
("How", [AS 3 advertises to AS 2 the path “AS3, X”: it *promises* to forward datagrams towards X. AS 2 adds itself and advertises “AS2, AS3, X” to AS 1. So BGP is a *path vector* protocol.]),
("Two parts", [*eBGP*: obtain reachability information from *neighboring ASes*. *iBGP*: propagate it to *all routers inside* the AS. Gateway routers run both.]),
("Route", [A route = *prefix + attributes*. *AS-PATH*: list of ASes through which the advertisement has passed. *NEXT-HOP*: the router where the path to the next-hop AS begins.]),
("Messages", [over a semi-permanent *TCP* connection: *OPEN* (opens, authenticates), *UPDATE* (new path, or withdraws an old one), *KEEPALIVE*, *NOTIFICATION* (errors; closes).])),
topic("How does BGP choose a route?", "Slides 5-36, 5-37 · Book 5.4.3, 5.4.5",
("Rules", [Compare in this order. Use the next rule only if there is a tie: \ *1.* highest *local preference* (a policy decision) #h(4pt) *2.* shortest *AS-PATH* #h(4pt) *3.* closest NEXT-HOP router: *hot potato routing* = least cost *inside* the own AS #h(4pt) *4.* additional criteria.]),
("Policy", [An ISP routes only traffic to or from its *customers*. Example: customer x is connected to providers B and C. x does not want to carry traffic from B to C, so *x does not advertise to B a route to C*.])),
ex("5.6", "Which exit does BGP choose?", "Practice; slides 5-36, 5-37",
question[Three exit routers know a route to the same prefix. A: local preference 90, path AS3, internal cost 2. B: preference 120, path AS2 AS4 AS3, cost 8. C: preference 120, path AS5 AS4 AS3, cost 4. Which exit is chosen, and by which rule?],
pair(sel),
howto(cols: 3, gap: 5pt, [Highest preference: 120. A is out, even with the shortest path.], [B and C: 3 ASes each. Tie, go to rule 3.], [Hot potato: 4 < 8, so C.]),
answer[Exit *C*, by rule 3 (hot potato routing).]),
)

// ---------- ICMP ----------
#let trc(f) = { let (v, n, on) = f; canvas(148pt, w: 234pt, {
  let xs = (16pt, 60pt, 100pt, 140pt, 186pt)
  wire(16pt, 14pt, 186pt, 14pt); host(16pt, 14pt, "src", w: 28pt); for (x, t) in ((60pt, "R1"), (100pt, "R2"), (140pt, "R3")) { router(x, 14pt, t, r: 10pt) }; host(186pt, 14pt, "dest", w: 30pt)
  for (x) in xs { place(line(start: (x, 27pt), end: (x, 146pt), stroke: (paint: grey, thickness: .6pt, dash: "dotted"))) }
  for (i, (t, c)) in ((11, 0), (11, 0), (11, 0), (3, 3)).enumerate() { let y = 44pt + i * 27pt; let x = xs.at(i + 1)
    arrow(16pt, y, x, y); at(38pt, y - 8pt, [TTL #(i + 1)], w: 40pt, size: 8.4pt); arrow(x, y + 10pt, 16pt, y + 10pt, s: 1.1pt, c: blue)
    place(dx: x + 5pt, dy: y, text(8.8pt)[#v([#t], w: 18pt), #v([#c], w: 14pt)#if on and i in (0, 3) [ #badge(if i == 0 { 1 } else { 2 })]]) }
  at(210pt, 34pt, [type, code], w: 52pt, size: 8.4pt)
}) }
#pg(5, "T", "ICMP, ping and traceroute", "icmp", [ICMP types and codes, ping, traceroute, Ex 5.7],
topic("ICMP: Internet Control Message Protocol", "Slide 5-39 · Book 5.6",
("What, why", [Hosts and routers use ICMP to communicate *network-level information*: *error reporting* (unreachable host, network, port, protocol) and *echo request/reply* (used by ping).]),
("How", [ICMP messages are carried *in IP datagrams*. A message has a *type*, a *code*, and the first 8 bytes of the datagram that caused the error.]),
("Types", tab((64pt, 1fr, 64pt, 1fr), [*Type, code*], [*Meaning*], [*Type, code*], [*Meaning*],
  [*0, 0*], [echo reply (ping)], [*3, 3*], [dest. *port* unreachable], [*8, 0*], [echo request (ping)], [*3, 2*], [dest. protocol unreachable],
  [*11, 0*], [*TTL expired*], [*3, 1*], [dest. host unreachable], [*12, 0*], [bad IP header], [*3, 0*], [dest. network unreachable])),
("ping", [The source sends an echo request (8, 0). The destination answers with an echo reply (0, 0). The source measures the RTT.])),
topic("How does traceroute work?", "Slide 5-39 · Book 5.6",
("What, why", [It finds the *routers on the path* to a destination and the RTT to each one.]),
("How", [
 + The source sends sets of *UDP segments* (3 probes each) to a port that nobody uses. The 1st set has *TTL = 1*, the 2nd set has TTL = 2, and so on.
 + Every router decrements the TTL. The datagram of the _n_-th set reaches the _n_-th router with the last TTL. This router *discards* it and returns *TTL expired* (type 11, code 0).
 + The message contains the address of the router. The source *records the RTT*.
 + *Stop*: a UDP segment reaches the destination, which returns *port unreachable* (type 3, code 3).])),
ex("5.7", "Traceroute over three routers", "Slide 5-39; numbers adapted",
question[A traceroute goes over three routers to a reachable host; nobody uses the UDP port. Fill in the ICMP type and code for TTL 1 to 4. When does it stop? How many probes are sent?],
pair(trc),
howto(cols: 2, gap: 6pt, [TTL 1, 2, 3 end at router 1, 2, 3: *TTL expired*, type *11*, code *0*.], [TTL 4 reaches the destination, but no program uses the port: *port unreachable*, type *3*, code *3*.]),
answer[It stops after the set with TTL = 4. 4 sets × 3 probes = *12 probes*.]),
)
