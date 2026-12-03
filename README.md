# KC – Kitchen Check

<img src="kc-logo.png" width="72" alt="KC logo">

A tablet-first kitchen compliance app for restaurant teams. It is one HTML file that runs in any modern browser with no install and no server.

## What it does
- **Today:** what's due now, overdue checks, and unresolved fails until a corrective action is logged.
- **Temps:** fridge and freezer rounds with a big keypad, one tap per reading (limits: fridge 5°C, freezer −18°C).
- **Probe:** grill probes every service (cook 75°C, hot hold 63°C) for due diligence.
- **Rotisserie:** spit loading, cook temps, hold checks and maximum hold times. Discards count toward wastage.
- **Checks:** opening and closing checklists and salad bar temperatures.
- **Goods in:** delivery temperatures and signed delivery checks, with an "All OK" button.
- **Order:** a suggested order against par levels, searchable by product name or code.
- **Wastage:** food and bar waste with reasons and costs, plus weekly totals.
- **Tell KC:** say or type what happened ("walk-in 3 degrees, binned 2 burgers dropped"), and KC logs it.
- **Records:** every entry is signed and timed. Mistakes are voided with a reason, never deleted. You can export a day, 30 days or all records as CSV.

## Storage
Data stays on the device in the browser's localStorage. A busy site makes about 60 records a day, roughly 4 MB a year, which is more than a browser keeps for one site (about 5 MB). In **Settings › Storage and records**, download a full CSV each month for your EHO and due-diligence file, then archive older records off the tablet. Keep the CSVs for as long as your company policy says.

## Run it
Open `index.html` in Chrome, Edge or Safari. On a tablet, use "Add to Home Screen" for a full-screen app.

## Voice
The mic in **Tell KC** uses Claude's dictation inside the Claude app. Elsewhere it uses the browser's built-in speech recognition (Chrome, Edge, Safari). Chrome and Edge send the audio to their own speech service to turn it into text.

## Licence
MIT. Use it, change it and share it. See [LICENSE](LICENSE).

## Status
This is a demo and pilot build. It is not a substitute for your own food-safety management system or a HACCP review.
