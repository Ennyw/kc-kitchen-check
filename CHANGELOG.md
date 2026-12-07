# What's new

## December 2026
- **A new look, light and dark.** Warm neutrals with one soft orange accent, a slim icon rail (open it for page names), Tell KC as a search bar, and today's figures against last week with a 14-day chart. Colour now only appears where something needs attention. Dark mode follows the device, or pick Light or Dark in Settings or from the top bar.
- **A Windows app that updates itself.** [KC-Setup.exe](https://github.com/Ennyw/kc-kitchen-check/releases/latest/download/KC-Setup.exe) installs KC in its own window, without admin rights. It checks for new releases every few hours, downloads and verifies them in the background, and installs when KC closes. Records are never touched.
- **Works offline on tablets.** Added to the home screen from the website, KC now opens with no signal and picks up new versions when online.
- Faster to use: instant tap feedback, smoother page changes, and layouts that fit any screen from a phone to a wide monitor.
- **Better ordering.** Paste a supplier's product list (order guide, invoice or website export) and KC fills in product codes and prices, matching by code or name. Orders show a running total, carry the site's account number, and can be sent to a company order address (its purchasing system, EDI provider or a simple flow), downloaded as a file, or copied. Each order is sent once and never retried blindly. See [docs/ordering.md](docs/ordering.md).
- **Check deliveries line by line.** Check it in lists every line from the order, or load the delivery note. KC marks lines short, missing, extra, damaged or substituted, puts them on the record for credit claims, and adds what arrived to stock.
- **Set up a site from one link.** Settings › Copy a set-up link packs the whole set-up (fridges, checks, suppliers, stock, dishes and allergens, training courses, backup address) into a link. Opening it on a new tablet starts set-up already filled in. Every value in a link or file is checked before it's used.
- **Site readiness.** A checklist in Settings showing whether storage, the company backup, the food safety plan, allergens, training and the kitchen set-up are ready, each with a button to fix it. Today shows what's left until everything is green.
- Tests now set up all seven kinds of kitchen with every mix of features, and check set-up links and readiness (20 tests).
- **Food safety page.** A HACCP plan written from the kitchen's set-up and signed off by a named owner, with a yearly review (or sooner when the set-up changes). The 14-allergen matrix with a guest finder and print. Staff training with renewal dates, and a warning on Today 30 days before anything runs out.
- **Bluetooth probes.** Connect a thermometer that uses the standard Bluetooth thermometer service from the temperature keypad. Readings fill in on their own, show when they've settled, and are marked as probe readings in the record.
- **Head-office sheet and morning summary.** The company receiver now keeps one Google Sheet for every site (daily diary, last send, every record) and emails a summary each morning of which sites need attention, including any that sent nothing.
- **Automated tests.** Tests run the real app in Edge on every push: storage across restarts, seals and tampering, the rules, every page, set-up files, a year of records, and the head-office receiver.
- **Pilot guide** for a four-week trial at one site.
- **Company backup by email.** When the tablet is online, KC sends new records to a receiver your company owns (a free Google Apps Script is included), which emails them to your records address and files a copy in Drive. Failed sends are retried; nothing is marked sent until it has gone.
- **Built for years of records.** Records now live in the browser's database instead of the 5 MB localStorage, with older data moved across automatically. With a year of records every screen opens in under 20 ms and a reading saves in about 3 ms.
- **Share full history** to email or Drive from the tablet's share sheet, and a weekly backup reminder on Today.
- Seals on new records are checked as they're added, so Records stays instant; the full check still runs every time KC opens.
- **Your day, planned from your hours.** Set-up asks when the kitchen opens for work and when it closes, then lays out the day's check times. Change any of them, or re-plan later from Settings.
- **Share a set-up between sites.** Save how a kitchen is organised as a file and load it on another tablet. Records, staff and the site name are never included.
- **The next job, in kitchen order.** Fridge and freezer temps and deliveries come first, then opening checks. A delivery check appears on every delivery day, even with no order logged.
- **Spits when they matter.** Rotisserie spits join Today once they're cooked and holding, not while they cook.
- **Switch checklists off.** Sites that only do closing checks can switch opening checks off. The inspector pack shows them as "Not used".
- **`?demo` link** opens straight into the example kitchen.
- Guided practice run for new chefs.
- Sealed records, cooling timers, the inspector pack and kitchen templates for seven kinds of kitchen.
- Tell KC works with the browser's own speech recognition, and explains what to do when the mic is blocked.
