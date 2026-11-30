// Workflow terminal (Claude Code) and recruiter boarding pass.
import { SANS, MONO, esc, svg, reduced } from './theme.mjs';

const CLAUDE = 'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z';
const VERCEL = 'M24 22.525H0l12-21.05 12 21.05z';
const CLAUDE_ORANGE = '#D97757';

const logo = (path, x, y, size, fill, extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})"${extra}><path d="${path}" fill="${fill}"/></g>`;

/* ----------------------------------------------------------- workflow */
export function workflow(t) {
  const W = 1200, H = 480, T = 20; // one loop = T seconds
  const pct = (s) => ((s / T) * 100).toFixed(2);
  const CH = 10.25; // approx. advance of 17px monospace
  let at = 0.6, css = '', n = 0;

  // kind: cmd (typed by me), out (printed by the tool)
  const lines = [
    { k: 'cmd', p: '$', s: 'claude', st: 0 },
    { k: 'hello' },
    { k: 'cmd', p: '>', s: 'plan an inventory report for the POS', st: 1 },
    { k: 'out', s: 'Read 14 files · drafted a 5-step plan', st: 1 },
    { k: 'cmd', p: '>', s: 'looks right. build it and run the tests', st: 2 },
    { k: 'out', s: 'Edited 6 files · go test ./... ok', st: 3 },
    { k: 'cmd', p: '$', s: 'git push && vercel --prod', st: 4 },
    { k: 'done', s: 'Shipped. Reviewed by a human: me.', st: 4 },
  ];
  const stationAt = [];
  const x0 = 72, y0 = 150, lh = 34;

  const body = lines.map((L, i) => {
    const y = y0 + i * lh, id = `l${n++}`;
    const typed = L.k === 'cmd';
    const dur = typed ? Math.max(0.6, L.s.length * 0.045) : 0.25;
    const start = at; at += dur + (typed ? 0.5 : 0.9);
    if (L.st !== undefined && stationAt[L.st] === undefined) stationAt[L.st] = start;
    css += `@keyframes ${id}{0%,${pct(start)}%{opacity:0}${pct(start + 0.01)}%,95%{opacity:1}100%{opacity:0}}
.${id}{animation:${id} ${T}s linear infinite both}`;
    let content;
    if (L.k === 'hello') {
      content = `<rect x="${x0 - 8}" y="${y - 22}" width="330" height="32" rx="6" fill="none" stroke="${CLAUDE_ORANGE}" stroke-opacity=".6"/>
${logo(CLAUDE, x0 + 2, y - 15, 18, CLAUDE_ORANGE)}<text x="${x0 + 30}" y="${y}" class="t" fill="${t.text}">Welcome to <tspan font-weight="700">Claude Code</tspan></text>`;
    } else if (typed) {
      const w = (L.s.length + 2) * CH + 8;
      const cid = `c${id}`;
      css += `@keyframes ${cid}{0%,${pct(start)}%{transform:translateX(0);animation-timing-function:steps(${L.s.length + 1},end)}${pct(start + dur)}%,100%{transform:translateX(${w.toFixed(0)}px)}}
.${cid}{transform:translateX(${w.toFixed(0)}px);animation:${cid} ${T}s linear infinite both}`;
      content = `<text x="${x0}" y="${y}" class="t"><tspan fill="${L.p === '$' ? t.muted : CLAUDE_ORANGE}">${L.p}</tspan> <tspan fill="${t.text}">${esc(L.s)}</tspan></text>
<rect x="${x0 + CH * 2 - 2}" y="${y - 20}" width="${w.toFixed(0)}" height="28" fill="${t.surface}" class="${cid}"/>`;
    } else {
      const c = L.k === 'done' ? t.green : t.muted;
      content = `<text x="${x0}" y="${y}" class="t"><tspan fill="${L.k === 'done' ? t.green : CLAUDE_ORANGE}">${L.k === 'done' ? '✓' : '●'}</tspan> <tspan fill="${c}">${esc(L.s)}</tspan></text>`;
    }
    return `<g class="${id}">${content}</g>`;
  }).join('\n');

  // cursor sits after the last line
  const cy = y0 + lines.length * lh;
  const cursor = `<rect x="${x0}" y="${cy - 17}" width="10" height="20" fill="${t.text}" class="cur"/>`;

  // stations on the right, lighting up in sync with the terminal
  const stations = [
    { n: 'BRIEF', d: 'Talk to the user', icon: null },
    { n: 'PLAN', d: 'Claude Code + me', icon: CLAUDE },
    { n: 'BUILD', d: 'Claude Code + me', icon: CLAUDE },
    { n: 'TEST', d: 'go test · manual QA', icon: null },
    { n: 'SHIP', d: 'Vercel', icon: VERCEL },
  ];
  const sx = 860, sy0 = 120, sstep = 72;
  const firstAt = 0.3;
  stationAt[0] = firstAt;
  const rail = `<line x1="${sx}" y1="${sy0}" x2="${sx}" y2="${sy0 + sstep * 4}" stroke="${t.track}" stroke-width="6" stroke-linecap="round"/>`;
  const progress = stations.slice(1).map((_, i) => {
    const a = stationAt[i], b = stationAt[i + 1], id = `r${i}`;
    css += `@keyframes ${id}{0%,${pct(a)}%{transform:scaleY(0)}${pct(b)}%,95%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.${id}{animation:${id} ${T}s ease-in-out infinite both;transform-box:fill-box;transform-origin:top}`;
    return `<rect x="${sx - 3}" y="${sy0 + i * sstep}" width="6" height="${sstep}" fill="${t.amber}" class="${id}"/>`;
  }).join('\n');
  const st = stations.map((S, i) => {
    const y = sy0 + i * sstep, id = `s${i}`, a = stationAt[i];
    css += `@keyframes ${id}{0%,${pct(a)}%{fill:${t.surface}}${pct(a + 0.2)}%,95%{fill:${t.amber}}100%{fill:${t.surface}}}
.${id}{animation:${id} ${T}s linear infinite both}`;
    const icon = S.icon ? logo(S.icon, sx + 170, y - 11, 22, S.icon === CLAUDE ? CLAUDE_ORANGE : t.text) : '';
    return `<circle cx="${sx}" cy="${y}" r="11" stroke="${t.amber}" stroke-width="4" fill="${t.amber}" class="${id}"/>
<text x="${sx + 28}" y="${y - 2}" class="sn">${S.n}</text><text x="${sx + 28}" y="${y + 17}" class="sd">${S.d}</text>${icon}`;
  }).join('\n');

  return svg(W, H, `<style>
.t{font:500 17px ${MONO}}
.ttl{font:700 13px ${MONO};fill:${t.text};letter-spacing:2.5px}
.cap{font:600 11px ${MONO};fill:${t.muted};letter-spacing:1.8px}
.sn{font:800 15px ${MONO};fill:${t.text};letter-spacing:2px}
.sd{font:400 14px ${SANS};fill:${t.muted}}
.cur{animation:blink 1s steps(2,start) infinite}@keyframes blink{50%{opacity:0}}
${css}
${reduced}
</style>
<text x="40" y="36" class="ttl">WORKFLOW</text>
<text x="160" y="36" class="cap">HOW A FEATURE GETS FROM IDEA TO PRODUCTION</text>
${logo(CLAUDE, W - 232, 20, 22, CLAUDE_ORANGE)}
<text x="${W - 40}" y="37" text-anchor="end" style="font:600 15px ${SANS};fill:${t.text}">Built with Claude Code</text>
<rect x="40" y="70" width="740" height="${H - 100}" rx="14" fill="${t.surface}" stroke="${t.track}" stroke-width="1.5"/>
<line x1="40" y1="108" x2="780" y2="108" stroke="${t.track}"/>
<circle cx="66" cy="89" r="6" fill="#FF5F57"/><circle cx="86" cy="89" r="6" fill="#FEBC2E"/><circle cx="106" cy="89" r="6" fill="#28C840"/>
<text x="410" y="94" text-anchor="middle" class="cap">claude — ~/project</text>
<defs><clipPath id="term"><rect x="40" y="108" width="740" height="${H - 138}"/></clipPath></defs>
<g clip-path="url(#term)">${body}
<g class="l${n - 1}">${cursor}</g></g>
${rail}
${progress}
${st}`,
    'Workflow: brief, plan and build with Claude Code, test, then ship to Vercel');
}

