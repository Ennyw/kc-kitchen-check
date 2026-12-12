# Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).

_Status: applying. Until SignPath Foundation approves it, Windows releases are unsigned, and the README explains the Windows warning._

Windows releases of KC (`KC-Setup.exe`, and `KC.exe` inside it and inside `KC-portable.zip`) are built from this repository by
[GitHub Actions](../.github/workflows/release.yml) and signed only after a maintainer approves each release.
Builds from pull requests and forks are never signed. The Microsoft Store package (`KC.msix`) is signed by Microsoft.

## Team

| Role | Members |
|---|---|
| Authors (committers) | [Ennyw](https://github.com/Ennyw) |
| Reviewers | [Ennyw](https://github.com/Ennyw) |
| Approvers (approve each signing request) | [Ennyw](https://github.com/Ennyw) |

Every account above uses multi-factor authentication on GitHub and SignPath.

## Privacy

This program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it. The exceptions:

- The Windows app checks this repository's GitHub releases for a new version every few hours. That request carries no personal data, but GitHub sees the PC's IP address.
- Records go to a company backup address or order address only if the operator sets one up.

See [docs/privacy.md](privacy.md) for what KC holds and where it goes.

## Uninstalling

Settings › Apps › Installed apps › KC Kitchen Check › Uninstall. Records in `%LOCALAPPDATA%\KC Kitchen Check` are kept; delete that folder to remove them. The portable version is removed by deleting its folder.
