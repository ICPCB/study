#import "exam.typ": *

#pg(2, "T", "How network applications work", "apps", [client-server, P2P, process, socket, port, TCP and UDP services, TLS],
topic("Two application architectures", "Slides 2-3, 2-4 · Book 2.1.1",
("What, why", [You write programs only for *end systems*. Network-core devices do not run user applications.]),
("Compare", tab((1fr, 1fr), [*Client-server*], [*Peer-to-peer (P2P)*],
  [*Server*: *always-on* host with a *permanent IP address*, often in a *data center*, for scaling], [*No always-on server*. Arbitrary end systems communicate *directly*],
  [*Clients*: may be *intermittently connected* and have *dynamic IP addresses*. They do *not* communicate directly with each other], [*Peers* request service from other peers and provide service in return. They change IP addresses],
  [Examples: HTTP, FTP], [*Self-scalability*: new peers bring new demand *and* new capacity. But *complex management*. Example: BitTorrent]))),
topic("Process, socket and address", "Slides 2-4, 2-5 · Book 2.1.2",
("Keywords", [
  - *Process*: a program running within a host. It exchanges *messages* with processes in other hosts.
  - *Client process*: the process that *initiates* communication. *Server process*: the process that *waits to be contacted*.
  - *Socket*: the “door” of a process. The process sends messages into its socket and receives messages from it. The app developer controls the app side of the door, the operating system the transport side.
  - *Address of a process* = *IP address* (which host?) + *port number* (which process on this host?).]),
("Example", [Send an HTTP message to a Web server: IP address 128.119.245.12, port *80*. A mail server uses port *25*.])),
topic("What does an app need from the transport layer?", "Slides 2-6, 2-7 · Book 2.1.3",
("What, why", [Different apps need different services. ]),
("Keywords", tab((92pt, 1fr, 1fr), [*Service*], [*Strict apps*], [*Tolerant apps*],
  [*Data integrity*], [file transfer, e-mail, Web: *no loss*], [audio, video, games: *loss-tolerant*],
  [*Timing*], [Internet telephony, games: *low delay*], [file transfer, e-mail, Web],
  [*Throughput*], [multimedia: needs a *minimum* amount], [*elastic* apps use whatever they get],
  [*Security*], [encryption, data integrity], []))),
topic("Internet transport services: TCP, UDP and TLS", "Slides 2-7, 2-8 · Book 2.1.4",
("Compare", tab((1fr, 1fr), [*TCP service*], [*UDP service*],
  [*reliable transport*, *flow control*, *congestion control*, *connection-oriented* (setup required)], [*unreliable data transfer*; none of the TCP services, no connection setup],
  table.cell(colspan: 2)[Neither of them provides *timing*, a *minimum throughput* guarantee or *security*.],
  [Used by e-mail (SMTP), Web (HTTP), file transfer (FTP)], [Used by Internet telephony and games (UDP or TCP)])),
("TLS", [Normal TCP and UDP sockets have *no encryption*: passwords cross the Internet as clear text. *Transport Layer Security* (TLS) gives *encrypted TCP connections*, *data integrity* and *end-point authentication*. TLS is implemented in the *application layer*, on top of TCP.])),
)

#let timeline = canvas(118pt, {
  let (a, b) = (62pt, 144pt)
  host(a, 10pt, "Client", w: 42pt); host(b, 10pt, "Server", w: 42pt)
  wire(a, 24pt, a, 118pt); wire(b, 24pt, b, 118pt)
  arrow(a, 27pt, b, 40pt); arrow(b, 40pt, a, 53pt); arrow(a, 57pt, b, 70pt)
  place(polygon(fill: pale, stroke: 1pt + blue, (b, 70pt), (b, 94pt), (a, 112pt), (a, 88pt)))
  at(103pt, 91pt, strong[file])
  for (y1, y2, t) in ((27pt, 53pt, "1 RTT"), (57pt, 87pt, "1 RTT"), (89pt, 112pt, "L / R")) {
    wire(a - 8pt, y1, a - 8pt, y2, s: 1.1pt + blue)
    for y in (y1, y2) { wire(a - 11pt, y, a - 5pt, y, s: 1.1pt + blue) }
    at(a - 15pt, (y1 + y2) / 2, text(fill: blue, weight: "bold", t), al: right)
  }
})
#let cell(t, open: false, w: 20.5pt) = box(width: w, height: 18pt, fill: if open { white } else { pale }, stroke: .8pt + blue, align(center + horizon, text(8.6pt, weight: if open { "regular" } else { "bold" }, t)))
#let o = "o"
#let bar(..xs) = stack(dir: ltr, spacing: 1.5pt, ..xs.pos().map(x => if x == "o" { cell("TCP", open: true) } else { cell(x) }))

#pg(2, "T", "HTTP: how a browser gets a Web page", "http", [HTTP, stateless, RTT, non-persistent, persistent, parallel connections],
topic("What is HTTP?", "Slides 2-9, 2-10 · Book 2.2.1",
("What, why", [HTTP is the common language that lets any browser talk to any Web server.]),
("Keywords", [
  - *HTTP* = *hypertext transfer protocol*. It is the Web’s *application-layer* protocol.
  - *Client* (browser): *requests*, receives and displays Web objects.
  - *Server* (Web server): sends objects *in response to* requests. It uses *TCP, port 80*.
  - *Stateless*: the server maintains *no information about past client requests*.
  - *Web page* = one *base HTML file* + several *referenced objects*. Each object has a *URL* = host name + path name.])),
