/* UI audit (7 Dec 2026) — used by the partnr-ui-review skill.
   node tools/ui-audit.js [--cm] [--widths 1440,1024,768,390] [--shots] [--noai] "#/route" "#/route?tab=x" ...
   For every route and width: loads the page in headless Chrome (VP role unless --cm), then measures what a reviewer
   would otherwise eyeball:
     overflow   page or card content wider than its box (horizontal scroll, content poking out of a card)
     overlap    two pieces of text drawn on top of each other
     squeeze    a paragraph squeezed into a narrow column (one or two words a line)
     clipped    text cut off without an ellipsis (hidden overflow), and ellipsis truncations (info)
     tiny       text under 11px
     tap        buttons / links under 32px tall at tablet and phone widths
     lastline   a divider under the last row of a list or table
     rowgap     cards side by side in one row with different heights (> 6px) above 900px
     emptycard  a card more than 45% empty space below its content
     consistency per page: card radius, card padding, card-title size/weight, button heights that differ from the norm
     noai       the same checks after removing every AI block (section/strip/card) — the page must not break
   Writes tools/ui-audit-report.md (+ screenshots in tools/ui-shots/ with --shots, full page). Needs the local server
   on 5178 (node tools/serve.js 5178). No packages. */
const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path'); const os = require('os');
const args = process.argv.slice(2);
const CM = args.includes('--cm'); const SHOTS = args.includes('--shots'); const NOAI = !args.includes('--no-noai');
const wi = args.indexOf('--widths'); const WIDTHS = wi >= 0 ? args[wi + 1].split(',').map(Number) : [1440, 1024, 768, 390];
const routes = args.filter((a) => a.startsWith('#/'));
if (!routes.length) { console.log('usage: node tools/ui-audit.js [--cm] [--shots] "#/route" ...'); process.exit(1); }
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const oi = args.indexOf('--out'); const OUT = oi >= 0 ? path.resolve(args[oi + 1]) : path.join(__dirname, 'ui-audit-report.md'); const SH = path.join(__dirname, 'ui-shots'); if (SHOTS) fs.mkdirSync(SH, { recursive: true });

