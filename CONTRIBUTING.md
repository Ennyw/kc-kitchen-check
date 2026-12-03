# Contributing to KC

Thanks for helping. KC is used in real kitchens, so the bar is: quick to use with wet hands, and records an inspector can trust.

## Reporting a problem or an idea
Open an issue and say:
- what you were doing (for example "logging the PM fridge round"),
- what you expected and what happened,
- the device and browser (for example "Samsung tablet, Chrome").

Please don't attach exported records from a real site. They contain staff names.

## Working on the code
KC is one file: `index.html`. There's no build step and no dependencies.

1. Fork the repo and open `index.html` in Chrome or Edge. Add `?demo` to the address for an example kitchen with a week of records.
2. Make your change. The code is plain JavaScript:
   - `todayTasks()` builds the day's jobs and `pickNext()` chooses the next one.
   - Views live in `V.*` and actions in `A.*`, wired up through `data-act` attributes.
   - `seal()` and `verifyChain()` handle sealed records. Never change how a saved record is fingerprinted without a migration.
3. Run the tests (below) and check the browser console shows no errors on every page, on a desktop and at tablet width.
4. Open a pull request describing what changed and how you tested it.

## Tests
`tests/test.html` runs the real app in a frame and checks it: storage across a restart, seals and tampering, the temperature rules, every page, all seven kinds of kitchen with every mix of features, set-up files and links (including doctored ones), site readiness, the daily summary, Food safety, Bluetooth decoding, a year of records, and the company receiver script (`docs/email-backup.gs`, run against a stand-in for Google Sheets in `tests/gs-mock.js`).

The app runs with `?test`, which uses its own database and sends no backups, so the tests never touch a kitchen's real records.

- **From a terminal (Windows):** `powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1`. It starts a small local server, runs the page in headless Edge or Chrome, prints each result and exits with 0 when everything passes.
- **In a browser:** serve the repo folder on localhost (any static server) and open `/tests/test.html`. The page refuses to run anywhere but localhost.
- **On GitHub:** every push and pull request runs the same suite (`.github/workflows/tests.yml`).

When you add a feature, add a test for it to the `tests` list in `test.html`.

## Food safety
The built-in limits follow UK FSA guidance. Please don't loosen a limit in a pull request. If your site needs different limits, make them a setting.
