// Builds assets/header.svg. Run by hand when the banner design changes: node scripts/build-header.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const avatar = readFileSync(new URL('../assets/avatar.jpg', import.meta.url)).toString('base64');
const lines = ['securing vibe-coded apps before they ship', 'building multi-agent systems that hold up', '25 years of pushing to production'];
const grid = [];
for (let x = 0; x <= 1200; x += 40) grid.push(`M${x} 0V380`);
for (let y = 0; y <= 380; y += 40) grid.push(`M0 ${y}H1200`);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 380" role="img" aria-labelledby="t d">
<title id="t">Yitz Jordan: Yitz on Tech (@yitzontech)</title>
<desc id="d">GitHub profile of Yitz Jordan, AI engineer and application security developer. AppSec, AI agents, AI-first development.</desc>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#06111d"/><stop offset=".55" stop-color="#0b1b2b"/><stop offset="1" stop-color="#0a2530"/></linearGradient>
  <linearGradient id="teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ff0ea"/><stop offset=".5" stop-color="#2cc7c9"/><stop offset="1" stop-color="#14868f"/></linearGradient>
  <radialGradient id="glow" cx=".16" cy=".5" r=".5"><stop offset="0" stop-color="#2cc7c9" stop-opacity=".28"/><stop offset="1" stop-color="#2cc7c9" stop-opacity="0"/></radialGradient>
  <linearGradient id="sweep" x1="0" x2="1"><stop offset="0" stop-color="#5eead4" stop-opacity="0"/><stop offset=".5" stop-color="#5eead4" stop-opacity=".16"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></linearGradient>
  <clipPath id="av"><circle cx="190" cy="190" r="112"/></clipPath>
  <clipPath id="card"><rect width="1200" height="380" rx="22"/></clipPath>
</defs>
<style>
  .sans{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
  .mono{font-family:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace}
  .ring{transform-origin:190px 190px;animation:spin 28s linear infinite}
  .pulse{transform-origin:190px 190px;animation:pulse 3.6s ease-out infinite}
  .sweep{animation:sweep 7s linear infinite}
  .ln{opacity:0;animation:cycle 12s infinite}
  .l1{animation-delay:4s}.l2{animation-delay:8s}
  .cur{animation:blink 1s steps(1) infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes pulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.22);opacity:0}}
  @keyframes sweep{0%{transform:translateX(-400px)}100%{transform:translateX(1300px)}}
  @keyframes cycle{0%{opacity:0}3%,30%{opacity:1}33.3%,100%{opacity:0}}
  @keyframes blink{50%{opacity:0}}
  @media (prefers-reduced-motion:reduce){.ring,.pulse,.sweep,.cur{animation:none}.pulse{opacity:0}.ln{animation:none}.l0{opacity:1}}
</style>
<g clip-path="url(#card)">
  <rect width="1200" height="380" fill="url(#bg)"/>
  <path d="${grid.join('')}" stroke="#5eead4" stroke-opacity=".05" stroke-width="1" fill="none"/>
  <rect width="1200" height="380" fill="url(#glow)"/>
  <rect class="sweep" x="0" y="0" width="300" height="380" fill="url(#sweep)"/>
  <circle class="pulse" cx="190" cy="190" r="120" fill="none" stroke="#5eead4" stroke-width="3"/>
  <circle class="ring" cx="190" cy="190" r="132" fill="none" stroke="#5eead4" stroke-opacity=".7" stroke-width="2" stroke-dasharray="4 14" stroke-linecap="round"/>
  <image href="data:image/jpeg;base64,${avatar}" x="78" y="78" width="224" height="224" clip-path="url(#av)" preserveAspectRatio="xMidYMid slice"/>
  <circle cx="190" cy="190" r="113" fill="none" stroke="#e6b450" stroke-width="4"/>
  <text class="mono" x="372" y="84" font-size="22" fill="#e6b450" letter-spacing="1">github.com/ylove</text>
  <text class="sans" x="368" y="176" font-size="96" font-weight="800" fill="url(#teal)" stroke="#e6b450" stroke-opacity=".55" stroke-width="1.2" letter-spacing="-1">Yitz Jordan</text>
  <text class="sans" x="372" y="226" font-size="34" font-weight="600" fill="#d9f7f5">Yitz on Tech <tspan fill="#7fb6bd" font-weight="400">· @yitzontech</tspan></text>
  <text class="sans" x="372" y="274" font-size="23" font-weight="700" fill="#e6b450" letter-spacing="2.5">APPSEC  •  AI AGENTS  •  AI-FIRST DEVELOPMENT</text>
  <rect x="372" y="298" width="760" height="46" rx="8" fill="#04101a" stroke="#5eead4" stroke-opacity=".25"/>
  <text class="mono" x="390" y="329" font-size="22" fill="#5eead4">$</text>
${lines.map((l, i) => `  <text class="mono ln l${i}" x="416" y="329" font-size="22" fill="#d9f7f5">${l}<tspan class="cur" fill="#5eead4"> ▍</tspan></text>`).join('\n')}
</g>
</svg>
`;
writeFileSync(new URL('../assets/header.svg', import.meta.url), svg);
