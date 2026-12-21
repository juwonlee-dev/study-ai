// CDP로 다크 모드 검증: node verify.mjs <week4 html> <week2 html> <outdir>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , w4, w2, out] = process.argv;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), 'cdp-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`, '--no-first-run', '--window-size=900,1400', 'about:blank']);
const sleep = ms => new Promise(r => setTimeout(r, ms));

let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); }
}
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.result.value;
const nav = async url => { await send('Page.navigate', { url }); await sleep(800); };
const shot = async name => {
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: 900, height: await ev('document.documentElement.scrollHeight'), scale: 1 } });
  writeFileSync(join(out, name), Buffer.from(r.result.data, 'base64'));
  return r.result.data;
};
const state = () => ev(`JSON.stringify({theme: document.documentElement.dataset.theme,
  bg: getComputedStyle(document.body).backgroundColor, color: getComputedStyle(document.body).color,
  btn: document.getElementById('theme-toggle').textContent,
  pressed: document.getElementById('theme-toggle').getAttribute('aria-pressed'),
  saved: localStorage.getItem('theme')})`);
const scheme = v => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: v }] });

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 1400, deviceScaleFactor: 1, mobile: false });
const u4 = pathToFileURL(w4).href, u2 = pathToFileURL(w2).href;
const log = [];

// 기준 2: 저장값 없음 + OS 설정
await scheme('light'); await nav(u4); await ev('localStorage.clear()'); await nav(u4);
log.push(['OS light, 저장 없음', await state()]);
await scheme('dark'); await nav(u4);
log.push(['OS dark, 저장 없음', await state()]);

// 기준 1: 토글
await scheme('light'); await nav(u4);
await shot('w4-light.png');
await ev(`document.getElementById('theme-toggle').click()`);
log.push(['클릭 1회 후', await state()]);
await shot('w4-dark.png');
// 기준 2: 새로고침 후 유지 (OS는 light인데 저장값 dark)
await nav(u4);
log.push(['새로고침 후 (OS light)', await state()]);
await ev(`document.getElementById('theme-toggle').click()`);
log.push(['클릭 2회 후', await state()]);
await nav(u4);
log.push(['새로고침 후', await state()]);

// 기준 3: 라이트 모드 회귀 - 토글 버튼 숨기고 week2와 픽셀 비교
await ev(`document.getElementById('theme-toggle').style.display='none'`);
const a = await shot('w4-light-nobtn.png');
await nav(u2);
const b = await shot('w2-original.png');
log.push(['라이트 모드 week2 원본과 PNG 동일', a === b]);

console.log(log.map(([k, v]) => `${k}: ${v}`).join('\n'));
ws.close(); chrome.kill();
