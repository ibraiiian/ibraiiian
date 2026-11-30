// Builds assets/ridership-{dark,light}.svg from live GitHub data.
// Run: GH_TOKEN=... node scripts/build-stats.mjs   (the workflow runs it daily)
import { writeFileSync, mkdirSync } from 'node:fs';
import { SANS, MONO, themes, esc, svg, reduced } from './theme.mjs';

const LOGIN = process.env.GH_LOGIN || 'ibraiiian';
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error('GH_TOKEN is required');

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

const { user } = await gql(`query($login:String!){user(login:$login){
  followers{totalCount}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){totalCount nodes{stargazerCount
    languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`, { login: LOGIN });

const cal = user.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.map((w) => w.contributionDays.reduce((a, d) => a + d.contributionCount, 0));
const repos = user.repositories.nodes;
const stars = repos.reduce((a, r) => a + r.stargazerCount, 0);
const langs = new Map();
for (const r of repos) for (const e of r.languages.edges) {
  const cur = langs.get(e.node.name) || { size: 0, color: e.node.color || '#8B949E' };
  cur.size += e.size; langs.set(e.node.name, cur);
}
const total = [...langs.values()].reduce((a, l) => a + l.size, 0) || 1;
let top = [...langs.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 5)
  .map(([name, l]) => ({ name, color: l.color, pct: (l.size / total) * 100 }));
const rest = 100 - top.reduce((a, l) => a + l.pct, 0);
if (rest > 0.5) top.push({ name: 'Other', color: null, pct: rest });

const fmt = (n) => n.toLocaleString('en-US');
const stats = [
  [fmt(cal.totalContributions), 'CONTRIBUTIONS / 12 MO'],
  [fmt(user.repositories.totalCount), 'PUBLIC REPOS'],
  [fmt(stars), 'STARS EARNED'],
  [fmt(user.followers.totalCount), 'FOLLOWERS'],
];

function ridership(t) {
  const W = 1200, H = 380, cx0 = 520, cx1 = 1160, base = 236, ch = 150;
  const max = Math.max(1, ...weeks), peak = weeks.indexOf(max);
  const step = (cx1 - cx0) / weeks.length, bw = Math.max(3, step * 0.62);
  const bars = weeks.map((v, i) => {
    const h = Math.max(2, (v / max) * ch), x = cx0 + i * step;
    const hot = i === peak;
    return `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(2, bw / 2)}" fill="${hot ? t.amber : t.text}" opacity="${hot ? 1 : v ? 0.28 : 0.1}" class="bar" style="animation-delay:${(0.3 + i * 0.018).toFixed(3)}s"/>`;
  }).join('\n');
  const px = cx0 + peak * step + bw / 2;
  const peakLabel = `<g class="rise" style="animation-delay:1.4s"><line x1="${px}" y1="${base - (max / max) * ch - 8}" x2="${px}" y2="${base - ch - 22}" stroke="${t.amber}" stroke-dasharray="2 3"/>
<text x="${px}" y="${base - ch - 30}" text-anchor="${px > cx1 - 80 ? 'end' : px < cx0 + 80 ? 'start' : 'middle'}" class="cap" fill="${t.amber}">PEAK · ${max} / WEEK</text></g>`;

  const nums = stats.map(([v, l], i) => {
    const x = 60 + (i % 2) * 220, y = 120 + Math.floor(i / 2) * 104;
    return `<g class="rise" style="animation-delay:${(0.1 + i * 0.1).toFixed(2)}s"><text x="${x}" y="${y}" class="num">${esc(v)}</text><text x="${x}" y="${y + 26}" class="cap">${l}</text></g>`;
  }).join('\n');

  let lx = 60;
  const LW = W - 120;
  const strip = top.map((l, i) => {
    const w = (l.pct / 100) * LW, x = lx; lx += w;
    return `<rect x="${x.toFixed(1)}" y="312" width="${Math.max(0, w - 3).toFixed(1)}" height="10" rx="3" fill="${l.color || t.track}" class="seg" style="animation-delay:${(1 + i * 0.12).toFixed(2)}s"/>`;
  }).join('\n');
  const legend = top.map((l, i) => {
    const x = 60 + i * (LW / top.length);
    return `<g class="rise" style="animation-delay:${(1.2 + i * 0.1).toFixed(2)}s"><circle cx="${x + 5}" cy="348" r="5" fill="${l.color || t.track}"/><text x="${x + 18}" y="353" class="lang">${esc(l.name)} <tspan fill="${t.muted}">${l.pct.toFixed(1)}%</tspan></text></g>`;
  }).join('\n');

  return svg(W, H, `<style>
.num{font:800 46px ${SANS};fill:${t.text};letter-spacing:-1.5px}
.cap{font:600 11px ${MONO};fill:${t.muted};letter-spacing:1.8px}
.lang{font:500 14px ${SANS};fill:${t.text}}
.ttl{font:700 13px ${MONO};fill:${t.text};letter-spacing:2.5px}
.rise{animation:rise .6s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(8px)}}
.bar{animation:grow .7s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:bottom}
@keyframes grow{from{transform:scaleY(0)}}
.seg{animation:fill .8s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:left}
@keyframes fill{from{transform:scaleX(0)}}
${reduced}
</style>
<text x="60" y="40" class="ttl">RIDERSHIP</text>
<text x="190" y="40" class="cap">WEEKLY CONTRIBUTIONS · LAST 12 MONTHS · UPDATED ${new Date().toISOString().slice(0, 10)}</text>
${nums}
<line x1="${cx0}" y1="${base + 1}" x2="${cx1}" y2="${base + 1}" stroke="${t.track}" stroke-width="2"/>
${bars}
${peakLabel}
<text x="60" y="296" class="cap">LANGUAGES ACROSS PUBLIC REPOS</text>
${strip}
${legend}`,
    `GitHub stats for ${LOGIN}: ${stats.map(([v, l]) => `${v} ${l.toLowerCase()}`).join(', ')}`);
}

mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
for (const [name, t] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/ridership-${name}.svg`, import.meta.url), ridership(t));
}
console.log('ridership written', stats);
