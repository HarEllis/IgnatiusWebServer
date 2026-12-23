# Building a draft release

After committing and pushing the workflow to the default branch:

1. Open **Actions > Build and Create Release Draft > Run workflow**.
2. Enter a release version such as `1.0.1`, a build number such as `2`, and a
   build date such as `November 12, 2026`. Increase the release version for
   each published release so existing installations can detect it.
3. Wait for the workflow to create a draft release containing the Windows
   installer. The version, build number, and date are included in the app.
4. Download the installer and test installation, startup, and functionality
   before publishing the draft.

The workflow builds from `src`, installs the locked production dependencies,
downloads the matching NW.js 0.9.2 runtime, and compiles
`installer/Ignatius.iss` with Inno Setup. The installer targets 64-bit Windows
and contains the 32-bit runtime used by the original build.

The installer is not code-signed. NW.js 0.9.2 and several application
dependencies are outdated and no longer receive security updates.
