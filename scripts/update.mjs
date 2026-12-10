// Refreshes the self-updating parts of the profile:
//   - data/traffic.json   daily clone/view counts, kept forever (GitHub only keeps 14 days)
//   - assets/stats.svg    the stat tiles
//   - README.md           the latest-videos block between the VIDEOS markers
//
// Env: GH_TOKEN (public data), TRAFFIC_TOKEN (optional; needs read access to repo
// traffic, falls back to GH_TOKEN). Without traffic access the stored counts are kept.
// Local run: GH_TOKEN=$(gh auth token) node scripts/update.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const OWNER = 'ylove';
const CHANNEL_ID = 'UC7TS7mD0sV69XZxltAr45pQ';
const VIDEO_COUNT = 4;
const root = new URL('../', import.meta.url);
const file = (p) => new URL(p, root);

const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const trafficToken = process.env.TRAFFIC_TOKEN || token;

async function gh(path, tok = token) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'profile-readme-updater',
      ...(tok ? { authorization: `Bearer ${tok}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('en-US');

// ---------- GitHub numbers ----------
const user = await gh(`/users/${OWNER}`);
const repos = (await gh(`/users/${OWNER}/repos?per_page=100&type=owner`)).filter((r) => !r.fork && !r.private);
const stars = repos.reduce((n, r) => n + r.stargazers_count, 0);

const traffic = JSON.parse(readFileSync(file('data/traffic.json'), 'utf8'));
let trafficOk = 0;
let uniqueCloners = 0;
for (const r of repos) {
  try {
    const [clones, views] = await Promise.all([
      gh(`/repos/${OWNER}/${r.name}/traffic/clones`, trafficToken),
      gh(`/repos/${OWNER}/${r.name}/traffic/views`, trafficToken),
    ]);
    const store = (traffic.repos[r.name] ??= { clones: {}, views: {} });
    for (const d of clones.clones) store.clones[d.timestamp.slice(0, 10)] = d.count;
    for (const d of views.views) store.views[d.timestamp.slice(0, 10)] = d.count;
    uniqueCloners += clones.uniques;
    trafficOk++;
  } catch (e) {
    console.warn(`traffic skipped for ${r.name}: ${e.message}`);
  }
}
if (trafficOk) {
  traffic.uniqueCloners14d = uniqueCloners;
  traffic.updated = new Date().toISOString().slice(0, 10);
}
let totalClones = 0;
let firstDay = null;
for (const r of Object.values(traffic.repos)) {
  for (const [day, n] of Object.entries(r.clones)) {
    totalClones += n;
    if (n && (!firstDay || day < firstDay)) firstDay = day;
  }
}
writeFileSync(file('data/traffic.json'), JSON.stringify(traffic, null, 2) + '\n');

// ---------- stats.svg ----------
const since = firstDay
  ? new Date(firstDay + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  : null;
const tiles = [
  totalClones && { value: fmt(totalClones), label: 'repo clones', sub: `since ${since}` },
  traffic.uniqueCloners14d && { value: fmt(traffic.uniqueCloners14d), label: 'unique cloners', sub: 'last 14 days' },
  { value: fmt(stars), label: 'stars', sub: `across ${repos.length} public repos` },
  { value: fmt(user.followers), label: 'followers', sub: 'on GitHub' },
].filter(Boolean);

const W = 1200, H = 222, PAD = 28, GAP = 20;
const tw = (W - PAD * 2 - GAP * (tiles.length - 1)) / tiles.length;
const tileSvg = tiles.map((t, i) => {
  const x = PAD + i * (tw + GAP);
  return `  <g transform="translate(${x} 28)">
    <rect width="${tw}" height="166" rx="14" fill="#0f2436" stroke="#5eead4" stroke-opacity=".22"/>
    <rect x="24" y="24" width="36" height="4" rx="2" fill="#e6b450"/>
    <text x="24" y="86" font-size="54" font-weight="800" fill="#f2fbfa">${esc(t.value)}</text>
    <text x="24" y="118" font-size="23" font-weight="600" fill="#d9f7f5">${esc(t.label)}</text>
    <text x="24" y="145" font-size="19" fill="#8fb3bb">${esc(t.sub)}</text>
  </g>`;
}).join('\n');
const summary = tiles.map((t) => `${t.value} ${t.label} ${t.sub}`).join('; ');
writeFileSync(file('assets/stats.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">Open source by the numbers: ${esc(summary)}</title>
<rect width="${W}" height="${H}" rx="22" fill="#0b1b2b"/>
<g font-family='-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif'>
${tileSvg}
</g>
</svg>
`);

// ---------- latest videos ----------
let readme = readFileSync(file('README.md'), 'utf8');
try {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, e]) => ({
      id: e.match(/<yt:videoId>(.*?)</)[1],
      url: e.match(/<link rel="alternate" href="(.*?)"/)[1],
      title: decode(e.match(/<title>(.*?)</)[1]).replace(/\s*#[\p{L}\d_]+/gu, '').trim(),
    }))
    .filter((v) => v.title && !/^Yitz on Tech Live/i.test(v.title))
    .slice(0, VIDEO_COUNT);
  if (videos.length) {
    const cells = videos.map((v) => `    <td align="center" valign="top" width="${Math.floor(100 / videos.length)}%">
      <a href="${esc(v.url)}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="${esc(v.title)}" width="100%" /></a><br/>
      <sub><a href="${esc(v.url)}">${esc(v.title)}</a></sub>
    </td>`).join('\n');
    const block = `<!-- VIDEOS:START -->\n<table>\n  <tr>\n${cells}\n  </tr>\n</table>\n<!-- VIDEOS:END -->`;
    readme = readme.replace(/<!-- VIDEOS:START -->[\s\S]*?<!-- VIDEOS:END -->/, () => block);
    writeFileSync(file('README.md'), readme);
  }
} catch (e) {
  console.warn(`videos skipped: ${e.message}`);
}

console.log(`clones ${totalClones} (since ${firstDay}), unique14d ${traffic.uniqueCloners14d}, stars ${stars}, followers ${user.followers}, traffic repos ok ${trafficOk}/${repos.length}`);
