// Generates the hand-made animated SVGs in assets/. Run: node scripts/build-static.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { SANS, MONO, themes, esc, svg, reduced } from './theme.mjs';
import { workflow, pass } from './extras.mjs';

mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
const out = (name, content) => writeFileSync(new URL(`../assets/${name}`, import.meta.url), content);

/* ---------------------------------------------------------------- header */
function header(t) {
  const W = 1200, H = 360, y = 296, x0 = 60, x1 = 1140;
  const stops = ['HTML', 'PHP', 'LARAVEL', 'VUE', 'NEXT.JS', 'GO', 'NEXT STOP'];
  const xs = stops.map((_, i) => x0 + ((x1 - x0) * i) / (stops.length - 1));

  // Train keyframes: travel between stations, dwell at each one.
  const seg = 100 / (stops.length - 1);
  let kf = '';
  xs.forEach((x, i) => {
    const p = i * seg;
    kf += `${p.toFixed(2)}%{transform:translateX(${x - x0}px)}`;
    if (i < xs.length - 1) kf += `${(p + seg * 0.3).toFixed(2)}%{transform:translateX(${x - x0}px)}`;
  });

  const stations = xs.map((x, i) => {
    const last = i === xs.length - 1;
    return `<g class="st" style="animation-delay:${(0.6 + i * 0.18).toFixed(2)}s">
  <circle cx="${x}" cy="${y}" r="${last ? 9 : 7}" fill="${last ? t.amber : 'none'}" stroke="${t.amber}" stroke-width="3" class="dot"/>
  <text x="${x}" y="${y + 36}" text-anchor="${i === 0 ? 'start' : last ? 'end' : 'middle'}" class="lbl"${last ? ` fill="${t.amber}"` : ''}>${stops[i]}</text>
</g>`;
  }).join('\n');

  return svg(W, H, `<style>
.tag{font:600 14px ${MONO};fill:${t.muted};letter-spacing:2px}
.name{font:800 92px ${SANS};fill:${t.text};letter-spacing:-3.5px}
.sub{font:400 21px ${SANS};fill:${t.muted}}
.sub b{fill:${t.text};font-weight:600}
.lbl{font:600 12px ${MONO};fill:${t.muted};letter-spacing:1.5px}
.rise{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
.d1{animation-delay:.1s}.d2{animation-delay:.25s}.d3{animation-delay:.4s}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
.draw{stroke-dasharray:1;animation:draw 1.6s .5s cubic-bezier(.6,0,.2,1) both}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.st{animation:pop .45s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:center}
@keyframes pop{from{opacity:0;transform:scale(.3)}}
.train{animation:ride 14s 2.4s ease-in-out infinite both}
@keyframes ride{${kf}}
.blink{animation:blink 1.4s steps(2,start) infinite}
@keyframes blink{50%{opacity:.15}}
${reduced}
</style>
<g class="rise">
  <circle cx="74" cy="56" r="14" fill="${t.amber}"/>
  <text x="74" y="61" text-anchor="middle" style="font:800 15px ${SANS};fill:${t.surface}">I</text>
  <text x="100" y="61" class="tag">LINE I · IBRAIIIAN · INDONESIA</text>
</g>
<g class="rise">
  <circle cx="${W - 186}" cy="56" r="5" fill="${t.green}" class="blink"/>
  <text x="${W - 60}" y="61" text-anchor="end" class="tag">IN SERVICE</text>
</g>
<text x="56" y="168" class="name rise d1">Ibrahim Bahaly</text>
<text x="60" y="214" class="sub rise d2"><tspan style="fill:${t.text};font-weight:600">Full-stack developer.</tspan> Laravel, Go, Vue and Next.js.</text>
<text x="60" y="244" class="sub rise d3">I build cashier, warehouse, attendance and school systems for real businesses.</text>
<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${t.track}" stroke-width="6" stroke-linecap="round"/>
<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${t.amber}" stroke-width="6" stroke-linecap="round" pathLength="1" class="draw"/>
${stations}
<g class="train"><rect x="${x0 - 23}" y="${y - 7}" width="46" height="14" rx="7" fill="${t.text}"/><rect x="${x0 + 11}" y="${y - 3}" width="6" height="6" rx="2" fill="${t.amber}"/></g>`,
    'Ibrahim Bahaly — full-stack developer. Laravel, Go, Vue and Next.js.');
}

