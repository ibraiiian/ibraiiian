// Shared drawing helpers: palette, outlined type and the SVG wrapper.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const { faces } = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

export const C = {
  sky: '#171A46', navy: '#14163B', white: '#FFFFFF', lit: '#FFE79A', litline: '#FFD25E', dim: '#4A4F9C', ink: '#14163B', red: '#EE4B3E',
  road: '#22265F', lane: '#7A82D6',
  ground: ['#343A86', '#262B69', '#1F2358'], steel: ['#D3E5FF', '#8FB5F2', '#5F86CE'], peach: ['#FFD9B8', '#FF9E6D', '#DB764C'],
  mint: ['#CBFFEA', '#5FD3AE', '#33A387'], gold: ['#FFE58F', '#FFC23D', '#DE9C1E'], redbox: ['#FF8A7C', '#EE4B3E', '#C2352B'],
  cream3: ['#FFFFFF', '#F3E9D8', '#D2C5AE'], cream: ['#FFFFFF', '#F3E9D8', '#D2C5AE'], brick: ['#E88767', '#C95F41', '#A4472D'],
  carton: ['#F0C48C', '#D9A25F', '#B78243'], leaf: ['#6FE0A6', '#2FA57B', '#1F7F5F'], trunk: ['#8A5A3C', '#8A5A3C', '#6E452C'],
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function measure(str, size, face = 'text') {
  const f = faces[face];
  let w = 0;
  [...str].forEach((c, i, a) => { w += (f.glyphs[c] ?? f.glyphs['?'])[0] + (f.kern[c + (a[i + 1] ?? '')] ?? 0); });
  return (w * size) / 1000;
}

export function wrap(str, size, width, face = 'text') {
  const lines = [''];
  for (const word of str.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (measure(next, size, face) > width && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

// Type is drawn as outlines, so it looks the same on every device.
export function sheet() {
  const used = new Map();
  const text = (str, x, y, size, { face = 'text', fill = C.ink, anchor = 'start', attrs = '' } = {}) => {
    const f = faces[face];
    const w = measure(str, size, face);
    let cx = 0, out = '';
    [...str].forEach((c, i, a) => {
      const ch = f.glyphs[c] ? c : '?';
      const id = `${face[0]}${ch.codePointAt(0).toString(16)}`;
      if (f.glyphs[ch][1]) { used.set(id, f.glyphs[ch][1]); out += `<use href="#${id}" x="${cx}"/>`; }
      cx += f.glyphs[ch][0] + (f.kern[c + (a[i + 1] ?? '')] ?? 0);
    });
    const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    return `<g ${attrs} fill="${fill}"><g transform="translate(${x0.toFixed(1)} ${y}) scale(${size / 1000})">${out}</g></g>`;
  };
  const para = (str, x, y, size, width, opt = {}) =>
    wrap(str, size, width, opt.face).map((l, i) => text(l, x, y + i * size * (opt.lead ?? 1.32), size, opt)).join('');
  const defs = () => `<defs>${[...used].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')}</defs>`;
  return { text, para, defs };
}

// Shapes sit in their final place by default; animation only adds the way in.
export function save(name, { w, h, title, css = '', body, s, bg }) {
  mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
  writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
${s.defs()}
${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}
${body}
</svg>
`);
}

export const rect = (x, y, w, h, fill, attrs = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attrs}/>`;
