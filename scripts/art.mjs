// Isometric helpers and the five buildings.
import { C, rect } from './draw.mjs';
const K = 0.866;
export function world(ox, oy, u) {
  const P = (x, y, z = 0) => [ox + (x - y) * K * u, oy + (x + y) * 0.5 * u - z * u];
  const poly = (pts, fill, attrs = '') => `<path d="M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" ${attrs}/>`;
  const box = (x, y, z, w, d, h, [t, l, r]) =>
    poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], l) +
    poly([P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)], r) +
    poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], t);
  // Flat shapes on the two visible walls: a is measured from the wall's left edge, z from the ground.
  const L = (x, yd, a, z, w, h, fill, attrs) => poly([P(x + a, yd, z), P(x + a + w, yd, z), P(x + a + w, yd, z + h), P(x + a, yd, z + h)], fill, attrs);
  const R = (xw, yd, a, z, w, h, fill, attrs) => poly([P(xw, yd - a, z), P(xw, yd - a - w, z), P(xw, yd - a - w, z + h), P(xw, yd - a, z + h)], fill, attrs);
  const onL = (x, yd, a, z, inner) => { const [px, py] = P(x + a, yd, z); return `<g transform="matrix(${K} .5 0 1 ${px.toFixed(1)} ${py.toFixed(1)})">${inner}</g>`; };
  const onR = (xw, yd, a, z, inner) => { const [px, py] = P(xw, yd - a, z); return `<g transform="matrix(${K} -.5 0 1 ${px.toFixed(1)} ${py.toFixed(1)})">${inner}</g>`; };
  return { u, P, poly, box, L, R, onL, onR };
}
const lit = C.lit, dark = C.dim;
const tw = (i) => `class="tw" style="animation-delay:${((i * 1.7) % 7).toFixed(1)}s"`;

