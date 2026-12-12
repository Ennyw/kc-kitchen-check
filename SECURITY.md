# Security

KC holds a kitchen's legal food-safety records, so we treat security reports seriously.

## Reporting a problem

Please **don't open a public issue** for a security problem. Use GitHub's private
[Report a vulnerability](https://github.com/Ennyw/kc-kitchen-check/security/advisories/new) form instead.
Tell us what you found, how to reproduce it, and what someone could do with it. We aim to reply within a week.

## What's in scope

- The app itself (`index.html` built from `src/`), its service worker and manifest.
- The Windows app (`desktop/`) and its self-updater.
- The company receiver script (`docs/email-backup.gs`).

## What KC does and doesn't protect against

- Records are sealed in a SHA-256 hash chain. It shows that records were changed **outside KC**
  after they were saved; it is not a signature and can't prove who changed them. See
  "What the seals do and don't prove" in the README.
- Data stays on the device. KC sends records only to a receiver URL the kitchen sets, with a key.
- The receiver refuses sends without its key, and can give each site its own key.
- The hosted app sets a Content-Security-Policy that blocks injected scripts and inline handlers.
- Optional staff PINs stop casual misuse of a shared tablet. They are not strong authentication:
  anyone with the device and developer tools can read its data.

## Supported versions

Only the latest release and the live site (main) get fixes.
