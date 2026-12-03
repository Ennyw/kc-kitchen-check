# Company backup: email every record off the tablet

KC keeps its records on the tablet. With a company backup set up, every time the tablet is on Wi-Fi KC sends the new records to a small receiver that **your company owns**. The receiver emails them to your records address and keeps a copy in Google Drive. If a tablet breaks, is reset or goes missing, every record up to the last send is safe.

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

Tap **Send the full history now** once, so the records from before the backup was set up are included.

### Every site at once
Set up the receiver once and put its address in a site's Settings, then use **Settings › Your kitchen › Share this set-up**. The set-up file carries the backup address, so every site that imports it backs up to the same place. When a site imports the file, KC shows where its records will go.

## Using something other than Google
Any web address that accepts a `POST` works, for example a Microsoft Power Automate flow ("When an HTTP request is received" → "Send an email"), Zapier or Make. KC sends JSON as plain text:

```json
{
  "kc": "records-backup", "v": 1,
  "site": "Riverside Kitchen", "label": "3 Dec 2026 23:30 to 4 Dec 2026 23:30",
  "key": "", "count": 61, "from": 1796252400000, "to": 1796338800000,
  "sealHead": "c6fbf7f65233…",
  "csv": "Date,Time,Staff,Type,…",
  "records": [ … ]
}
```

## Without a receiver
**Settings › Storage and records › Share full history** opens the tablet's share sheet, so you can email the file or save it to Drive in two taps. KC also reminds you on the Today screen when the records haven't been backed up for a week.
