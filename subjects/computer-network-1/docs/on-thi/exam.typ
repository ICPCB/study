// Shared layout for the Exam Guide and the Quick Reference.
#let ink = rgb("#16202b")
#let blue = rgb("#1d4f91")
#let pale = rgb("#e8eff8")
#let grey = luma(90)
#let rule = luma(185)
#let chapters = ("Introduction", "Application layer", "Transport layer", "Network layer: data plane", "Network layer: control plane", "Link layer and LANs")

#let setup(size: 11pt, body) = {
  set text(font: "Arial", size: size, fill: ink, lang: "en", hyphenate: false)
  set par(leading: .62em, spacing: 7pt)
  set list(indent: 0pt, body-indent: 6pt, spacing: 7pt, marker: text(fill: blue)[•])
  set enum(indent: 0pt, body-indent: 6pt, spacing: 7pt, numbering: n => text(fill: blue, weight: "bold")[#n.])
  show math.equation: set text(font: "New Computer Modern Math", size: size + 1pt)
  show raw: set text(font: "Menlo", size: size - 1.4pt)
  body
}

// Source marks inside the text.
#let sl(t) = box(text(8.6pt, fill: grey)[[Slide #t]])
#let bk(t) = box(text(8.6pt, fill: grey)[[Book #t]])

// Display formula on its own line, with clear space around it.
#let eq(gap: 9pt, body) = block(above: gap, below: gap, breakable: false, inset: (left: 12pt), {
  set align(left)
  show math.equation.where(block: true): set block(spacing: 0pt)
  body
})
// The light formula box of a topic. Second argument: meaning of the symbols.
#let fbox(body, ..sym) = block(width: 100%, above: 7pt, below: 7pt, breakable: false, fill: pale, inset: (x: 11pt, y: 8.5pt), {
  set align(left)
  show math.equation.where(block: true): set block(spacing: 0pt)
  if sym.pos().len() == 0 { body } else { grid(columns: (auto, 1fr), column-gutter: 24pt, align: horizon, body, { set text(10.2pt); sym.pos().first() }) }
})

#let lab(t) = text(10pt, weight: "bold", fill: blue, t)
#let tab(cols, size: 10.2pt, pad: 4.2pt, al: left + horizon, ..cells) = block(width: 100%, above: 0pt, below: 0pt, breakable: false, {
  set text(size)
  set par(leading: .5em, spacing: 4pt)
  table(columns: cols, align: al, inset: (x: 4.5pt, y: pad),
    stroke: (_, y) => (bottom: if y == 0 { .9pt + blue } else { .4pt + rule }), ..cells)
})

// Topic = heading, sources at the right, then labelled rows.
#let heading-line(title, src) = block(width: 100%, above: 0pt, below: 8pt, sticky: true, stroke: (bottom: .5pt + rule), inset: (bottom: 4.5pt), grid(columns: (1fr, auto), align: bottom, column-gutter: 8pt, text(14pt, weight: "bold", fill: blue, title), text(8.8pt, fill: grey, src)))
#let parts(gap: 9pt, ..rows) = grid(columns: (60pt, 1fr), column-gutter: 8pt, row-gutter: gap, ..rows.pos().map(((l, c)) => (lab(l), c)).flatten())
#let topic(title, src, ..rows, gap: 9pt) = block(width: 100%, above: 0pt, below: 0pt, { heading-line(title, src); parts(gap: gap, ..rows) })

// Exercise = question box, labelled steps, answer box.
#let subs(gap: 6.5pt, w: 19pt, ..xs) = grid(columns: (w, 1fr), row-gutter: gap, ..xs.pos().map(((l, c)) => (strong[(#l)], c)).flatten())
#let question(body) = block(width: 100%, above: 0pt, below: 10pt, fill: luma(243), inset: (x: 9pt, y: 8.5pt),
  grid(columns: (51pt, 1fr), column-gutter: 8pt, lab("Question"), body))
#let answer(body) = block(width: 100%, breakable: false, above: 10pt, below: 0pt, stroke: 1.2pt + blue, inset: (x: 9pt, y: 7.5pt),
  grid(columns: (51pt, 1fr), column-gutter: 8pt, lab("Answer"), body))
