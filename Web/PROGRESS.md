# Project Progress

## Homepage design consistency follow-up — 2026-12-03

### Reference scan and findings

- Visually checked the iPhone Link hero and feature section: its dark grid, blue accents, strong typography, and card surfaces carry through the page as one system.
- The 1917 reference did not render in the browser, but its public HTML/CSS confirms a full-viewport, media-led experience. Used its cinematic atmosphere as inspiration without copying assets or code.
- The homepage mixed a warm cinematic hero with cool, generic project cards, switched backgrounds abruptly, repeated the project count, and had low-contrast hero text in light mode.

### Changes

- Carried a subtle grid and lighting treatment through the hero-to-project transition; warmed the project-card surfaces, borders, and numbering to match the hero. Teal remains for technical/status signals.
- Removed the repeated section count and its now-unneeded JavaScript assignment so project rendering continues normally.
- Added light-theme hero text, button, fact, and grid colors to restore contrast and keep the transition coherent.
- Versioned the homepage CSS/JS URLs after live testing exposed a stale cached script that still expected the removed count element.

### Validation

- Browser-tested Indonesian layouts at 320, 390, 800, 802, 900, 901, 1024, and 1440px with no horizontal overflow. All four cards render and their metadata remains inside each card.
- Confirmed both language toggles, dark/light theme colors, and no duplicate count element. At 1440px, the hero is 534px high, projects begin at y=610, and cards are 220px high.
- `git diff --check` passed.

## Homepage section consistency follow-up — 2026-12-02

### Finding and fix

- The 640px desktop hero left a 109px gap between its project facts and the project section, while `margin: auto` pushed each project title about 86px below its number. This made the hero and project cards feel disconnected.
- Reduced the desktop hero to its content-driven height (534px at 1440px), brought the project section up to y=610, and aligned card titles 14px below their numbers. Cards now use a 220px desktop minimum height; longer content can still expand them.
- Matched the project section index to the hero's warm accent in dark mode, while retaining the accessible theme accent in light mode.

### Validation

- Browser-tested Indonesian homepage layouts at 320, 390, 800, 802, 900, 901, 1024, and 1440px. No horizontal overflow; all project-card metadata remains inside its card.
- At 1440px, the hero is 534px high, the project section starts at y=610, and project cards are 220px high.
- Confirmed light mode uses its theme accent for the project section index. `git diff --check` passed.

## Home navigation density follow-up — 2026-12-02

- Made the homepage's desktop navigation content-sized instead of stretching across the page: at 1440px, the panel is 473px wide and 58px high, with compact gaps between the logo, links, controls, and GitHub.
- On mobile, the navigation is 71px high at 390px. At 320px, it fits in two rows (69px rather than 122px); the redundant header GitHub icon is hidden at this width while the hero GitHub button remains available.
- Browser-tested 320, 330, 390, 768, 1024, and 1440px widths with no horizontal overflow.

## UI density follow-up — 2026-12-02

### Findings and changes

- The desktop homepage's 740px hero pushed the project list to about y=824 at 1440×900. Reduced the hero to 640px, tightened its spacing, and adjusted the title to two lines; the project list now begins at y=724.
- Removed the duplicate “04 project pages” fact from the homepage; the project count and platform focus remain.
- Reduced excess top and section spacing on the project detail pages and LinkASD page. The LinkASD headline now fits in two lines on desktop instead of four, with a smaller mobile size.
- Scaled LinkASD's decorative orbit artwork on narrow screens so it no longer creates horizontal page overflow; the comparison table remains independently scrollable.

### Validation

- Browser-tested all five pages at 320, 390, 768, 1024, and 1440px. No page-level horizontal overflow was found.
- At 1440px, the homepage hero is 640px high and the project section starts at y=724. LinkASD's desktop hero is 590px high with a two-line heading; at 390px its hero is 824px high with a three-line heading.
- Confirmed homepage project cards render as links with the expected release/information statuses after loading the current scripts.
- `git diff --check` passed. All five live pages and the sitemap returned HTTP 200; the live responsive matrix also passed at all five tested widths.

### Deployment status

- Published on `main` in commit `7b7bdf3`. GitHub Pages workflow `46923635574` completed successfully.
- Rechecked the live homepage and LinkASD hero geometry after deployment.

## Visual regression follow-up — 2026-12-02

### Finding and fix

- Inspected the live ASDboost page after a report of overlapping text. The shared `.eyebrow span` rule was applying the 7px decorative-dot dimensions to the label text as well, forcing the words into a narrow vertical stack over the heading.
- Scoped the shared dot styling to `.eyebrow > span:first-child`; the label now retains its natural width and sits above the heading.

### Validation

- Visually checked the homepage and all four project pages in a browser.
- Tested all five pages at 320px, 390px, 768px, and 1440px widths with the latest stylesheets loaded. No horizontal overflow or eyebrow/heading overlap was detected.

## Three-perspective site audit — 2026-12-02

### Findings addressed

- **UI/UX:** Replaced the PingASD, ASDboost, and ASDmonitoring “Coming Soon” dead ends with focused project pages and working repository/release links. Project cards are now semantic links with accurate status labels. Added skip links, language-aware navigation labels, and shared theme/language controls to the project pages.
- **Readability:** Increased the size of LinkASD’s explanatory copy and controls, made its section navigation wrap into a visible two-row grid on narrow screens, and corrected the narrow-screen heading size for ASDmonitoring.
- **Content and writing:** Checked project descriptions against their public GitHub repositories and release pages. Ping Checker and AeroBoost have published Windows releases; LinkASD does not currently have a public release; ASDmonitoring’s repository does not yet publish feature documentation. Replaced generalized open-source marketing copy with a more precise portfolio description.
- **Accuracy and caution:** Summarized Ping Checker’s documented features, made AeroBoost’s system/network changes explicit without repeating unverified safety or performance guarantees, and kept ASDmonitoring’s feature description intentionally limited to verifiable repository information.
- **Technical/SEO:** Added canonical, description, and Open Graph metadata to the project pages and included all five site pages in the sitemap. No dependencies or third-party scripts were added.

### Validation

- Checked all five HTML pages for a single H1, unique IDs, skip links, metadata, local references, valid in-page anchors, and safe `target="_blank"` links; validated the sitemap XML.
- Browser-tested all five pages at 320px, 390px, 768px, and 1440px widths. No horizontal page overflow was observed.
- Tested Indonesian/English switching, theme persistence, project-card destinations/statuses, and LinkASD’s USB/Wi-Fi and Home/Back/Recent demo controls.
- Confirmed all local pages, `robots.txt`, and `sitemap.xml` return HTTP 200; `git diff --check` passed.

### Deployment status

- Published to `main` in commit `8eacf92`. GitHub Pages workflow `46917989937` completed successfully; the homepage, all four project pages, and sitemap returned HTTP 200 on the live site.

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