topic("How long does one object take?", "Slides 2-11, 2-12 · Book 2.2.2",
("What, why", [*RTT* (round-trip time) = time for a small packet to travel from client to server *and back*. The browser must open a TCP connection before it can send its request.]),
("How", grid(columns: (160pt, 1fr), column-gutter: 14pt, timeline, [
  + Open the *TCP connection*: the client asks and the server accepts. *1 RTT*
  + Send the *HTTP request* and get the first bytes of the *response*. *1 RTT*
  + Receive the rest of the file. This is the *file transmission time*. *_L_ / _R_*])),
("Formula", fbox($ "response time" = 2 times "RTT" + L / R $, [$L$ = file size in *bits* \ $R$ = link rate in bits per second (b/s)])),
("Example", [RTT = 50 ms, file = 1 Mb, rate = 10 Mb/s: #h(4pt) 2 × 50 + 100 = *200 ms*.])),
block[#topic("How long does a page with n objects take?", "Slides 2-11 to 2-13 · Book 2.2.2",
("What, why", [The browser must read the HTML file *first*: the URLs of the other objects are inside it.]),
("Keywords", [*Non-persistent* HTTP: at most *one object* per TCP connection, so 1 + _n_ connections. \ *Persistent* HTTP (HTTP/1.1): *multiple objects* over a *single* TCP connection.]),
("Example", [HTML file + *n = 5* images. Each box is *1 RTT*. “TCP” = open a connection, “H” = request and receive the HTML file, “1” = request and receive image 1.]))
#block(above: 8pt, below: 8pt, {
  set text(10.2pt)
  set par(leading: .45em, spacing: 4pt)
  table(columns: (1fr, 268pt, 112pt), align: left + horizon, inset: (x: 3pt, y: 3.8pt),
    stroke: (_, y) => (bottom: if y == 0 { .9pt + blue } else { .4pt + rule }),
    [*Type of HTTP*], [*What happens, from left to right*], [*Total RTTs*],
    [*Non-persistent* \ one object at a time], bar(o, "H", o, "1", o, "2", o, "3", o, "4", o, "5"), [$2(1 + n) = 12$],
    [*Non-persistent* † \ k = 3 at the same time], bar(o, "H", o, "1–3", o, "4–5"), [$2 + 2 ceil(n \/ k) = 6$],
    [*Persistent* \ one object at a time], bar(o, "H", "1", "2", "3", "4", "5"), [$2 + n = 7$],
    [*Persistent*, pipelined \ all requests at once], bar(o, "H", "1–5"), [$2 + 1 = 3$])
})
#parts(("Symbols", [$n$ = number of objects *without* the HTML file. $k$ = number of parallel connections. \ #box[$ceil(n\/k)$ = _n_ / _k_, rounded *up*.] Here 5 / 3 = 1.67, so 2 groups of images. \ File transmission time is ignored. If file sizes are given, add it.]))],
)