export function tree(W, x, y, h = 1) {
  return W.box(x + 0.16, y + 0.16, 0, 0.12, 0.12, 0.3, C.trunk) + W.box(x, y, 0.3, 0.44, 0.44, 0.8 * h, C.leaf);
}
export function store(W, s, x, y) { // K-Mate
  const w = 3.6, d = 2.2, yd = y + d;
  let o = W.box(x, y, 0, w, d, 1.7, C.peach) + W.box(x + 0.15, y + 0.15, 1.7, w - 0.3, d - 0.3, 0.12, C.peach);
  o += W.L(x, yd, 0.3, 0, 0.8, 1.05, C.navy) + W.L(x, yd, 1.4, 0.3, 1.9, 0.75, lit, tw(1));
  for (let i = 0; i < 6; i++) o += W.poly([W.P(x + i * 0.6, yd, 1.25), W.P(x + i * 0.6 + 0.6, yd, 1.25), W.P(x + i * 0.6 + 0.6, yd + 0.45, 1.02), W.P(x + i * 0.6, yd + 0.45, 1.02)], i % 2 ? C.white : C.red);
  o += W.onL(x, yd, 0.3, 1.38, s.text('K-MATE', 0, 0, W.u * 0.36, { face: 'display', fill: C.navy }));
  o += W.R(x + w, yd, 0.5, 0.35, 1.1, 0.7, lit, tw(3));
  // sacks and bricks waiting outside
  o += W.box(x + w + 0.25, y + 0.2, 0, 0.7, 0.55, 0.3, C.brick) + W.box(x + w + 0.25, y + 0.2, 0.3, 0.7, 0.55, 0.26, C.cream) + W.box(x + w + 0.25, y + 1.1, 0, 0.6, 0.6, 0.4, C.brick);
  return o;
}
export function warehouse(W, s, x, y) { // Tetra Engine
  const w = 4.6, d = 3, yd = y + d, h = 1.9;
  let o = W.box(x, y, 0, w, d, h, C.steel);
  for (let i = 1; i < 4; i++) o += W.box(x + i * 1.15 - 0.1, y, h, 0.2, d, 0.1, C.steel);
  for (const a of [0.4, 2.0]) { o += W.L(x, yd, a, 0, 1.2, 1.15, C.navy); for (let i = 0; i < 3; i++) o += W.L(x, yd, a, 0.72 + i * 0.15, 1.2, 0.05, C.steel[2]); }
  o += W.onL(x, yd, 0.4, 1.4, s.text('TETRA ENGINE', 0, 0, W.u * 0.36, { face: 'display', fill: C.navy }));
  for (let i = 0; i < 3; i++) o += W.R(x + w, yd, 0.45 + i * 0.8, 1.0, 0.5, 0.45, i === 1 ? dark : lit, i === 1 ? '' : tw(i + 4));
  // three carton sizes; the order goes into the one that fits
  o += W.box(x + 0.5, yd + 0.2, 0, 0.45, 0.45, 0.4, C.carton) + W.box(x + 1.5, yd + 0.15, 0, 0.65, 0.6, 0.6, C.carton);
  o += `<g class="hop">${W.box(x + 1.62, yd + 0.26, 0.6, 0.4, 0.38, 0.28, C.redbox)}</g>` + W.box(x + 2.8, yd + 0.1, 0, 0.95, 0.75, 0.85, C.carton);
  return o;
}
export function office(W, s, x, y) { // WiFi Attendance
  const w = 2, d = 2, yd = y + d, h = 4;
  let o = W.box(x, y, 0, w, d, h, C.mint);
  for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) {
    const i = f * 3 + c;
    if (f) o += W.L(x, yd, 0.22 + c * 0.56, 0.35 + f * 0.9, 0.42, 0.5, i % 4 === 1 ? dark : lit, i % 4 === 1 ? '' : tw(i));
    o += W.R(x + w, yd, 0.22 + c * 0.56, 0.35 + f * 0.9, 0.42, 0.5, i % 5 === 2 ? dark : lit, i % 5 === 2 ? '' : tw(i + 5));
  }
  o += W.L(x, yd, 0.7, 0, 0.6, 0.95, C.navy);
  const [ax, ay] = W.P(x + 1, y + 1, h);
  o += `<path d="M${ax} ${ay}v${-W.u * 0.7}" stroke="${C.white}" stroke-width="${W.u * 0.1}"/><circle cx="${ax}" cy="${ay - W.u * 0.75}" r="${W.u * 0.13}" fill="${C.red}"/>`;
  o += [0.4, 0.75, 1.1].map((r, i) => { const q = r * W.u, cy = ay - W.u * 0.75; return `<path d="M${ax - q * 0.76} ${cy - q * 0.65}A${q} ${q} 0 0 1 ${ax + q * 0.76} ${cy - q * 0.65}" fill="none" stroke="${C.litline}" stroke-width="${W.u * 0.1}" class="ping" style="animation-delay:${(i * 0.3).toFixed(1)}s"/>`; }).join('');
  return o;
}
export function hall(W, s, x, y) { // Flash Sale Engine
  const w = 3.2, d = 2.1, yd = y + d;
  let o = W.box(x, y, 0, w, d, 1.25, C.gold) + W.box(x + 0.5, y + 0.4, 1.25, w - 1, d - 0.8, 0.45, C.gold);
  o += W.L(x, yd, 1.2, 0, 0.8, 0.8, C.navy);
  o += W.onL(x, yd, 0.22, 0.92, s.text('FLASH SALE', 0, 0, W.u * 0.36, { face: 'display', fill: C.navy }));
  for (let i = 0; i < 2; i++) o += W.R(x + w, yd, 0.3 + i * 0.85, 0.35, 0.6, 0.5, lit, tw(i + 2));
  // the queue: ten get in
  for (let i = 0; i < 14; i++) {
    const r = Math.floor(i / 7), [cx, cy] = W.P(x + 0.25 + (i % 7) * 0.46, yd + 0.3 + r * 0.42, 0.16);
    const inQ = i < 10;
    o += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(W.u * 0.12).toFixed(1)}" ry="${(W.u * 0.17).toFixed(1)}" fill="${inQ ? C.white : C.dim}"/>`;
  }
  return o;
}
export function library(W, s, x, y) { // IbraBrain: a building made of books
  const books = [[0, 0, C.redbox, 0.62], [0.18, 0.1, C.cream3, 0.5], [0.04, 0.02, C.mint, 0.6], [0.22, 0.14, C.gold, 0.46], [0.08, 0.06, C.steel, 0.56]];
  let z = 0, o = '';
  for (const [dx, dy, col, h] of books) {
    const w = 2.5, d = 1.8;
    o += W.box(x + dx, y + dy, z, w, d, h, col) + W.R(x + dx + w, y + dy + d, 0.08, z + 0.1, d - 0.08, h - 0.2, C.white) + W.L(x + dx, y + dy + d, 0.3, z + h * 0.3, 1.1, h * 0.36, C.white, 'opacity=".75"');
    z += h;
  }
  return o + W.box(x + 0.9, y + 0.6, z, 0.5, 0.5, 0.12, C.steel) ;
}
export const ground = (W, w, d) => W.box(0, 0, -0.35, w, d, 0.35, C.ground);
