/**
 * KC – Kitchen Check: company records receiver and head-office sheet (Google Apps Script)
 *
 * Every site's tablet sends its new records here when it's online. This script:
 *   - keeps one Google Sheet for all sites, always up to date:
 *       Records  every record from every site (a record sent again, because it gained a
 *                corrective action or a void, replaces its row)
 *       Days     each site's daily diary: fridge rounds, checklists, probes, failures,
 *                failures still without a corrective action, wastage £, what was missed
 *       Sites    when each site last sent (so a tablet that has gone quiet is noticed) and its device keys
 *   - emails each send to the records address as a CSV (opens in Excel), with a JSON copy
 *   - keeps the files in a Google Drive folder
 *   - emails a morning summary of yesterday across all sites (run setUpMorningSummary once)
 *
 * Set-up: see docs/email-backup.md.
 */

// ---- settings ----
const RECORDS_EMAIL = 'records@your-company.co.uk';  // where each site's records are emailed
const SUMMARY_EMAIL = '';                             // who gets the morning summary; '' = RECORDS_EMAIL. Several: 'a@x.com,b@x.com'
const SUMMARY_HOUR = 7;                               // morning summary time (the script's time zone)
const DRIVE_FOLDER = 'KC kitchen records';            // Drive folder for file copies; '' to skip
const KEY = '';                                       // required unless SITE_KEYS is used: the same key goes in KC's "Receiver key"
// Better: one key per site. The site name then comes from here, so no tablet can send as another site, and a
// lost tablet's key can be removed without touching the others. Make each key long and random.
const SITE_KEYS = {
  // 'paste-a-long-random-key-here': 'Riverside Kitchen',
};
const MAX_BYTES = 25e6;                               // a send bigger than this is refused
const EMAIL_EACH_SEND = true;                         // set false if tablets send every hour (the sheet keeps everything)
const EMAIL_TESTS = true;                             // email "Send a test" too, so you can see it working

const REC_H = ['Site', 'Date', 'Time', 'Staff', 'Type', 'Detail', 'Reading', 'Result', 'Corrective action / notes', 'Seal'];
// A Google Sheet holds at most 10 million cells, and every send looks through the Records tab for records it
// already has. Once the tab passes this many rows it is renamed "Records to <date>" and a new one is started,
// so sends stay quick for years. Records re-sent after that are checked against the new tab only.
const ROLL_AT = 200000;
const DAY_H = ['Site', 'Day', 'AM temps', 'PM temps', 'Opening', 'Cleaning', 'Closing', 'Probes', 'Deliveries',
  'Failures', 'Without action', 'Wastage £', 'Missed', 'Needs a corrective action', 'Seals OK', 'Updated'];
const SITE_H = ['Site', 'Last send', 'Records received', 'Last send covered', 'Latest seal', 'Device keys', 'Signed checkpoint'];

