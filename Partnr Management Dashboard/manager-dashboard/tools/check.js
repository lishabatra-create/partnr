/* Design-system checker (1 Dec 2026). Run before every publish:  node tools/check.js [route ...]
   Opens every page and tab of the prototype in headless Chrome at 1440 × 900, reads the real computed styles and the visible
   text, and tests them against the design system (design-system.md, generated from the Figma file 1jwi4fhnbSyFFFRXgbTuOF).
   Writes tools/check-report.md and compares with tools/check-baseline.json:
     - "Pages touched" = pages whose rendered content changed since the baseline (so you can see what a change reached).
     - "New problems" = rule hits that were not in the baseline.
   node tools/check.js --accept   saves this run as the new baseline (do it after a publish the user has seen).
   Needs the local server (node tools/serve.js 5178); it is started automatically if it is not running. No packages needed. */
const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path'); const os = require('os'); const http = require('http');
const root = path.join(__dirname, '..');
const PORT = 5178, CDP = 9339;
const BASE = `http://localhost:${PORT}/?check=1`;
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
const args = process.argv.slice(2); const ACCEPT = args.includes('--accept'); const onlyRoutes = args.filter((a) => a.startsWith('#/'));
const VP = args.includes('--vp'); /* 4 Dec: --vp runs the VP role (own baseline and report) */
const BASELINE = path.join(__dirname, VP ? 'check-baseline-vp.json' : 'check-baseline.json'); const REPORT = path.join(__dirname, VP ? 'check-report-vp.md' : 'check-report.md');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url) => new Promise((res, rej) => http.get(url, (r) => { let b = ''; r.on('data', (c) => (b += c)); r.on('end', () => res(b)); }).on('error', rej));

