# JIL Gym · The Science of Winning

Open the gym from the town map or load `/portfolio/gym/` directly. The Pages build prefixes both routes with `/axiom`. Both entry points mount the same dialog. Escape returns to the floor and then to town.

## Updating Joey’s wall

Edit `profile.ts` and rebuild. Use pounds for strength records and bodyweight. Mark a dumbbell load with `each` to describe one dumbbell. Each public field and lift has a `visible` flag. Turning one off also hides calculations that need it. Public source and static bundles are inspectable, so remove sensitive values from the source entirely.

The public total sums the heaviest reported single for each of Bench press, Squat and Deadlift. It has no meet or date attached. The trophy thresholds use a 45 lb bar and 45 lb plates on each side. Private awards recompute from saved records. Sweater choices change the gym theme for the visit.

## Recording and moving a journal

The notebook stores lifts in the existing `jil.private-lifts.1` array. Optional bodyweight uses the same unit as the load. Swimming and cardio use `jil.private-endurance.1`. Only the user’s browser profile at this site origin has those entries. They have no password or encryption. A private preview and GitHub Pages have different origins. To move a log between them, use **Device log → Backups**.

Save a JSON backup for a lossless restore or a CSV for spreadsheets. Keep the exported field names and unique entry IDs. JSON version 1 contains an `entries` array. Older bare lift arrays are accepted too. Each file is checked before confirmation. Identical entries are skipped and conflicting IDs stop the import. The importer accepts up to 10 MB and the combined log supports up to 10,000 entries, subject to browser storage quotas. Site data removal clears local progress.

## Reading the numbers

- **Strength** uses the entered weight for singles. At 2–12 reps the estimates are Epley `w(1 + r/30)` and Brzycki `36w/(37 − r)`. Predicted rep loads invert the multipliers. Fatigue and effort matter, especially for longer sets.
- **Workload** sums external load × reps × sets after unit conversion. Weekly groups start on Monday. Blank dates indicate no matching entries. Relative strength uses bodyweight reported with the set. PRs compare like exercise names and rep counts within the selected window.
- **Swimming** uses a statute mile of 1,760 yards or 1,609.344 metres. Pace includes rest. The mile trophy needs a confirmed nonstop distance. Sub-35 also requires the entire elapsed session to be under 2,100 seconds. Log the mile separately when the full workout takes longer. Arcade results never count.
- **Science lab** opens with clearly labeled synthetic observations. In private mode a day contributes one peak load or one peak Epley estimate for the chosen exercise. Removing dates refits the line without deleting entries. Rolling means use whole windows of logged observations. Pearson correlations use complete cases.
- **Forecasts** fit ordinary least squares against elapsed days. A fit needs three observations. A forecast needs at least six distinct eligible dates spanning 14 days, a positive prediction, and a horizon no longer than half the observed span or 28 days, whichever is shorter. Mean and individual intervals use Student’s t with n − 2 degrees of freedom. They assume independent errors with stable variance and approximate normality. Cycles and changing effort can violate those assumptions. Treat projections as exploratory.

## Rendering and checks

`room.ts` builds the Three.js scene on demand. `stations.ts` projects equipment labels for both the live scene and the local fallback in `public/portfolio/gym.webp`. If the camera changes, update the projection and fallback together. The directory remains available without WebGL.

Run `npm test -- tests/gym.test.ts` for the math and persistence checks. With the static export served under the configured base path, use `BASE_URL=http://127.0.0.1:3000/axiom/ npm run e2e -- tests/gym.spec.ts tests/drive.spec.ts` to check both entry points.
