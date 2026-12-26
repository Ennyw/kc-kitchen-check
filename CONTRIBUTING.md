# Contributing to KC

Thanks for helping. KC is used in real kitchens, so the bar is: quick to use with wet hands, and records an inspector can trust.

## Reporting a problem or an idea
Open an issue and say:
- what you were doing (for example "logging the PM fridge round"),
- what you expected and what happened,
- the device and browser (for example "Samsung tablet, Chrome").

Please don't attach exported records from a real site. They contain staff names.

## Working on the code
The app ships as one file, `index.html`, with no dependencies: it runs from GitHub Pages, from a USB stick, or inside the Windows app. That file is **built** from the source in `src/`, so edit the source, never `index.html` directly.

```
src/index.html      the page, with <!-- @css --> and <!-- @js --> where the files below go
src/css/*.css       the styles, in name order
src/js/*.js         the app, in name order, all sharing one script (a name declared in one file is visible in the later ones)
scripts/build.mjs   joins them into index.html; nothing is renamed, wrapped or minified
```

1. Install Node 20 or newer, then `npm ci` once. On a new machine also run `npx playwright install chromium`.
2. Edit files in `src/`, then `npm run build`. Open `index.html` in Chrome or Edge. Add `?demo` to the address for an example kitchen with a week of records.
3. Where things are:
   - `src/js/03-rules.js` holds the food-safety limits. `13-checks.js` has `todayTasks()`, which builds the day's jobs, and `pickNext()`, which chooses the next one.
   - Views live in `V.*` (`15-views.js` and others) and actions in `A.*`, wired up through `data-act` attributes (`26-events.js`).
   - `05-seals.js` holds `seal()` and `verifyChain()`, and `08-storage.js` saves to IndexedDB. Never change how a saved record is fingerprinted without a migration.
   - `06a-migrations.js` holds the numbered migrations. To change the shape of saved data, add the next number with a unit test in `tests/unit/migrations.test.mjs` that starts from data as the last release saved it. Never edit a migration that has shipped.
   - `08a-signing.js` signs the newest seal with the device key. Checkpoints sit beside the records, so it never changes a fingerprint.
4. Run `npm test` (below). Check the browser console shows no errors on every page, on a desktop and at tablet width.
5. Commit `src/` and the rebuilt `index.html` together; CI fails if they don't match. Open a pull request describing what changed and how you tested it.

## Tests
`npm test` runs everything that CI runs on Linux:

- **Build check:** `index.html` is exactly what `src/` builds.
- **Lint** (`npm run lint`): ESLint over the joined script, so a name used in one file and declared in another is checked. Problems are reported against the source file and line.
- **Unit tests** (`npm run test:unit`, `tests/unit/`): the temperature limits at every boundary, the built-in SHA-256 against Node's, seals, escaping, record ids, set-up cleaning and the receiver's formula and key checks, run on the real source files in Node.
- **App tests** (`npm run test:app`, `tests/test.html`): run the real app in a frame in headless Chromium and check it. They cover storage across a restart, seals and tampering, two windows saving at once, full backup and restore, the temperature rules, and every page. They also cover all seven kinds of kitchen with every mix of features, set-up files and links (including doctored ones), site readiness, the daily summary, Food safety, Bluetooth decoding, a year of records, and the company receiver script (`docs/email-backup.gs`, run against a stand-in for Google Sheets in `tests/gs-mock.js`).
- **Windows app** (`python -m unittest discover -s tests -p "test_*.py"`): the local page server only serves the app's files, versions compare correctly, and an update is only kept when it matches GitHub's checksum.

The app runs with `?test`, which uses its own database and sends no backups, so the tests never touch a kitchen's real records. The app tests also run in a browser: serve the repo folder on localhost and open `/tests/test.html`. On Windows without Node, `powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1` runs them in Edge. CI runs the app tests in both Chromium (Linux) and Edge (Windows).

When you add a feature, add a test for it: a unit test for logic, and an entry in the `tests` list in `test.html` for anything on screen.

## Food safety
The built-in limits follow UK FSA guidance. Please don't loosen a limit in a pull request. If your site needs different limits, make them a setting.

To add a country's limits, add a set to `LIMIT_SETS` in `src/js/03-rules.js`. Link the official source for every number (a regulator or the law, not a blog or a supplier). Where that source gives no figure, list it in `gaps` and keep the UK figure. Add boundary tests to `tests/unit/rules.test.mjs`.
