# How KC reaches Windows users

Windows warns about any download that isn't code-signed, and many work PCs block it outright. A certificate costs
money, so KC uses the free routes. Each one switches on by itself once its sign-up is done; until then the build
skips it and stays green.

| Route | What it fixes | Cost | Status |
|---|---|---|---|
| **Portable zip and Edge install** | Works today on PCs that block installers | Free | Done |
| **SignPath Foundation** | Signs `KC-Setup.exe` and `KC.exe`, so SmartScreen stops warning once the certificate has built reputation | Free for open source (KC is MIT) | Needs the sign-up below |
| **Microsoft Store** | Installs from the Store with no warning, and many work PCs allow Store apps. Microsoft signs the package | Free for individuals | Needs the sign-up below |
| **winget** | `winget install Ennyw.KCKitchenCheck` for IT teams and power users | Free | Needs one token |

## What the maintainer does

### 1. Microsoft Store (about 15 minutes, then a review of a few days)
1. Sign up as an **individual** developer with a personal Microsoft account ([how](https://learn.microsoft.com/windows/apps/publish/partner-center/opening-a-developer-account)). Since September 2025 it's free for individuals: scan a photo ID and take a selfie.
2. In Partner Center, create a new **MSIX** app and reserve the name **KC Kitchen Check**.
3. Open **Product management › Product identity**. Copy three values into this repository's **Settings › Secrets and variables › Actions › Variables**:
   - `MSIX_IDENTITY_NAME`: *Package/Identity/Name*
   - `MSIX_PUBLISHER`: *Package/Identity/Publisher* (starts `CN=`)
   - `MSIX_PUBLISHER_DISPLAY_NAME`: *Package/Properties/PublisherDisplayName*
4. Push the next `v*` tag. The release gets `KC.msix`. Upload it in the Store submission (Packages), add the screenshots from `docs/`, set the price to free, and link the privacy policy to `docs/privacy.md` on GitHub.
5. Each later version: upload the new release's `KC.msix` to a new submission.

The Store version keeps its own records (Windows gives each Store app its own storage) and is updated by the Store.

### 2. SignPath Foundation (about 20 minutes, then their review)
1. Turn on two-factor authentication on GitHub if it isn't on already (SignPath requires it).
2. Apply at <https://signpath.org/apply> with the answers below.
3. When approved, in SignPath:
   - add the predefined **GitHub.com** trusted build system and link it to the project;
   - install the **SignPath GitHub App** on this repository;
   - name the project `kc-kitchen-check` and the signing policy `release-signing`, or set the variables `SIGNPATH_PROJECT_SLUG` and `SIGNPATH_POLICY_SLUG`;
   - add two artifact configurations: `app` (a zip: sign `KC.exe`) and `installer` (sign `KC-Setup.exe`).
4. In this repository, add the variable `SIGNPATH_ORGANIZATION_ID` and the secret `SIGNPATH_API_TOKEN` (a SignPath API token for a submitter).
5. On each release, approve the two signing requests in SignPath. The build waits for you.

**Application answers**
- *Project name:* KC – Kitchen Check
- *Repository:* https://github.com/Ennyw/kc-kitchen-check
- *Licence:* MIT (no dual licensing, no proprietary components)
- *Homepage and download page:* https://github.com/Ennyw/kc-kitchen-check (README › Get KC), which links the code signing policy
- *Description:* An offline-first app for restaurant and pub kitchens to keep food safety records (temperatures, checks, deliveries, allergens) with tamper-evident, device-signed records. The Windows app is a small Python (pywebview) wrapper that serves the same single-page app locally.
- *Build:* GitHub Actions from this repository (`.github/workflows/release.yml`): PyInstaller, then Inno Setup. Tested by installing, running and uninstalling on a Windows runner before release.
- *What to sign:* `KC.exe` (inside the app folder and the portable zip) and `KC-Setup.exe`.
- *Team:* one maintainer (Ennyw), who is author, reviewer and approver.
- *Privacy:* no telemetry. The only automatic network call is a check for new releases on GitHub. See `docs/code-signing.md` and `docs/privacy.md`.

### 3. winget (5 minutes)
1. Create a **classic** GitHub token with only the `public_repo` scope: <https://github.com/settings/tokens/new>.
2. Add it to this repository as the secret `WINGET_TOKEN`.
3. Each `v*` release then opens a pull request to `microsoft/winget-pkgs`. The first one is reviewed by the winget team, which can take a few days; later ones are usually automatic.

The same Partner Center account and the same `WINGET_TOKEN` work for Maitre too: add the token to both repositories.
