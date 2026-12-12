# Privacy and record keeping

This page is for the business that runs KC (the operator). Under UK GDPR, the operator is the **controller**
of the personal data in its KC records. KC is software the operator runs. Nobody behind KC receives or holds the data.

## What KC holds about people

| Data | Whose | Why |
|---|---|---|
| Names on the staff list, and the name on each record | Staff | To show who took each reading or did each check (due diligence under food hygiene law) |
| Training courses, dates and renewal dates | Staff | To show staff are trained and to warn before training runs out |
| PINs, if turned on | Staff | Stored only as a salted fingerprint, never as the PIN itself |
| Supplier names, contacts and account numbers | Suppliers' staff, sometimes | Ordering and delivery checks |
| Notes typed on records | Anyone mentioned | Corrective actions and context |

KC doesn't collect customer data, and it has no analytics, adverts, tracking or accounts.

## Where it goes

- **On the device.** Everything is kept in the browser's own storage on the tablet or PC (IndexedDB), or in the Windows app's data folder. It stays there until the operator archives it or the browser data is cleared.
- **Company backup (optional).** If it's set up, new records go to a receiver **the operator owns** (the included Google Apps Script). That receiver emails them to the operator's records address and files a copy in the operator's Google Drive and head-office Google Sheet. The operator's Google Workspace terms then apply, with Google as the operator's processor.
- **Orders (optional).** An order goes to the order address the operator sets (a supplier, an EDI provider or the company's own system), and includes the site's account number and the name of whoever sent it.
- **Files the operator downloads or prints** (CSV, full backup, inspector pack) go wherever the operator puts them.
- **The website.** The web version is served by GitHub Pages, which, like any web host, sees the visitor's IP address when the page loads. Records are never sent to it, and set-up links keep their data after the `#`, so it never reaches the server either.
- **Bluetooth probes** talk directly to the device. Nothing leaves it.
- **Updates (Windows app).** Every few hours the app asks GitHub whether a new release exists. No records or personal data are sent, but GitHub sees the PC's IP address. The Microsoft Store version leaves updates to the Store.

## What the operator should do

1. **Tell staff.** Add a line to your staff privacy notice, for example: "We record your name against the food safety checks you carry out, and your food safety training, to meet food hygiene law. Records are kept on the kitchen tablet and backed up to our company Google account for [period]."
2. **Lawful basis.** Legal obligation (Article 6(1)(c)): food hygiene law requires a food safety management system and records to show it is working.
3. **Record of processing.** Add KC to your record of processing activities: the data above, the purposes, the Google Workspace processor if the company backup is on, and your retention period.
4. **Choose a retention period and stick to it.** UK law sets no single retention period for these records. Agree one with your environmental health officer and your insurer. It needs to cover at least the shelf life of what you sell and the time in which a complaint or claim could arrive. Write the period down.
   - **On the tablet:** Settings › Storage and records › Archive saves a full backup and then removes records older than 90 days. Keep the backup file for the rest of your retention period, then delete it.
   - **At head office:** delete old rows from the Records tab and old files from the Drive folder on the same schedule.
5. **When someone leaves,** remove them from the staff list (Settings). Their name stays on the records they signed, because those are legal records and their seals depend on them. That is expected under the legal-obligation basis.
6. **Access requests.** A member of staff can ask for the records that name them: filter a CSV export or the head-office sheet by their name.
7. **Breaches.** A lost or stolen tablet with KC on it holds staff names and training records. Use the device's screen lock, and turn on staff PINs so Settings, archiving and restoring need a manager. Report a breach to the ICO within 72 hours if it is likely to put people at risk.

## Security

See [SECURITY.md](../SECURITY.md) for how to report a problem, and the README section "What the seals do and don't prove" for what the record seals and device signatures guarantee.
