<div align="center">

<img src="kc-logo.png" width="88" alt="KC logo">

# KC – Kitchen Check

**Food-safety checks that follow the kitchen's day, instead of the kitchen following the paperwork.**

Fridge temps, probes, deliveries, checklists, cooling, wastage and ordering, plus the HACCP plan, allergen matrix and staff training, on one tablet.
Every record is signed, time-stamped and sealed, ready for an inspection.

[**Try the live demo →**](https://ennyw.github.io/kc-kitchen-check/?demo) &nbsp;·&nbsp; [Set up your own kitchen](https://ennyw.github.io/kc-kitchen-check/) &nbsp;·&nbsp; [What's new](CHANGELOG.md)

[![Tests](https://github.com/Ennyw/kc-kitchen-check/actions/workflows/tests.yml/badge.svg)](https://github.com/Ennyw/kc-kitchen-check/actions/workflows/tests.yml) ![Licence: MIT](https://img.shields.io/badge/licence-MIT-1b6a4d) ![Install: none](https://img.shields.io/badge/install-none-1b6a4d) ![Data stays on the device](https://img.shields.io/badge/data-stays%20on%20the%20device-1b6a4d) ![Limits: UK FSA SFBB](https://img.shields.io/badge/limits-UK%20FSA%20SFBB-1b6a4d)

<img src="docs/today.png" alt="KC Today screen: the next job, quick actions and today's timeline" width="900">

</div>

## Why KC

Paper diaries get filled in at the end of the shift, from memory. Most kitchen apps are a set of forms behind a menu. KC works the other way round: it knows the kitchen's day and puts the **next job** in front of whoever is holding the tablet.

- **The next job, in the right order.** Fridge and freezer temps and deliveries come first, then opening checks and the rest of the day. Rotisserie spits join the list once they're cooked, probed and holding, and hold checks go to the top only when one is due.
- **Built around your hours.** Tell KC when the kitchen opens for work and when it closes, and it lays out the day's check times for you.
- **Fast with wet hands.** A big keypad, one tap per reading, and **Tell KC**: say "walk-in 3 degrees, binned 2 burgers dropped" and it logs both. Or connect a **Bluetooth probe** and the reading fills itself in.
- **The paperwork too.** A HACCP plan written from how your kitchen is set up, the 14-allergen matrix with a guest finder, and staff training with expiry reminders.
- **Records you can prove.** Every record is fingerprinted together with the one before it. If anyone edits or deletes a record outside KC, the Records page shows which one.
- **No install, no server, no account.** It's one HTML file, and the data stays on the tablet.

## A look around

| | |
|---|---|
| <img src="docs/temps.png" alt="Fridge and freezer temperatures"> **Temps.** Every unit at a glance, with a 7-day trend line and the morning and evening readings. | <img src="docs/records.png" alt="Sealed records"> **Records.** Signed, timed and sealed. One tap builds the inspector pack. |
| <img src="docs/order.png" alt="Ordering against par levels"> **Order.** Count what's left and KC suggests an order that brings you back to par, searchable by name or product code. | <img src="docs/setup.png" alt="Set-up wizard"> **Set-up.** Pick your kind of kitchen, delivery days, checklists and opening hours, or import a set-up file. |
| <img src="docs/checks.png" alt="Opening, cleaning and closing checklists"> **Checks.** Opening, cleaning and closing lists, signed off by name. Switch off any your site doesn't do. | <img src="docs/wastage.png" alt="Wastage with costs"> **Wastage.** Food and bar waste with reasons and costs, and weekly totals in pounds. |
| <img src="docs/safety-allergens.png" alt="Allergen matrix with a guest finder"> **Allergens.** The 14 allergens for every dish. Tap what a guest can't eat to see what's safe. Every change is recorded. | <img src="docs/safety-training.png" alt="Staff training record"> **Training.** Who has which certificate and when it runs out. Today warns 30 days ahead. |

<div align="center"><img src="docs/tablet.png" alt="KC on a tablet in portrait" width="420"><br><sub>Made for a kitchen tablet. Add it to the home screen for a full-screen app.</sub></div>

## Set up for any kitchen

On first open, KC asks for the site name, the kind of kitchen, the main supplier and delivery days, which daily checklists you sign off, your opening hours and your staff. Each kind of kitchen comes with a starting set of fridges, items to probe, services, wastage items with costs, and a stock list:

| Kitchen | Probe checks | Turned on |
|---|---|---|
| Pub & grill | Grill probes | Rotisserie, salad bar, cooling, ordering, bar |
| Café & coffee shop | Hot food probes | Ordering, bar |
| Pizzeria & Italian | Oven probes | Cooling, ordering, bar |
| Restaurant & fine dining | Service probes | Cooling, ordering, bar |
| Takeaway & fast food | Fryer & grill probes | Topping station, ordering |
| Curry house & Asian | Curry & tandoor probes | Cooling, ordering, bar |
| Bakery & deli | Hot counter probes | Deli counter, cooling, ordering |

You can change all of it later in **Settings**: switch modules on or off, rename the probe checks, pick the colour, edit the checklists line by line, and add services, fridges, suppliers and items.

### Set up every site from one link
Head office sets up one tablet the way the company wants it, then taps **Settings › Your kitchen › Copy a set-up link**. The link carries the whole set-up: fridges, probe items, services, checklists, check times, suppliers, the stock list, dishes and allergens, training courses and the company backup address. It never includes records, staff or the site name.

Open the link on a new tablet and set-up starts already filled in. The site adds its name and staff, and it's ready in about two minutes. The set-up travels after the `#` in the link, which browsers never send to a server. You can also **Save as a file** and use **Import a set-up file** instead. There's an example in [`examples/pub-and-grill.setup.json`](examples/pub-and-grill.setup.json).

### Site readiness
**Settings › Site readiness** shows, with a tick or a "Fix this" button, whether each thing a site relies on is set up and working: site and staff, fridges, probes and suppliers, storage kept permanently, the company backup (and whether it's actually sending), the food safety plan signed off, allergens and staff training. Until everything is ready, Today shows what's left.

### Guided practice run
After set-up, a short practice run walks a new chef through a day: the next job, a fridge round with a failed reading and its corrective action, Tell KC, sealed records and the inspector pack. Nothing entered during the tour is kept. Run it again any time from **Show me around**.

## Everything it does

| Area | What you get |
|---|---|
| **Today** | The next job and the one after it, overdue checks, and anything that failed, which stays on screen until a corrective action is logged. |
| **Temps** | Fridge and freezer rounds with a big keypad. An out-of-range reading asks what you did and sets a 30-minute re-check. |
| **Probe** | Every listed item probed each service, plus reheat and hot-hold checks and weekly probe calibration. |
| **Cooling** | A 90-minute timer when food goes in to chill. KC reminds you, and records how long it took to reach 8°C. |
| **Rotisserie** | Spit loading, core temps, hold checks and maximum hold times. Discards count toward wastage. |
| **Checks** | Opening, cleaning and closing checklists. Edit them line by line, or switch any of them off. |
| **Goods in** | Delivery temperatures and signed delivery checks, on every delivery day. Check a delivery line by line against the order or the supplier's delivery note: shorts, missing, damaged and substituted items go on the record, and what arrived goes into stock. |
| **Order** | A suggested order against par levels for each supplier's delivery days. Load the supplier's product codes and prices by pasting their list, then send the order to the company's purchasing system or EDI provider, or download it as a file. See [docs/ordering.md](docs/ordering.md). |
| **Wastage** | Food and bar waste with reasons and costs. |
| **Tell KC** | Say or type what happened, and KC turns it into records. |
| **Records** | Signed, timed and sealed. Mistakes are voided with a reason, never deleted. Export a day, 30 days or everything as CSV. |
| **Inspector pack** | A printable summary for the last 7, 30 or 90 days: daily diary, out-of-range readings and what was done, fridge ranges, deliveries, calibration, voids and seal status. |
| **HACCP plan** | Written from the kitchen's set-up: each step from delivery to serving, with its hazard, control, monitoring, corrective action and the KC record that proves it. A named owner signs it off, and KC asks for a review every year or when the set-up changes. |
| **Allergens** | The 14 UK allergens for every dish, a guest finder, and a printable matrix. Every change is a signed record. |
| **Training** | Food hygiene, allergen awareness, induction and any course you add, with renewal periods and reminders. Printable for an inspector. |
| **Bluetooth probe** | Connect a thermometer that uses the standard Bluetooth thermometer service and readings fill in on their own, marked as probe readings in the record. Chrome and Edge on Android, Windows and ChromeOS. |

## Records you can prove
- **Sealed records.** Each record is fingerprinted (SHA-256) together with the record before it. Editing or deleting a saved record outside KC breaks the chain, and the Records page says which record. Corrective actions and voids added later carry their own name and time.
- **Inspector pack.** One tap builds the summary an Environmental Health Officer asks for. A checklist the site has switched off shows as "Not used", not as missed.

## Run it
- **Online:** open https://ennyw.github.io/kc-kitchen-check/ in Chrome, Edge or Safari. On a tablet, use **Add to Home Screen**.
- **Offline or on your own server:** download `index.html` and open it. There's nothing to build.
- **Demo:** add `?demo` to the address to open straight into an example kitchen with a week of records.

## Never lose a record
- **Company backup and head-office sheet.** When the tablet is on Wi-Fi, KC sends the new records to a receiver your company owns. It keeps one Google Sheet for every site (each site's daily diary, when each tablet last sent, and every record), emails the records to your records address, and sends a **morning summary** such as "2 of 12 sites need attention". If a tablet breaks, every record up to the last send is safe. Set-up takes about 5 minutes and is free: see [docs/email-backup.md](docs/email-backup.md).
- **Share in two taps.** **Settings › Storage and records › Share full history** opens the tablet's share sheet for email or Drive.
- **Weekly reminder.** If nothing has been backed up for a week, it appears on the Today screen.

## Built to run every day for years
- **Storage:** records are kept in the browser's database (IndexedDB), which has room for many years. A busy site makes about 60 records a day, roughly 6 MB a year. KC asks the browser to keep its data permanently, and saves only what changed, so a tap never waits on storage.
- **Speed:** tested with a year of a busy kitchen's records (22,000+). Every screen opens in under 20 ms, a reading saves in about 3 ms, and the app opens in about a quarter of a second.
- **Two windows:** if KC is open twice on one device, each window picks up what the other saves.
- **Older versions:** data saved by an older version of KC moves across automatically the first time a new version opens.
- **Tested on every change:** an automated suite runs the real app in Edge, including a year of records, a restart, tampering, and the head-office receiver. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Trying it at your site
[docs/pilot-guide.md](docs/pilot-guide.md) is a four-week plan for one site: what to set up, how to run KC alongside the paper diary, what to measure, and what to ask an inspector.

## Voice
The mic in **Tell KC** uses the browser's built-in speech recognition (Chrome, Edge, Safari), or Claude's dictation inside the Claude app. Chrome and Edge send the audio to their own speech service to turn it into text.

## Food safety limits
The built-in limits follow public UK guidance (FSA *Safer Food, Better Business*): chilled at 8°C or below (target 5°C), frozen at −18°C or below, cook and reheat to 75°C, hot hold at 63°C or above, and cool to 8°C within 90 minutes.

## Roadmap
- Sync between tablets at the same site, and a live head-office dashboard ([the plan](docs/plan-multi-site-sync.md))
- Wireless fridge sensors that log around the clock, through a sensor partner
- Direct connections to supplier systems, through the company's purchasing or EDI provider

Ideas and bug reports are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence
MIT. Use it, change it and share it. See [LICENSE](LICENSE).

## Status
This is a pilot build. The HACCP plan it writes is a starting point: the person responsible for food safety must check it against what the kitchen really does before signing it off.
