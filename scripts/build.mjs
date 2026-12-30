// Draws the static graphics in assets/. Run: node scripts/build.mjs
import { C, sheet, save, rect } from './draw.mjs';
import { world, ground, tree, store, warehouse, office, hall, library } from './art.mjs';

const css = `.tw{animation:tw 7s infinite both}@keyframes tw{0%,70%{opacity:1}74%,92%{opacity:.35}96%,100%{opacity:1}}
.ping{animation:ping 2.4s infinite both}@keyframes ping{0%{opacity:.1}30%,70%{opacity:1}100%{opacity:.1}}
.hop{animation:hop 4s infinite both}@keyframes hop{0%{transform:translateY(-46px)}20%,85%{transform:none}100%{transform:translateY(-46px)}}`;

function city(W, s) {
  let o = ground(W, 13, 9);
  const flat = (x, y, w, d, fill) => W.poly([W.P(x, y), W.P(x + w, y), W.P(x + w, y + d), W.P(x, y + d)], fill);
  o += flat(0, 4.15, 13, 1.1, C.road) + flat(6.1, 0, 1.1, 9, C.road);
  for (let i = 0; i < 13; i++) if (i < 6 || i > 7) o += flat(i + 0.2, 4.65, 0.55, 0.1, C.lane);
  for (let i = 0; i < 9; i++) if (i < 4 || i > 5) o += flat(6.6, i + 0.2, 0.1, 0.55, C.lane);
  o += library(W, s, 0.5, 1.4) + tree(W, 3.1, 0.5) + office(W, s, 3.7, 1.3) + warehouse(W, s, 7.7, 0.2) + tree(W, 12.5, 0.6);
  // delivery truck, back and forth on the main road
  const [ax, ay] = W.P(0, 0), [bx, by] = W.P(10.6, 0);
  o += `<g class="truck">${W.box(0.3, 4.3, 0.12, 1.1, 0.55, 0.62, C.cream3)}${W.box(1.4, 4.3, 0.12, 0.42, 0.55, 0.45, C.redbox)}${W.L(0.3, 4.85, 0.12, 0.05, 0.22, 0.16, C.navy)}${W.L(0.3, 4.85, 1.1, 0.05, 0.22, 0.16, C.navy)}</g>`;
  o += tree(W, 0.4, 5.9) + store(W, s, 1, 5.9) + tree(W, 0.4, 7.9) + tree(W, 5.4, 8.2, 0.8) + tree(W, 7.6, 5.7) + hall(W, s, 8.4, 5.7) + tree(W, 12.2, 7.6, 0.8) + tree(W, 7.6, 8.1);
  return [o, `.truck{animation:truck 14s infinite both}@keyframes truck{0%{opacity:0;transform:translate(0px,0px);animation-timing-function:linear}5%{opacity:1}95%{opacity:1}100%{opacity:0;transform:translate(${(bx - ax).toFixed(0)}px,${(by - ay).toFixed(0)}px)}}`];
}
const stars = (w, h, n) => Array.from({ length: n }, (_, i) => `<circle cx="${((i * i * 131 + i * 57 + 40) % w)}" cy="${((i * i * 71 + i * 23 + 20) % h)}" r="${1.5 + (i % 3)}" fill="${C.white}" opacity=".5"/>`).join('');
const title = 'An isometric night-time town where every building is a project. Ibrahim Bahaly, full-stack developer in Indonesia. Software for shops, warehouses and offices. Open to full-time and freelance work.';
const intro = 'Full-stack developer in Indonesia. I build software for shops, warehouses and offices.';
{
  const s = sheet(), [c, t] = city(world(692, 226, 44), s);
  save('town-wide', { w: 1200, h: 740, s, bg: C.sky, title, css: css + t, body: `${stars(1200, 260, 26)}
${s.text('Ibrahim', 52, 132, 104, { face: 'display', fill: C.white })}${s.text('Bahaly', 52, 238, 104, { face: 'display', fill: C.white })}
${s.para(intro, 56, 300, 26, 300, { fill: C.white, lead: 1.36 })}
${s.para('Open to full-time and freelance work', 56, 640, 27, 330, { face: 'bold', fill: C.litline, lead: 1.36 })}${c}` });
}
{
  const s = sheet(), [c, t] = city(world(346, 712, 43.5), s);
  save('town-narrow', { w: 840, h: 1232, s, bg: C.sky, title, css: css + t, body: `${stars(840, 500, 26)}
${s.text('Ibrahim', 44, 156, 136, { face: 'display', fill: C.white })}${s.text('Bahaly', 44, 292, 136, { face: 'display', fill: C.white })}
${s.para(intro, 50, 372, 39, 740, { fill: C.white })}
${s.text('Open to full-time and freelance work', 50, 552, 34, { face: 'bold', fill: C.litline })}${c}` });
}