#let sol(gap: 9.5pt, ..r) = block(inset: (x: 9pt), width: 100%, above: 0pt, below: 0pt, grid(columns: (51pt, 1fr), column-gutter: 8pt, row-gutter: gap, ..r.pos().map(((l, c)) => (lab(l), c)).flatten()))
#let care(body) = block(above: 9pt, below: 0pt, inset: (x: 9pt), width: 100%)[*Be careful.* #body]
#let more(title: "Other numbers.", body) = block(above: 9pt, below: 0pt, inset: (x: 9pt), width: 100%)[#text(weight: "bold", title) #body]
#let exlab(id) = label("ex-" + id)
#let exhead(id, title, src, cont: false) = [#block(width: 100%, above: 0pt, below: 8.5pt, sticky: true, grid(columns: (1fr, auto), align: bottom, column-gutter: 8pt,
  text(14pt, weight: "bold", fill: blue)[Exercise #id #h(5pt) #title #if cont [(continued)]], text(8.8pt, fill: grey, src)))#if not cont [#metadata((id, title))#exlab(id)]]
#let ex(id, title, src, cont: false, ..body) = block(width: 100%, above: 0pt, below: 0pt, { exhead(id, title, src, cont: cont); body.pos().join() })
#let see(id) = context { let r = query(exlab(id)); if r.len() == 0 [Ex #id, p. ??] else { box(link(r.first().location())[Ex #id, p. #r.first().location().page()]) } }
#let pref(key) = context { let r = query(label("p-" + key)); if r.len() == 0 [p. ??] else { link(r.first().location())[p. #r.first().location().page()] } }

#let sideways(a, b, cols: (1fr, 1fr), gut: 16pt) = grid(columns: cols, column-gutter: gut, a, b)

// One printed page. Space left over goes between the items, never more than `most`.
#let pagehead(kind, chapter, title) = block(width: 100%, above: 0pt, below: 0pt, stroke: (bottom: 1.4pt + blue), inset: (bottom: 5pt),
  grid(columns: (1fr, auto), align: bottom,
    [#text(9.5pt, fill: grey)[#kind · Chapter #chapter, #chapters.at(chapter - 1)] #v(-1pt) #text(19pt, weight: "bold", title)],
    text(26pt, weight: "bold", fill: blue, context str(here().page()))))
#let pg(chapter, kind, title, key, words, most: 30pt, ..items) = {
  pagebreak(weak: true)
  let items = items.pos(); for i in items { assert(type(i) == content, message: key + repr(type(i)) + repr(i).slice(0, 80)) }
  [#metadata((chapter: chapter, kind: kind, title: title, key: key, words: words))<page>#metadata(key)#label("p-" + key)]
  let head = pagehead(if kind == "T" { "Theory" } else { "Exercises" }, chapter, title)
  head
  layout(size => {
    let hs = items.map(i => measure(block(width: size.width, i)).height)
    let free = size.height - measure(block(width: size.width, head)).height - 1pt - hs.sum()
    let gap = if items.len() == 0 { 0pt } else { calc.min(most, calc.max(11pt, (free - 1pt) / items.len())) }
    [#metadata((key: key, free: (free / 1pt), n: items.len()))<fill>]
    for i in items { v(gap, weak: false); block(width: 100%, above: 0pt, below: 0pt, i) }
  })
}

// ---------- drawings ----------
// Graph: nodes (x, y, name), edges (i, j, label). Directly drawn lines with a white label.
#let net(nodes, edges, h, nw: 22pt, w: none, size: 10pt, tone: ()) = block(width: if w == none { 100% } else { w }, height: h, above: 6pt, below: 6pt, breakable: false, {
  let P(i) = (nodes.at(i).at(0) * 1pt, nodes.at(i).at(1) * 1pt)
  for (n, e) in edges.enumerate() { let (a, b) = (P(e.at(0)), P(e.at(1))); place(line(start: a, end: b, stroke: if n in tone { 2.6pt + blue } else { 1.1pt + ink })) }
  for e in edges { let (a, b) = (P(e.at(0)), P(e.at(1))); let t = e.at(2); if t != "" {
    let f = if e.len() > 3 { e.at(3) } else { .5 }
    place(dx: a.at(0) + (b.at(0) - a.at(0)) * f - 30pt, dy: a.at(1) + (b.at(1) - a.at(1)) * f - 7pt, box(width: 60pt, height: 14pt, align(center + horizon, box(fill: white, inset: (x: 3pt, y: 1.5pt), text(size, weight: "bold", t))))) } }
  for n in nodes { let w = if n.len() > 3 { n.at(3) * 1pt } else { nw }; place(dx: n.at(0) * 1pt - w / 2, dy: n.at(1) * 1pt - 11pt, box(width: w, height: 22pt, radius: 11pt, fill: pale, stroke: 1pt + blue, align(center + horizon, text(size, weight: "bold", n.at(2))))) }
})