/* ---------- the rules, run inside the page ---------- */
const PAGE_CHECK = function () {
  const out = []; const add = (rule, el, detail) => { out.push({ rule, detail: String(detail).slice(0, 140), where: where(el) }); };
  const where = (el) => { if (!el || !el.closest) return ''; const sec = el.closest('section, .card, .cc5, .modal, .drawer'); const h = sec && sec.querySelector('h1, h2, h3'); return (h ? h.textContent.trim().slice(0, 50) : (sec ? sec.className.split(' ')[0] : '')); };
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('.sys'); };
  const main = document.querySelector('.app .main') || document.body;
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const PROPER = /^(SE|SEs|CM|CMs|GMV|KPI|KPIs|AI|ID|OTP|MTD|WTD|YTD|SKU|SKUs|Partnr|Delhi|Noida|Gurgaon|Gurugram|Faridabad|Ghaziabad|Okhla|NCR|Darwinbox|WhatsApp|India|Mon|Tue|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|I|A|B|C|D|E|F|G|H|W\d+|Q\d|Yellow|Orange|Blue|Green|Red|View|All|January|February|March|April|June|July|August|September|October|November|December|Hyderabad|Bangalore|Kerala|Maharashtra|Ahmedabad|Chennai|Cluster|North|South|East|West)$/;
  const DD = window.PD || (window.P && window.P.D) || {}; const PROPN = new Set([...(DD.campaigns || []).map((c) => c.name), ...(DD.ses || []).map((x) => x.name), ...(DD.stores || []).map((x) => x.name)].filter(Boolean));
  const isName = (el) => !!el.closest('.sys-se, .se-name, [class*="av"], [class*="name"], td:first-child b, .crumb, .breadcrumb');
  // [C1] control heights from the Figma system (2 Dec): buttons 32, filters and search 36, segmented controls 28 (in a 36 track) or 36
  const CH = { btn: [32], fbtn: [36], tsearch: [36], pseg: [28, 36], 'in2-seg': [28, 36] };
  main.querySelectorAll('.btn:not(.xs):not(.sm), .fbtn, .tsearch, .pseg, .in2-seg').forEach((el) => { if (!vis(el)) return; const h = Math.round(el.getBoundingClientRect().height); const k = el.matches('.btn') ? 'btn' : el.matches('.fbtn') ? 'fbtn' : el.closest('.tsearch') ? 'tsearch' : el.matches('.pseg') ? 'pseg' : 'in2-seg'; if (!CH[k].includes(h)) add('C1 control height', el, `${k} is ${h}px (system ${CH[k].join(' or ')}px)`); });
  // [C1] one black primary per view
  const prim = [...main.querySelectorAll('.btn.primary')].filter(vis).filter((b) => getComputedStyle(b).backgroundImage.includes('13, 15, 20') || getComputedStyle(b).color === 'rgb(255, 255, 255)');
  if (prim.length > 1) add('C1 one primary', prim[1], `${prim.length} dark primary buttons on one view`);
  // [A6] no UPPERCASE except KPI labels and table headers
  main.querySelectorAll('*').forEach((el) => { if (!el.children.length || ownText(el)) { const t = ownText(el); if (!t || t.length < 3 || !vis(el)) return; if (/^[A-Z]{2,5}-[A-Z0-9]+$/.test(t.trim())) return; /* record IDs are uppercase by definition */ const s = getComputedStyle(el); const upper = s.textTransform === 'uppercase' || (/[A-Z]{3,}/.test(t) && t === t.toUpperCase() && /[A-Z]/.test(t) && !/^[A-Z0-9₹.,%\-\/ ]{1,6}$/.test(t)); if (!upper) return; if (el.closest('svg') || (parseFloat(s.fontSize) <= 12.5 && s.letterSpacing !== 'normal')) return; /* 3 Dec: DS label style (uppercase 12/500, tracked) and chart axes are allowed */ if (el.closest('th, .c5-kh, .kpi-l, .sb-g, .nav h6, .nav .grp, .sys-id, [class*="kpi"] [class*="l"]')) return; if (/^(SE|CM|GMV|KPI|AI|OTP|MTD|SKU|NCR|ID|W\d+)( |$)/.test(t)) return; add('A6 uppercase', el, t); } });
  // [A6] sentence case: titles, tabs, buttons, pills, labels
  main.querySelectorAll('h2, h3, h4, .tabs a, .btn, .badge, label, .fbtn .k, th').forEach((el) => { if (!vis(el) || isName(el) || el.closest('.page-h, .ph') || el.querySelector('select, input')) return; const t = (el.childNodes.length ? [...el.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !n.matches('svg, .tc, .c, em, small, .cnt'))).map((n) => n.textContent).join(' ') : el.textContent).replace(/\s+/g, ' ').trim(); const w = t.split(' ').filter((x) => /^[A-Za-z]/.test(x)); if (w.length < 2) return; const caps = w.slice(1).filter((x) => /^[A-Z][a-z]/.test(x) && !PROPER.test(x.replace(/[^A-Za-z0-9]/g, ''))); if (/^(Call|Try|Nudge|Message|Remind|Ask|Coach|Thank|Praise)\s[A-Z][a-z]+(\s[a-z0-9].*)?$/.test(t) || /^Back to /.test(t)) return; if (PROPN.has(t.replace(/\s*[⇅▲▼↑↓]\s*$/, ''))) return; const lastOnly = caps.length === 1 && w[w.length - 1] === caps[0]; if (lastOnly && /^(Call|Nudge|Message|Remind|Ask|Coach|Reassign|View|Open|Review)$/.test(w[0])) return; if (caps.length >= 1 && caps.length >= Math.ceil((w.length - 1) / 2)) add('A6 Title Case', el, t); });
  // [I1] words: no dashes in text, no pts, no ≈, no internal notes, no "mechanic" in the CM view
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n; const seenT = new Set();
  while ((n = walker.nextNode())) { const t = n.textContent.trim(); if (!t || seenT.has(t)) continue; const el = n.parentElement; if (!el || !vis(el) || el.closest('script, style, code, .sys')) continue; seenT.add(t);
    if (/\S\s[–—-]\s\S/.test(t) || /\d\s?[–—]\s?\d/.test(t)) add('I1 dash', el, t);
    if (/\bpts?\b/.test(t)) add('I1 pts', el, t);
    if (t.includes('≈')) add('I1 ≈', el, t);
    if (/\b(prototype|illustrative|placeholder|lorem|TODO|mock(ed)?|simulated|seeded|sample data)\b/i.test(t)) add('I1 internal note', el, t);
    if (/\bmechanics?\b/i.test(t)) add('I1 mechanic', el, t);
    if (/^\d[\d,]* (SEs|customers|rows|results|items|cases)$/.test(t) && el.closest('.tbar, .tb, [class*="toolbar"], [class*="tbar"]')) add('C3 row count', el, t);
    if (/\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4},? \d{1,2}:\d{2}/.test(t) && el.closest('td')) add('D2 absolute date', el, t);
    if (/\bID\b|\b(SE|M|VIS|ORD|INC)-\d{3,}/.test(t) && el.closest('td') && el.closest('td').querySelector('b, strong') && !el.matches('b, strong')) add('D2 ID under name', el, t);
  }
  // [D2] at most two items in a cell
  main.querySelectorAll('td').forEach((td) => { if (!vis(td)) return; const th = td.closest('table') && td.closest('table').querySelectorAll('th')[td.cellIndex]; if (th && /action/i.test(th.textContent)) return; const items = [...td.querySelectorAll('b, strong, em, small, .badge, .cohort, .tag, [class*="pill"], .prog, progress, .sub, .muted, div > span')].filter((x) => vis(x) && x.textContent.trim() && !x.parentElement.closest('b, strong, em, small, .badge, .cohort, .tag, [class*="pill"]')); const lines = new Set(items.map((x) => Math.round(x.getBoundingClientRect().top / 6))); if (items.length > 2 && lines.size > 2) add('D2 three items in a cell', td, td.textContent.replace(/\s+/g, ' ').trim()); });
  // [D2] action column pinned to the right
  main.querySelectorAll('table').forEach((tb) => { if (!vis(tb)) return; const ths = [...tb.querySelectorAll('thead th')]; const i = ths.findIndex((h) => /^action/i.test(h.textContent.trim())); if (i > -1 && i !== ths.length - 1 && tb.querySelector('tbody td:nth-child(' + (i + 1) + ') :is(.btn, button, a.btn)')) add('D2 action column not last', tb, ths.map((h) => h.textContent.trim()).join(' | ')); });
  // [D11] 4 Dec user: every title sits inside its white container (a heading floating on the canvas above a card is a violation)
  main.querySelectorAll('h2, h3').forEach((h) => { if (!vis(h) || h.closest('.cc5, .card, .modal, .drawer, .ds-tcard, .ds-ai-card, .vp-aib, .vp-plan, nav, header, .pop, .tt, .toast, .sys, .vs-scope') || h.closest('.page-h, .hero2')) return; { let boxed = false; let x = h.parentElement; while (x && x !== main) { const cs = getComputedStyle(x); if ((parseFloat(cs.borderTopWidth) > 0 || cs.backgroundImage !== 'none' || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent')) && parseFloat(cs.borderTopLeftRadius) >= 6 && x.getBoundingClientRect().width > 160) { boxed = true; break; } x = x.parentElement; } if (boxed) return; } add('D11 title outside the card', h, h.textContent.trim().slice(0, 50)); });
  // [K1] 4 Dec user: in every module the KPI row is the first section (no chart, table or card above it; the AI summary strip may sit directly above the KPIs, as in the design system)
  { const kp = [...main.querySelectorAll('.c5-kpi, .kpi-ai')].find((k) => vis(k) && !k.closest('.modal, .drawer, .sys, .vp-plan')); if (kp) { const before = [...main.querySelectorAll('.cc5:not(.c5-kpi):not(.vp-ais):not(.vp-aib):not(.vp-ai):not(.ds-ai-strip), .card:not(.kpi), .tbl-wrap, table, svg.vp-ch, .dsc, .vp-ps, .vp-sec')].filter((e) => vis(e) && !e.closest('.c5-kpi, .modal, .drawer, .sys, nav, header') && !e.contains(kp) && (e.compareDocumentPosition(kp) & Node.DOCUMENT_POSITION_FOLLOWING)); if (before.length) add('K1 KPIs not first', before[0], (before[0].querySelector('h2, h3') || before[0]).textContent.trim().slice(0, 40)); } }
  // [A8] no shadows inside the page; cards 8px corners
  main.querySelectorAll('.cc5, .card, section, .tile, [class*="card"]').forEach((el) => { if (!vis(el) || el.closest('.modal, .drawer, .pop, .dd-pop, .tt, .cap-tt, .toast')) return; const s = getComputedStyle(el); if (s.boxShadow && s.boxShadow !== 'none' && !/inset/.test(s.boxShadow)) add('A8 shadow in page', el, el.className.split(' ').slice(0, 2).join(' ')); const r = parseFloat(s.borderTopLeftRadius); if (s.borderTopStyle !== 'none' && r && r !== 8 && el.getBoundingClientRect().width > 160) add('A8 card corners', el, `${el.className.split(' ')[0]} ${r}px`); });
  // [C2] filters at the right end of their row
  main.querySelectorAll('.fbtn').forEach((b) => { if (!vis(b) || b.closest('.modal, .drawer, .ph, .page-h, header')) return; const row = b.closest('.cc5, .card, .fbar, section') || b.parentElement.closest('div, nav, section'); if (!row) return; const rr = row.getBoundingClientRect(), br = b.getBoundingClientRect(); const gr = (b.parentElement.closest('.fbar-f, .or3-lf, .ts13-ctl, .bx-th > div:last-child, div') || b.parentElement).getBoundingClientRect(); if (rr.right - gr.right < 64) return; if (rr.width > 600 && br.right < rr.left + rr.width * 0.5) add('C2 filter on the left', b, b.textContent.trim()); });
  // [C4] a title row or table toolbar keeps its controls on one row (4 Dec user: filters, search and switches at the right end, never wrapped under each other)
  { const seenR = new Set(); main.querySelectorAll('.tbar, h2, h3').forEach((el) => { const row = el.matches('h2, h3') ? el.parentElement : el; if (!row || row === main || seenR.has(row) || !vis(row) || row.closest('.modal, .drawer')) return; seenR.add(row);
    const ks = [...row.querySelectorAll('button, input, select, .fbtn, .tsearch, .b2-seg, .pseg, .ts13-vw, .tm14-dd')].filter((k) => vis(k) && !k.closest('h2, h3, table, .cap-tt') && !k.parentElement.closest('.b2-seg, .pseg, .ts13-vw, .tm14-dd, .tsearch, .fbtn')); if (ks.length < 2 || new Set(ks.map((k) => (k.textContent || '').trim())).size < 2) return; /* a list of identical row buttons is not a toolbar */
    const tp = ks.map((k) => k.getBoundingClientRect().top); if (Math.max(...tp) - Math.min(...tp) > 20 && ks.every((k) => !k.closest('.pb3-sel, .tg3-do, .cx-oi2-g'))) add('C4 toolbar on two rows', row, ks.map((k) => (k.textContent || '').trim().slice(0, 12)).join(' | ')); }); }
  // [E1] bar charts use blues only (cohort colours are the one exception)
  main.querySelectorAll('.cap-s i').forEach((i) => { if (!vis(i) || i.closest('.in2-gate')) return; /* cohort bars are the one multi-colour chart */ const m = /rgb\((\d+), (\d+), (\d+)/.exec(getComputedStyle(i).backgroundColor); if (m && Math.max(+m[1], +m[2], +m[3]) - Math.min(+m[1], +m[2], +m[3]) > 24 && !(+m[3] >= +m[1] + 15 && +m[3] >= +m[2])) /* greys (Other, tracks) are allowed */ add('E1 chart colour not blue', i, getComputedStyle(i).backgroundColor); });
  // [D3] status pill = system tints (2 Dec): neutral / positive / warning / critical fill + border + label, radius 6
  const PILL = new Set(['rgb(74, 84, 112)|rgb(250, 251, 252)', 'rgb(11, 122, 71)|rgb(246, 253, 249)', 'rgb(163, 90, 0)|rgb(255, 250, 242)', 'rgb(180, 35, 24)|rgb(255, 251, 250)']);
  main.querySelectorAll('.badge').forEach((b) => { if (!vis(b) || b.matches('.dark, .ai')) return; const cs = getComputedStyle(b); if (!PILL.has(cs.color + '|' + cs.backgroundColor)) add('D3 pill colour', b, `${b.textContent.trim()} · ${cs.color} on ${cs.backgroundColor}`); else if (parseFloat(cs.borderTopLeftRadius) > 8) add('D3 pill radius', b, `${b.textContent.trim()} · radius ${cs.borderTopLeftRadius} (system 6px)`); });
  // [A3] data colours: blues in charts must come from the data scale (primary #3d63b8, highlight #163a7f, mid #9db7ec, light #c9d6f2, track #e8edf5)
  const OKB = ['rgb(61, 99, 184)', 'rgb(22, 58, 127)', 'rgb(157, 183, 236)', 'rgb(201, 214, 242)', 'rgb(232, 237, 245)'];
  const offB = new Map();
  main.querySelectorAll('svg rect, svg path, svg circle, svg line, [class*="bar"] > *, [class*="cap"] *, .prog *, [class*="gauge"] *').forEach((el) => { const st = getComputedStyle(el); [el.closest('svg') ? st.fill : st.backgroundColor, el.closest('svg') ? st.stroke : null].forEach((f) => { const m = f && f.match(/rgb\((\d+), (\d+), (\d+)\)/); if (!m) return; const [r, g, b2] = m.slice(1).map(Number); if (b2 > r + 40 && b2 > g + 20 && g >= r - 10 && !el.closest('[class*="ai"], .kai-pop') && !OKB.includes(f) && el.getBoundingClientRect().width > 3) { const k = f + '|' + where(el); if (!offB.has(k)) offB.set(k, el); } }); });
  offB.forEach((el, k) => add('A3 off-scale blue', el, k.split('|')[0]));

  // [D11] 3 Dec user: no table is edge to edge, every table sits in a 1px hairline frame with 8px corners
  main.querySelectorAll('table').forEach((tb) => { if (!vis(tb) || tb.closest('.modal, .drawer, .sys')) return; const card = tb.closest('.cc5, .card'); if (!card) return; let x = tb; let framed = false; while (x && x !== card) { const st = getComputedStyle(x); if (parseFloat(st.borderTopWidth) > 0 && parseFloat(st.borderTopLeftRadius) >= 6) { framed = true; break; } x = x.parentElement; } if (!framed) add('D11 table not framed', tb, (card.querySelector('h2, h3') || {}).textContent || 'table'); });
  // [B3] title and header controls on one row
  { const h1 = main.querySelector('.page h1, .page-h h1, h1'); const ctl = [...main.querySelectorAll('.pseg, .fbtn')].filter((c) => vis(c) && !c.closest('nav.tabs') && h1 && c.getBoundingClientRect().top < h1.getBoundingClientRect().bottom + 80 && c.getBoundingClientRect().top >= h1.getBoundingClientRect().top - 40); if (h1 && ctl.length) { const hb = h1.getBoundingClientRect(); const low = ctl.filter((c) => c.getBoundingClientRect().top > hb.bottom - 4); if (low.length) add('B3 header controls below the title', h1, `${low.length} control(s) sit under "${h1.textContent.trim().slice(0, 40)}"`); } }
  // [F] AI text at most 3 lines
  main.querySelectorAll('.ds-ai-strip, .cx-aic p, .t2-s3i, .pb3-aitx, .ai-sum, .ds-ai-tile p, .kai-pop p').forEach((el) => { if (!vis(el)) return; const lh = parseFloat(getComputedStyle(el).lineHeight) || 20; if (el.getBoundingClientRect().height > lh * 3.4) add('F AI more than 3 lines', el, el.textContent.replace(/\s+/g, ' ').trim()); });
  /* ---------- spacing [A8] ---------- */
  const px = (v) => Math.round(parseFloat(v) || 0);
  const boxed = (el) => { const s = getComputedStyle(el); return (s.borderTopStyle !== 'none' && px(s.borderTopWidth) > 0) || (s.backgroundImage !== 'none' && /gradient/.test(s.backgroundImage)) || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'rgb(255, 255, 255)' && s.backgroundColor !== getComputedStyle(main).backgroundColor && px(s.borderTopLeftRadius) >= 6); };
  const isCard = (el) => { if (!vis(el) || el.closest('.modal, .drawer, .pop, table, .tt, .cap-tt, .nav, .sys')) return false; const r = el.getBoundingClientRect(); if (r.width < 240 || r.height < 90) return false; const s = getComputedStyle(el); if (!(px(s.borderTopWidth) > 0 || /gradient/.test(s.backgroundImage)) || px(s.borderTopLeftRadius) < 6) return false; return !el.parentElement.closest('.cc5, .card, section.cc5, [class*="ai"]') || el.matches('.cc5, .card'); };
  const page = main.querySelector('.page');
  // S1: gaps between stacked blocks in the page column (any flex/grid column, or plain flow) = 16
  const col = (el) => { const kids = [...el.children].filter((k) => vis(k) && k.getBoundingClientRect().height > 8 && !/absolute|fixed/.test(getComputedStyle(k).position)); for (let i = 1; i < kids.length; i++) { const a = kids[i - 1].getBoundingClientRect(), b = kids[i].getBoundingClientRect(); if (b.top >= a.bottom - 1 && Math.abs(a.left - b.left) < 4) { const g = Math.round(b.top - a.bottom); if (Math.abs(g - 24) > 1 && g < 80) add('A8 section gap', kids[i], `${g}px above ${kids[i].className.split(' ')[0] || kids[i].tagName.toLowerCase()} (rule 24px)`); } } };
  
  // S2: gap between cards side by side = 16
  const cards = [...main.querySelectorAll('div, section, article, a, aside, li')].filter(isCard);
  const cardSet = new Set(cards);
  if (page) { let c = page; for (let d = 0; d < 3 && c; d++) { if (cardSet.has(c)) break; col(c); c = [...c.children].find((k) => vis(k) && k.children.length > 2 && k.getBoundingClientRect().height > 600 && !cardSet.has(k)) || null; } }
  const rows = new Map(); cards.forEach((c) => { const p = c.parentElement; if (!rows.has(p)) rows.set(p, []); rows.get(p).push(c); });
  rows.forEach((cs) => { const sorted = cs.slice().sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left); for (let i = 1; i < sorted.length; i++) { const a = sorted[i - 1].getBoundingClientRect(), b = sorted[i].getBoundingClientRect(); if (Math.abs(a.top - b.top) < 4 && b.left > a.right - 1) { const g = Math.round(b.left - a.right); if (Math.abs(g - 16) > 1) add('A8 gap between cards', sorted[i], `${g}px between side-by-side cards (rule 16px)`); } } });
  // S3: card padding = 20 on every side
  cards.forEach((c) => { const s = getComputedStyle(c); const p = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(px); if (p.some((v) => v !== 20)) add('A8 card padding', c, `${(c.className || '').split(' ').slice(0, 2).join('.')} ${p.join(' ')} (rule 20)`); });
  // S4: card title to content = 16
  cards.forEach((c) => { const h = [...c.querySelectorAll('h2, h3')].find((x) => vis(x) && x.closest('.cc5, .card, section') === c); if (!h) return; let blk = h; while (blk.parentElement && blk.parentElement !== c && blk.parentElement.children.length === 1) blk = blk.parentElement; while (blk.parentElement && blk.parentElement !== c) blk = blk.parentElement; const nx = [...c.children].slice([...c.children].indexOf(blk) + 1).find((k) => vis(k) && k.getBoundingClientRect().height > 4); if (!nx) return; const g = Math.round(nx.getBoundingClientRect().top - blk.getBoundingClientRect().bottom); if (Math.abs(g - 16) > 1 && g >= 0 && g < 60) add('A8 title to content', c, `${g}px under "${h.textContent.trim().slice(0, 40)}" (rule 16px)`); });
  // S5: tiles inside cards: 12 × 14 padding
  main.querySelectorAll('.cc5 :is(div, section, article, a, aside, li), .card :is(div, section, article, a, aside, li)').forEach((t) => { if (!vis(t) || cardSet.has(t) || t.closest('table, .modal, .drawer, .btn, .badge, .fbtn, .pseg, .tabs, svg')) return; const s = getComputedStyle(t); const r = t.getBoundingClientRect(); if (r.width < 90 || r.height < 44 || px(s.borderTopWidth) === 0 || px(s.borderTopLeftRadius) < 6) return; if (t.querySelector('table, svg, canvas, .tbl-wrap, .tscroll') || t.closest('.tsearch')) return; if (px(s.paddingTop) === 0 && px(s.paddingLeft) === 0) return; if (!/\S/.test(t.textContent)) return; const p = [px(s.paddingTop), px(s.paddingLeft)]; if (!(p[0] === 12 && p[1] === 12) && !(p[0] === 20 && p[1] === 20)) add('A8 tile padding', t, `${(t.className || '').split(' ')[0]} ${p.join(' × ')} (Figma: tiles 12 on all sides)`); });
  // S6: table cells 12 top and bottom, 16 sides
  main.querySelectorAll('tbody tr').forEach((tr) => { if (!vis(tr) || tr.closest('.modal, .drawer')) return; const tds = [...tr.children].filter((c) => c.tagName === 'TD' && vis(c)); if (tds.length < 2) return; const st = tds.map((c) => getComputedStyle(c)); const bad = []; if (st.some((s) => px(s.paddingTop) !== 18)) bad.push(`rows ${[...new Set(st.map((s) => px(s.paddingTop)))].join('/')}px top`); for (let i = 1; i < tds.length; i++) { const g = px(st[i - 1].paddingRight) + px(st[i].paddingLeft); if (g !== 20) { bad.push(`${g}px between columns`); break; } } if (px(st[0].paddingLeft) < 16) bad.push(`${px(st[0].paddingLeft)}px at the start`); if (bad.length) add('A8 table spacing', tr, `${bad.join(', ')} in ${(tr.closest('table').id || tr.closest('[id^="tbl-"]') && tr.closest('[id^="tbl-"]').id || 'table')} (rule 18px rows, 20px between columns)`); });
  // content: subtexts one line and not number-led [I1]; AI text says why [F] (8 Dec user: the KPI change line .c5-cmp, "▲ +3.1% vs last week", is number-led by design)
  main.querySelectorAll('.sub, .c5-pace, .c5-sub, .ch .sub, .card-sub, .muted.small, [class*="sub"]:not(sub):not([class*="subnav"])').forEach((el) => { if (!vis(el) || el.matches(".c5-cmp") || el.closest('td, .nav, .tabs, .btn, nav') || el.matches('a')) return; const t = el.textContent.replace(/\s+/g, ' ').trim(); if (!t) return; const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.4; if (el.getBoundingClientRect().height > lh * 1.6) add('I1 subtext two lines', el, t); const words = t.split(' '); const nums = words.filter((w) => /[0-9₹%]/.test(w)).length; if (/^[₹+\-−↗↘▲▼]?\d/.test(t) && nums / words.length > 0.3 && !(el.closest('.c5-kpi, .card.kpi') && /of target/.test(t))) add('I1 subtext number-led', el, t); });
  main.querySelectorAll('.ds-ai-strip, .cx-aic, .t2-s3i, .pb3-aitx, .ai-sum, [class*="ai-line"]').forEach((el) => { if (!vis(el)) return; const t = el.textContent.replace(/\s+/g, ' ').trim(); if (t.length < 12) return; if (!/\b(because|as|since|due to|driven by|after|from|so|mostly|mainly|while|but|since|caused|led by|behind|ahead)\b/i.test(t)) add('F AI says no why', el, t); });
  // [J1] 3 Dec user: nothing overlaps, nothing is cut. Text that is clipped without an ellipsis, and leaf texts that sit on top of each other.
  const leaves = [...main.querySelectorAll('*')].filter((el) => vis(el) && !el.closest('svg, .leaflet-container, .modal, .drawer, .ds-ttip') && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1));
  leaves.forEach((el) => { if (el.matches('.sr, .sr-only, .visually-hidden')) return; const st = getComputedStyle(el); if (st.textOverflow === 'ellipsis' || st.overflow === 'visible' && st.overflowX === 'visible') return; if (el.scrollWidth > el.clientWidth + 2 && st.whiteSpace !== 'normal' && el.clientWidth > 0) add('J1 text cut off', el, el.textContent.trim().slice(0, 60)); });
  const clip = (el, q) => { let r = q || el.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom; let x = el.parentElement; while (x && x !== document.body) { const cs = getComputedStyle(x); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const q = x.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom); } x = x.parentElement; } return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T }; };
  const boxes = leaves.filter((el) => !el.closest('select, option, datalist, [hidden], [aria-hidden="true"]')).slice(0, 1500).flatMap((el) => { const rs = getComputedStyle(el).display === 'inline' ? [...el.getClientRects()] : [null]; return rs.map((q) => ({ el, r: clip(el, q) })); }).filter((b) => b.r.width > 2 && b.r.height > 2);
  for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) { const A = boxes[a], B = boxes[b]; if (A.el.contains(B.el) || B.el.contains(A.el) || A.el.closest('.vp-dock') || B.el.closest('.vp-dock') || A.el.matches('.vp-lnum') || B.el.matches('.vp-lnum')) continue; const ix = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), iy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top); if (ix > 4 && iy > 4) { const sa = getComputedStyle(A.el), sb = getComputedStyle(B.el); if (sa.visibility === 'hidden' || sb.visibility === 'hidden' || +sa.opacity === 0 || +sb.opacity === 0) continue; add('J2 text overlaps', A.el, A.el.textContent.trim().slice(0, 40) + ' ✕ ' + B.el.textContent.trim().slice(0, 40)); } }

  return out;
};

