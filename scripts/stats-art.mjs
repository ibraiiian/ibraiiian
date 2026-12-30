// The last 12 months as a skyline: one building per week, taller when busier.
import { C, sheet, save, rect, measure } from './draw.mjs';
export function draw({ total, repos, weeks, top }) {
  const fmt = (n) => n.toLocaleString('en-US'), colors = [C.steel[1], C.redbox[1], C.gold[1], C.mint[1], C.peach[0], C.white];
  const title = `${fmt(total)} contributions in the last 12 months, ${repos} public repositories. Main languages: ${top.filter((l) => l.name !== 'Other').map((l) => l.name).join(', ')}.`;
  const css = '.up{transform-box:fill-box;transform-origin:bottom;animation:up .9s cubic-bezier(.2,.7,.2,1) both}@keyframes up{from{transform:translateY(420px)}}';
  const skyline = (list, W, floor, hmax) => {
    const bw = W / list.length, max = Math.max(1, ...list);
    return list.map((v, i) => {
      const h = 12 + (v / max) * hmax, x = i * bw, peak = v === max, wn = bw * 0.24;
      let o = rect(x.toFixed(1), (floor - h).toFixed(1), (bw - 2).toFixed(1), h.toFixed(1), peak ? C.gold[1] : C.ground[0]);
      for (let r = 0; r * wn * 2 + wn * 2 < h; r++) for (const c of [0, 1]) if ((r * 5 + c * 3 + i) % 3) o += rect((x + bw * (0.18 + c * 0.38)).toFixed(1), (floor - h + wn + r * wn * 2).toFixed(1), wn.toFixed(1), wn.toFixed(1), peak ? C.navy : C.lit);
      return `<g class="up" style="animation-delay:${((i / list.length) * 0.8).toFixed(2)}s">${o}</g>`;
    }).join('');
  };
  const strip = (y, W, h) => { let x = 0; return top.map((l, i) => { const w = (l.pct / 100) * W, o = rect(x.toFixed(1), y, w.toFixed(1), h, colors[i]); x += w; return o; }).join(''); };
  const item = (s, l, i, x, y, z) => `<circle cx="${x + z * 0.36}" cy="${y - z * 0.36}" r="${z * 0.36}" fill="${colors[i]}"/>` + s.text(`${l.name} ${Math.round(l.pct)}%`, x + z, y, z, { fill: C.white });
  {
    const s = sheet(), z = 23, ws = top.map((l) => measure(`${l.name} ${Math.round(l.pct)}%`, z) + z), g = (1096 - ws.reduce((a, b) => a + b, 0)) / Math.max(1, top.length - 1);
    let x = 52;
    save('stats-wide', { w: 1200, h: 560, s, bg: C.sky, title, css, body: `<circle cx="1100" cy="84" r="40" fill="${C.litline}"/>
${s.text(fmt(total), 50, 118, 96, { face: 'display', fill: C.white })}${s.text('contributions in the last 12 months', 54, 164, 27, { fill: C.white })}${s.text(`${repos} public repositories`, 54, 204, 27, { face: 'bold', fill: C.litline })}
${skyline(weeks, 1200, 470, 290)}${strip(470, 1200, 14)}${rect(0, 484, 1200, 76, C.sky)}${top.map((l, i) => { const o = item(s, l, i, x, 532, z); x += ws[i] + g; return o; }).join('')}` });
  }
  {
    const s = sheet();
    save('stats-narrow', { w: 840, h: 1000, s, bg: C.sky, title, css, body: `<circle cx="740" cy="110" r="46" fill="${C.litline}"/>
${s.text(fmt(total), 46, 160, 136, { face: 'display', fill: C.white })}${s.text('contributions in the last 12 months', 50, 226, 38, { fill: C.white })}${s.text(`${repos} public repositories`, 50, 280, 38, { face: 'bold', fill: C.litline })}
${skyline(weeks.slice(-26), 840, 740, 360)}${strip(740, 840, 22)}${rect(0, 762, 840, 238, C.sky)}${top.map((l, i) => item(s, l, i, 50 + (i % 2) * 390, 832 + Math.floor(i / 2) * 60, 35)).join('')}` });
  }
}