// Time diagram between two hosts: arrows (y1, y2, "r" | "l", label, label position 0-1, arrives?)
#let tl(h, arrows, left: (), right: (), xa: 150, xb: 330, names: ("Host A", "Host B"), size: 9.4pt, rw: 170pt) = block(width: 100%, height: h * 1pt, above: 6pt, below: 6pt, breakable: false, {
  for (x, n) in ((xa, names.at(0)), (xb, names.at(1))) {
    place(dx: x * 1pt - 45pt, dy: 0pt, box(width: 90pt, align(center, text(9.8pt, weight: "bold", n))))
    place(line(start: (x * 1pt, 13pt), end: (x * 1pt, h * 1pt), stroke: 1pt + ink))
  }
  for (y1, y2, d, t, f, ok) in arrows {
    let (a, b) = if d == "r" { (xa, xb) } else { (xb, xa) }
    let (e, g) = if ok { (b, y2) } else { (a + (b - a) * .55, y1 + (y2 - y1) * .55) }
    place(line(start: (a * 1pt, y1 * 1pt), end: (e * 1pt, g * 1pt), stroke: 1.1pt + blue))
    if ok {
      let s = if d == "r" { -1 } else { 1 }
      place(polygon(fill: blue, (e * 1pt, g * 1pt), ((e + s * 7) * 1pt, (g - 4.4) * 1pt), ((e + s * 7) * 1pt, (g + 1.6) * 1pt)))
    } else { place(dx: e * 1pt - 4pt, dy: g * 1pt - 7pt, text(13pt, weight: "bold", fill: ink)[✕]) }
    let mx = a + (b - a) * f
    let my = y1 + (y2 - y1) * f
    place(dx: mx * 1pt - 80pt, dy: my * 1pt - 6.5pt, box(width: 160pt, align(center, box(fill: white, inset: (x: 3pt, y: 1.5pt), text(size, t)))))
  }
  for (y, t) in left { place(dx: 0pt, dy: y * 1pt - 5pt, box(width: xa * 1pt - 8pt, align(std.right, text(size, t)))) }
  for (y, t) in right { place(dx: xb * 1pt + 8pt, dy: y * 1pt - 5pt, box(width: rw, text(size, t))) }
})
// Packet drawing: fields (width in fr, text, filled?)
#let fields(..f, h: 21pt, size: 9.6pt) = block(width: 100%, above: 5pt, below: 5pt, breakable: false, grid(columns: f.pos().map(x => x.at(0) * 1fr), stroke: .8pt + blue,
  ..f.pos().map(x => grid.cell(fill: if x.len() > 2 and x.at(2) { pale } else { white }, inset: (x: 3pt, y: 4pt), align(center + horizon, text(size, x.at(1)))))))
#let credit(t) = block(above: 4pt, below: 4pt, text(8.6pt, fill: grey, t))

// ---------- figures: one visual language ----------
// Two states of a figure: B = as given (blank fields), V = filled in (accent colour, bold, underlined, numbered).
#let badge(k) = box(width: 12.4pt, height: 12.4pt, baseline: 2.6pt, radius: 6.2pt, fill: blue, align(center + horizon, text(8.4pt, weight: "bold", fill: white, str(k))))
#let val(x) = text(fill: blue, weight: "bold", underline(offset: 2pt, stroke: .7pt + blue, x))
#let blank(w) = box(width: w, height: 11.5pt, baseline: 2.4pt, fill: white, stroke: .8pt + ink)
#let B = (v: (x, w: 26pt) => blank(w), n: k => none, on: false)
#let V = (v: (x, w: 26pt) => val(x), n: k => badge(k), on: true)
#let caption(t) = block(above: 0pt, below: 5pt, text(9.6pt, weight: "bold", fill: grey, t))
#let pair(fn, cols: (1fr, 1fr), gut: 14pt, caps: ("Fill in the empty boxes", "Filled in: you write the blue, underlined parts")) = block(width: 100%, above: 10pt, below: 11pt, breakable: false, grid(columns: cols, column-gutter: gut, stroke: (x, _) => if x == 1 { (left: .6pt + rule) }, inset: (x, _) => if x == 1 { (left: 10pt) } else { 0pt },
  { caption(caps.at(0)); fn(B) }, { caption(caps.at(1)); fn(V) }))
