import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const entry = resolve(fileURLToPath(new URL('..', import.meta.url)));
export const browserPath = process.env.CHROME_PATH ?? [
  '/opt/meta-chromium/chrome',
  '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  '/usr/bin/chromium', '/usr/bin/google-chrome',
].find(candidate => existsSync(candidate));
export const pause = milliseconds => new Promise(resolvePause => setTimeout(resolvePause, milliseconds));

async function freePort() {
  const probe = createServer();
  await new Promise(resolveListen => probe.listen(0, '127.0.0.1', resolveListen));
  const port = probe.address().port;
  await new Promise(resolveClose => probe.close(resolveClose));
  return port;
}

class CDP {
  constructor(socket) {
    this.socket = socket; this.serial = 0; this.pending = new Map(); this.listeners = new Map();
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const request = this.pending.get(message.id);
        if (!request) return;
        this.pending.delete(message.id);
        clearTimeout(request.timer);
        if (message.error) request.reject(new Error(JSON.stringify(message.error)));
        else request.resolve(message.result);
      } else {
        for (const callback of this.listeners.get(message.method) ?? []) callback(message.params);
      }
    });
  }

  on(name, callback) {
    if (!this.listeners.has(name)) this.listeners.set(name, []);
    this.listeners.get(name).push(callback);
  }

  send(method, params = {}) {
    const id = ++this.serial;
    return new Promise((resolveRequest, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`CDP timed out: ${method}`)); }, 15000);
      this.pending.set(id, { resolve: resolveRequest, reject, timer });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ': ' + (result.exceptionDetails.exception?.description ?? ''));
    return result.result.value;
  }

  async waitForIdle() {
    await this.evaluate(`new Promise((resolve, reject) => {
      const started = performance.now();
      function check() {
        if (!window.lastLight.snapshot().walk) return resolve();
        if (performance.now() - started > 2000) return reject(new Error('Mira did not finish walking'));
        requestAnimationFrame(check);
      }
      check();
    })`);
  }

  async click(selector, { settle = true } = {}) {
    const position = await this.evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element || element.hidden) throw new Error('Missing visible target: ' + ${JSON.stringify(selector)}); const bounds = element.getBoundingClientRect(); if (!bounds.width || !bounds.height) throw new Error('Hidden target'); return {x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2}; })()`);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...position });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...position });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...position });
    await pause(35);
    if (settle) await this.waitForIdle();
  }

  async load(url) {
    await this.send('Page.navigate', { url });
    for (let attempt = 0; attempt < 120; attempt += 1) {
      if (await this.evaluate(`Boolean(window.lastLight?.ready && location.href === ${JSON.stringify(url)})`).catch(() => false)) {
        await pause(130); return;
      }
      await pause(50);
    }
    throw new Error(`Game failed to boot: ${url}`);
  }
}

export async function launch() {
  if (!browserPath) throw new Error('No headless browser installed. Screenshots cannot be fabricated.');
  const port = await freePort();
  const server = spawn(process.execPath, ['serve.ts', '--port', String(port)], { cwd: entry, stdio: ['ignore', 'pipe', 'pipe'] });
  const profile = mkdtempSync(join(entry, 'test', '.browser-profile-'));
  const browser = spawn(browserPath, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--disable-extensions', '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1280,800',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { cwd: entry, stdio: ['ignore', 'ignore', 'pipe'] });
  let browserErrors = ''; let serverErrors = '';
  browser.stderr.on('data', data => { browserErrors += data; });
  server.stderr.on('data', data => { serverErrors += data; });
  const close = async () => {
    browser.kill('SIGTERM'); server.kill('SIGTERM');
    await pause(350);
    if (browser.exitCode === null) browser.kill('SIGKILL');
    if (server.exitCode === null) server.kill('SIGKILL');
    await pause(150);
    rmSync(profile, { recursive: true, force: true });
  };
  try {
    let debugPort;
    for (let attempt = 0; attempt < 120; attempt += 1) {
      const activePort = join(profile, 'DevToolsActivePort');
      if (existsSync(activePort)) { debugPort = Number(readFileSync(activePort, 'utf8').split('\n')[0]); break; }
      if (browser.exitCode !== null) throw new Error(`Browser exited: ${browserErrors}`);
      await pause(50);
    }
    if (!debugPort) throw new Error(`No browser debugger: ${browserErrors}`);
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const target = targets.find(candidate => candidate.type === 'page');
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolveOpen, reject) => { socket.addEventListener('open', resolveOpen, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    const client = new CDP(socket);
    const errors = []; const requests = [];
    client.on('Runtime.exceptionThrown', event => errors.push(event.exceptionDetails.exception?.description ?? event.exceptionDetails.text));
    client.on('Runtime.consoleAPICalled', event => { if (event.type === 'error') errors.push(event.args.map(argument => argument.value ?? argument.description).join(' ')); });
    client.on('Log.entryAdded', event => { if (event.entry.level === 'error') errors.push(event.entry.text); });
    client.on('Network.requestWillBeSent', event => requests.push(event.request.url));
    await client.send('Page.enable'); await client.send('Runtime.enable'); await client.send('Log.enable'); await client.send('Network.enable');
    await client.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    for (let attempt = 0; attempt < 80; attempt += 1) {
      if (await fetch(`http://127.0.0.1:${port}/`).then(response => response.ok).catch(() => false)) break;
      if (server.exitCode !== null) throw new Error(`Server exited: ${serverErrors}`);
      await pause(50);
    }
    return { client, errors, requests, url: `http://127.0.0.1:${port}/`, close: async () => { socket.close(); await close(); } };
  } catch (error) { await close(); throw error; }
}
