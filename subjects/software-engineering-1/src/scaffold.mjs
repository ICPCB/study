import { svg, box, line, text } from './uml.mjs';

// Test scaffold in the lecture layout: test cases feed the driver, the driver calls the unit,
// the unit calls one or two stubs, and results come out of the driver.
export const scaffold = (driver, unit, stubs, results, cases) => {
  const h = Math.max(292, 90 + 34 + cases.length * 19), arrow = (...pts) => line(pts, { end: 'fill' });
  const xs = stubs.length === 1 ? [340] : [290, 462];
  return svg(650, h,
    `<rect x="6" y="80" width="186" height="${34 + cases.length * 19}" fill="#fff" stroke="#1a1f27" stroke-width="1.5"/>`,
    text(99, 100, 'Test cases', { bold: true }), cases.map((c, i) => text(15, 122 + i * 19, c, { anchor: 'start', size: 12 })),
    arrow([99, 80], [99, 33], [245, 33]),
    box(245, 8, 190, 50, driver, { fill: '#fff' }), box(245, 118, 190, 52, unit, { fill: '#dfe8f6' }),
    box(500, 8, 144, 50, results, { fill: '#fff', size: 12.5 }),
    arrow([435, 33], [500, 33]), arrow([340, 58], [340, 118]),
    stubs.map((s, i) => [arrow([stubs.length === 1 ? 340 : 308 + i * 64, 170], [xs[i], 232]), box(xs[i] - 78, 232, 156, 50, s, { fill: '#fff', dash: true, size: 12.5 })]));
};