async function main() {
  if (!CHROME) { console.log('Chrome not found.'); process.exit(2); }
  // server
  let server = null; try { await get(`http://localhost:${PORT}/index.html`); } catch (e) { server = spawn(process.execPath, [path.join(__dirname, 'serve.js'), String(PORT)], { stdio: 'ignore' }); await sleep(800); }
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'pchk-'));
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${prof}`, '--window-size=1440,900', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--blink-settings=imagesEnabled=false', 'about:blank'], { stdio: 'ignore' });
  let target; for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = JSON.parse(await get(`http://127.0.0.1:${CDP}/json/list`)).find((t) => t.type === 'page'); } catch (e) { /* not up yet */ } }
  if (!target) { console.log('Could not start headless Chrome.'); chrome.kill(); process.exit(2); }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJS = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result && r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '')); return r.result && r.result.result ? r.result.result.value : undefined; };
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  // freeze the clock (the prototype's numbers move with the time of day) so two runs of the same code match
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const T=Date.UTC(2026,11,1,6,30,0);const R=Date;class D extends R{constructor(...a){super(...(a.length?a:[T]));}static now(){return T;}}D.UTC=R.UTC;D.parse=R.parse;window.Date=D;let a=1;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();` });
  await send('Page.navigate', { url: BASE + '#/command' }); await sleep(2500);
  if (VP) { await evalJS(`P.A.vpRole({v:'vp'});location.hash='#/vpcommand';1`); await sleep(1200); }
  // routes: every sidebar page, then every tab on it
  let routes = onlyRoutes;
  if (!routes.length) {
    const pages = await evalJS(`[...new Set([...document.querySelectorAll('.nav a[href^="#/"]')].map(a=>a.getAttribute('href')))]`);
    routes = [];
    for (const p of pages) { routes.push(p); await evalJS(`location.hash=${JSON.stringify(p)};1`); await sleep(450); const tabs = await evalJS(`[...new Set([...document.querySelectorAll('.main nav.tabs a[href^="#/"]')].map(a=>a.getAttribute('href')))]`); for (const t of tabs || []) if (!routes.includes(t)) routes.push(t); }
  }
  const results = {};
  for (const r of routes) {
    await sleep(400); // let the previous page's delayed passes finish before moving on
    await evalJS(`location.hash=${JSON.stringify(r)};1`); await sleep(400);
    { let prev = '', same = 0; for (let k = 0; k < 30 && same < 3; k++) { await sleep(250); const cur = await evalJS(`(document.querySelector('.app .main')||document.body).innerHTML.length+':'+document.querySelectorAll('.app .main *').length`); same = cur === prev ? same + 1 : 0; prev = cur; } }
    const title = await evalJS(`(document.querySelector('.main h1')||{}).textContent||''`);
    const hits = await evalJS(`(${PAGE_CHECK.toString()})()`);
    const text = await evalJS(`(()=>{const m=document.querySelector('.app .main')||document.body;const sig=[...m.querySelectorAll('*')].filter(e=>!e.closest('svg')).map(e=>e.tagName+'.'+(e.tagName==='IMG'?'':(typeof e.className==='string'?e.className:''))).join('|');return sig+'#'+m.innerText.replace(/[0-9]+/g,'#');})()`);
    if (process.env.CHECK_DUMP) fs.appendFileSync(process.env.CHECK_DUMP, r + '\n' + text.replace(/\|/g, '\n') + '\n=====\n');
    let h = 0; for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    const lines = text.split(/\||\n/).map((x) => x.trim()).filter(Boolean); results[r] = { title: (title || '').trim(), hash: h, lines, hits };
    process.stdout.write('.');
  }
  ws.close(); chrome.kill(); if (server) server.kill(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  console.log('');
  if (process.env.CHECK_LINES) fs.writeFileSync(process.env.CHECK_LINES, JSON.stringify(Object.fromEntries(Object.entries(results).map(([k, v]) => [k, v.lines]))));
  // report
  const base = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : null;
  const key = (h) => h.rule + '|' + String(h.detail).replace(/[0-9]+/g, '#');
  const lineDiff = (a, b) => { const m = new Map(); (a || []).forEach((x) => m.set(x, (m.get(x) || 0) + 1)); let d = 0; (b || []).forEach((x) => { const c = m.get(x) || 0; if (c) m.set(x, c - 1); else d++; }); m.forEach((c) => { d += c; }); return d; };
  // a page counts as touched when more than 1% of its lines (at least 3) of its structure or text differ (ignores image-load timing and ties that swap order)
  const touched = base ? Object.keys(results).filter((r) => base[r] && base[r].hash !== results[r].hash && (!base[r].lines || lineDiff(base[r].lines, results[r].lines) > Math.max(3, Math.round(results[r].lines.length * 0.01)))) : [];
  const newPages = base ? Object.keys(results).filter((r) => !base[r]) : [];
  const byRule = {}; let total = 0; const fresh = [];
  for (const [r, v] of Object.entries(results)) { const old = base && base[r] ? new Set(base[r].hits.map(key)) : null; for (const h of v.hits) { total++; (byRule[h.rule] = byRule[h.rule] || []).push({ r, ...h }); if (old && !old.has(key(h))) fresh.push({ r, ...h }); } }
  const L = []; const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  L.push(`# Design-system check · ${stamp}`, '', `${Object.keys(results).length} pages and tabs checked at 1440 × 900 · ${total} rule hits.`, '');
  if (base) { L.push('## Pages touched since the baseline', ''); L.push(touched.length ? touched.map((r) => `- ${results[r].title || r} · \`${r}\` · ${lineDiff(base[r].lines, results[r].lines)} lines changed`).join('\n') : '- None.'); if (newPages.length) L.push('', 'New pages: ' + newPages.join(', ')); L.push('', '## New problems since the baseline', ''); L.push(fresh.length ? fresh.map((h) => `- **${h.rule}** · ${results[h.r].title || h.r} · ${h.where ? h.where + ' · ' : ''}${h.detail}`).join('\n') : '- None.'); L.push(''); }
  else L.push('No baseline yet: run `node tools/check.js --accept` to save this run as the baseline.', '');
  L.push('## All hits by rule', '');
  for (const [rule, hs] of Object.entries(byRule).sort((a, b) => b[1].length - a[1].length)) { const pages = [...new Set(hs.map((h) => results[h.r].title || h.r))]; L.push(`### ${rule} · ${hs.length} on ${pages.length} page${pages.length === 1 ? '' : 's'}`, ''); const uniq = new Map(); for (const h of hs) { const k = h.detail; if (!uniq.has(k)) uniq.set(k, { h, pages: new Set() }); uniq.get(k).pages.add(results[h.r].title || h.r); } [...uniq.values()].slice(0, 25).forEach(({ h, pages }) => L.push(`- ${h.detail}${h.where ? ' · in ' + h.where : ''} · ${[...pages].slice(0, 4).join(', ')}${pages.size > 4 ? ' +' + (pages.size - 4) : ''}`)); if (uniq.size > 25) L.push(`- … and ${uniq.size - 25} more`); L.push(''); }
  fs.writeFileSync(REPORT, L.join('\n'));
  if (ACCEPT || !base) { fs.writeFileSync(BASELINE, JSON.stringify(results)); }
  console.log(`${Object.keys(results).length} pages · ${total} hits · ${base ? touched.length + ' pages touched · ' + fresh.length + ' new problems' : 'baseline saved'}${ACCEPT && base ? ' · baseline updated' : ''}`);
  console.log('Report: ' + path.relative(root, REPORT));
  if (base && fresh.length) process.exitCode = 1;
}
main().catch((e) => { console.error(e); process.exit(2); });
