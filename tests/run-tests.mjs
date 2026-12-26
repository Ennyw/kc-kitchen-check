// Runs tests/test.html in headless Chromium and prints the results; works on Windows, macOS and Linux.
//   npm run test:app            (after npm ci; on a new machine also: npx playwright install chromium)
// Exit code 0 when every test passes, 1 otherwise. tests/run-tests.ps1 does the same with Edge, no Node needed.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const timeoutSec = Number(process.env.KC_TEST_TIMEOUT || 240);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.gs': 'text/plain', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
let result = null;

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (req.method === 'POST' && path === '/__result') {
    let body = ''; req.on('data', c => body += c); req.on('end', () => { result = JSON.parse(body); res.end(); }); return;
  }
  const file = resolve(join(root, path));
  try {
    if (!(file + sep).startsWith(root + sep) && file !== root) throw 0;
    if (!(await stat(file)).isFile()) throw 0;
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// KC_CHROMIUM: use a Chromium already on the machine instead of the one Playwright downloads
const browser = await chromium.launch(process.env.KC_CHROMIUM ? { executablePath: process.env.KC_CHROMIUM } : {});
let code = 1;
try {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('  page error: ' + e.message));
  await page.goto(`http://localhost:${port}/tests/test.html?ci`);
  const t0 = Date.now();
  while (!result && Date.now() - t0 < timeoutSec * 1000) await new Promise(r => setTimeout(r, 250));
  if (!result) console.log(`The tests did not finish within ${timeoutSec} s.`);
  else {
    for (const t of result.results) console.log(t.ok ? `  PASS  ${t.name}${t.note ? `  (${t.note})` : ''}` : `  FAIL  ${t.name}: ${t.err}`);
    console.log(result.failed ? `${result.failed} of ${result.passed + result.failed} failed` : `All ${result.passed} tests passed`);
    code = result.failed ? 1 : 0;
  }
} finally {
  await browser.close(); server.close();
}
process.exit(code);
