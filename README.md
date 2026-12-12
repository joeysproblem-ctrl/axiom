# Axiom — The Science of Intelligence

A local-first study space for mathematics, statistics and AI. The first release includes 36 written lessons in nine subjects, 412 connected topics in 18 tracks, eight live experiments, a Python workspace and a guided research library. The daydream landscape is the default. Use the moon in the header to switch to the night palette.

## Joey’s portfolio

[Joey · JIL — Joes in Love](https://joeysproblem-ctrl.github.io/axiom/portfolio/) lives at `/portfolio/`. Run the same server as Axiom and visit `http://localhost:3000/portfolio` during development. The portfolio has its own layout and does not read the study profile.

Update the introduction, projects and GitHub profile in `app/portfolio/Portfolio.tsx`. The Three.js scene lives in `app/portfolio/sculpture.ts`. It supports pointer dragging, arrow keys and reduced motion. The three stills in `public/portfolio` are shown while WebGL loads or when it is unavailable. If the public URL changes, update the social image URL in `app/portfolio/page.tsx`.

## Publish with GitHub Pages

Axiom runs as a static site. No separate web hosting or API credentials are needed.

1. Create an empty public repository called `axiom` on GitHub. Leave the initial README and license options unchecked. Use a public repository for GitHub Free.
2. Unzip the project, open a terminal in the folder containing package.json and run the commands below. Replace YOUR-USERNAME with your GitHub username. If the repository already contains this project, skip this step. The hidden `.github/workflows/pages.yml` file must be committed.
3. In the repository open **Settings → Pages**. Choose **GitHub Actions** under Build and deployment → Source.
4. Under **Actions → Publish Axiom to GitHub Pages**, choose **Run workflow** on main. The initial push may have started a run before Pages was enabled. The deploy job shows your public URL. For this example it is `https://YOUR-USERNAME.github.io/axiom/`. Each subsequent push to main rebuilds and republishes.

```sh
git init -b main
git add .
git commit -m "Publish Axiom"
git remote add origin https://github.com/YOUR-USERNAME/axiom.git
git push -u origin main
```

The workflow asks GitHub Pages for its base path. A repository named exactly `YOUR-USERNAME.github.io` can instead use the root site, if you have not already reserved it for something else. Keep any personal backups outside the repository. A visitor’s notes and progress are browser-local. Moving to a new domain requires export and import to carry study history across.

For a local test of a project site on macOS or Linux after npm ci, run `AXIOM_PAGES=1 PAGES_BASE_PATH=/axiom npm run build`. Serve the generated out directory mounted at /axiom/ using a static HTTP server. With that server running, `BASE_URL=http://localhost:4173/axiom/ npm run e2e` tests the project under that prefix. Use an empty PAGES_BASE_PATH for root hosting. Do not commit out, node_modules, or .next. GitHub Actions builds them from the lockfile.

## Start locally

Use Node.js 24 and npm 11 (tested on Linux). Unzip the source archive, enter the axiom directory containing package.json and run the following commands.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 in a current browser. No account, credentials or external service is needed. Installation needs access to npm. The postinstall script copies the Python runtime and builds local Monaco browser assets, so no editor CDN is needed. If lifecycle scripts were skipped run `node setup.mjs`. External further reading requires an internet connection. Use localhost or HTTPS for the browser APIs. Use a separate, free port with `npm run dev -- --port 3100` if needed.

For the optimized server, stop development with Ctrl+C, run `npm run build`, then `npm start`. If a preview bundle includes a project archive, Settings exposes it for download. It contains source, documentation and artwork only. The download option is omitted on installations without the archive.

## Suggested first session

1. Start Vectors on Home. Drag the endpoint or use the two sliders. Reverse the displacement and explain the invariant length.
2. Try practice before the mastery check. Enter decimal or fractional answers. A new question cycles through eight input variants. Use the solution and notebook if stuck.
3. Save the recall card, mark completion, then rate your recall under Flashcards. The initial review schedules a future review. Only a successful delayed review earns recall credit.
4. Already comfortable with the basics? Go to More → Assessments. The placement screen samples one topic per published track or a specific topic. Reaching 80 points removes the topic from next-step suggestions. Courses always remain open.
5. Visit More → Progress for the scoring formula and study goals. Use More → Daily training to plan seven activities with an optional countdown. The selected time is a pacing guide. It does not terminate an attempt.
6. Use Ctrl+K or Command+K to search lesson names, notation, exercise text, notes and pages. Open More → Notebook for Markdown with single-dollar inline math, double-dollar display math and fenced code. Press Save note before navigating away.
7. Open Projects to edit Python. Run tests executes examples after your code. Stop terminates the worker. The first load can take several seconds. The 15-second limit includes initialization. Only standard library Python is bundled. Tracebacks can contain the text you submitted.

## Personal data and limits

Use a single active tab for studying. The browser stores a versioned JSON snapshot in localStorage for this origin. Private browsing, clearing storage or changing host/port can hide or remove progress. Export a backup from Settings regularly. Restore from the same screen by selecting a file and explicitly confirming replacement. Imports require the current version, valid topic references and a file no larger than 5 MB. The notebook-only export is for reading and is separate from a restorable backup. Keep backups private. Neither the in-memory timer nor draft answers are restored on reload.

This is a personal learning application. The Python worker separates execution from the UI and supports interruption. It can access browser worker APIs, so run trusted code only. The browser test harness provides formative feedback, not secure grading. Avoid submitting sensitive data. Open reasoning tasks use self-assessment. Progress measures the released coursework and is no guarantee of independent research ability.

## Validate

```sh
npm test
npx tsc --noEmit
npm run build
npm start
```

In a second terminal run `npm run e2e`. On systems without /usr/bin/chromium, first run `npx playwright install chromium`. To test a different server set BASE_URL. Vitest covers topics, all generated lesson variants, the integrity of extra materials, polynomial equivalence, numerical kernels and progress rules. Playwright uses isolated browser contexts so smoke tests do not seed your learner record.

## Author material

See ARCHITECTURE.md for field-level instructions. CURRICULUM.md is the readable topic list. PLAN.md records implementation order and PROGRESS.md lists verified coverage and outstanding work.

## Technical foundations

Next.js App Router, React and strict TypeScript. Tailwind and a shadcn/ui button with Radix primitives, Motion for React, Lucide, DM Sans, KaTeX, D3, Three.js, Monaco and Pyodide. Lesson equations and artwork are served locally. The shadcn/ui button is adapted from its MIT-licensed New York registry. Research articles belong to their authors and publishers. Axiom links to those originals and provides concise study guides. No paper PDFs are redistributed.

Useful upstream docs include [Next.js](https://nextjs.org/docs/app), [Tailwind](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [shadcn/ui](https://ui.shadcn.com/docs/installation/next), [KaTeX](https://katex.org/docs/node), [Monaco](https://microsoft.github.io/monaco-editor/), [Pyodide](https://pyodide.org/en/stable/usage/quickstart.html), [D3](https://d3js.org/getting-started), [Three.js](https://threejs.org/manual/#en/installation), [Vitest](https://vitest.dev/guide/) and [Playwright](https://playwright.dev/docs/intro).