/* ----------------------------------------------------------------- board */
// Split-flap departures board. Dark in both themes on purpose: it is a physical board.
function board() {
  const rows = [
    { line: 'B', c: '#FFB020', dest: 'K-MATE', via: 'Vue · Go · AI assistant', plat: '1', status: 'IN SERVICE' },
    { line: 'B', c: '#FFB020', dest: 'TETRA ENGINE', via: 'Go · scheduler · WMS', plat: '2', status: 'IN SERVICE' },
    { line: 'D', c: '#FF6B6B', dest: 'WIFI ATTENDANCE', via: 'Laravel · MikroTik API', plat: '3', status: 'ON TIME' },
    { line: 'F', c: '#4CC9F0', dest: 'IBRABRAIN', via: 'Next.js · second brain', plat: '4', status: 'BOARDING' },
    { line: 'F', c: '#4CC9F0', dest: 'JUJURLY MOOD', via: 'Next.js · face AI', plat: '5', status: 'ON TIME' },
    { line: 'B', c: '#FFB020', dest: 'MRT SCHEDULES', via: 'Go · REST API', plat: '6', status: 'BOARDING' },
  ];
  const statusColor = { 'IN SERVICE': '#3FB950', 'ON TIME': '#E6EDF3', BOARDING: '#FFB020' };
  const W = 1200, top = 150, rh = 58, H = top + rows.length * rh + 70;
  const CW = 19, CELLS = 16, glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let seed = 7;
  const rnd = () => glyphs[(seed = (seed * 9301 + 49297) % 233280) % glyphs.length];

  const flap = (x, y, ch, d) => {
    const cy = y - 21;
    return `<rect x="${x}" y="${cy}" width="${CW - 2}" height="30" rx="3" fill="#161B22"/>
<line x1="${x}" y1="${cy + 15}" x2="${x + CW - 2}" y2="${cy + 15}" stroke="#05070A" stroke-width="1.2"/>
<text x="${x + (CW - 2) / 2}" y="${y}" class="f p1" style="animation-delay:${d.toFixed(2)}s">${rnd()}</text>
<text x="${x + (CW - 2) / 2}" y="${y}" class="f p2" style="animation-delay:${(d + 0.09).toFixed(2)}s">${rnd()}</text>
<text x="${x + (CW - 2) / 2}" y="${y}" class="f fin" style="animation-delay:${(d + 0.18).toFixed(2)}s">${esc(ch)}</text>`;
  };

  const body = rows.map((r, i) => {
    const y = top + i * rh + 28, base = 0.4 + i * 0.22;
    const cells = r.dest.padEnd(CELLS).split('').map((ch, j) => flap(110 + j * CW, y, ch === ' ' ? '' : ch, base + j * 0.035)).join('\n');
    return `<line x1="32" y1="${top + i * rh}" x2="${W - 32}" y2="${top + i * rh}" stroke="#1C222B"/>
<circle cx="62" cy="${y - 6}" r="15" fill="${r.c}"/>
<text x="62" y="${y - 1}" text-anchor="middle" style="font:800 15px ${SANS};fill:#0B0E13">${r.line}</text>
${cells}
<text x="440" y="${y}" class="via">${esc(r.via)}</text>
${flap(790, y, r.plat, base + 0.3)}
<text x="900" y="${y}" class="stat${r.status === 'BOARDING' ? ' blink' : ''}" fill="${statusColor[r.status]}">${r.status}</text>`;
  }).join('\n');

  const ticker = 'THANK YOU FOR RIDING LINE I  ·  MIND THE GAP BETWEEN IDEA AND PRODUCTION  ·  NEXT STOP: SYSTEM DESIGN  ·  ';
  const tickY = H - 30;

  return svg(W, H, `<style>
.f{font:700 19px ${MONO};fill:#FFB020;text-anchor:middle}
.p1{opacity:0;animation:p1 .01s both}@keyframes p1{from{opacity:1}to{opacity:0}}
.p2{opacity:0;animation:p2 .09s}@keyframes p2{0%,100%{opacity:1}}
.fin{animation:fin .01s both}@keyframes fin{from{opacity:0}to{opacity:1}}
.via{font:400 16px ${MONO};fill:#8B949E}
.stat{font:700 16px ${MONO};letter-spacing:1.5px}
.hd{font:600 12px ${MONO};fill:#6E7681;letter-spacing:2px}
.blink{animation:blink 1.1s steps(2,start) infinite}@keyframes blink{50%{opacity:.2}}
.tick{font:600 13px ${MONO};fill:#6E7681;letter-spacing:2px;animation:tick 28s linear infinite}
@keyframes tick{to{transform:translateX(-50%)}}
${reduced}
</style>
<defs><clipPath id="tk"><rect x="32" y="${tickY - 20}" width="${W - 64}" height="30"/></clipPath></defs>
<rect width="${W}" height="${H}" rx="18" fill="#0B0E13"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="17" fill="none" stroke="#21262D" stroke-width="2"/>
<text x="40" y="64" style="font:800 30px ${MONO};fill:#FFB020;letter-spacing:3px">DEPARTURES</text>
<text x="40" y="90" style="font:500 14px ${MONO};fill:#6E7681;letter-spacing:3px">KEBERANGKATAN · SELECTED PROJECTS</text>
<text x="${W - 40}" y="64" text-anchor="end" style="font:700 22px ${MONO};fill:#E6EDF3;letter-spacing:2px">LINE I</text>
<text x="${W - 40}" y="90" text-anchor="end" class="hd">GITHUB.COM/IBRAIIIAN</text>
<text x="40" y="${top - 14}" class="hd">LINE</text>
<text x="110" y="${top - 14}" class="hd">DESTINATION</text>
<text x="440" y="${top - 14}" class="hd">VIA</text>
<text x="790" y="${top - 14}" class="hd">PLAT</text>
<text x="900" y="${top - 14}" class="hd">STATUS</text>
${body}
<line x1="32" y1="${top + rows.length * rh}" x2="${W - 32}" y2="${top + rows.length * rh}" stroke="#1C222B"/>
<g clip-path="url(#tk)"><text x="40" y="${tickY}" class="tick">${(ticker + ticker + ticker + ticker).trim()}</text></g>`,
    'Departures board of selected projects: K-Mate, Tetra Engine, WiFi Attendance, IbraBrain, Jujurly Mood, MRT Schedules');
}