/* ---------- in-page checks ---------- */
const CHECK = function (W) {
  const out = []; const add = (rule, el, d) => out.push({ rule, where: where(el), d: String(d).slice(0, 120) });
  const where = (el) => { if (!el || !el.closest) return ''; const c = el.closest('section, .cc5, .card, [class*="card"], .modal, .drawer, table'); const h = c && c.querySelector('h1,h2,h3,h4'); return (h ? h.textContent.trim() : (c ? (c.className || c.tagName).toString().split(' ')[0] : el.tagName)).slice(0, 48); };
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const main = document.querySelector('.app .main') || document.querySelector('main') || document.body;
  const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const inScroller = (el, stop) => { for (let p = el.parentElement; p && p !== stop && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) || /(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 2) return true; } return false; };
  const floating = (el) => !!el.closest('.tip, [class*="tooltip"], [role="tooltip"], .dd-menu, [class*="popover"], .toast');
  // overflow: page
  const se = document.scrollingElement; if (se.scrollWidth > innerWidth + 1) add('overflow', main, `page scrolls sideways: ${se.scrollWidth}px in ${innerWidth}px`);
  if (main.scrollWidth > main.clientWidth + 1 && getComputedStyle(main).overflowX !== 'visible') add('overflow', main, `main column scrolls sideways: ${main.scrollWidth} in ${main.clientWidth}`);
  // cards
  const cards = [...main.querySelectorAll('.cc5, .card, section.vp-ai, .kpi, .c5-kpi, [class*="-card"]:not([class*="-cards"])')].filter((c) => vis(c) && c.getBoundingClientRect().width > 120 && !c.parentElement.closest('.cc5, .card'));
  cards.forEach((c) => { const cr = c.getBoundingClientRect(); let worst = 0, we = null;
    c.querySelectorAll('*').forEach((e) => { if (!vis(e) || floating(e) || inScroller(e, c)) return; const r = e.getBoundingClientRect(); const o = Math.max(r.right - cr.right, cr.left - r.left); if (o > worst + 0.5 && r.width < cr.width * 3) { worst = o; we = e; } });
    if (worst > 2) add('overflow', we, `pokes ${Math.round(worst)}px out of its card (${we.tagName.toLowerCase()}.${(we.className || '').toString().split(' ')[0]} "${(we.textContent || '').trim().slice(0, 30)}")`); });
  // text leaves
  const leaves = [...main.querySelectorAll('*')].filter((e) => own(e).length > 0 && vis(e) && !floating(e) && !e.closest('svg'));
  leaves.forEach((e) => { const s = getComputedStyle(e); const fs = parseFloat(s.fontSize);
    if (fs < 11) add('tiny', e, `${fs}px "${own(e).slice(0, 30)}"`);
    { const tx = (e.textContent || '').trim(); const r = e.getBoundingClientRect(); const lh = parseFloat(s.lineHeight) || fs * 1.3; if (tx.length > 50 && r.width < 150 && r.height / lh > 4.5) add('squeeze', e, `text squeezed into ${Math.round(r.width)}px, ${Math.round(r.height / lh)} lines "${tx.slice(0, 30)}"`); }
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 4 && /(hidden|clip)/.test(s.overflowX) && s.display !== 'inline') { if (s.textOverflow === 'ellipsis') add('ellipsis', e, `"${own(e).slice(0, 40)}" truncated`); else add('clipped', e, `"${own(e).slice(0, 40)}" cut off (${e.scrollWidth}>${e.clientWidth})`); } });
  // overlap between text leaves (same card), using text range rects
  const rectOf = (e) => { const rg = document.createRange(); const t = [...e.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!t) return null; rg.selectNodeContents(t); const r = rg.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const byCard = new Map(); leaves.forEach((e) => { const k = e.closest('.cc5, .card, section, tr, li') || main; if (!byCard.has(k)) byCard.set(k, []); byCard.get(k).push(e); });
  let ov = 0; byCard.forEach((arr) => { const R = arr.map((e) => [e, rectOf(e)]).filter((x) => x[1]); for (let i = 0; i < R.length && ov < 25; i++) for (let j = i + 1; j < R.length; j++) { const [a, ra] = R[i], [b, rb] = R[j]; if (a.contains(b) || b.contains(a)) continue; const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left); const y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top); if (x > 3 && y > 4) { ov++; add('overlap', a, `"${own(a).slice(0, 25)}" over "${own(b).slice(0, 25)}"`); } } });
  // tap targets at tablet/phone
  if (W <= 768) [...main.querySelectorAll('button, .btn, a[href], [data-act], [role="tab"]')].filter(vis).forEach((b) => { const r = b.getBoundingClientRect(); if (r.height < 24 && (b.textContent || '').trim().length && !b.closest('td, .crumb, p, li small')) add('tap', b, `${Math.round(r.height)}px tall "${b.textContent.trim().slice(0, 24)}"`); });
  // divider after last row
  const lastLine = (box) => { const kids = [...box.children].filter(vis); const l = kids[kids.length - 1]; if (!l || kids.length < 2) return; const s = getComputedStyle(l); if (parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none') { const nxt = box.nextElementSibling; add('lastline', l, `divider under the last row (${(l.className || l.tagName).toString().split(' ')[0]})`); } };
  main.querySelectorAll('tbody, ul, ol, [class*="list"], [class*="rows"], [class*="bars"]').forEach((b) => { if (vis(b) && !b.closest('nav')) lastLine(b); });
  // row heights + empty cards (desktop only)
  if (W > 900) { const rows = new Map(); cards.forEach((c) => { const r = c.getBoundingClientRect(); const k = c.parentElement; if (!rows.has(k)) rows.set(k, []); rows.get(k).push([c, r]); });
    rows.forEach((arr) => { const groups = {}; arr.forEach(([c, r]) => { const t = Math.round(r.top / 8); (groups[t] = groups[t] || []).push([c, r]); }); Object.values(groups).forEach((g) => { if (g.length < 2) return; const hs = g.map((x) => x[1].height); if (Math.max(...hs) - Math.min(...hs) > 6) add('rowgap', g[0][0], `cards in one row: heights ${hs.map(Math.round).join(' / ')}`); }); });
    cards.forEach((c) => { const cr = c.getBoundingClientRect(); if (cr.height < 160) return; let bot = cr.top; c.querySelectorAll('*').forEach((e) => { if (!vis(e) || !(own(e) || e.tagName === 'svg' || e.tagName === 'IMG' || e.tagName === 'CANVAS' || getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' && e.children.length === 0)) return; const r = e.getBoundingClientRect(); if (r.bottom <= cr.bottom + 1) bot = Math.max(bot, r.bottom); }); const empty = (cr.bottom - bot - 20) / cr.height; if (empty > 0.45) add('emptycard', c, `${Math.round(empty * 100)}% empty below the content (${Math.round(cr.height)}px card)`); }); }
  // consistency
  const mode = (a) => { const m = {}; a.forEach((v) => (m[v] = (m[v] || 0) + 1)); return Object.entries(m).sort((x, y) => y[1] - x[1]); };
  const cs = cards.filter((c) => !c.closest('.vp-ai') && !/ai/.test(c.className)).map((c) => { const s = getComputedStyle(c); return { c, rad: s.borderTopLeftRadius, pad: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(' ') }; });
  const rm = mode(cs.map((x) => x.rad)); cs.forEach((x) => { if (x.rad !== '8px') add('consistency', x.c, `card radius ${x.rad} (system 8px)`); });
  cs.forEach((x) => { if (!/^20px 20px 20px 20px$/.test(x.pad) && !/^0px/.test(x.pad)) add('consistency', x.c, `card padding ${x.pad} (system 20px)`); });
  const titles = cards.map((c) => c.querySelector(':scope > h3, :scope > header h3, :scope > div > h3, :scope h3')).filter((h) => h && vis(h)).map((h) => { const s = getComputedStyle(h); return { h, k: `${s.fontSize}/${s.fontWeight}` }; });
  const tm = mode(titles.map((t) => t.k)); if (tm.length > 1) titles.forEach((t) => { if (t.k !== '18px/500') add('consistency', t.h, `card title ${t.k} "${t.h.textContent.trim().slice(0, 30)}" (system 18px/500)`); });
  [...main.querySelectorAll('button.btn, a.btn, .btn')].filter(vis).forEach((b) => { const h = Math.round(b.getBoundingClientRect().height); if (h && h !== 32 && !/xs|chip|tab|seg/.test(b.className) && !(h === 36 && !b.textContent.trim())) add('consistency', b, `button ${h}px tall "${b.textContent.trim().slice(0, 20)}" (system 32px)`); });
  return out;
};
const HIDE_AI = `(()=>{const m=document.querySelector('.app .main')||document.body;let n=0;m.querySelectorAll('section.vp-ai, .vp-ais, .ds-ai, .ds-ai-card, .ai-sum, .vd-s, [class*="ai-strip"], [class*="aiCard"], .sp-aic, .c5-ai, [data-ai]').forEach(e=>{e.remove();n++});return n;})()`;

(async () => {
  const port = 9600 + Math.floor(Math.random() * 300); const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'uia-'));
  const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${ud}`, '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let ws; for (let i = 0; i < 60; i++) { try { const j = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = j.find((x) => x.type === 'page'); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; } } catch (e) {} await sleep(250); }
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pend = {}; ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) return { err: r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description }; return (r.result || {}).result?.value; };
  await send('Page.navigate', { url: 'http://localhost:5178/' }); await sleep(2500);
  await ev(`localStorage.setItem('pmd.role','${CM ? 'cm' : 'vp'}');1`);
  const report = [`# UI audit · ${new Date().toISOString().slice(0, 16)} · ${CM ? 'CM' : 'VP'} · widths ${WIDTHS.join(', ')}`, ''];
  const total = {};
  for (const rt of routes) {
    report.push(`## ${rt}`);
    for (const W of WIDTHS) {
      await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: W < 768 });
      await send('Page.navigate', { url: `http://localhost:5178/?t=${Date.now()}${rt}` }); await sleep(2800);
      const runs = [['', await ev(`(${CHECK.toString()})(${W})`)]];
      if (SHOTS) { const hh = await ev(`(()=>{const m=document.querySelector('.app .main');return Math.min(9000,Math.max(900,(m?m.scrollHeight:document.body.scrollHeight)+60));})()`); await send('Emulation.setDeviceMetricsOverride', { width: W, height: hh, deviceScaleFactor: 1, mobile: W < 768 }); await sleep(700); const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(path.join(SH, `${rt.replace(/[^a-z0-9]+/gi, '_')}_${W}.png`), Buffer.from(r.result.data, 'base64')); await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: W < 768 }); await sleep(300); }
      if (NOAI) { const n = await ev(HIDE_AI); await sleep(400); if (n) { const base = new Set((runs[0][1] || []).map((x) => x.rule + x.where + x.d)); runs.push([`without AI (${n} removed)`, ((await ev(`(${CHECK.toString()})(${W})`)) || []).filter((x) => !base.has(x.rule + x.where + x.d))]); } }
      runs.forEach(([lab, hits]) => { if (hits && hits.err) { report.push(`- **${W}px** script error: ${hits.err}`); return; } const H = (hits || []).filter((h) => lab || h.rule !== 'ellipsis' || W <= 768);
        H.forEach((h) => (total[h.rule] = (total[h.rule] || 0) + 1));
        report.push(`### ${W}px${lab ? ' · ' + lab : ''} · ${H.length ? H.length + ' hits' : 'clean'}`); const seen = {}; H.forEach((h) => { const k = h.rule + h.where + h.d; if (seen[k]) return; seen[k] = 1; report.push(`- **${h.rule}** · ${h.where} · ${h.d}`); }); });
      process.stdout.write('.');
    }
    report.push('');
  }
  report.splice(1, 0, `Totals: ${Object.entries(total).map(([k, v]) => `${k} ${v}`).join(' · ') || 'clean'}`, '');
  fs.writeFileSync(OUT, report.join('\n')); console.log(`\n${OUT}\n` + report[1]);
  ws.close(); ch.kill(); fs.rmSync(ud, { recursive: true, force: true });
})();
