// Loads the app's own source files (src/js) into a sandbox for unit tests, with just enough of a browser
// for them to start. Only files with no screen work are loaded; the full app is tested in a real browser
// by tests/test.html.
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../../src/js/', import.meta.url));
const PURE = ['prelude', 'helpers', 'rules', 'kitchens', 'seals', 'cooling', 'migrations'];

export function loadApp(names = []) {
  const files = readdirSync(dir).filter(f => PURE.includes(f.replace(/^\d+[a-z]?-|\.js$/g, '')));
  const store = {};
  const ctx = {
    location: { search: '?test', protocol: 'https:', hostname: 'kc.test', origin: 'https://kc.test', pathname: '/' },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } },
    addEventListener() {},
    document: { documentElement: { dataset: {} }, body: { classList: { toggle() {} } }, querySelector: () => null, querySelectorAll: () => [] },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    navigator: {}, URLSearchParams, TextEncoder, TextDecoder, crypto: globalThis.crypto, console, Blob, Response
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const code = files.map(f => readFileSync(dir + f, 'utf8')).join('') + `\n;({${names.join(',')}})`;
  return vm.runInContext(code, ctx, { filename: 'src/js (unit)' });
}

// docs/email-backup.gs, the company receiver, with Google's services left out
export function loadReceiver(names) {
  const src = readFileSync(fileURLToPath(new URL('../../docs/email-backup.gs', import.meta.url)), 'utf8');
  return new Function(src + `\nreturn {${names.join(',')}};`)();
}
