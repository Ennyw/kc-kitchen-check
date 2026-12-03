/**
 * KC – Kitchen Check: company records receiver (Google Apps Script)
 *
 * KC sends each site's new records here when the tablet is online. This script
 * emails them to your records address as a CSV (opens in Excel) plus a JSON copy,
 * and keeps both in a Google Drive folder.
 *
 * Set-up: see docs/email-backup.md. In short:
 *   1. script.google.com › New project › paste this file › fill in the settings below.
 *   2. Deploy › New deployment › type "Web app" · Execute as "Me" · Who has access "Anyone".
 *   3. Paste the web app address into KC › Settings › Company backup, then "Send a test".
 */

// ---- settings ----
const RECORDS_EMAIL = 'records@your-company.co.uk';  // where the records are emailed
const DRIVE_FOLDER = 'KC kitchen records';            // Drive folder for a copy; '' to skip
const KEY = '';                                       // optional: the same key goes in KC's "Receiver key"
const EMAIL_TESTS = true;                             // email "Send a test" too, so you can see it working

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: 'not KC' }); }
  if (!p || p.kc !== 'records-backup') return reply({ ok: false, error: 'not KC' });
  if (KEY && p.key !== KEY) return reply({ ok: false, error: 'wrong key' });

  const site = String(p.site || 'Kitchen').slice(0, 80);
  const label = String(p.label || '').slice(0, 80);
  const safe = (site + ' ' + label).replace(/[\\/:*?"<>|]/g, '-');
  const csv = Utilities.newBlob(String(p.csv || ''), 'text/csv', safe + '.csv');
  const json = Utilities.newBlob(JSON.stringify(p.records || []), 'application/json', safe + '.json');

  if (DRIVE_FOLDER && p.count) {
    const it = DriveApp.getFoldersByName(DRIVE_FOLDER);
    const folder = it.hasNext() ? it.next() : DriveApp.createFolder(DRIVE_FOLDER);
    folder.createFile(csv);
    folder.createFile(json);
  }
  if (p.count || EMAIL_TESTS) {
    MailApp.sendEmail({
      to: RECORDS_EMAIL,
      subject: 'KC records: ' + site + ' · ' + label,
      body: (p.count ? p.count + ' record(s) from ' + site + '.' : 'Test from ' + site + ': the backup is working.') +
        '\n\nSeal of the latest record: ' + (p.sealHead || 'none') +
        '\nThe CSV opens in Excel. Keep these emails for your due-diligence file.\n\nSent by KC – Kitchen Check.',
      attachments: p.count ? [csv, json] : []
    });
  }
  return reply({ ok: true, count: p.count || 0 });
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