function doPost(e) {
  let p;
  const body = e && e.postData && e.postData.contents || '';
  if (body.length > MAX_BYTES) return reply({ ok: false, error: 'too big' });
  try { p = JSON.parse(body); } catch (err) { return reply({ ok: false, error: 'not KC' }); }
  if (!p || p.kc !== 'records-backup') return reply({ ok: false, error: 'not KC' });
  const siteKeys = Object.keys(SITE_KEYS).length > 0;
  // with no key at all, anyone who finds the address could add records and send email in your name
  if (!siteKeys && !KEY) return reply({ ok: false, error: 'the receiver has no key set: see docs/email-backup.md' });
  const key = String(p.key || '');
  if (siteKeys ? !Object.prototype.hasOwnProperty.call(SITE_KEYS, key) : !sameKey(key, KEY)) return reply({ ok: false, error: 'wrong key' });

  const site = String(siteKeys ? SITE_KEYS[key] : p.site || 'Kitchen').slice(0, 80);
  const label = String(p.label || '').slice(0, 80);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // two sites sending at once take turns
  try {
    if (label !== 'test') {
      const ss = book();
      const added = p.count ? addRecords(ss, site, String(p.csv || '')) : 0;
      (p.days || []).forEach(function (d) { upsertDay(ss, site, d); });
      touchSite(ss, site, p, label, added);
    }
  } finally {
    lock.releaseLock();
  }

  const safe = (site + ' ' + label).replace(/[\\/:*?"<>|]/g, '-');
  const csv = Utilities.newBlob(String(p.csv || ''), 'text/csv', safe + '.csv');
  const json = Utilities.newBlob(JSON.stringify(p.records || []), 'application/json', safe + '.json');
  if (DRIVE_FOLDER && p.count) {
    const folder = driveFolder();
    folder.createFile(csv);
    folder.createFile(json);
  }
  if ((p.count && EMAIL_EACH_SEND) || (label === 'test' && EMAIL_TESTS)) {
    MailApp.sendEmail({
      to: RECORDS_EMAIL,
      subject: 'KC records: ' + site + ' · ' + label,
      body: (p.count ? p.count + ' record(s) from ' + site + '.' : 'Test from ' + site + ': the backup is working.') +
        '\n\nSeal of the latest record: ' + (p.sealHead || 'none') +
        '\nAll sites: ' + book().getUrl() +
        '\nThe CSV opens in Excel. Keep these emails for your due-diligence file.\n\nSent by KC – Kitchen Check.',
      attachments: p.count ? [csv, json] : []
    });
  }
  return reply({ ok: true, count: p.count || 0 });
}

// compares every character, so the time taken doesn't hint at how much of a guess was right
function sameKey(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---- the sheet ----
function book() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (err) { /* deleted: make a new one */ } }
  const ss = SpreadsheetApp.create('KC – all sites');
  sheet(ss, 'Days', DAY_H);
  sheet(ss, 'Sites', SITE_H);
  sheet(ss, 'Records', REC_H);
  const first = ss.getSheetByName('Sheet1');
  if (first) ss.deleteSheet(first);
  props.setProperty('SHEET_ID', ss.getId());
  return ss;
}

function sheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
    // keep text as text: "7/7" must not become 7 July, and seals must not become numbers
    if (name === 'Days') sh.getRange('B:G').setNumberFormat('@');
    if (name === 'Days') sh.getRange('M:N').setNumberFormat('@');
    if (name === 'Records') sh.getRange('J:J').setNumberFormat('@');
    if (name === 'Sites') sh.getRange('D:G').setNumberFormat('@');
  }
  return sh;
}

// A cell that starts with =, +, - or @ is read by Sheets as a formula, so a staff name or note such as
// =IMPORTXML(...) could run, and leak the sheet, when head office opens it. A leading apostrophe keeps it as
// text (Sheets hides the apostrophe). Plain numbers and readings like -18.0°C are left alone.
function cellSafe(v) {
  if (typeof v !== 'string') return v;
  return /^[=+\-@\t\r]/.test(v) && !/^[+-]?\d+(\.\d+)?(°C)?$/.test(v) ? "'" + v : v;
}

function addRecords(ss, site, csvText) {
  let sh = sheet(ss, 'Records', REC_H);
  if (sh.getLastRow() > ROLL_AT) {
    sh.setName('Records to ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'));
    sh = sheet(ss, 'Records', REC_H);
  }
  const rows = Utilities.parseCsv(csvText.replace(/^﻿/, '')).slice(1).filter(function (r) { return r.length >= 9; });
  if (!rows.length) return 0;
  const last = sh.getLastRow();
  // a record is known by its site and its seal: read just those two columns, not the whole tab
  const sites = last > 1 ? sh.getRange(2, 1, last - 1, 1).getDisplayValues() : [];
  const seals = last > 1 ? sh.getRange(2, 10, last - 1, 1).getDisplayValues() : [];
  const at = new Map();
  seals.forEach(function (s, i) { if (s[0]) at.set(sites[i][0] + '|' + s[0], i + 2); });
  const fresh = [];
  rows.forEach(function (r) {
    const row = [site].concat(r.slice(0, 9)).map(cellSafe);
    const key = site + '|' + r[8];
    if (r[8] && at.has(key)) sh.getRange(at.get(key), 1, 1, row.length).setValues([row]);
    else fresh.push(row);
  });
  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, REC_H.length).setValues(fresh);
  return fresh.length;
}

function upsertDay(ss, site, d) {
  const sh = sheet(ss, 'Days', DAY_H);
  const row = [site, String(d.day), String(d.amTemps), String(d.pmTemps) + (d.partial ? ' (so far)' : ''),
    d.opening, d.cleaning, d.closing, d.probes, d.deliveries, d.fails, d.failsNoAction, d.wastage,
    (d.missed || []).join(', '), (d.noAction || []).join('\n'), d.sealOk ? 'Yes' : 'NO', new Date()].map(cellSafe);
  const last = sh.getLastRow();
  const keys = last > 1 ? sh.getRange(2, 1, last - 1, 2).getDisplayValues() : [];
  const i = keys.findIndex(function (k) { return k[0] === site && k[1] === String(d.day); });
  if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
  else sh.getRange(last + 1, 1, 1, row.length).setValues([row]);
}