/* one plot of land per project */
const plots = {
  tetra: [warehouse, 5.4, 4.2, 0.4, 0.3, 'The Tetra Engine warehouse'], kmate: [store, 5, 3.2, 0.3, 0.4, 'The K-Mate store'],
  flash: [hall, 4, 3.4, 0.4, 0.3, 'The Flash Sale Engine hall with ten people in the queue'], wifi: [office, 3, 3, 0.5, 0.5, 'The WiFi Attendance office tower'],
  brain: [library, 3.7, 3, 0.5, 0.5, 'IbraBrain, a building made of books'],
};
for (const [name, [draw, w, d, x, y, t]] of Object.entries(plots)) {
  const s = sheet(), size = 480, u = Math.min(size / ((w + d) * 0.866), 62), top = name === 'wifi' ? 5.6 : name === 'brain' ? 3 : 2.2;
  const H = (w + d) * 0.5 * u + top * u * (name === 'wifi' ? 0.86 : 0.95) + 0.4 * u;
  const W = world(size / 2 + ((d - w) * 0.866 * u) / 2, H - (w + d) * 0.5 * u - 0.38 * u, u);
  const body = ground(W, w, d) + draw(W, s, x, y);
  save(name, { w: size, h: Math.round(H), s, title: t, css, body });
  // Phones get extra room below, so the text beside a building does not slip under it.
  save(`${name}-narrow`, { w: size, h: 680, s, title: t, css, body });
}

/* tools behind lit windows */
const TOOLS = ['TypeScript', 'React', 'Next.js', 'Vue', 'Tailwind CSS', 'PHP', 'Laravel', 'Go', 'Rust', 'Node.js', 'Express', 'MySQL', 'PostgreSQL', 'Firebase', 'Supabase', 'Docker', 'Git'];
function flats(name, W, cols, size, wh) {
  const s = sheet(), gap = 18, m = 40, ww = (W - 2 * m - gap * (cols - 1)) / cols, rows = Math.ceil(18 / cols), H = 52 + rows * (wh + gap) + 14;
  let b = rect(0, 24, W, H - 24, C.peach[1]) + rect(0, 0, W, 28, C.peach[0]);
  for (let i = 0; i < 18; i++) {
    const x = m + (i % cols) * (ww + gap), y = 52 + Math.floor(i / cols) * (wh + gap), t = TOOLS[i];
    b += rect(x.toFixed(1), y, ww.toFixed(1), wh, C.navy);
    if (t) b += `<g class="on" style="animation-delay:${(((i * 7) % 18) * 0.12).toFixed(2)}s">${rect((x + 5).toFixed(1), y + 5, (ww - 10).toFixed(1), wh - 10, C.lit)}${s.text(t, x + ww / 2, y + wh / 2 + size * 0.35, size, { face: 'bold', fill: C.navy, anchor: 'middle' })}</g>`;
    else b += `<circle cx="${x + ww / 2}" cy="${y + wh / 2}" r="${wh * 0.2}" fill="${C.litline}"/><circle cx="${x + ww / 2 + wh * 0.1}" cy="${y + wh / 2 - wh * 0.06}" r="${wh * 0.18}" fill="${C.navy}"/>`;
    b += rect((x - 5).toFixed(1), y + wh, (ww + 10).toFixed(1), 6, C.peach[2]);
  }
  save(name, { w: W, h: H, s, body: b, title: `Tools behind lit windows: ${TOOLS.join(', ')}.`, css: '.on{animation:on .3s both}@keyframes on{from{opacity:0}}' });
}
flats('tools-wide', 1200, 6, 23, 92);
flats('tools-narrow', 840, 3, 34, 104);
console.log('static graphics written');
