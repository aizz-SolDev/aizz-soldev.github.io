# Project Progress

## Latest update — 2026-12-02

### Completed

- Refreshed the homepage hero with an original, cinematic LinkASD scene inspired by the mood of the 1917 reference, without reusing its media or assets.
- Kept the project hub content and made the featured product path more prominent.
- Preserved the existing LinkASD product page structure for the product-focused content: preview, feature status, updates, downloads, and FAQ.
- Added a subtle, reduced-motion-aware device animation and corrected horizontal overflow at mobile and desktop widths.

### Validation

- Checked the homepage in a browser at 390px mobile and 1440px desktop widths; document width matches viewport at both sizes.
- Confirmed Indonesian/English switching, theme toggle, and the featured LinkASD link work.
- Confirmed the LinkASD page still loads with its feature and FAQ sections.
- `git diff --check` and local anchor validation passed.

### Deployment status

- Homepage redesign published on `main` in commit `31aff0c`.
- GitHub Pages workflow `46914091262` completed successfully.
- Live homepage and LinkASD page both returned HTTP 200 with the expected content.

## Latest update — 2026-11-30

### Completed

- Organized the project so `Coding` is the parent folder and all website source, assets, and project documentation live under `Coding\Web`.
- Kept repository-level Git configuration and GitHub Actions deployment workflow at the repository root.
- Added a GitHub Pages workflow that builds from `Web` and publishes that folder's contents, preserving the existing public website URLs.
- Added a root README that points to the `Web` project folder and kept the detailed README and progress handoff alongside the site source.

### Validation

- Checked all five HTML pages for missing local `href`/`src` references; none were missing.
- Served the `Web` folder locally and confirmed the homepage, LinkASD page, stylesheet, script, and progress handoff return HTTP 200.
- `git diff --check` passed.
- Granted the GitHub CLI `workflow` scope and pushed the folder reorganization.
- Verified the Pages workflow successfully builds from `Web` and deploys to the existing website URL.
- Confirmed the live homepage, LinkASD page, stylesheet, script, and progress file all return HTTP 200 at their existing root URLs.
- A follow-up Pages deployment verified the root URLs after the initial root-source build briefly served stale content.

### Deployment status

- Folder move and workflow are published on `main` in commit `88df0aa`; the final progress handoff is in `117814a`.
- GitHub Pages workflow `46350493817` completed successfully using `Web` as its source.
- The canonical website URL remains `https://aizz-soldev.github.io/`.

## Previous update — 2026-11-30

### Completed

- Built the LinkASD product page with a frosted-glass sticky section header, responsive layout, and shared Indonesian/English and light/dark controls.
- Added the requested origin story and sections for an interactive preview, feature status, version notes, product comparison, USB/Wi-Fi setup, performance caveats, controls, downloads, support, and FAQ.
- Added working USB/Wi-Fi and Home/Back/Recent preview controls; clearly label the preview as a mock rather than a live device stream.
- Connected release version, download counts, and Windows download availability to the public GitHub Releases API. The page does not invent an installer, release, or download count; it shows an explicit error if release data cannot be loaded.
- Kept Saweria as a friendly “coming soon” toast and corrected the Indonesian GPL FAQ copy.
- Styled the original homepage’s glass navigation, theme/language controls, and developer story; light mode now changes the page appearance instead of only saving a preference.

### Files changed

- `index.html`
- `styles.css`
- `config.js`
- `script.js`
- `appearance.js`
- `linkasd.html`
- `linkasd.css`
- `linkasd.js`
- `PROGRESS.md`

### Validation

- Browser-tested the homepage and LinkASD at desktop and mobile widths; confirmed no horizontal overflow at 390px.
- Confirmed theme and language changes persist across pages and update the project cards and live release status.
- Tested USB/Wi-Fi and Home/Back/Recent preview controls and the Saweria toast.
- Confirmed GitHub currently returns no public release, so the Windows download stays disabled and the count remains accurate.
- Simulated a GitHub API failure; the page displays a clear error, keeps the download disabled, and records the error in the browser console.
- Confirmed local anchor targets and images, and ran `git diff --check`.
- Node.js is unavailable in this environment; the browser successfully loaded and executed both page scripts.

### Deployment status

- Published to `main` in commit `c2cc091`.
- GitHub Pages workflow `46347200611` completed successfully.
- Verified the live homepage, LinkASD page, `linkasd.css`, and `linkasd.js` all return HTTP 200 with the new content.

## Previous update — 2026-11-30

### Completed

- Kept the existing root homepage in `index.html`; no separate Home page was added.
- Refreshed the homepage UI with a project showcase, LinkASD preview, and clearer project status labels.
- Reworked `linkasd.html` using the product-page structure as visual inspiration while keeping original copy and styling.
- Matched LinkASD content to the `Phone_ASD` README: Android mirroring, USB/Wi-Fi, desktop controls, gesture navigation, configurable preview, and mock mode.
- Marked iOS support as experimental and not verified on a real iPhone; removed unsupported performance claims.
- Added this file as the handoff record. Update it at the end of future project tasks with what changed, validation results, deployment status, and any remaining work.

### Files changed

- `index.html`
- `styles.css`
- `config.js`
- `script.js`
- `linkasd.html`
- `PROGRESS.md`

### Validation

- `git diff --check` passed.
- HTML anchors and local assets were checked for both pages.
- Browser verification passed for the homepage and LinkASD at desktop and mobile widths, with no horizontal overflow.
- Confirmed homepage project cards open the correct LinkASD page.
- Confirmed the LinkASD preview switches between USB and Wi-Fi modes.

### Deployment target

- GitHub Pages serves the `main` branch at <https://aizz-soldev.github.io/>.
