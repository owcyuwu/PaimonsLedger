import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForChrome(port, maxRetries = 30) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {}
    await sleep(200);
  }
  throw new Error('Chrome failed to start');
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.id = 1;
    this.callbacks = new Map();
    this.eventListeners = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = (err) => reject(err);
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.callbacks.has(msg.id)) {
          const { resolve, reject } = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) {
            reject(new Error(msg.error.message));
          } else {
            resolve(msg.result);
          }
        } else if (msg.method) {
          const listeners = this.eventListeners.get(msg.method) || [];
          for (const cb of listeners) cb(msg.params, msg.sessionId);
        }
      };
    });
  }

  send(method, params = {}, sessionId = undefined) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      this.ws.send(JSON.stringify(payload));
    });
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function capture() {
  console.log('Launching headless Chromium on port 9222...');
  const chrome = spawn('chromium', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=9222',
  ], { stdio: 'ignore' });

  process.on('exit', () => {
    try { chrome.kill(); } catch (e) {}
  });

  const version = await waitForChrome(9222);
  console.log('Connected to Chromium:', version.Browser);

  const client = new CDPClient(version.webSocketDebuggerUrl);
  await client.connect();

  const screens = [
    {
      name: 'dashboard.png',
      tabIndex: 0,
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    },
    {
      name: 'wish-history.png',
      tabIndex: 1,
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    },
    {
      name: 'primogem-tracker.png',
      tabIndex: 2,
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    },
    {
      name: 'wish-import.png',
      tabIndex: 3,
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    },
    {
      name: 'wish-simulator.png',
      tabIndex: 4,
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    },
    {
      name: 'mobile-view.png',
      tabIndex: 0,
      width: 412,
      height: 915,
      deviceScaleFactor: 2,
      mobile: true,
    },
  ];

  for (const screen of screens) {
    console.log(`Capturing ${screen.name} (tabIndex: ${screen.tabIndex}, mobile: ${screen.mobile})...`);
    const { targetId } = await client.send('Target.createTarget', { url: 'http://localhost:3000/' });
    const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });

    await client.send('Page.enable', {}, sessionId);
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: screen.width,
      height: screen.height,
      deviceScaleFactor: screen.deviceScaleFactor,
      mobile: screen.mobile,
    }, sessionId);

    // Give page time to load and mount
    await sleep(2000);

    // Click the corresponding navigation tab
    if (screen.mobile) {
      await client.send('Runtime.evaluate', {
        expression: `
          (() => {
            const btns = Array.from(document.querySelectorAll('nav button'));
            if (btns[${screen.tabIndex}]) btns[${screen.tabIndex}].click();
          })()
        `,
      }, sessionId);
    } else {
      await client.send('Runtime.evaluate', {
        expression: `
          (() => {
            const btns = Array.from(document.querySelectorAll('header nav button'));
            if (btns[${screen.tabIndex}]) btns[${screen.tabIndex}].click();
          })()
        `,
      }, sessionId);
    }

    // Wait for tab animation / chart render
    await sleep(1500);

    const { data } = await client.send('Page.captureScreenshot', { format: 'png' }, sessionId);
    const outPath = path.resolve('docs/screenshots', screen.name);
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    console.log(`Saved: ${outPath} (${(data.length * 0.75 / 1024).toFixed(1)} KB)`);

    await client.send('Target.closeTarget', { targetId });
  }

  client.close();
  chrome.kill();
  console.log('All screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Screenshot capture failed:', err);
  process.exit(1);
});