/* ------------------------------------------------------- boarding pass */
export function pass(t) {
  const W = 1200, H = 400, L = 40, R = 1160, cut = 860, top = 30, bot = 370;
  const shape = `M${L + 18} ${top} H${cut - 16} a16 16 0 0 0 32 0 H${R - 18} a18 18 0 0 1 18 18 V${bot - 18} a18 18 0 0 1 -18 18 H${cut + 16} a16 16 0 0 0 -32 0 H${L + 18} a18 18 0 0 1 -18 -18 V${top + 18} a18 18 0 0 1 18 -18 Z`;
  const field = (x, y, k, v, big = false, d = 0) =>
    `<g class="rise" style="animation-delay:${d}s"><text x="${x}" y="${y}" class="k">${k}</text><text x="${x}" y="${y + (big ? 40 : 26)}" class="${big ? 'vb' : 'v'}">${esc(v)}</text></g>`;

  // deterministic barcode
  let seed = 11, bx = cut + 44, bars = '';
  while (bx < R - 44) {
    seed = (seed * 9301 + 49297) % 233280;
    const w = 1 + (seed % 4);
    if (seed % 3) bars += `<rect x="${bx}" y="290" width="${w}" height="48" fill="${t.text}"/>`;
    bx += w + 2;
  }

  return svg(W, H, `<style>
.k{font:600 11px ${MONO};fill:${t.muted};letter-spacing:2px}
.v{font:600 19px ${SANS};fill:${t.text}}
.vb{font:800 38px ${SANS};fill:${t.text};letter-spacing:-1px}
.code{font:800 54px ${MONO};fill:${t.text};letter-spacing:-1px}
.rise{animation:rise .6s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(8px)}}
.bars{animation:scan 1s 1s steps(24,end) both}@keyframes scan{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.stamp{animation:stamp .5s 1.6s cubic-bezier(.3,1.5,.5,1) both;transform-box:fill-box;transform-origin:center}
@keyframes stamp{from{opacity:0;transform:rotate(-8deg) scale(2.2)}to{opacity:1;transform:rotate(-8deg) scale(1)}}
.shine{transform:translateX(-400px);animation:shine 6s 2.4s ease-in-out infinite}@keyframes shine{0%{transform:translateX(-400px)}40%,100%{transform:translateX(1400px)}}
.plane{animation:fly 3s 1s ease-in-out infinite alternate}@keyframes fly{to{transform:translateX(14px)}}
${reduced}
</style>
<defs>
  <clipPath id="tkt"><path d="${shape}"/></clipPath>
  <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<path d="${shape}" fill="${t.surface}" stroke="${t.track}" stroke-width="1.5"/>
<g clip-path="url(#tkt)">
  <rect x="0" y="${top}" width="${W}" height="46" fill="${t.amber}"/>
  <rect x="0" y="0" width="260" height="${H}" fill="url(#g)" class="shine"/>
</g>
<text x="${L + 30}" y="${top + 30}" style="font:800 15px ${MONO};fill:${t.surface};letter-spacing:3px">BOARDING PASS · LINE I</text>
<text x="${cut - 30}" y="${top + 30}" text-anchor="end" style="font:700 13px ${MONO};fill:${t.surface};letter-spacing:2px">FOR RECRUITERS</text>
<text x="${cut + 30}" y="${top + 30}" style="font:800 15px ${MONO};fill:${t.surface};letter-spacing:3px">STUB</text>
<line x1="${cut}" y1="${top + 20}" x2="${cut}" y2="${bot - 20}" stroke="${t.track}" stroke-width="2" stroke-dasharray="6 7"/>
${field(L + 30, 116, 'PASSENGER', 'Ibrahim Bahaly', true, 0.2)}
${field(L + 30, 214, 'ROLE', 'Full-stack Developer', false, 0.35)}
${field(L + 300, 214, 'BASED IN', 'Indonesia', false, 0.45)}
${field(L + 520, 214, 'EXPERIENCE', '2+ years', false, 0.55)}
${field(L + 30, 290, 'MAIN STACK', 'Laravel · Go · Vue · Next.js', false, 0.65)}
${field(L + 400, 290, 'OPEN TO', 'Full-time · Freelance', false, 0.75)}
<g class="stamp"><rect x="${cut - 240}" y="100" width="190" height="56" rx="8" fill="none" stroke="${t.green}" stroke-width="3.5"/>
<text x="${cut - 145}" y="137" text-anchor="middle" style="font:900 21px ${MONO};fill:${t.green};letter-spacing:2px">OPEN TO WORK</text></g>
<g class="rise" style="animation-delay:.4s">
  <text x="${cut + 44}" y="126" class="k">FROM</text><text x="${R - 44}" y="126" text-anchor="end" class="k">TO</text>
  <text x="${cut + 44}" y="182" class="code">IDE</text><text x="${R - 44}" y="182" text-anchor="end" class="code">PRD</text>
  <g class="plane"><path d="M${cut + 140} 162 h22 l-6 -6 m6 6 l-6 6" fill="none" stroke="${t.amber}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
  <text x="${cut + 44}" y="204" class="k">IDEA</text><text x="${R - 44}" y="204" text-anchor="end" class="k">PRODUCTION</text>
  <text x="${cut + 44}" y="250" class="k">SEAT</text><text x="${cut + 44}" y="274" class="v">FS-01</text>
  <text x="${R - 44}" y="250" text-anchor="end" class="k">GATE</text><text x="${R - 44}" y="274" text-anchor="end" class="v">Email ↓</text>
</g>
<g class="bars">${bars}</g>`,
    'Boarding pass for recruiters: Ibrahim Bahaly, full-stack developer based in Indonesia, 2+ years, Laravel, Go, Vue, Next.js, open to full-time and freelance');
}
