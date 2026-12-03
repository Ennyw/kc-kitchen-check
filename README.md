# KC – Kitchen Check

<img src="kc-logo.png" width="72" alt="KC logo">

A tablet-first kitchen compliance app for any kind of restaurant. It is one HTML file that runs in any modern browser, with no install, no server and no account.

**Try it:** https://ennyw.github.io/kc-kitchen-check/

## Set up for your kitchen
On first open, KC asks for the site name, the kind of kitchen, your main supplier and delivery days, and your staff. Each kind of kitchen comes with a starting set of fridges, items to probe, services, wastage items with costs, and a stock list:

| Kitchen | Probe checks | Turned on |
|---|---|---|
| Pub & grill | Grill probes | Rotisserie, salad bar, cooling, ordering, bar |
| Café & coffee shop | Hot food probes | Ordering, bar |
| Pizzeria & Italian | Oven probes | Cooling, ordering, bar |
| Restaurant & fine dining | Service probes | Cooling, ordering, bar |
| Takeaway & fast food | Fryer & grill probes | Topping station, ordering |
| Curry house & Asian | Curry & tandoor probes | Cooling, ordering, bar |
| Bakery & deli | Hot counter probes | Deli counter, cooling, ordering |

After set-up, a short **guided practice run** walks a new chef through a day: the next job, a fridge round with a failed reading and its corrective action, Tell KC, sealed records and the inspector pack. Everything entered during the tour is thrown away at the end. Run it again any time from **Show me around** in the sidebar or Settings.

You can change all of it later in **Settings › Your kitchen**: switch modules on or off, rename the probe checks, pick the colour, edit the checklists line by line, and add services, fridges, suppliers and items.

## What it does
- **Today:** the next job, in the order a kitchen works: fridge and freezer temps and deliveries first, then opening checks and the rest of the day. Rotisserie spits join the list once they are cooked, probed and holding. Overdue checks, and anything that failed, stay on top until a corrective action is logged.
- **Temps:** fridge and freezer rounds with a big keypad, one tap per reading.
- **Probe:** probe every listed item each service, plus reheat and hot-hold checks and weekly probe calibration.
- **Cooling timers:** start a 90-minute timer when something goes in to chill. KC reminds you, and records how long it took to reach 8°C.
- **Rotisserie:** spit loading, cook temps, hold checks and maximum hold times. Discards count toward wastage.
- **Checks:** opening, cleaning and closing checklists, signed off by name. Switch any of them off the daily list in Settings › Checklists, for example if you only do closing checks.
- **Goods in:** delivery temperatures and signed delivery checks.
- **Order:** a suggested order against par levels for each supplier's delivery days, searchable by product name or code.
- **Wastage:** food and bar waste with reasons and costs, plus weekly totals.
- **Tell KC:** say or type what happened ("walk-in 3 degrees, binned 2 burgers dropped"), and KC logs it.
- **Records:** every entry is signed and timed. Mistakes are voided with a reason, never deleted. Export a day, 30 days or all records as CSV.

## Records you can prove
- **Sealed records:** each record is fingerprinted (SHA-256) together with the record before it. If anyone edits or deletes a saved record outside KC, the Records page shows which one. Corrective actions and voids added later carry their own name and time.
- **Inspector pack:** one tap builds a printable summary for the last 7, 30 or 90 days. It covers the daily diary, every out-of-range reading and what was done, fridge ranges, deliveries, probe calibration, voided records and the seal status.

## Storage
Data stays on the device in the browser's localStorage. A busy site makes about 60 records a day, roughly 4 MB a year, which is more than a browser keeps for one site (about 5 MB). In **Settings › Storage and records**, download a full CSV each month for your EHO and due-diligence file, then archive older records off the tablet. Keep the CSVs for as long as your company policy says.

## Run it
Open `index.html` in Chrome, Edge or Safari. On a tablet, use "Add to Home Screen" for a full-screen app.

## Voice
The mic in **Tell KC** uses Claude's dictation inside the Claude app. Elsewhere it uses the browser's built-in speech recognition (Chrome, Edge, Safari). Chrome and Edge send the audio to their own speech service to turn it into text.

## Food safety limits
The built-in limits follow public UK guidance (FSA *Safer Food, Better Business*): chilled at 8°C or below (target 5°C), frozen at −18°C, cook and reheat to 75°C, hot hold at 63°C or above, and cool to 8°C within 90 minutes.

## Licence
MIT. Use it, change it and share it. See [LICENSE](LICENSE).

## Status
This is a demo and pilot build. It is not a substitute for your own food-safety management system or a HACCP review.