function touchSite(ss, site, p, label, added) {
  const sh = sheet(ss, 'Sites', SITE_H);
  const last = sh.getLastRow();
  if (sh.getRange(1, 6).getValue() !== SITE_H[5]) sh.getRange(1, 1, 1, SITE_H.length).setValues([SITE_H]).setFontWeight('bold'); // sheets made before device keys
  const names = last > 1 ? sh.getRange(2, 1, last - 1, 7).getValues() : [];
  const i = names.findIndex(function (r) { return r[0] === site; });
  const total = (i >= 0 ? Number(names[i][2]) || 0 : 0) + (added || 0); // re-sent records aren't counted twice
  // every device key a site has signed with, in the order first seen: a new one appears when a tablet is
  // replaced or restored, and is worth a look if nobody expected it. The newest signed checkpoint is kept too.
  const a = p.anchor && typeof p.anchor === 'object' ? p.anchor : null;
  const kid = a && /^[0-9a-f]{16}$/.test(String(a.kid)) ? String(a.kid) : '';
  const known = i >= 0 ? String(names[i][5] || '').split(/\s+/).filter(String) : [];
  if (kid && known.indexOf(kid) < 0) known.push(kid);
  const signed = kid ? [kid, String(a.id || '').slice(0, 40), String(a.h || '').slice(0, 64), new Date(Number(a.ts) || 0).toISOString(), String(a.sig || '').slice(0, 120)].join(' ')
    : (i >= 0 ? String(names[i][6] || '') : '');
  const row = [site, new Date(), total, label, String(p.sealHead || ''), known.join(' '), signed].map(cellSafe);
  if (i >= 0) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
  else sh.getRange(last + 1, 1, 1, row.length).setValues([row]);
}

function driveFolder() {
  const it = DriveApp.getFoldersByName(DRIVE_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(DRIVE_FOLDER);
}

// ---- morning summary ----
// Run this once from the editor (select it, then Run) to send the summary every morning.
function setUpMorningSummary() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'morningSummary'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('morningSummary').timeBased().everyDays(1).atHour(SUMMARY_HOUR).create();
}

function morningSummary() {
  const ss = book();
  const tz = Session.getScriptTimeZone();
  const yesterday = Utilities.formatDate(new Date(Date.now() - 864e5), tz, 'yyyy-MM-dd');
  const days = sheet(ss, 'Days', DAY_H).getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return r[1] === yesterday; });
  const sites = sheet(ss, 'Sites', SITE_H).getDataRange().getValues().slice(1);
  const problems = [], fine = [];
  sites.forEach(function (s) {
    const name = s[0];
    const d = days.find(function (r) { return r[0] === name; });
    if (!d) {
      problems.push('• ' + name + ': nothing received for yesterday. Last send ' +
        Utilities.formatDate(new Date(s[1]), tz, 'EEE d MMM HH:mm') + '. Check the tablet is on and online.');
      return;
    }
    const issues = [];
    if (d[12]) issues.push('missed ' + d[12]);
    if (Number(d[10]) > 0) issues.push(d[10] + ' failure(s) with no corrective action:\n    ' + d[13].split('\n').join('\n    '));
    if (d[14] !== 'Yes') issues.push('records changed outside KC (seal check failed)');
    if (issues.length) problems.push('• ' + name + ': ' + issues.join('; '));
    else fine.push(name + ' (wastage £' + Number(d[11] || 0).toFixed(2) + ')');
  });
  if (!sites.length) return;
  const subject = 'KC morning summary: ' + (problems.length ?
    problems.length + ' of ' + sites.length + ' site(s) need attention' : 'all ' + sites.length + ' site(s) on track');
  const body = 'Yesterday, ' + Utilities.formatDate(new Date(Date.now() - 864e5), tz, 'EEEE d MMMM') + '\n\n' +
    (problems.length ? 'Needs attention\n' + problems.join('\n') + '\n\n' : '') +
    (fine.length ? 'All checks done\n' + fine.join(', ') + '\n\n' : '') +
    'Every site, every day: ' + ss.getUrl() + '\n\nSent by KC – Kitchen Check.';
  MailApp.sendEmail(SUMMARY_EMAIL || RECORDS_EMAIL, subject, body);
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