/* ----------------------------------------------------------------- route map */
function routes(t) {
  const W = 1200, H = 430, X = 900, Y = 215;
  const lines = [
    { code: 'F', name: 'FRONTEND', c: t.cyan, y: 95, d: `M70 95 H${X - 120} L${X} ${Y}`, stops: ['HTML/CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind'], above: true },
    { code: 'B', name: 'BACKEND', c: t.amber, y: Y, d: `M70 ${Y} H${X}`, stops: ['PHP', 'Laravel', 'Node.js', 'Express', 'Go', 'REST APIs'], above: true },
    { code: 'D', name: 'DATA & OPS', c: t.red, y: 335, d: `M70 335 H${X - 120} L${X} ${Y}`, stops: ['MySQL', 'PostgreSQL', 'Supabase', 'Firebase', 'Docker', 'Git'], above: false },
  ];
  const sx = (i) => 130 + i * 122;

  const body = lines.map((L, li) => {
    const st = L.stops.map((s, i) => {
      const x = sx(i), d = (0.5 + li * 0.25 + i * 0.12).toFixed(2);
      return `<g class="st" style="animation-delay:${d}s"><circle cx="${x}" cy="${L.y}" r="7" fill="${t.surface}" stroke="${L.c}" stroke-width="3.5"/></g>
<text x="${x}" y="${L.above ? L.y - 20 : L.y + 32}" text-anchor="middle" class="lbl rise" style="animation-delay:${d}s">${esc(s)}</text>`;
    }).join('\n');
    return `<path d="${L.d}" fill="none" stroke="${t.track}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${L.d}" fill="none" stroke="${L.c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="draw" style="animation-delay:${(0.2 + li * 0.25).toFixed(2)}s"/>
<g class="rise" style="animation-delay:${(0.2 + li * 0.25).toFixed(2)}s"><circle cx="42" cy="${L.y}" r="15" fill="${L.c}"/>
<text x="42" y="${L.y + 5}" text-anchor="middle" style="font:800 14px ${SANS};fill:${t.surface}">${L.code}</text></g>
${st}
<circle r="6" fill="${t.text}" opacity=".9"><animateMotion dur="${7 + li * 1.3}s" begin="${2.2 + li * 0.7}s" repeatCount="indefinite" path="${L.d}" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1" fill="freeze"/></circle>`;
  }).join('\n');

  const legend = lines.map((L, i) => `<g transform="translate(${70 + i * 190} ${H - 22})"><rect width="22" height="6" y="-5" rx="3" fill="${L.c}"/><text x="32" y="1" class="leg">${L.code} · ${esc(L.name)}</text></g>`).join('');

  return svg(W, H, `<style>
.lbl{font:500 14px ${SANS};fill:${t.text}}
.leg{font:600 11px ${MONO};fill:${t.muted};letter-spacing:1.5px}
.big{font:800 13px ${MONO};fill:${t.text};letter-spacing:2px}
.draw{stroke-dasharray:1;animation:draw 1.5s cubic-bezier(.6,0,.2,1) both}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.st{animation:pop .45s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:center}
@keyframes pop{from{opacity:0;transform:scale(.2)}}
.rise{animation:rise .6s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(6px)}}
.ring{animation:ring 2.4s 2s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ring{from{opacity:.7;transform:scale(1)}to{opacity:0;transform:scale(2.4)}}
${reduced}
</style>
<path d="M${X} ${Y} H${W - 70}" fill="none" stroke="${t.track}" stroke-width="12" stroke-linecap="round"/>
<path d="M${X} ${Y} H${W - 70}" fill="none" stroke="${t.text}" stroke-width="12" stroke-linecap="round" pathLength="1" class="draw" style="animation-delay:1.4s"/>
${body}
<circle cx="${X}" cy="${Y}" r="20" fill="none" stroke="${t.text}" stroke-width="2" class="ring"/>
<circle cx="${X}" cy="${Y}" r="18" fill="${t.surface}" stroke="${t.text}" stroke-width="5"/>
<text x="${X + 30}" y="${Y + 40}" class="big rise" style="animation-delay:1.6s">FULL STACK</text>
<text x="${X + 30}" y="${Y + 58}" class="leg rise" style="animation-delay:1.7s">INTERCHANGE</text>
<circle cx="${W - 70}" cy="${Y}" r="11" fill="${t.text}" class="st" style="animation-delay:2s"/>
<text x="${W - 70}" y="${Y - 46}" text-anchor="end" class="big rise" style="animation-delay:2.1s">NEXT</text>
<text x="${W - 70}" y="${Y - 24}" text-anchor="end" class="lbl rise" style="animation-delay:2.1s">System design</text>
${legend}`,
    'Tech stack as a transit map: frontend, backend and data lines meeting at a full-stack interchange');
}

for (const [name, t] of Object.entries(themes)) {
  out(`header-${name}.svg`, header(t));
  out(`routes-${name}.svg`, routes(t));
  out(`workflow-${name}.svg`, workflow(t));
  out(`pass-${name}.svg`, pass(t));
}
out('board.svg', board());
console.log('static assets written');
