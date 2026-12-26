<div align="center">

<img src="kc-logo.png" width="72" alt="KC logo">

# KC — Kitchen Check

### Food-safety records that follow the kitchen's day.

Fridge temps, probes, deliveries, checklists, cooling, wastage and ordering, plus the HACCP plan,<br>allergen matrix and staff training. Signed, time-stamped and sealed, ready for an inspection.

<br>

[**Try the live demo**](https://ennyw.github.io/kc-kitchen-check/?demo) &nbsp;&nbsp;·&nbsp;&nbsp; [**Download for Windows**](https://github.com/Ennyw/kc-kitchen-check/releases/latest/download/KC-Setup.exe) &nbsp;&nbsp;·&nbsp;&nbsp; [Watch the 1-minute tour](https://github.com/Ennyw/kc-kitchen-check/blob/main/docs/kc-tour.mp4) &nbsp;&nbsp;·&nbsp;&nbsp; [What's new](CHANGELOG.md)

<br>

[![Tests](https://github.com/Ennyw/kc-kitchen-check/actions/workflows/tests.yml/badge.svg)](https://github.com/Ennyw/kc-kitchen-check/actions/workflows/tests.yml)
[![Release](https://img.shields.io/github/v/release/Ennyw/kc-kitchen-check?color=1d1b24&label=windows%20app)](https://github.com/Ennyw/kc-kitchen-check/releases/latest)
![Licence: MIT](https://img.shields.io/badge/licence-MIT-1d1b24)
![Data stays on the device](https://img.shields.io/badge/data-stays%20on%20the%20device-1d1b24)
![Limits: UK FSA SFBB](https://img.shields.io/badge/limits-UK%20FSA%20SFBB-1d1b24)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/today-dark.png">
  <img src="docs/today.png" alt="KC's Today screen: the next job, today's figures, quick actions and the day's checks" width="960">
</picture>

</div>

<br>

## See it in a minute

<div align="center">
<a href="https://github.com/Ennyw/kc-kitchen-check/blob/main/docs/kc-tour.mp4"><img src="docs/kc-tour-poster.png" alt="Play the one-minute narrated tour of KC" width="860"></a>
<br><sub>A narrated tour: Today, quick logging, sealed records, ordering, deliveries, allergens, and KC on a phone and in dark mode.</sub>
</div>

## Why KC

Paper diaries get filled in at the end of the shift, from memory. Most kitchen apps are a set of forms behind a menu. KC works the other way round: it knows the kitchen's day and puts the **next job** in front of whoever is holding the tablet.

|  |  |
|---|---|
| **The next job, in kitchen order** | Fridge temps and deliveries first, then opening checks and the rest of the day. Rotisserie spits join once they're cooked and holding. |
| **Built around your hours** | Tell KC when the kitchen opens and closes, and it lays out the day's check times. |
| **Fast with wet hands** | A big keypad, one tap per reading. Say *"walk-in 3 degrees, binned 2 burgers dropped"* and it logs both. Or connect a Bluetooth probe. |
| **Records you can prove** | Every record is fingerprinted with the one before it, so an edit or deletion made outside KC shows on the Records page. With the company backup on, every fingerprint is also kept off the tablet, where it can't be rewritten. Optional staff PINs mean a signature is that person's. |
| **The paperwork too** | A HACCP plan written from your set-up, the 14-allergen matrix with a guest finder, staff training with expiry reminders. |
| **Yours, on your device** | No account and no server. Runs in a browser or as a Windows app, and works offline. |

## A look around

<table>
<tr>
<td width="50%"><img src="docs/temps.png" alt="Fridge and freezer temperatures"><br><b>Temps.</b> Every unit at a glance with a 7-day trend. Colour only appears when something is wrong.</td>
<td width="50%"><img src="docs/order.png" alt="Ordering against par levels, in dark mode"><br><b>Order.</b> Count what's left; KC suggests an order back to par, with product codes and a running total.</td>
</tr>
<tr>
<td><img src="docs/records.png" alt="Sealed records in dark mode"><br><b>Records.</b> Signed, timed and sealed. One tap builds the inspector pack.</td>
<td><img src="docs/safety-allergens.png" alt="Allergen matrix with a guest finder"><br><b>Allergens.</b> The 14 allergens for every dish. Tap what a guest can't eat to see what's safe.</td>
</tr>
<tr>
<td><img src="docs/checks.png" alt="Opening, cleaning and closing checklists"><br><b>Checks.</b> Opening, cleaning and closing lists, signed off by name.</td>
<td><img src="docs/safety-training.png" alt="Staff training record in dark mode"><br><b>Training.</b> Who holds which certificate and when it runs out. Today warns 30 days ahead.</td>
</tr>
<tr>
<td><img src="docs/deliveries.png" alt="Goods in"><br><b>Goods in.</b> Delivery temps and a line-by-line check against the order or the delivery note.</td>
<td><img src="docs/setup.png" alt="Set-up"><br><b>Set-up.</b> Pick your kind of kitchen, suppliers, checklists and hours. Two minutes, or one link from head office.</td>
</tr>
</table>

<div align="center">
<img src="docs/tablet.png" alt="KC on a tablet" height="520">&nbsp;&nbsp;&nbsp;
<img src="docs/phone.png" alt="KC on a phone" height="520">&nbsp;&nbsp;&nbsp;
<img src="docs/phone-dark.png" alt="KC on a phone in dark mode" height="520">
<br><sub>Made for the kitchen tablet, and just as usable on a phone. Light and dark, following the device or your choice.</sub>
</div>

## Get KC

| | How | Updates |
|---|---|---|
| **Windows app** | [Download KC-Setup.exe](https://github.com/Ennyw/kc-kitchen-check/releases/latest/download/KC-Setup.exe) and run it. No admin rights needed. | **Automatic.** KC checks this repository's releases every few hours, downloads the new version in the background, verifies its SHA-256 checksum, and installs it when KC closes. |
| **Windows, no installing** | [Download KC-portable.zip](https://github.com/Ennyw/kc-kitchen-check/releases/latest/download/KC-portable.zip), right-click it, choose **Extract All**, and open `KC.exe` from the folder. Nothing is installed. | KC says when a new version is out. Extract the new zip over the old folder. |
| **Windows, in Edge** | Open [the web app](https://ennyw.github.io/kc-kitchen-check/) in Microsoft Edge and choose **Install KC** in the address bar. No `.exe` at all. | **Automatic**, like the tablet version. |
| **Tablet or phone** | Open [the web app](https://ennyw.github.io/kc-kitchen-check/). On Android, choose **Install KC** in Chrome's menu: it becomes a real app in the app list. On iPhone or iPad, tap **Share › Add to Home Screen** in Safari. Settings › Use KC as an app shows the steps for the device in hand. | **Automatic.** The newest version loads whenever the device is online, and the app still opens with no signal. |
| **Your own server** | Copy `index.html` anywhere. There is nothing to build. | Replace the file. |

**On a work computer that blocks the download?** Windows warns about apps that aren't code-signed yet. If you see "Windows protected your PC", choose **More info › Run anyway**. If there's no Run anyway button, or the download is blocked outright, your organisation only allows approved apps: try the portable zip, or use KC in Edge, which needs nothing installed. If the zip complains, make sure you extracted it (opening `KC.exe` from inside the zip can't work, and KC now says so). If KC says it can't open its window, the PC is missing Microsoft Edge WebView2: ask IT for it, or use KC in Edge.

Windows downloads are built and tested by GitHub Actions from this repository: see the [code signing policy](docs/code-signing.md) and [how KC reaches Windows users](docs/distribution.md).

Records stay on the device in every case, and updates never touch them. Add `?demo` to the address to open an example kitchen with a week of records.

## Set up for any kitchen

On first open KC asks for the site name, the kind of kitchen, the main supplier and delivery days, which daily checklists you sign off, your opening hours and your staff. Each kind of kitchen starts with a sensible set of fridges, probe items, services, wastage items and a stock list.

| Kitchen | Probe checks | Turned on |
|---|---|---|
| Pub & grill | Grill probes | Rotisserie, salad bar, cooling, ordering, bar |
| Café & coffee shop | Hot food probes | Ordering, bar |
| Pizzeria & Italian | Oven probes | Cooling, ordering, bar |
| Restaurant & fine dining | Service probes | Cooling, ordering, bar |
| Takeaway & fast food | Fryer & grill probes | Topping station, ordering |
| Curry house & Asian | Curry & tandoor probes | Cooling, ordering, bar |
| Bakery & deli | Hot counter probes | Deli counter, cooling, ordering |

**Every site from one link.** Head office sets up one tablet, then taps **Settings › Copy a set-up link**. The link carries fridges, probe items, services, checklists, check times, suppliers, the stock list, dishes and allergens, training courses and the backup address, never records, staff or the site name. It travels after the `#`, which browsers never send to a server. See [`examples/pub-and-grill.setup.json`](examples/pub-and-grill.setup.json).

**Site readiness.** Settings shows, with a tick or a **Fix this** button, whether storage, the company backup, the food safety plan, allergens, training and the kitchen set-up are ready. Until they are, Today shows what's left.

## Everything it does

| Area | What you get |
|---|---|
| **Today** | The next job and the one after it, today's figures against last week, overdue checks, and anything that failed until a corrective action is logged. |
| **Temps** | Fridge and freezer rounds on a big keypad. An out-of-range reading asks what you did and sets a 30-minute re-check. |
| **Probe** | Every item probed each service, reheat and hot-hold checks, weekly calibration. |
| **Cooling** | A 90-minute timer, a reminder, and how long it took to reach 8°C. |
| **Rotisserie** | Spit loading, core temps, hold checks and maximum hold times. |
| **Checks** | Opening, cleaning and closing lists, editable line by line, or switched off. |
| **Goods in** | Delivery temps and a line-by-line check: shorts, missing, damaged and substituted items go on the record, and what arrived goes into stock. |
| **Order** | A suggested order against par for each delivery day. Load product codes by pasting the supplier's list, then send it to the company's purchasing system or EDI provider, or download a file. [More](docs/ordering.md) |
| **Wastage** | Food and bar waste with reasons and costs. |
| **Tell KC** | Say or type what happened, and KC turns it into records. |
| **Records** | Signed, timed and sealed. Mistakes are voided with a reason, never deleted. Full backup and restore, and CSV export. |
| **Staff languages** | Each person can use KC in Polish, Romanian, Portuguese or Spanish; records stay in English. |
| **Photos** | A photo on a warm fridge, a bad delivery or a fault, kept on the tablet, sealed, and printed in the inspector pack. |
| **Practise an inspection** | KC asks the questions an inspector might ask and looks for the answers in your own records, then lists what to sort first. Practice, not a rating. |
| **Inspector pack** | A printable 7, 30 or 90-day summary: daily diary, out-of-range readings and actions, fridge ranges, deliveries, calibration, voids and seal status. |
| **HACCP plan** | Written from the set-up, signed off by a named owner, reviewed yearly or when the set-up changes. |
| **4-weekly review** | The Safer Food, Better Business review, with the last four weeks' figures filled in from the records and signed by the manager. |
| **Equipment** | Faults until fixed, and contractor visits and certificates (pest control, gas safety, extraction and more) with next due dates. |
| **Allergens & training** | The 14 UK allergens per dish with a printable matrix; certificates with renewal reminders. |
| **Bluetooth probe** | Thermometers using the standard Bluetooth thermometer service fill readings in on their own. Chrome and Edge on Android, Windows and ChromeOS. |

## Never lose a record

- **Company backup and head-office sheet.** When the tablet is online, KC sends new records to a receiver your company owns: one Google Sheet for every site, emailed records, and a morning summary such as *"2 of 12 sites need attention"*. Free, about 5 minutes to set up: [docs/email-backup.md](docs/email-backup.md).
- **Full backup and restore.** Settings › Save a full backup keeps the whole kitchen, every sealed record included, in one file. Restore it on any tablet, and KC re-checks every seal. A new tablet offers it during set-up.
- **Share in two taps.** Settings › Share full backup opens the device's share sheet.
- **Weekly reminder** on Today if nothing has been backed up for a week.

### What the seals do and don't prove
A seal is a SHA-256 fingerprint of a record and the seal before it. Editing a record, or removing one, outside KC breaks the chain, and the Records page, the inspector pack and the head-office summary say so.

The fingerprints use no secret, so someone with the know-how could rebuild every seal. To catch that, a moment after each save KC signs the newest seal with a **device key**: an ECDSA P-256 key made on the tablet and held by the browser so that it can't be read out or copied. A signature covers that record and, through the chain, every record before it. A chain rebuilt on the tablet, or in a backup file edited on another computer, no longer matches its signatures, and the Records page and the restore screen say so. The public half of the key travels in full backups, and each company backup sends the newest signed seal and the key's id to head office, where the Sites tab lists every key a site has signed with.

What it doesn't prove: someone who can run their own code inside KC on the tablet itself can ask the key to sign whatever they like. The copy that has already left the tablet is the record nobody can take back, so turn on the company backup, and a new device key on the Sites tab that nobody expected (a tablet replaced or restored) is worth a question. Turn on staff PINs so each name on a record is the person who typed it.

## Built to run every day for years

- **Storage.** Records live in the browser's database (IndexedDB), with room for many years: a busy site makes about 6 MB a year.
- **Speed.** Tested with a year of a busy kitchen's records (22,000+): every screen opens in under 20 ms and a reading saves in about 3 ms.
- **Tested on every change.** Lint and unit tests on the source, and the real app in Chromium and Edge: storage across restarts, seals and tampering, two windows at once, backup and restore, PINs, all seven kinds of kitchen, set-up links, ordering and deliveries, a year of records and the head-office receiver. See [CONTRIBUTING.md](CONTRIBUTING.md).

<details>
<summary><b>How the Windows app is built</b></summary>

<br>

`desktop/kc_app.py` opens KC in its own window (pywebview on Microsoft Edge WebView2) and serves the bundled `index.html` from `127.0.0.1` on a fixed port, so the page's origin, and with it the records database, never changes between versions. Window data lives in `%LOCALAPPDATA%\KC Kitchen Check`, which updates and uninstalling leave alone. One copy runs at a time, and the title bar follows light or dark mode.

Pushing a `v*` tag runs [`.github/workflows/release.yml`](.github/workflows/release.yml): PyInstaller builds the app ([`packaging/kc.spec`](packaging/kc.spec)), Inno Setup wraps it in a per-user installer ([`packaging/kc.iss`](packaging/kc.iss)), and the release gets `KC-Setup.exe` and `KC-portable.zip`. The same workflow runs on any pull request that touches the app or its packaging, and [`packaging/test-windows.ps1`](packaging/test-windows.ps1) installs, runs and uninstalls both on a Windows runner, including a zip carrying the "downloaded from the internet" mark. Installed copies find it, check GitHub's published SHA-256 digest, and update themselves.

</details>

## Trying it at your site

[docs/pilot-guide.md](docs/pilot-guide.md) is a four-week plan for one site: what to set up, how to run KC alongside the paper diary, what to measure, and what to ask an inspector.

[docs/privacy.md](docs/privacy.md) covers what personal data KC holds, where it goes, and what an operator should put in its privacy notice and retention policy.

## Food safety limits

The built-in limits follow public UK guidance (FSA *Safer Food, Better Business*): chilled at 8°C or below (target 5°C), frozen at −18°C or below, cook and reheat to 75°C, hot hold at 63°C or above, cool to 8°C within 90 minutes.

Kitchens in **Ireland** (FSAI) and **Australia** (FSANZ Standard 3.2.2) can switch to their own limits in Settings › Temperature limits. Every number cites the official page it comes from, shown in Settings and printed in the HACCP plan. Where a country's source gives no figure, KC says so and uses the UK check. Each reading notes which limits judged it. To add a country, add a set to `LIMIT_SETS` in `src/js/03-rules.js` with a source for every number, and tests in `tests/unit/rules.test.mjs`.

## Roadmap

- Sync between tablets at one site, and a live head-office dashboard ([the plan](docs/plan-multi-site-sync.md))
- Wireless fridge sensors that log around the clock
- Direct connections to supplier systems through the company's purchasing or EDI provider

Ideas and bug reports are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT. Use it, change it and share it. See [LICENSE](LICENSE).

<sub>This is a pilot build. The HACCP plan KC writes is a starting point: the person responsible for food safety must check it against what the kitchen really does before signing it off.</sub>
