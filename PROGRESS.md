# Release log
- Inspected empty workspace and project brief. Chose a first release with explicit planned nodes for later courses.
- Curriculum milestone: 412 topics across 18 tracks. Traversed every edge and confirmed all dependencies resolve without cycles.
- Content milestone: 36 authored lessons. Vitest passed DAG, KaTeX, import, scoring baseline, fraction grading, interval and 576 answer checks. All eight unique reading URLs returned HTTP 200.
- Dashboard and lesson shell rendered in Chromium at 1440×960 and 390×844. Adjusted mobile crop. Eight lab components implemented. Five tests passed including seeded tabular convergence, terminal handling, numerical integration, OLS and probability.
- Workspace milestone: typecheck and production build passed. Browser tests found Pyodide no longer supports classic workers. Switched to a module worker and de-duplicated Monaco loading. Verified Python tests and manual interruption in Chromium. Verified research titles and authors using arXiv metadata and Crossref for DQN.

## Release verification

- Strict TypeScript compilation and the optimized Next production build succeeded. The clean package install regenerated Monaco and Pyodide assets and passed the unit suite. npm audit reported no known vulnerabilities at the time of testing.
- Eight Vitest tests passed. The checks include all numeric lesson variants, map integrity, mastery, cards, polynomial parsing, Python project and paper metadata, OLS, Riemann integration, distributions and seeded Gridworld convergence.
- Seven Chromium journeys passed against the production server. Covered lesson completion and recall persistence, editor execution and interruption, all eight lab routes, mobile overflow at 375px across fifteen routes, Markdown and KaTeX notebook persistence, map zoom and list view, exercise grading, keyboard search, assessment launch, profile backup and restoration, and the seven-stage daily training flow.
- All three Python reference implementations passed their bundled assertions under local Python. The linear regression editor and worker were also exercised in Chromium.
- The initial library has 36 lessons across nine tracks, eight additional practice challenges, eight paper guides and three Python projects. Progress is recorded locally. Graph nodes without lessons remain available for planning.

## Known limits and next work, in priority order

1. Expand the 376 planned nodes. Close published prerequisite gaps in algebra, probability and linear algebra first, then deepen proofs, multivariable calculus, optimization and reinforcement learning. A specialist review of educational content remains advisable. Programmatic checks do not establish the accuracy of every explanation.
2. Build more domain-specific explorations and second assessments. Current lessons use two worked examples, a parameter experiment and two generated questions. The placement screen samples one topic per published subject. The input parser covers a bounded subset of single-variable polynomials. Rubrics and proofs use self-evaluation. Daily duration controls pacing and countdown rather than generating longer banks.
3. Develop neural and transformer playgrounds, remaining probability and statistics simulations, vector decompositions and other RL environments. Current Gridworld uses one tabular algorithm and a fixed layout. Eigenvectors use real symmetric 2 × 2 examples. Regression intervals are for the conditional mean with six observations and four residual degrees of freedom. Three.js surface rendering requires WebGL 2.
4. Add remaining capstones, larger Python scientific packages, per-paper difficulty filters, more flashcard formats and curriculum-aware full-text search. Python includes the standard library. Reading guides are compact. No remote authentication, sync or AI tutor is provided.
5. Migrate large histories to IndexedDB and add cross-tab conflict handling. Today the app stores a snapshot per origin with browser quota limits. Active study time is approximate. The tests cover Chromium, with wider assistive technology, Safari, Firefox and real-device QA still outstanding.

## GitHub Pages

- Added a GitHub Actions build and deploy workflow. Static export produces directory indexes for each path. Public artwork, editor bundles and Python workers resolve under the Pages base path.
- Clean installation, production export, 8 unit tests and 7 Chromium journeys passed with the site served by a static server under /axiom/. Actual GitHub publication requires a repository with Pages enabled.
