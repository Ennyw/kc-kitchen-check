// Builds the one-file app (index.html at the repository root) from the source in src/.
//
//   node scripts/build.mjs           write index.html
//   node scripts/build.mjs --check   fail if index.html is not what src/ builds (CI runs this)
//
// The build only joins files: src/index.html is the page, its <!-- @css --> line becomes every file in
// src/css and its <!-- @js --> line every file in src/js, each in name order. Nothing is renamed, wrapped
// or minified, so the shipped page is exactly the source, and the app keeps working with no build at all
// wherever index.html is opened. All the JavaScript files share one script, as they always have: a name
// declared at the top of one file can be used by the files after it.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const files = dir => readdirSync(join(src, dir)).filter(f => /\.(css|js)$/.test(f)).sort().map(f => join(dir, f));

export function build() {
  const shell = readFileSync(join(src, 'index.html'), 'utf8');
  const parts = { css: files('css'), js: files('js') };
  const map = [];                       // which source file each line of the app's script came from
  let line = 0;
  // lines starting <!-- source: are notes for whoever opens src/index.html, and are left out of the app
  const out = shell.split('\n').filter(l => !l.startsWith('<!-- source:')).map(l => {
    const m = l.match(/^<!-- @(css|js) -->$/);
    if (!m) return l;
    const text = parts[m[1]].map(f => {
      const t = readFileSync(join(src, f), 'utf8');
      if (!t.endsWith('\n')) throw new Error(`src/${f} must end with a newline`);
      if (m[1] === 'js') { const n = t.split('\n').length - 1; map.push({ file: 'src/' + f, from: line + 1, to: line + n }); line += n; }
      return t;
    }).join('');
    return text.slice(0, -1);           // the marker's own line break follows
  }).join('\n');
  const js = parts.js.map(f => readFileSync(join(src, f), 'utf8')).join('');
  // the Content-Security-Policy lets only the app's own script run, named by the SHA-256 of its exact text
  const body = out.slice(out.lastIndexOf('<script>') + 8, out.lastIndexOf('</script>'));
  const hash = createHash('sha256').update(body, 'utf8').digest('base64');
  return { html: out.replace('@@APP_SCRIPT_HASH@@', hash), js, map };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { html, js, map } = build();
  const target = join(root, 'index.html');
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== html) {
      console.error('index.html is out of date with src/. Run: node scripts/build.mjs');
      process.exit(1);
    }
    console.log('index.html matches src/');
  } else {
    writeFileSync(target, html);
    console.log(`index.html built from ${map.length} script files`);
  }
  mkdirSync(join(root, 'build'), { recursive: true });
  writeFileSync(join(root, 'build', 'app.js'), js);
  writeFileSync(join(root, 'build', 'app.map.json'), JSON.stringify(map));
}
