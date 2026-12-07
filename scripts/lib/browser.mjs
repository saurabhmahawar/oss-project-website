// Shared, dependency-free headless Chrome/Chromium driver over the DevTools protocol (Node 22+ for the built-in
// WebSocket). Used by check-screens, compare-pages and check-speed.
//
// Environment: CHROME_PATH   the browser executable, if it isn't found automatically
//              CHROME_FLAGS  extra flags, e.g. "--no-sandbox" when running as root in a CI container
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
];
const ON_PATH = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'];
const TIMEOUT = 30000; // per protocol call and per page load
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function findChrome() {
  for (const c of CANDIDATES) if (c && existsSync(c)) return c;
  for (const name of ON_PATH) {
    try { return execFileSync(process.platform === 'win32' ? 'where' : 'which', [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/)[0].trim(); } catch { /* next */ }
  }
  throw new Error('Chrome or Chromium not found. Install one, or set CHROME_PATH to its executable.');
}

/**
 * Parse arguments. `valued` lists the flags that take a value (as --flag value or --flag=value); --host-map may repeat.
 * Unknown flags are an error, so a typo never swallows a path.
 */
export function parseArgs(argv, valued = []) {
  const args = [], hostMap = [], opts = {};
  const known = new Set([...valued, 'host-map']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { args.push(a); continue; }
    const eq = a.indexOf('=');
    const key = a.slice(2, eq === -1 ? undefined : eq);
    if (!known.has(key)) throw new Error(`unknown option --${key}`);
    const value = eq === -1 ? argv[++i] : a.slice(eq + 1);
    if (value === undefined) throw new Error(`--${key} needs a value`);
    if (key === 'host-map') hostMap.push(value); else opts[key] = value;
  }
  return { args, hostMap, opts };
}

/** URLs pass through; existing local files become file:// URLs. Anything else is an error (e.g. "localhost:8080/x"). */
export function toUrl(x) {
  if (/^(https?|file):\/\//i.test(x)) return x;
  if (/^[\w.-]+:\d+(\/|$)/.test(x) || /^www\./i.test(x)) throw new Error(`"${x}" looks like a web address: add http:// or https://`);
  if (!existsSync(x)) throw new Error(`"${x}" is neither a URL nor an existing file`);
  return pathToFileURL(path.resolve(x)).href;
}

/** Parse arguments and turn inputs into URLs; prints the usage and exits 2 on a mistake. */
export function setup(usage, valued = []) {
  try {
    const parsed = parseArgs(process.argv.slice(2), valued);
    parsed.urls = parsed.args.map(toUrl);
    if (!parsed.urls.length) throw new Error('nothing to check');
    return parsed;
  } catch (e) { console.error(`error: ${e.message}\nusage: ${usage}`); process.exit(2); }
}

/** Start headless Chrome. Returns { send, evaluate, on, open, close, sleep }. Chrome and its profile are always removed on exit. */
export async function launch({ hostMap = [], reducedMotion = false } = {}) {
  const profile = mkdtempSync(path.join(tmpdir(), 'oss-site-check-'));
  const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, ...(process.env.CHROME_FLAGS || '').split(/\s+/).filter(Boolean)];
  if (hostMap.length) flags.push('--host-resolver-rules=' + hostMap.map((m) => { const [h, ip] = m.split('='); return `MAP ${h} ${ip}`; }).join(', '));
  // its own process group on POSIX, so closing kills Chrome's helper processes too
  const proc = spawn(findChrome(), [...flags, 'about:blank'], { stdio: 'ignore', detached: process.platform !== 'win32' });
  let ws = null, closed = false;
  const close = () => {
    if (closed) return; closed = true;
    try { ws?.close(); } catch { /* ignore */ }
    try { if (process.platform === 'win32') proc.kill('SIGKILL'); else process.kill(-proc.pid, 'SIGKILL'); } catch { try { proc.kill('SIGKILL'); } catch { /* gone */ } }
    for (let i = 0; i < 20; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { /* still releasing files */ } }
  };
  process.on('exit', close); // runs on process.exit() too, synchronously
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));
  process.on('uncaughtException', (e) => { console.error('error:', e.message); process.exit(2); });
  process.on('unhandledRejection', (e) => { console.error('error:', e?.message || e); process.exit(2); });

  let port = null; // Chrome writes the port it picked to <profile>/DevToolsActivePort
  for (let i = 0; i < 150 && !port; i++) {
    await sleep(100);
    try { port = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim() || null; } catch { /* not yet */ }
  }
  if (!port) throw new Error('Chrome did not start. In a container, try CHROME_FLAGS="--no-sandbox".');
  const page = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json())).find((t) => t.type === 'page');
  if (!page) throw new Error('Chrome started without a page.');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('could not connect to Chrome')); });

  let id = 0; const pending = new Map(), listeners = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); return; }
    for (const fn of listeners.get(d.method) || []) fn(d.params);
  };
  ws.onclose = () => { for (const done of pending.values()) done({ error: { message: 'Chrome closed the connection' } }); pending.clear(); };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id;
    const timer = setTimeout(() => { pending.delete(i); reject(new Error(`${method} timed out`)); }, TIMEOUT);
    pending.set(i, (d) => { clearTimeout(timer); d.error ? reject(new Error(`${method}: ${d.error.message}`)) : resolve(d.result); });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const on = (event, fn) => { if (!listeners.has(event)) listeners.set(event, []); listeners.get(event).push(fn); };
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };

  // the main document's HTTP status and the load event, per navigation
  let docStatus = null, loaded = null;
  on('Network.responseReceived', (p) => { if (p.type === 'Document' && docStatus === null) docStatus = p.response.status; });
  on('Page.loadEventFired', () => loaded?.());
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  if (reducedMotion) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  /**
   * Load a URL at a viewport; wait for the load event plus `settle` ms; optionally scroll through it once (lazy images,
   * reveal effects). Returns { ok, error }: ok is false when the page didn't load or answered with an HTTP error.
   */
  const open = async (url, { width, height = 900, mobile = width < 768, scale = 1, settle = 500, scroll = true }) => {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
    docStatus = null;
    const load = new Promise((r) => { loaded = r; setTimeout(r, TIMEOUT); });
    const nav = await send('Page.navigate', { url });
    if (nav.errorText) return { ok: false, error: `could not load (${nav.errorText})` };
    await load; await sleep(settle);
    if (docStatus !== null && docStatus >= 400) return { ok: false, error: `HTTP ${docStatus}` };
    await evaluate(`document.documentElement.style.scrollBehavior = 'auto'`); // smooth scrolling breaks measurements
    if (scroll) {
      const h = await evaluate('document.documentElement.scrollHeight');
      for (let y = 0; y < h; y += 800) { await evaluate(`scrollTo(0, ${y})`); await sleep(50); }
      await evaluate('scrollTo(0, 0)'); await sleep(250);
    }
    return { ok: true };
  };

  return { send, evaluate, on, open, close, sleep };
}