#let howto(gap: 7.5pt, cols: 1, start: 1, title: "How to fill it", ..xs) = block(width: 100%, above: 11pt, below: 7pt, {
  block(above: 0pt, below: 6pt, lab(title))
  let it = xs.pos().enumerate(start: start).map(((i, x)) => grid(columns: (18pt, 1fr), align: top, badge(i), x))
  if cols == 1 { stack(spacing: gap, ..it) } else { let m = calc.ceil(it.len() / cols); grid(columns: cols * (1fr,), column-gutter: 14pt, ..range(cols).map(c => stack(spacing: gap, ..it.slice(c * m, calc.min(it.len(), (c + 1) * m))))) }
})
// Device symbols, centre (x, y): host = screen on a stand, router = circle, switch = box with two arrows.
#let host(x, y, t, w: 30pt) = {
  place(dx: x - w / 2, dy: y - 10pt, box(width: w, height: 17pt, radius: 1.5pt, fill: white, stroke: 1.1pt + ink, align(center + horizon, text(9.6pt, weight: "bold", t))))
  place(line(start: (x, y + 7pt), end: (x, y + 10pt), stroke: 1.1pt + ink)); place(line(start: (x - 7pt, y + 10pt), end: (x + 7pt, y + 10pt), stroke: 1.4pt + ink))
}
#let router(x, y, t, r: 11pt) = place(dx: x - r, dy: y - r, circle(radius: r, fill: pale, stroke: 1.3pt + blue, inset: 0pt, align(center + horizon, text(9.6pt, weight: "bold", t))))
#let switch(x, y, t, w: 34pt) = place(dx: x - w / 2, dy: y - 9pt, box(width: w, height: 18pt, fill: luma(225), stroke: 1.1pt + ink, align(center + horizon, text(9.2pt, weight: "bold", t))))
#let wire(x1, y1, x2, y2, s: 1.1pt + ink) = place(line(start: (x1, y1), end: (x2, y2), stroke: s))
#let at(x, y, t, w: 60pt, al: center, size: 9.2pt) = place(dx: if al == center { x - w / 2 } else if al == right { x - w } else { x }, dy: y - 5.5pt, box(width: w, align(al, text(size, t))))
#let arrow(x1, y1, x2, y2, ok: true, s: 1.1pt, c: ink) = {
  let (x1, y1, x2, y2) = (x1, y1, x2, y2).map(u => u / 1pt)
  let (e, g) = if ok { (x2, y2) } else { (x1 + (x2 - x1) * .6, y1 + (y2 - y1) * .6) }
  place(line(start: (x1 * 1pt, y1 * 1pt), end: (e * 1pt, g * 1pt), stroke: (paint: c, thickness: s, dash: if ok { none } else { (4pt, 3pt) })))
  if ok {
    let l = calc.sqrt(calc.pow(x2 - x1, 2) + calc.pow(y2 - y1, 2)); let (u, w) = ((x2 - x1) / l, (y2 - y1) / l)
    place(polygon(fill: c, (x2 * 1pt, y2 * 1pt), ((x2 - 7 * u + 3 * w) * 1pt, (y2 - 7 * w - 3 * u) * 1pt), ((x2 - 7 * u - 3 * w) * 1pt, (y2 - 7 * w + 3 * u) * 1pt)))
  } else { place(dx: e * 1pt - 5pt, dy: g * 1pt - 7pt, text(14pt, weight: "bold", fill: ink)[✕]) }
}
#let canvas(h, body, w: 100%) = block(width: w, height: h, above: 5pt, below: 5pt, breakable: false, body)
// Sequence diagram, time runs downward. ev = (y1, y2, "r"|"l", label at the sender, ok). Labels stand outside the two time lines.
#let sq(h, ev, xa: 84pt, xb: 158pt, w: 243pt, names: ("A", "B"), notes: (), size: 8.9pt, top: 24pt) = canvas(h, w: w, {
  host(xa, 10pt, names.at(0), w: calc.max(30pt, 6.5pt * names.at(0).len() + 6pt)); host(xb, 10pt, names.at(1), w: calc.max(30pt, 6.5pt * names.at(1).len() + 6pt))
  wire(xa, top, xa, h); wire(xb, top, xb, h)
  for (y1, y2, d, t, ok) in ev {
    let (a, b) = if d == "r" { (xa, xb) } else { (xb, xa) }
    arrow(a, y1 * 1pt, b, y2 * 1pt, ok: ok)
    if t != none { if d == "r" { place(dx: 0pt, dy: y1 * 1pt - 6pt, box(width: xa - 5pt, align(right, { set par(leading: .4em); text(size, t) }))) } else { place(dx: xb + 5pt, dy: y1 * 1pt - 6pt, box(width: w - xb - 5pt, { set par(leading: .4em); text(size, t) })) } }
  }
  for (x, y, t, al) in notes { at(x, y * 1pt, t, w: 110pt, al: al, size: size) }
})

// Wide formula: symbols below it instead of beside it.
#let fboxv(f, symbols) = block(width: 100%, above: 0pt, below: 0pt, fill: pale, inset: (x: 12pt, y: 9pt), { f; v(8pt); set text(10.2pt); symbols })
