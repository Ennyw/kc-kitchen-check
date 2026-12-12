// Runs docs/email-backup.gs against a fake Google Sheets/Drive/Mail, in the browser
async function gsTest(payloads, opt = { key: 'k' }) {
  const mails = [], files = [], props = {};
  const books = [];
  const mkSheet = name => {
    const data = [];
    const cell = (r, c) => { while (data.length < r) data.push([]); return data[r - 1]; };
    const range = (r, c, nr, nc) => ({
      // like Sheets: a leading apostrophe stores the rest as text; any other value starting with = + - @ becomes a formula
      setValues(v) { v.forEach((row, i) => row.forEach((x, j) => { cell(r + i, 0)[c - 1 + j] = typeof x !== 'string' ? x : x[0] === "'" ? x.slice(1) : /^[=+@]|^-(?!\d)/.test(x) ? { formula: x } : x })); return this },
      getDisplayValues() { return Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => { const x = (data[r - 1 + i] || [])[c - 1 + j]; return x == null ? '' : x instanceof Date ? x.toISOString() : String(x) })) },
      getValues() { return Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => (data[r - 1 + i] || [])[c - 1 + j] ?? '')) },
      getValue() { return (data[r - 1] || [])[c - 1] ?? '' },
      setFontWeight() { return this }, setNumberFormat() { return this }
    });
    return { name, data, getRange(a, b, c, d) { return typeof a === 'string' ? range(1, 1, 0, 0) : range(a, b, c || 1, d || 1) },
      getLastRow() { return data.length }, setFrozenRows() {}, setName(n) { this.name = n },
      getDataRange() { const w = Math.max(0, ...data.map(r => r.length)); return range(1, 1, data.length, w) } };
  };
  const mkBook = () => { const sheets = [mkSheet('Sheet1')]; const b = { sheets, id: 'B' + books.length,
    getSheetByName: n => sheets.find(s => s.name === n) || null, insertSheet: n => { const s = mkSheet(n); sheets.push(s); return s },
    deleteSheet: s => sheets.splice(sheets.indexOf(s), 1), getId() { return this.id }, getUrl: () => 'https://sheet' }; books.push(b); return b };
  const parseCsv = t => { const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < t.length; i++) { const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += ch }
      else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = '' } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = '' } else f += ch }
    if (f || row.length) { row.push(f); rows.push(row) } return rows };
  const env = {
    SpreadsheetApp: { create: () => mkBook(), openById: id => { const b = books.find(b => b.id === id); if (!b) throw 1; return b } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => props[k] = v }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { parseCsv, newBlob: (d, t, n) => ({ d, t, n }), formatDate: (d, tz, f) => f === 'yyyy-MM-dd' ? new Date(d - new Date(d).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : new Date(d).toString().slice(0, 21) },
    DriveApp: { getFoldersByName: () => ({ hasNext: () => false }), createFolder: () => ({ createFile: f => files.push(f.n) }) },
    MailApp: { sendEmail: (a, s, b) => mails.push(typeof a === 'string' ? { to: a, subject: s, body: b } : a) },
    ContentService: { createTextOutput: t => ({ t, setMimeType() { return this } }), MimeType: { JSON: 'json' } },
    Session: { getScriptTimeZone: () => 'Europe/London' },
    ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create() {} }) }) }) }) }
  };
  let src = await (await fetch('/docs/email-backup.gs')).text();
  // the script's settings, as a company would fill them in
  src = src.replace(/^const KEY = '';/m, `const KEY = ${JSON.stringify(opt.key || '')};`)
    .replace(/^const SITE_KEYS = \{[^}]*\};/m, `const SITE_KEYS = ${JSON.stringify(opt.siteKeys || {})};`)
    .replace(/^const ROLL_AT = \d+;/m, `const ROLL_AT = ${opt.rollAt || 200000};`);
  const api = new Function(...Object.keys(env), src + '\nreturn {doPost, morningSummary};')(...Object.values(env));
  const replies = payloads.map(p => JSON.parse(api.doPost({ postData: { contents: JSON.stringify(p) } }).t));
  api.morningSummary();
  const ss = books[0];
  if (!ss) return { replies };
  const tab = n => ss.getSheetByName(n).data;
  return { replies, sheets: ss.sheets.map(s => s.name), records: tab('Records').length - 1, days: tab('Days').slice(1).map(r => r.slice(0, 4).concat([r[10], r[12]])),
    sites: tab('Sites').slice(1).map(r => [r[0], r[2], r[3]]), siteKeys: tab('Sites').slice(1).map(r => [r[5], r[6]]), mails: mails.map(m => m.subject), summary: mails.at(-1)?.body, files: files.length,
    formulas: ss.sheets.flatMap(s => s.data.flat()).filter(x => x && x.formula).length };
}
