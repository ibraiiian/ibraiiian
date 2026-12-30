// Builds assets/stats-*.svg from live GitHub data.
// Run: GH_TOKEN=... node scripts/build-stats.mjs   (the workflow runs it daily)
import { draw } from './stats-art.mjs';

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
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){totalCount nodes{
    languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`, { login: LOGIN });

const cal = user.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.map((w) => w.contributionDays.reduce((a, d) => a + d.contributionCount, 0));
const repos = user.repositories.nodes;
const langs = new Map();
for (const r of repos) for (const e of r.languages.edges) {
  const cur = langs.get(e.node.name) || { size: 0 };
  cur.size += e.size; langs.set(e.node.name, cur);
}
const total = [...langs.values()].reduce((a, l) => a + l.size, 0) || 1;
let top = [...langs.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 5)
  .map(([name, l]) => ({ name, pct: (l.size / total) * 100 }));
const rest = 100 - top.reduce((a, l) => a + l.pct, 0);
if (rest > 0.5) top.push({ name: 'Other', pct: rest });

draw({ total: cal.totalContributions, repos: user.repositories.totalCount, weeks, top });
console.log('stats written', cal.totalContributions, user.repositories.totalCount);
