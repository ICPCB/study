// Tiny UML drawing helpers. Every function returns an SVG string; coordinates are CSS px (page content is 660 px wide).
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const INK = '#1a1f27', FILL = '#fff';

export const text = (x, y, s, o = {}) => {
  const { size = 13, anchor = 'middle', bold = false, italic = false, fill = INK, halo = false, lh = 1.2 } = o;
  const lines = String(s).split('\n');
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}${italic ? ' font-style="italic"' : ''} fill="${fill}"${halo ? ' stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke"' : ''}>` +
    lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * lh : 0}">${esc(l)}</tspan>`).join('') + '</text>';
};
const mid = (x, y, s, o = {}) => { const n = String(s).split('\n').length, z = o.size ?? 13; return text(x, y - ((n - 1) * z * 1.2) / 2 + z * 0.35, s, o); };

export const svg = (w, h, ...body) => `<svg class="uml" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${body.flat(9).join('')}</svg>`;

const head = (x, y, a, kind) => {
  const p = (d, s) => [x - d * Math.cos(a) + s * Math.sin(a), y - d * Math.sin(a) - s * Math.cos(a)].map(n => n.toFixed(1)).join(',');
  if (kind === 'fill') return `<polygon points="${x},${y} ${p(10, 4.5)} ${p(10, -4.5)}" fill="${INK}"/>`;
  if (kind === 'open') return `<polyline points="${p(11, 5.5)} ${x},${y} ${p(11, -5.5)}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  if (kind === 'tri') return `<polygon points="${x},${y} ${p(15, 9)} ${p(15, -9)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
  if (kind === 'dia') return `<polygon points="${x},${y} ${p(10, 6)} ${p(20, 0)} ${p(10, -6)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
  return '';
};
// Polyline through pts; `end`/`start` = arrow head kind; label placed at lx,ly
export const line = (pts, o = {}) => {
  const { dash, end, start, label, lx, ly, anchor = 'middle', size = 12.5, w = 1.5, italic } = o;
  const n = pts.length, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  let s = `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="${w}"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
  if (end) s += head(...pts[n - 1], ang(pts[n - 2], pts[n - 1]), end);
  if (start) s += head(...pts[0], ang(pts[1], pts[0]), start);
  if (label) s += text(lx ?? (pts[0][0] + pts[n - 1][0]) / 2, ly ?? (pts[0][1] + pts[n - 1][1]) / 2 - 6, label, { size, anchor, halo: true, italic });
  return s;
};

/* ---------- use-case diagram ---------- */
export const actor = (x, y, name, o = {}) => // y = top of head; figure is 52 px tall
  `<g stroke="${INK}" stroke-width="1.8" fill="none"><circle cx="${x}" cy="${y + 8}" r="8" fill="#fff"/><path d="M${x} ${y + 16}V${y + 34}M${x - 14} ${y + 22}H${x + 14}M${x} ${y + 34}L${x - 11} ${y + 52}M${x} ${y + 34}L${x + 11} ${y + 52}"/></g>` + text(x, y + 68, name, { size: 13, bold: true, ...o });
export const ext = (x, y, w, h, name) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + mid(x + w / 2, y + h / 2, name, { bold: true });
export const uc = (cx, cy, name, o = {}) => { const { rx = 88, ry = 27, tint = '#eef3fb', dashed } = o; return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${tint}" stroke="${INK}" stroke-width="1.6"${dashed ? ' stroke-dasharray="4 4"' : ''}/>` + mid(cx, cy, name); };
export const boundary = (x, y, w, h, name) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + text(x + w / 2, y + 21, name, { size: 14, bold: true });
// point on ellipse edge towards (x,y)
export const edge = (cx, cy, x, y, rx = 88, ry = 27) => { const dx = x - cx, dy = y - cy, k = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2); return [+(cx + dx * k).toFixed(1), +(cy + dy * k).toFixed(1)]; };
export const assoc = (x, y, cx, cy, rx = 88, ry = 27) => line([[x, y], edge(cx, cy, x, y, rx, ry)]);
// dashed dependency between two use cases (from -> to), label «include» / «extend»
export const dep = (a, b, label, o = {}) => { const [r1, r2] = [o.r1 ?? [88, 27], o.r2 ?? [88, 27]]; const p = edge(...a, ...b, ...r1), q = edge(...b, ...a, ...r2); return line([p, q], { dash: true, end: 'open' }) + text(o.lx ?? (p[0] + q[0]) / 2, o.ly ?? (p[1] + q[1]) / 2 + 4, `«${label}»`, { size: 12, halo: true, anchor: o.anchor ?? 'middle' }); };

