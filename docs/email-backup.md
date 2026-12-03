# Company backup and head-office sheet

KC keeps its records on the tablet. With a company backup set up, every time the tablet is on Wi-Fi KC sends the new records to a small receiver that **your company owns**. The receiver:
- keeps **one Google Sheet for every site**, always up to date:
  - **Days:** each site's daily diary, with fridge rounds done (`7/7`), opening, cleaning and closing checks, probes, deliveries, failures, failures still waiting for a corrective action (listed), wastage in £, and anything missed;
  - **Sites:** when each site last sent, so a tablet that's switched off or offline gets noticed;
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
3. At the top, set `RECORDS_EMAIL` to your records address. Optionally set a `KEY` (any password-like word).
4. Click **Deploy › New deployment**, choose the type **Web app**, and set:
   - **Execute as:** Me
   - **Who has access:** Anyone

   Click **Deploy** and allow the permissions it asks for (sending email and creating files in your Drive).
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/…/exec`.
6. On the tablet, open KC › **Settings › Company backup**. Paste the address, and the key if you set one, then tap **Send a test**. A test email should arrive within a minute.
7. Back in the script editor, pick **setUpMorningSummary** in the function list at the top and click **Run**. This schedules the morning summary (7am by default; change `SUMMARY_HOUR`). Set `SUMMARY_EMAIL` to whoever should get it, such as area managers.

Tap **Send the full history now** once, so the records from before the backup was set up are included. The sheet, called **KC – all sites**, appears in the Google Drive of the account that set up the script, and every email links to it. Share it with area managers as view-only.

**How big can it get?** A Google Sheet holds up to 10 million cells. The Records tab uses 10 cells per record, so it holds about a million records: roughly 40 busy site-years. Past that, start a new sheet each year (delete the `SHEET_ID` script property and the next send creates a fresh one), or move to the cloud sync in [plan-multi-site-sync.md](plan-multi-site-sync.md).

**If you change the script later,** use **Deploy › Manage deployments › Edit** and pick a new version. That keeps the same address, so the tablets don't need updating.

### Every site at once
Set up the receiver once and put its address in one tablet's Settings, then use **Settings › Your kitchen › Copy a set-up link** and send the link to every site. The link carries the backup address (and key), so every site that opens it backs up to the same place, and KC shows where its records will go before anything is saved. Because the link holds the key, send it only to your own sites. Each site's **Site readiness** shows whether its backup is actually sending.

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
**Settings › Storage and records › Share full history** opens the tablet's share sheet, so you can email the file or save it to Drive in two taps. KC also reminds you on the Today screen when the records haven't been backed up for a week.
