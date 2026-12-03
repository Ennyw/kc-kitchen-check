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
3. Check the browser console shows no errors on every page, on a desktop and at tablet width.
4. Open a pull request describing what changed and how you tested it.

## Food safety
The built-in limits follow UK FSA guidance. Please don't loosen a limit in a pull request. If your site needs different limits, make them a setting.