/* ---------- sequence diagram ---------- */
// parts: [{id,label,x,type:'actor'|'obj',w}], items: {m:[from,to,text], ret, on:false, off:id, lx} | {self:id,text} | {frame:'alt',guard,x,w} | {els:guard} | {end:1} | {gap:n}
export const seq = (W, parts, items, o = {}) => {
  const at = Object.fromEntries(parts.map(p => [p.id, p])), top = 92, out = [], bars = [], open = {}, frames = [];
  let y = top + 14;
  const start = (id) => { (open[id] ??= []).push(y); }, stop = (id) => { const s = open[id]?.pop(); if (s != null) bars.push([id, s, y + 5]); };
  parts.filter(p => p.type === 'actor').forEach(p => start(p.id));
  const HW = 5;
  const half = (id) => (open[id]?.length || at[id].type === 'actor' ? HW : 0);
  for (const it of items) {
    if (it.gap) { y += it.gap; continue; }
    if (it.stop) { y += 9; stop(it.stop); continue; }
    if (it.frame) { y += 12; frames.push({ gx: it.gx ?? 58, kind: it.frame, y0: y, x: it.x, w: it.w, els: [] }); out.push(['g', it.x + (it.gx ?? 58), y + 17, `[${it.guard}]`]); y += 28; continue; }
    if (it.els) { y += 14; const f = frames.findLast(f => !f.y1); f.els.push(y); out.push(['g', f.x + f.gx, y + 17, `[${it.els}]`]); y += 26; continue; }
    if (it.end) { y += 14; frames.findLast(f => !f.y1).y1 = y; y += 6; continue; }
    if (it.self) { const x = at[it.self].x + (it.left ? -HW : HW), n = it.text.split('\n').length; y += 14 + 15 * n - 6; out.push(['s', x, y, it.text, n, it.left ? -1 : 1]); y += 16; continue; }
    const [a, b, t] = it.m, n = t.split('\n').length; y += 16 + 14.5 * n;
    if (!it.ret && it.on !== false && !(open[b]?.length)) start(b);
    const dir = at[b].x > at[a].x ? 1 : -1;
    out.push(['m', at[a].x + dir * (half(a) || HW), at[b].x - dir * (half(b) || 0), y, t, n, it.ret, it.lx]);
    if (it.ret && it.off !== false && at[a].type !== 'actor') stop(a);
    if (it.off && it.off !== true) [].concat(it.off).forEach(stop);
  }
  y += 14;
  for (const id in open) while (open[id].length) { bars.push([id, open[id].pop(), y]); }
  const H = y + 22, s = [];
  parts.forEach(p => { s.push(`<line x1="${p.x}" y1="${p.type === 'actor' ? 78 : 80}" x2="${p.x}" y2="${H - 4}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="7 5"/>`); });
  const tabs = [];
  frames.forEach(f => {
    s.push(`<rect x="${f.x}" y="${f.y0}" width="${f.w}" height="${f.y1 - f.y0}" fill="none" stroke="${INK}" stroke-width="1.4"/>`); tabs.push(`<path d="M${f.x} ${f.y0}h46v14l-9 9h-37z" fill="#fff" stroke="${INK}" stroke-width="1.4"/>` + text(f.x + 20, f.y0 + 16, f.kind, { bold: true, size: 12.5 }));
    f.els.forEach(e => s.push(`<line x1="${f.x}" x2="${f.x + f.w}" y1="${e}" y2="${e}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="8 5"/>`));
  });
  bars.sort((a, b) => a[1] - b[1]).forEach(([id, a, b]) => s.push(`<rect x="${at[id].x - HW}" y="${a}" width="${2 * HW}" height="${b - a}" fill="#dfe8f6" stroke="${INK}" stroke-width="1.3"/>`));
  s.push(tabs);
  out.forEach(([k, ...v]) => {
    if (k === 'g') s.push(text(v[0], v[1], v[2], { anchor: 'start', size: 12, bold: true, halo: true }));
    else if (k === 's') { const [x, y, t, n, k] = v; s.push(line([[x, y - 2], [x + 30 * k, y - 2], [x + 30 * k, y + 12], [x, y + 12]], { end: 'fill' }), text(x + 37 * k, y - (n - 1) * 7 + 8, t, { anchor: k > 0 ? 'start' : 'end', size: 12.5, halo: true })); }
    else { const [x1, x2, yy, t, n, r, lx] = v; s.push(line([[x1, yy], [x2, yy]], { dash: r, end: 'fill' }), text(lx ?? (x1 + x2) / 2, yy - 6 - (n - 1) * 15, t, { size: 12.5, halo: true })); }
  });
  parts.forEach(p => { const w = p.w ?? 118; s.push(p.type === 'actor' ? actor(p.x, 0, p.label) : `<rect x="${p.x - w / 2}" y="40" width="${w}" height="40" fill="#fff" stroke="${INK}" stroke-width="1.7"/>` + mid(p.x, 60, p.label, { size: 12.5, bold: true })); });
  return svg(W, Math.ceil(H), s);
};