#let cg(f) = { let (v, n, on) = f
  sq(124pt, xa: 78pt, xb: 150pt, names: ("Cache", "Server"), (
   (30, 42, "r", [#n(1) GET \ #v([If-modified-since], w: 70pt)], true), (50, 62, "l", [#n(2) #v([304], w: 26pt) \ #v([no object], w: 52pt)], true),
   (84, 96, "r", [GET \ If-modified-since], true), (104, 116, "l", [#n(3) #v([200 OK], w: 40pt) \ + #v([object], w: 40pt)], true))) }
#let msg(rows) = block(width: 100%, stroke: .9pt + ink, above: 4pt, below: 4pt, grid(columns: (1fr, 118pt), ..rows.map(r => (grid.cell(inset: (x: 7pt, y: 3.6pt), stroke: (bottom: .4pt + rule), raw(r.at(0))), grid.cell(inset: (x: 5pt, y: 3.6pt), fill: pale, stroke: (bottom: .4pt + rule), text(9.6pt, r.at(1))))).flatten()))
#pg(2, "T", "HTTP messages and Conditional GET", "httpmsg", [request line, header lines, GET, POST, HEAD, PUT, 200, 301, 304, 400, 404, 505, If-modified-since],
topic("HTTP request message", "Slides 2-13, 2-14 · Book 2.2.3",
("What, why", [There are two types of HTTP messages: *request* and *response*. The *request line* contains method, URL and version. The *status line* contains version, code and phrase.]),
("Format", [#msg((("GET /index.html HTTP/1.1", [*request line*]), ("Host: www-net.cs.umass.edu", [*header lines*:]), ("Connection: keep-alive", [name: value]), (" ", [*blank line* = end]), ("(entity body)", [*body* (POST, PUT)]))) ]),
("Methods", tab((52pt, 1fr, 52pt, 1fr), [*Method*], [*Use*], [*Method*], [*Use*],
  [*GET*], [request an object; user data can follow “?” in the URL], [*HEAD*], [request the *headers only*],
  [*POST*], [send form input in the *entity body*], [*PUT*], [upload a file; it *replaces* the file at this URL]))),
topic("HTTP response message", "Slide 2-15 · Book 2.2.3",
("Format", msg((("HTTP/1.1 200 OK", [*status line*]), ("Last-Modified: Tue, 01 Mar 2016 …", [*header lines*]), ("Content-Length: 2651", []), (" ", [*blank line*]), ("data data data …", [*body* = the object])))),
("Codes", tab((118pt, 1fr, 112pt, 1fr), [*Code and phrase*], [*Meaning*], [*Code and phrase*], [*Meaning*],
  [*200* OK], [request succeeded; the object is in this message], [*400* Bad Request], [server did not understand the request],
  [*301* Moved Permanently], [the new URL is in the Location: header], [*404* Not Found], [document is not on this server],
  [*304* Not Modified], [the cached copy is still good], [*505* HTTP Version Not Supported], [server does not support this version]))),
block[#topic("Conditional GET", "Slide 2-24 · Book 2.2.5",
("What, why", [A cache or browser has a copy that may be old. It asks: “Has the object changed since this date?” The server sends the object *only if it was modified*.]))
#pair(cg)
#howto(cols: 3, [Request: write the header *If-modified-since: ⟨date⟩*.], [*Not* modified after the date: *304 Not Modified*, without the object.], [Modified after the date: *200 OK* with the new object.])],
)

#let ck(f) = { let (v, n, on) = f
  sq(152pt, xa: 78pt, xb: 150pt, names: ("Browser", "Web site"), (
   (30, 42, "r", [#n(1) first GET], true), (52, 64, "l", [#n(2) #v([Set-cookie:], w: 60pt) \ #v([1678], w: 60pt)], true),
   (92, 104, "r", [#n(3) #v([cookie: 1678], w: 64pt)], true), (116, 128, "l", [#n(4) page for \ user #v([1678], w: 30pt)], true))) }
#pg(2, "T", "Cookies and Web cache", "cookies", [cookie, set-cookie, back-end database, first party, third party, GDPR, proxy server, hit rate, utilization],
topic("Cookies: keep state between requests", "Slides 2-16 to 2-21 · Book 2.2.4",
("What, why", [HTTP is stateless, but a shop must remember your cart. A *cookie* is an ID that the site gives to your browser.]),
("Four parts", [(1) cookie header line in the HTTP *response*, (2) cookie header line in the *next* HTTP *request*, (3) *cookie file* on the user’s host, managed by the browser, (4) *back-end database* at the Web site.]),
("Used for", [authorization, shopping carts, recommendations, user session state (Web e-mail).])),
pair(ck),
topic("First-party and third-party cookies", "Slides 2-18 to 2-21",
("Compare", [*First-party*: from the website that you *chose to visit*. It tracks you on this site. *Third-party*: from a site that you did *not* choose to visit, such as an ad server (AdX.com). It can track you across *multiple* websites. If a cookie can identify a person, it is *personal data* under the EU law *GDPR*.])),
topic("Web cache (proxy server)", "Slides 2-21 to 2-24 · Book 2.2.5",
("What, why", [A cache keeps copies of objects near the users, so that requests can be answered *without involving the origin server*.]),
("How", [
  + The browser sends all HTTP requests to the cache.
  + *Hit*: the object is in the cache. The cache returns it.
  + *Miss*: the cache requests the object from the *origin server*, stores a copy and returns it.
  The cache is a *server* for the browser and a *client* to the origin server.]),
("Why cache?", [It *reduces the response time* for the client, because the cache is closer. It *reduces the traffic* on the institution’s access link. It is cheaper than a faster access link.]),
("Formula", fbox($ "utilization" &= ((1 - h) times a times L) / R \ "average delay" &= h times T_"hit" + (1 - h) times T_"miss" $, [$h$ = hit rate (0 to 1) \ $a$ = requests per second \ $L$ = object size in bits \ $R$ = rate of the access link in b/s])),
("Example", [_h_ = 0.4, 15 requests/s, 100,000 bits, 1.54 Mb/s: utilization *0.58*, not 0.97. See #see("2.5").])),
)

#pg(2, "T", "HTTP versions; questions on HTTP and caching", "httpver", [HTTP/1.1, HTTP/2, HTTP/3, HOL blocking, frames; Ex 2.4 caching in HTTP and DNS; Ex 2.7 short answers],
topic("HTTP/1.1, HTTP/2 and HTTP/3", "Slides 2-25 to 2-27 · Book 2.2.6",
("What, why", [A page has many objects. New versions try to *decrease the delay in multi-object requests*.]),
("Keywords", [*Head-of-line (HOL) blocking*: a small object must wait behind a large object that was requested first.]),
("Compare", tab((58pt, 1fr, 1fr), [*Version*], [*New idea*], [*Remaining problem*],
  [*HTTP/1.1*], [*pipelined GETs* over a single TCP connection; the server answers *in order* (FCFS)], [HOL blocking; the recovery of a lost TCP segment stalls all objects],
  [*HTTP/2*], [divides objects into *frames* and *interleaves* them; client-specified *priority*; server can *push* unrequested objects], [still one TCP connection: recovery from a lost segment *still stalls all* objects],
  [*HTTP/3*], [runs over *UDP*; adds *security* and *per object* error and congestion control], []))),
ex("2.7", "Short answers on HTTP", "Practice; slides 2-7, 2-17, 2-25 to 2-27",
question(subs(("a", [HTTP is stateless. Where is the state of a user kept?]), ("b", [What does HTTP/2 improve, and which problem is left?]), ("c", [Why can real-time audio and video use UDP?]))),
answer(subs(
("a", [In the *back-end database* of the Web site. The *cookie* carries only an ID, in the header lines of requests and responses.]),
("b", [HTTP/2 divides objects into *frames* and interleaves them, so small objects do not wait behind a large one. But it uses *one TCP connection*: the recovery of a lost segment still stalls all objects. HTTP/3 over UDP solves this.]),
("c", [It is *time sensitive* and *loss-tolerant*. With UDP there is no connection setup and no waiting for retransmissions.])))),
ex("2.4", "Two protocols that use caching", "Practice; slides 2-21 to 2-24, 2-38",
question[Name *two* application-layer protocols that use caching. For each one, explain
  #subs(("a", [*why* caching is used,]), ("b", [*where* the cache is,]), ("c", [*how* it works.]))],
answer(tab((54pt, 1fr, 1fr), [], [*HTTP (Web cache)*], [*DNS*],
  [*(a) why*], [shorter response time; less traffic on the access link; less load on the origin server], [shorter lookup time; less load on root and TLD servers],
  [*(b)~where*], [in the *browser* and in a *proxy server*], [in the *local DNS server*],
  [*(c) how*], [Hit: return the stored object. Miss: get it from the origin server, store it, return it. Check an old copy with a *Conditional GET* (*304* = still good).], [Store each learned mapping from name to address. Answer later queries from the cache. Delete the entry when its *TTL* ends.])),
care[Write all three parts for *both* protocols. A DNS cache stores addresses. It does not store Web pages.]),
)
#let mailfig(f) = { let (v, n, on) = f
  canvas(52pt, {
    let y = 24pt
    for (x, t, s) in ((30pt, "Alice", "user agent"), (470pt, "Bob", "user agent")) { host(x, y, t, w: 40pt); at(x, y + 18pt, s, w: 70pt) }
    for (x, t) in ((170pt, "Alice’s mail server"), (330pt, "Bob’s mail server")) { place(dx: x - 32pt, dy: y - 13pt, box(width: 64pt, height: 26pt, fill: pale, stroke: 1.1pt + ink, align(center + horizon, { set par(leading: .3em); text(8.8pt, weight: "bold", t) }))) }
    for (a, b, k, t) in ((52pt, 136pt, 1, "SMTP"), (204pt, 296pt, 2, "SMTP"), (364pt, 448pt, 3, "IMAP or HTTP")) {
      if k < 3 { arrow(a, y, b, y) } else { arrow(b, y, a, y) }
      at((a + b) / 2, y - 12pt, [#n(k) #v(t, w: 50pt)], w: 92pt) } }) }
#pg(2, "T", "E-mail: SMTP and IMAP", "email", [user agent, mail server, HELO, MAIL FROM, RCPT TO, DATA, QUIT, push, pull, IMAP, mail header],
topic("How e-mail travels", "Slides 2-28, 2-29, 2-31 · Book 2.3",
("What, why", [The receiver’s computer may be off, so mail waits in a *mail server* until the receiver reads it.]),
("Three parts", [*User agent* (“mail reader”, e.g. Outlook). *Mail server* with a *mailbox* for incoming messages and a *message queue* for outgoing messages. *SMTP* (*simple mail transfer protocol*).])),
block[#block(above: 0pt, below: 4pt, caption[Which protocol is used on each arrow? Fill in the empty boxes])
#mailfig(B)
#block(above: 8pt, below: 4pt, caption[Filled in])
#mailfig(V)
#howto(cols: 3, [Alice *pushes* the message to her own server: *SMTP*.], [Server to server: *SMTP* again. The message goes into Bob’s mailbox.], [Bob *retrieves* his mail: *IMAP*, or *HTTP* (webmail).])],
topic("An SMTP conversation", "Slides 2-29, 2-30 · Book 2.3.1",
("What, why", [SMTP uses *TCP, port 25*. *Three phases*: handshaking (greeting), transfer of messages, closure. The client sends ASCII *commands*. The server replies with a *status code and phrase*.]),
("Commands", tab((168pt, 1fr, 112pt), [*Client sends*], [*Meaning*], [*Server replies*],
  [*HELO* crepes.fr], [greeting; name of the client], [250 Hello],
  [*MAIL FROM:* \<alice\@crepes.fr>], [address of the sender], [250 Sender ok],
  [*RCPT TO:* \<bob\@hamburger.edu>], [address of the recipient], [250 Recipient ok],
  [*DATA*], [the message follows; it ends with a line “.”], [354 Enter mail],
  [*QUIT*], [close the connection], [221 closing connection]))),
topic("Compare SMTP and HTTP", "Slide 2-30 · Book 2.3.1",
("Compare", tab((110pt, 1fr, 1fr), [], [*HTTP*], [*SMTP*],
  [*Direction*], [client *pull*], [client *push*],
  [*Objects*], [each object in its *own response message*], [many objects in one *multipart message*],
  [*Text format*], [objects can be binary †], [header and body in *7-bit ASCII*],
  [*Both*], table.cell(colspan: 2)[ASCII command/response interaction, status codes; SMTP uses *persistent* connections]))),
topic("Mail message format and mail access", "Slide 2-31 · Book 2.3.2, 2.3.3",
("Format", [*Header lines* (To:, From:, Subject:), then a *blank line*, then the *body* (ASCII only). They are *not* the SMTP commands MAIL FROM and RCPT TO.]),
("Access", [*IMAP* (Internet Mail Access Protocol): retrieval, deletion and folders of messages that are *stored on the server*. SMTP only pushes mail, so it cannot read a mailbox. #bk("2.3.3")])),
)

#let dnsfig(f) = { let (v, n, on) = f
  canvas(186pt, w: 243pt, {
    let (h, l, r, t, a) = ((34pt, 166pt), (34pt, 84pt), (34pt, 12pt), (196pt, 40pt), (196pt, 150pt))
    let num(x, y, k) = place(dx: x - 6.2pt, dy: y - 6.2pt, if on { badge(k) } else { circle(radius: 6.2pt, fill: white, stroke: .9pt + ink) })
    // host <-> local
    arrow(26pt, 152pt, 26pt, 97pt); arrow(42pt, 97pt, 42pt, 152pt); num(15pt, 126pt, 1); num(53pt, 126pt, 8)
    arrow(26pt, 71pt, 26pt, 25pt); arrow(42pt, 25pt, 42pt, 71pt); num(15pt, 48pt, 2); num(53pt, 48pt, 3)
    arrow(62pt, 74pt, 160pt, 39pt); arrow(160pt, 50pt, 62pt, 85pt); num(112pt, 44pt, 4); num(120pt, 76pt, 5)
    arrow(62pt, 92pt, 160pt, 139pt); arrow(160pt, 151pt, 58pt, 101pt); num(122pt, 109pt, 6); num(104pt, 136pt, 7)
    let srv(p, t, w: 56pt) = place(dx: p.at(0) - w / 2, dy: p.at(1) - 12pt, box(width: w, height: 24pt, fill: pale, stroke: 1.1pt + ink, align(center + horizon, { set par(leading: .3em); text(8.4pt, weight: "bold", t) })))
    srv(r, "root server"); srv(l, "local DNS server"); srv(t, "TLD server for .com", w: 72pt); srv(a, "authoritative server", w: 72pt)
    host(34pt, 166pt, "host", w: 38pt)
  }) }

#pg(2, "T", "DNS: from name to IP address", "dns", [root, TLD, authoritative, local server, iterated, recursive, TTL],
topic("What is DNS?", "Slides 2-32, 2-33 · Book 2.4, 2.4.1",
("What, why", [People remember names, such as cs.umass.edu. Datagrams need IP addresses. The *Domain Name System* translates between them.]),
("Keywords", [DNS is a *distributed database* implemented in a *hierarchy of many name servers*. It is also an *application-layer protocol*: hosts and DNS servers communicate to *resolve* names.]),
("Services", [*hostname-to-IP-address translation*, *host aliasing* (canonical and alias names), *mail server aliasing*, *load distribution* (many IP addresses for one name).]),
("Why not one server?", [*Single point of failure*, *traffic volume*, *distant centralized database*, *maintenance*. A centralized DNS *does not scale*.])),
topic("The servers", "Slides 2-34 to 2-36 · Book 2.4.2",
("Keywords", tab((112pt, 1fr, 1fr), [*Server*], [*Job*], [*Its answer (iterated query)*],
  [*Root*], [official, *contact of last resort* for servers that cannot resolve a name], [name of the TLD server],
  [*Top-Level Domain (TLD)*], [responsible for .com, .org, .net, .edu and all *country domains*], [name of the authoritative server],
  [*Authoritative*], [the organization’s own DNS server with its hostname-to-IP mappings], [the IP address],
  [*Local DNS server*], [receives the query of the host; each ISP has one; it is *not strictly part of the hierarchy*], [the final answer, for the host]))),
topic("Iterated and recursive query", "Slide 2-37 · Book 2.4.2",
("Compare", tab((1fr, 1fr), [*Iterated query*], [*Recursive query*],
  [The contacted server replies with the *name of the server to contact*: “I don’t know this name, but ask this server.”], [The contacted server must *find the answer itself*. It asks the next server and then returns the answer.],
  [The *local DNS server* does the work: it sends all queries.], [Heavy load at the *upper levels* of the hierarchy.])),
("Usual case", [The query from the host to its local DNS server is recursive. The other queries are iterative. #bk("2.4.2") Draw it: #see("2.3").])),
topic("DNS caching", "Slide 2-38 · Book 2.4.2",
("What, why", [When a name server learns a mapping, it *caches* it and can answer later queries at once. This improves the *response time*.]),
("Keywords", [Cache entries *disappear after a time*, the *TTL* (time to live). TLD servers are usually cached in local name servers, so the root servers are often bypassed. A cached entry can be *out of date*: if a host changes its IP address, some servers do not know it until all TTLs expire.])),
)

#let dnsmsg = block(width: 100%, above: 4pt, below: 4pt, grid(columns: (1fr, 1fr, 1.25fr), stroke: (x, y) => if x < 2 { .8pt + blue }, inset: 4pt, align: (center, center, left),
  ..([identification (16 bits)], [flags], text(9.6pt)[same number in query and reply], [\# questions], [\# answer RRs], [], [\# authority RRs], [\# additional RRs], text(9.6pt)[(header = first 12 bytes)]).map(x => text(9.8pt, x)),
  ..(("questions", "name and type of the query"), ("answers", "RRs in response to the query"), ("authority", "records for authoritative servers"), ("additional info", "additional “helpful” info")).map(((a, b)) => (grid.cell(colspan: 2, fill: pale, text(9.8pt, strong(a))), text(9.6pt, b))).flatten()))
#pg(2, "T", "DNS records, messages and security", "dnsrec", [A, NS, CNAME, MX, resource record, DNS message, registrar, DDoS, cache poisoning, DNSSEC],
topic("Resource records (RR)", "Slides 2-38, 2-39 · Book 2.4.3",
("What, why", [The DNS database stores *resource records*. The type tells you what name and value mean.]),
("Format", fbox[RR format: *(name, value, type, ttl)*]),
("Types", tab((58pt, 1fr, 1.25fr, 1.45fr), [*Type*], [*Name*], [*Value*], [*Example*],
  [*A*], [hostname], [IP address], [(relay1.foo.com, 145.37.93.126, A)],
  [*NS*], [domain], [hostname of the *authoritative name server* for this domain], [(foo.com, dns.foo.com, NS)],
  [*CNAME*], [*alias* name], [*canonical* (the real) name], [(www.cnn.com, cnn-tls.map.fastly.net, CNAME)],
  [*MX*], [domain], [name of the *SMTP mail server*], [(foo.com, mail.foo.com, MX)])),
("Remember", [An MX record gives a *name*, not an IP address. You need an A record to get the address.])),
topic("DNS protocol messages", "Slides 2-40, 2-41 · Book 2.4.3",
("What, why", [*Query* and *reply* messages have the *same format*.]),
("Format", dnsmsg),
("Flags", [query or reply; *recursion desired*; *recursion available*; reply is *authoritative*.])),
topic("Getting your info into the DNS", "Slide 2-41 · Book 2.4.3",
("Example", [A new company registers *networkutopia.com*.
  + Register the name at a *DNS registrar*. Give the names and IP addresses of your authoritative name servers.
  + The registrar inserts *two* records into the .com TLD server: \ (networkutopia.com, dns1.networkutopia.com, *NS*) and (dns1.networkutopia.com, 212.212.212.1, *A*).
  + In your own authoritative server, create a type *A* record for www.networkutopia.com and a type *MX* record for networkutopia.com.])),
topic("DNS security", "Slide 2-42 · Book 2.4.3",
("Attacks", [*DDoS*: bombard root servers with traffic (not successful so far: traffic filtering, and local servers cache the TLD addresses). To bombard *TLD servers* is potentially more dangerous. *Spoofing*: intercept queries and return *bogus replies*; *DNS cache poisoning*.]),
("Defense", [*DNSSEC* (RFC 4033): authentication and message integrity.])),
)

#let cs = canvas(58pt, w: 100%, {
  host(30pt, 28pt, "S", w: 34pt)
  for (i, y) in (10pt, 28pt, 46pt).enumerate() { arrow(50pt, 28pt, 122pt, y); place(dx: 126pt, dy: y - 7pt, box(width: 24pt, height: 14pt, stroke: 1pt + ink, align(center + horizon, text(8.6pt, [#(i + 1)])))) }
  at(158pt, 28pt, [the server sends \ every copy], w: 80pt, al: left)
})
#pg(2, "T", "P2P file distribution and BitTorrent", "p2p", [distribution time, client-server, P2P, self-scalability, BitTorrent, chunk, tracker, rarest first, tit-for-tat; port numbers],
topic("How long does it take to give a file to N peers?", "Slides 2-43 to 2-45 · Book 2.5",
("What, why", [A file of size _F_ must reach _N_ peers. The *slowest part* of the system decides the time. So compute the time for each part and take the *maximum*.]),
("Client-server", [The server must upload *N copies*, one after the other. Each client must download one copy.
  #fbox($ D_"c-s" >= max {(N F) / u_s, F / d_"min"} $, [$F$ = file size in bits \ $N$ = number of peers \ $u_s$ = upload rate of the server])]),
("P2P", [The server must upload at least *one copy*. Each client must download one copy. *All together* must upload _N_ × _F_ bits, with the server *and* all peers.
  #fbox($ D_"P2P" >= max {F / u_s, F / d_"min", (N F) / (u_s + sum u_i)} $, [$d_"min"$ = slowest download rate \ $u_i$ = upload rate of peer $i$])]),
("Compare", [Client-server time *increases linearly in N*. In P2P, _N_ × _F_ also grows, *but so does the capacity* $u_s + sum u_i$: each peer brings service capacity. This is *self-scalability*.])),
topic("BitTorrent", "Slides 2-45 to 2-47 · Book 2.5",
("What, why", [A P2P protocol for large files. Peers send and receive small pieces of the file at the same time.]),
("Keywords", [
  - *Torrent*: the group of peers that exchange chunks of a file. *Chunk*: the file is divided into 256 Kb chunks.
  - *Tracker*: tracks the peers that participate in the torrent.
  - *Churn*: peers may come and go.]),
("How", [
  + Alice joins. She has no chunks. She *registers with the tracker*, gets a list of peers and connects to some of them (“neighbors”).
  + She asks each neighbor for its list of chunks. She requests her missing chunks, *rarest first*.
  + *Tit-for-tat*: she sends chunks to the *four peers* that send to her at the *highest rate*. She checks the top 4 *every 10 s*. Other peers are *choked* (they get nothing from her).
  + *Every 30 s* she randomly selects one more peer and sends to it: “*optimistically unchoke*”. This peer may join the top 4.]),
("Note", [The slide writes 256 *Kb*. The book writes 256 *KBytes*. Use the unit that the question gives. #bk("2.5")])),
topic("Transport protocol and server port", "Slides 2-5, 2-27, 4a-21 · Book 2.4.1, 5.4.2",
("Ports", tab((1fr, 1.1fr, 1fr, 1.1fr, 1.1fr, 1.2fr, 1.35fr, 1.1fr), size: 9.4pt, [*HTTP*], [*HTTPS*], [*SMTP*], [*IMAP*], [*DNS*], [*HTTP/3*], [*DHCP*], [*BGP*],
  [TCP 80], [TCP 443 †], [TCP 25], [TCP 143], [UDP 53], [UDP 443 †], [UDP 67, 68], [TCP 179]))),
)

#let rttfig(f) = { let (v, n, on) = f
  let L(k, t, w) = [#n(k) #v(t, w: w)]
  let ev = (); let y = 30
  for (k, t) in ((1, "open TCP"), (2, "GET HTML"), (3, "open 3 TCP"), (4, "GET 1–3"), (5, "open 2 TCP"), (6, "GET 4–5")) {
    ev.push((y, y + 11, "r", L(k, t, 58pt), true)); ev.push((y + 11, y + 22, "l", none, true)); y += 24 }
  sq(178pt, ev, xa: 88pt, xb: 164pt, names: ("Client", "Server"), notes: range(1, 7).map(i => (170pt, 28 + 24 * i, [#v([#(40 * i) ms], w: 34pt)], left)))
}
#pg(2, "E", "Time to load a Web page", "e2a", [Ex 2.1 one HTML file and 5 images (RTT timeline)],
ex("2.1", "One HTML file and 5 images", "Adapted from slides 2-11 to 2-13",
question[An HTML file references *five images* on the same server. RTT = 40 ms. Ignore transmission time and DNS. The browser can request the images only after the HTML file has arrived. Find the number of TCP connections, the number of RTTs and the total time for
  #subs(("a", [*non-persistent* HTTP, one object at a time,]), ("b", [*non-persistent* HTTP with at most *three image requests in parallel*; also complete the diagram,]), ("c", [*persistent* HTTP, one object at a time (no pipelining),]), ("d", [*persistent* HTTP with *pipelining* (all image requests at once).]))],
sol(
("Given", [1 HTML file + _n_ = 5 images = 6 objects. RTT = 40 ms.]),
("Method", [Every *new TCP connection* costs 1 RTT. Every *request with its response* costs 1 RTT. The HTML file needs a new connection, so every case starts with 2 RTTs. Then add the images.])),
block(above: 12pt, below: 2pt, inset: (x: 9pt), text(10.2pt)[Diagram for *(b)*. Left: what happens in each RTT. Right: the time when the answer is back at the client.]),
pair(rttfig),
howto(cols: 2, [First connection: *open TCP*. Back at *40 ms*.], [Request the *HTML file*. Back at *80 ms*. Now the browser knows the image URLs.], [Three parallel connections are opened *in the same RTT*.], [Images *1–3* arrive in the same RTT.], [Two images are left: 5 / 3, rounded up = *2 groups*. Open two new connections.], [Images *4–5* arrive. Total 6 × 40 = *240 ms*.]),
sol(("Solution", subs(gap: 7pt,
  ("a", [6 connections. Each object needs 2 RTTs: 6 × 2 = 12 RTTs; 12 × 40 = 480 ms.]),
  ("b", [6 connections. HTML 2 RTTs + 2 groups × 2 RTTs = 6 RTTs; 6 × 40 = 240 ms.]),
  ("c", [1 connection. HTML 2 RTTs + 5 images × 1 RTT = 7 RTTs; 7 × 40 = 280 ms.]),
  ("d", [1 connection. HTML 2 RTTs + 1 RTT for all images = 3 RTTs; 3 × 40 = 120 ms.])))),
answer(tab((26pt, 1fr, 1fr, 1fr), pad: 3.2pt, [], [*TCP connections*], [*RTTs*], [*Time*], [*(a)*], [*6*], [*12*], [*480 ms*], [*(b)*], [*6*], [*6*], [*240 ms*], [*(c)*], [*1*], [*7*], [*280 ms*], [*(d)*], [*1*], [*3*], [*120 ms*])),
care[“How many connections?”, “how many RTTs?” and “how long?” are three different questions. “6 objects *including* the HTML file” also means _n_ = 5.]),
)

#pg(2, "E", "DNS lookup: draw it and compute the time", "e2b", [Ex 2.3 iterated query; Ex 2.2 DNS lookup + page],
ex("2.3", "Iterated DNS query: messages and time", "Adapted from slide 2-37",
question[All DNS caches are empty. A host asks its local DNS server for *www.example.com*. The local server uses *iterated* queries: root, .com TLD, authoritative server of example.com. RTTs: host–local 2 ms, local–root 30 ms, local–TLD 20 ms, local–authoritative 15 ms.
  #subs(("a", [Number the messages in the figure in the correct order.]), ("b", [How many messages are sent? What is the total delay?]), ("c", [Then the host asks for *mail.example.com*. The name server of example.com is still in the cache. How many messages and how much time?]))],
grid(columns: (243pt, 1fr), column-gutter: 16pt, { caption[Filled in (in the question, the circles are empty)]; dnsfig(V) }, howto(gap: 4.6pt,
  [Host → local server: “IP address of www.example.com?”], [Local → *root*.], [Root → local: “ask the .com TLD server”.], [Local → *TLD*.], [TLD → local: “ask the example.com server”.], [Local → *authoritative*.], [Authoritative → local: the *IP address*.], [Local → host: the IP address.])),
sol(("Solution", subs(gap: 7pt,
  ("b", [Four queries and four replies = 8 messages. Add one RTT for each pair: 2 + 30 + 20 + 15 = *67 ms*.]),
  ("c", [The local server asks the authoritative server directly. Only messages 1, 6, 7, 8 are left: 4 messages, 2 + 15 = *17 ms*.])))),
answer(grid(columns: (1fr, 1fr, 1fr), [*(a)* see the figure], [*(b)* *8 messages, 67 ms*], [*(c)* *4 messages, 17 ms*])),
care[*Iterated*: the local server itself sends 2, 4 and 6. *Recursive*: the root would ask the TLD server.]),
ex("2.2", "DNS lookup, then a page with 8 objects", "Practice; slides 2-12, 2-13, 2-37",
question[A DNS lookup takes three RTTs, one after the other: 10, 20 and 30 ms. Then a browser gets one HTML file and *eight* objects from one server with RTT = 40 ms. Find the total time for HTTP that is
  #grid(columns: (1fr, 1.25fr), row-gutter: 6.5pt, [*(a)* #h(4pt) non-persistent, one by one,], [*(b)* #h(4pt) non-persistent, up to six in parallel,], [*(c)* #h(4pt) persistent, one by one,], [*(d)* #h(4pt) persistent with pipelining.])],
sol(("Method", [Total = DNS time (*once*) + HTML file (2 RTTs) + time for the 8 objects. Every case starts with (10 + 20 + 30) + 2 × 40 = *140 ms*.]),
("Solution", subs(gap: 6.5pt,
  ("a", [8 objects × 2 RTTs × 40 ms = 640 ms. Total 140 + 640 = 780 ms.]),
  ("b", [8 / 6, rounded up = 2 groups. 2 × 2 × 40 = 160 ms. Total 140 + 160 = 300 ms.]),
  ("c", [8 × 1 × 40 = 320 ms. Total 140 + 320 = 460 ms.]),
  ("d", [1 × 40 = 40 ms. Total 140 + 40 = 180 ms.])))),
answer(grid(columns: 4 * (1fr,), [*(a)* *780 ms*], [*(b)* *300 ms*], [*(c)* *460 ms*], [*(d)* *180 ms*]))),
)

#pg(2, "E", "Web cache; client-server or P2P", "e2c", [Ex 2.5 access link with a cache; Ex 2.6 minimum distribution time],
ex("2.5", "Access link with a Web cache", "Adapted from slides 2-22 to 2-24",
question[The browsers of a company request 15 objects per second. Each object has 100,000 bits. The access link has 1.54 Mb/s. With a cache, a *hit* takes 0.01 s and a *miss* takes 2.01 s. The hit rate is 0.4. Find
  #subs(("a", [the utilization of the access link *without* the cache,]), ("b", [the utilization *with* the cache,]), ("c", [the average delay with the cache.]))],
sol(("Method", [Utilization = bits that arrive per second, divided by bits that the link can send per second. With a cache, only the *misses* use the access link.]),
("Solution", subs(gap: 7pt,
  ("a", [#eq(gap: 2pt, $ "utilization" &= (15 times 100000) / (1.54 times 10^6) = 1.50 / 1.54 approx 0.97 $)#v(5pt)
    Near 1, so the queueing delay is very large.]),
  ("b", [The miss rate is 1 − 0.4 = 0.6.
    #eq(gap: 6pt, $ "utilization" &= (0.6 times 1.50) / 1.54 = 0.90 / 1.54 approx 0.58 $)]),
  ("c", [Weight each delay with its probability.
    #eq(gap: 6pt, $ "average delay" &= 0.4 times 0.01 + 0.6 times 2.01 \ &= 0.004 + 1.206 = 1.21 "s" $)])))),
answer(grid(columns: 3 * (1fr,), [*(a)* *0.97*], [*(b)* *0.58*], [*(c)* about *1.2 s*]))),
ex("2.6", "Minimum distribution time", "Adapted from slide 2-44",
question[One server distributes a file of 1 Gb (1,000 Mb). The server uploads at 20 Mb/s. Each peer downloads at 5 Mb/s and uploads at 1 Mb/s. Find the minimum distribution time for *N = 10* and *N = 100* with
  #subs(("a", [client-server,]), ("b", [P2P.]))],
sol(("Given", [_F_ = 1000 Mb, $u_s$ = 20, $d_"min"$ = 5 and $u_i$ = 1 Mb/s, so $sum u_i = N times 1$.]),
("Method", [Compute every term of the formula. The answer is the *largest* term, because the transfers happen at the same time.]),
("Solution", [The same for every _N_: $F \/ u_s$ = 1000 / 20 = 50 s; $F \/ d_"min"$ = 1000 / 5 = 200~s.
  #block(above: 8pt, below: 0pt, tab((42pt, 1fr, 1.25fr), [*N*], [*(a) Client-server: N F / u#sub[s]*], [*(b) P2P: N F / (u#sub[s] + sum of u#sub[i])*],
  [*10*], [10,000 / 20 = 500 s \ max(500, 200) = *500 s*], [10,000 / (20 + 10) = 333.3 s \ max(50, 200, 333.3) = *333.3 s*],
  [*100*], [100,000 / 20 = 5,000 s \ max(5000, 200) = *5,000 s*], [100,000 / (20 + 100) = 833.3 s \ max(50, 200, 833.3) = *833.3 s*]))])),
answer(subs(("a", [*500 s* for 10 peers, *5,000 s* for 100 peers (10 times more)]), ("b", [*333.3 s* for 10 peers, *833.3 s* for 100 peers (only 2.5 times more)])))),
)
