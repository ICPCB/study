#import "exam.typ": *
#let chead(t, k) = grid(columns: (1fr, auto), align: bottom, [#text(9.5pt, fill: grey)[Computer Network 1 · Exam Guide] #v(-1pt) #text(19pt, weight: "bold", t)], text(26pt, weight: "bold", fill: blue, str(k)))
#let hb(t, k) = block(width: 100%, above: 0pt, below: 12pt, stroke: (bottom: 1.4pt + blue), inset: (bottom: 5pt), chead(t, k))
#hb("How to read this Guide", 1)
#topic("Where does each statement come from?", "",
 ("Slide 3-45", [The lecturer’s slides, chapter 3, page 45 of the PDF file. *Definitions and bold keywords use the wording of the slides.* 3c = the extra file “TCP Congestion Control”. 4a = “Data Plane”, 4b = “IP Addressing”.]),
 ("Book 3.5.4", [Kurose and Ross, _Computer Networking: A Top-Down Approach_, 8th edition, section 3.5.4. The book explains *why* and *how*.]),
 ("†", [In neither of them: a general fact or a rule derived here. If you need a definition, use the slide wording first.]),
 ("Exercises", [*Course* = from the slides or homework. *Adapted* = course exercise with other numbers or an added question. *Practice* = written for this Guide. None of them is a real exam question.]))
#v(16pt)
#topic("How do the figures work?", "",
 ("Two states", [Left: the figure with empty boxes, as a question could give it. Right: the same figure, filled in. #val("Blue, bold and underlined") = what *you* write.]),
 ("Numbers", [#badge(1) #badge(2) #badge(3) = the order in which you fill the boxes. The list “How to fill it” explains each number.]),
 ("Arrows", [#v(-2pt) #canvas(38pt, { arrow(0pt, 8pt, 90pt, 8pt); at(100pt, 8pt, [delivered], al: left, size: 10.2pt); arrow(210pt, 8pt, 320pt, 8pt, ok: false); at(292pt, 8pt, [lost], al: left, size: 10.2pt); at(0pt, 29pt, [In a time diagram, time runs *downward*.], w: 300pt, al: left, size: 11pt) })]),
 ("Devices", [#v(-2pt) #canvas(24pt, { host(22pt, 13pt, "A"); at(44pt, 13pt, [host or server], w: 90pt, al: left, size: 10.2pt); router(162pt, 13pt, "R"); at(181pt, 13pt, [router], al: left, size: 10.2pt); switch(268pt, 13pt, "S1"); at(292pt, 13pt, [switch], al: left, size: 10.2pt) })]),
 ("Remember", [The layouts follow the slides and the course exercises. The paper in the exam can look different. The *method* stays the same.]))
#v(16pt)
#topic("How do I use it in the exam?", "",
 ("1. Calculate", [Open the *Quick Reference*. Find the words of the question. It gives the formula, a small example and the page in this Guide.]),
 ("2. Draw", [For TCP diagrams, IP plans, Dijkstra or CRC open the exercise page. Copy the *form* of the filled figure, then use your own numbers.]),
 ("3. Explain", [For “what is” and “why” questions find the keyword in the contents on the next two pages.]),
 ("Time", [90 minutes, 100 points: 30 points multiple choice, 70 points written. So about *27 minutes* for multiple choice and *63 minutes* for the written part, if you follow the points.]))
#pagebreak()
#let toc(chs) = context {
  for c in chs {
    block(width: 100%, above: 10pt, below: 4pt, sticky: true, stroke: (bottom: 1.1pt + blue), inset: (bottom: 3.5pt), text(12.2pt, weight: "bold", fill: blue)[Chapter #c · #chapters.at(c - 1)])
    set par(leading: .42em)
    table(columns: (199pt, 1fr, 20pt), align: (left + horizon, left + horizon, right + horizon), inset: (x: 0pt, y: 2.8pt), column-gutter: 5pt, stroke: (x: none, top: none, bottom: .35pt + rule),
      ..query(<page>).filter(m => m.value.chapter == c).map(m => {
        (text(9.6pt, weight: "bold", link(m.location(), m.value.title)), text(8.6pt, m.value.words), text(11pt, weight: "bold", fill: blue, str(m.location().page())))
      }).flatten())
  }
}
#hb("Contents: chapters 1 to 3", 2)
#toc((1, 2, 3))
#pagebreak()
#hb("Contents: chapters 4 to 6", 3)
#toc((4, 5, 6))