/* ---------- activity diagram ---------- */
export const startDot = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${INK}"/>`;
export const endDot = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="6.5" fill="${INK}"/>`;
export const act = (cx, cy, name, w = 170, h = 42) => `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${Math.min(20, h / 2)}" fill="#eef3fb" stroke="${INK}" stroke-width="1.6"/>` + mid(cx, cy, name, { size: 12.5 });
export const dia = (x, y, r = 15) => `<polygon points="${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}" fill="#fff" stroke="${INK}" stroke-width="1.7"/>`;
export const bar = (x, y, w) => `<rect x="${x}" y="${y - 3}" width="${w}" height="6" fill="${INK}"/>`;
export const flow = (pts, label, lx, ly, anchor) => line(pts, { end: 'fill', label, lx, ly, anchor });

/* ---------- statechart ---------- */
export const state = (x, y, w, name, ops = []) => {
  const lines = ops.flatMap(o => o.split('\n')), h = ops.length ? 32 + lines.length * 16 + 6 : 44;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="#eef3fb" stroke="${INK}" stroke-width="1.7"/>` + (ops.length ? text(x + w / 2, y + 19, name, { bold: true, size: 13.5 }) + `<line x1="${x}" x2="${x + w}" y1="${y + 27}" y2="${y + 27}" stroke="${INK}" stroke-width="1.3"/>` + lines.map((l, i) => text(x + 10, y + 44 + i * 16, l, { anchor: 'start', size: 12 })).join('') : mid(x + w / 2, y + h / 2, name, { bold: true, size: 13.5 }));
};
export const stateH = (n) => n ? 32 + n * 16 + 6 : 44;
export const trans = (pts, label, lx, ly, anchor = 'middle') => line(pts, { end: 'fill', label, lx, ly, anchor, size: 12 });

/* ---------- class diagram ---------- */
export const cls = (x, y, w, name, attrs = [], ops = [], o = {}) => {
  const h1 = 26, ha = attrs.length ? attrs.length * 15 + 9 : 9, ho = ops.length ? ops.length * 15 + 9 : 9, only = !attrs.length && !ops.length;
  const h = only ? 36 : h1 + ha + ho;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="1.7"/>` +
    (only ? '' : `<rect x="${x}" y="${y}" width="${w}" height="${h1}" fill="#eef3fb" stroke="${INK}" stroke-width="1.7"/><line x1="${x}" x2="${x + w}" y1="${y + h1 + ha}" y2="${y + h1 + ha}" stroke="${INK}" stroke-width="1.3"/>`) +
    text(x + w / 2, y + (only ? 23 : 18), name, { bold: true, size: 13, italic: o.abstract }) +
    attrs.map((a, i) => text(x + 7, y + h1 + 16 + i * 15, a, { anchor: 'start', size: 11.5 })).join('') + ops.map((a, i) => text(x + 7, y + h1 + ha + 16 + i * 15, a, { anchor: 'start', size: 11.5 })).join('');
};
export const clsH = (a, o) => a || o ? 26 + (a ? a * 15 + 9 : 9) + (o ? o * 15 + 9 : 9) : 36;
export const card = (x, y, s, anchor = 'start') => text(x, y, s, { size: 12, bold: true, anchor, halo: true });
export const box = (x, y, w, h, name, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill ?? '#eef3fb'}" stroke="${INK}" stroke-width="1.7"${o.dash ? ' stroke-dasharray="6 4"' : ''}/>` + mid(x + w / 2, y + h / 2, name, { size: o.size ?? 13, bold: o.bold ?? true });

/* scaffolding picture: driver on top, component in the middle, stubs below, test cases left, results right */
export const scaf = (d, m, stubs, res, cases, head = 'Test cases') => svg(690, 330,
  box(255, 10, 190, 50, d, { fill: '#fff' }), box(255, 125, 190, 56, m, { fill: '#dfe8f6', size: 14 }), stubs.map((s, i) => box(196 + i * 164, 250, 154, 56, s, { fill: '#fff', dash: true, size: 12.5 })),
  box(540, 10, 140, 50, res, { fill: '#fff', size: 12.5 }), line([[445, 35], [540, 35]], { end: 'fill' }), line([[350, 60], [350, 125]], { end: 'fill' }), line([[310, 181], [270, 250]], { end: 'fill' }), line([[390, 181], [430, 250]], { end: 'fill' }),
  `<rect x="8" y="120" width="180" height="${36 + cases.length * 19}" fill="#fff" stroke="#1a1f27" stroke-width="1.4"/>`, text(98, 140, head, { bold: true, size: 13 }), cases.map((c, i) => text(18, 162 + i * 19, c, { anchor: 'start', size: 12 })),
  line([[98, 120], [98, 35], [255, 35]], { end: 'fill' }));
