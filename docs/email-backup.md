# Company backup and head-office sheet

KC keeps its records on the tablet. With a company backup set up, every time the tablet is on Wi-Fi KC sends the new records to a small receiver that **your company owns**. The receiver:
- keeps **one Google Sheet for every site**, always up to date:
  - **Days:** each site's daily diary, with fridge rounds done (`7/7`), opening, cleaning and closing checks, probes, deliveries, failures, failures still waiting for a corrective action (listed), wastage in £, and anything missed;
  - **Sites:** when each site last sent, so a tablet that's switched off or offline gets noticed, plus every device key the site has signed records with and its newest signed seal. A new key appears when a tablet is replaced or restored; one nobody expected is worth a question;
  - **Records:** every record from every site, filterable by site, date, type or result;
- emails each send to your records address as a CSV that opens in Excel;
- keeps a copy of every file in Google Drive;
- emails a **morning summary** of yesterday across all sites, for example: "2 of 12 sites need attention: Riverside missed PM temps 5/7; Harbour Road has 1 failure with no corrective action".

If a tablet breaks, is reset or goes missing, every record up to the last send is safe.

- **What's sent:** every record added since the last send, plus older records that have since gained a corrective action or a void. Together the emails make a complete copy.
- **When:** once a day after closing, or every hour while the app is open (your choice in Settings). If the tablet is offline, KC keeps the records and tries again when it's back online.
- **Where it goes:** only to the receiver address you enter. KC has no server of its own.
- **Size:** a busy day is about 60 records, roughly 20 KB.

## Set up the receiver (about 5 minutes, free)
You need a Google account, ideally a company one.

1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Delete what's there and paste in everything from [`email-backup.gs`](email-backup.gs).
3. At the top, set `RECORDS_EMAIL` to your records address, and give each site its own key in `SITE_KEYS`, for example `'k7Qp2-riverside-9fXz…': 'Riverside Kitchen'`. Make each key long and random (a password manager's generator is ideal). The site name in the sheet then comes from the key, so no tablet can send as another site, and a lost tablet's key can be removed on its own. For a single site you can set one `KEY` instead. The receiver refuses every send until one of them is set, because without a key anyone who found the address could add records and send email from your account.
4. Click **Deploy › New deployment**, choose the type **Web app**, and set:
   - **Execute as:** Me
   - **Who has access:** Anyone

   Click **Deploy** and allow the permissions it asks for (sending email and creating files in your Drive).
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/…/exec`.
6. On the tablet, open KC › **Settings › Company backup**. Paste the address and that site's key, then tap **Send a test**. A test email should arrive within a minute. If the key is wrong, KC says so on Settings and in Site readiness, and nothing is counted as sent.
7. Back in the script editor, pick **setUpMorningSummary** in the function list at the top and click **Run**. This schedules the morning summary (7am by default; change `SUMMARY_HOUR`). Set `SUMMARY_EMAIL` to whoever should get it, such as area managers.

Tap **Send the full history now** once, so the records from before the backup was set up are included. The sheet, called **KC – all sites**, appears in the Google Drive of the account that set up the script, and every email links to it. Share it with area managers as view-only.

**How big can it get?** A Google Sheet holds up to 10 million cells. The Records tab uses 10 cells per record, so it holds about a million records: roughly 40 busy site-years. Past that, start a new sheet each year (delete the `SHEET_ID` script property and the next send creates a fresh one), or move to the cloud sync in [plan-multi-site-sync.md](plan-multi-site-sync.md).

**If you change the script later,** use **Deploy › Manage deployments › Edit** and pick a new version. That keeps the same address, so the tablets don't need updating. When updating from a version without keys, add the keys to the script first, then each site's key in KC, or the sites' sends are refused until they have one.

### Every site at once
Set up the receiver once and put its address in one tablet's Settings, then use **Settings › Your kitchen › Copy a set-up link** and send the link to every site. The link carries the backup address, so every site that opens it backs up to the same place, and KC shows where its records will go before anything is saved. Keys never travel in a set-up link or file: send each site its own key separately, and Site readiness reminds the site until it is entered. A site that already has a key for the same address keeps it when it loads a new set-up. Each site's **Site readiness** shows whether its backup is actually sending.

## Using something other than Google
Any web address that accepts a `POST` works, for example a Microsoft Power Automate flow ("When an HTTP request is received" → "Send an email"), Zapier or Make. KC sends JSON as plain text:

```json
{
  "kc": "records-backup", "v": 2,
  "site": "Riverside Kitchen", "label": "Thu 3 Dec 23:30 to Fri 4 Dec 23:30",
  "key": "", "count": 61, "from": 1796252400000, "to": 1796338800000,
  "sealHead": "c6fbf7f65233…",
  "days": [{ "day": "2026-12-04", "partial": false, "amTemps": "7/7", "pmTemps": "7/7",
             "opening": "not used", "cleaning": "done", "closing": "done",
             "probes": 14, "deliveries": 1, "fails": 1, "failsNoAction": 0, "noAction": [],
             "wastage": 12.4, "missed": [], "sealOk": true }],
  "csv": "Date,Time,Staff,Type,…",
  "records": [ … ]
}
```

## Without a receiver
**Settings › Storage and records › Save a full backup** saves one file with the whole kitchen: set-up, staff, suppliers, stock and every sealed record. **Restore from a backup** loads it back on any tablet, re-checking every seal, so a lost or reset tablet loses nothing up to the last backup. Where the tablet can share files, **Share full backup** sends it to email or Drive in two taps. KC reminds you on the Today screen when there's been no backup for a week. The CSV download is for reading in Excel; it can't be restored.
