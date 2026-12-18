// Capture SE app demo states as PNGs via headless Chrome + CDP (Node 24 global WebSocket).
// usage: node capture.mjs <outdir> <spec.json>
// spec: [{name, state: "demo label" | null, hash?: "#/route", clicks?: ["button text", ...], scroll?: px, full?: bool, wait?: ms}]
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [,, outDir, specPath] = process.argv;
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
mkdirSync(outDir, { recursive: true });
const BASE = 'http://localhost:5174/';
const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'cap-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--disable-gpu', '--hide-scrollbars', '--no-first-run', 'about:blank'
], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) { await sleep(200); try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); const j = await r.json(); wsUrl = j.find(t => t.type === 'page')?.webSocketDebuggerUrl; } catch {} }
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: BASE }); await sleep(1500);
const login = `localStorage.clear();localStorage.setItem('partnr-se-app-v1',JSON.stringify({auth:{loggedIn:true,onboarded:true}}));['home','mechanics','orders','visit','beat','calls'].forEach(k=>localStorage.setItem('se-tut-'+k,'1'));1`;
const clickText = (t) => `(()=>{const want=${JSON.stringify(t)}.toLowerCase();const els=[...document.querySelectorAll('button,[role=button],[role=tab],[role=radio],a,label,li')].filter(e=>e.offsetParent!==null||e.getClientRects().length);let el=els.find(e=>(e.innerText||'').trim().toLowerCase()===want)||els.find(e=>(e.innerText||'').trim().toLowerCase().startsWith(want));if(!el)return 'NF:'+want;el.scrollIntoView({block:'center'});el.click();return 'ok'})()`;
const log = [];
for (const s of spec) {
  await ev(login); await ev(`location.hash='#/';location.reload();1`); await sleep(1800);
  await ev(`localStorage.setItem('se-tut-home','1');1`);
  if (s.state) {
    await ev(`location.hash='#/demo';1`); await sleep(1200);
    await ev(clickText('All states')); await sleep(400);
    // restrict search to the exact label inside the demo list
    const r = await ev(`(()=>{const want=${JSON.stringify(s.state)};const els=[...document.querySelectorAll('#root button')];const el=els.filter(e=>(e.innerText||'').trim()===want)[${s.nth||0}];if(!el)return 'NF';el.click();return 'ok'})()`);
    log.push(`${s.name}: state ${r}`);
    await sleep(s.wait ?? 2200);
  }
  if (s.hash) { await ev(`location.hash=${JSON.stringify(s.hash)};1`); await sleep(1200); }
  for (const c of s.clicks || []) { const r = await ev(clickText(c)); log.push(`${s.name}: click ${c} ${r}`); await sleep(900); }
  if (s.eval) { const r = await ev(s.eval); log.push(`${s.name}: eval ${JSON.stringify(r)}`); await sleep(600); }
  if (s.scroll) { await ev(`(()=>{const sc=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+20&&getComputedStyle(e).overflowY!=='visible');const t=sc.sort((a,b)=>b.clientHeight-a.clientHeight)[0]||document.scrollingElement;t.scrollTop=${s.scroll};return 1})()`); await sleep(500); }
  let clip;
  if (s.full) {
    const h = await ev(`(()=>{const sc=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+20&&getComputedStyle(e).overflowY!=='visible');const t=sc.sort((a,b)=>b.clientHeight-a.clientHeight)[0];return t?t.scrollHeight+ (844-t.clientHeight):document.documentElement.scrollHeight})()`);
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: Math.min(h || 844, 3000), deviceScaleFactor: 1, mobile: true }); await sleep(700);
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(outDir, s.name + '.png'), Buffer.from(shot.result.data, 'base64'));
  if (s.text) { const t = await ev(`document.querySelector('#root').innerText.slice(0,${s.text})`); log.push(`--- ${s.name} text:\n${t}`); }
  if (s.full) await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
}
console.log(log.join('\n'));
ws.close(); chrome.kill();
