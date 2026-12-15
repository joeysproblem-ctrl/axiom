# The Cartwheel Problem

The ninth town stop and `/portfolio/cartwheel/` share the same client dialog. The static Pages route is `/axiom/portfolio/cartwheel/`. No remote inference or browser storage is needed. Sandbox work lasts until the lab closes. Use **Export checkpoint** to keep a policy.

## Reproduce the study

From the repository root with project dependencies installed, run

```sh
node_modules/.bin/esbuild app/portfolio/cartwheel/measure.ts --bundle --platform=node --outfile=/tmp/jil-measure.cjs
node /tmp/jil-measure.cjs
npm test -- tests/cartwheel.test.ts tests/town.test.ts
```

The second command prints measurements without editing files. To regenerate the versioned report with the same code, use `node /tmp/jil-measure.cjs --write`. This replaces `experiments.json`. The checked-in study was measured with Node 24 on Linux. Floating point and trigonometric implementations can vary slightly between platforms.

The 20 searches cross four objective settings with five shared training seeds. Each generation uses 32 policies on a matched pair of disturbances (10001–10072). The trace evaluates the current population mean under the training objective on 41001–41012. The maximum monitoring return at generation 36 among the full-reward runs determines the featured controller. Evaluation uses 90001–90048 and a common scoring function for all conditions. Exploratory tuning used a different range starting at 70001. The best replay ranks test successes ahead of failures and breaks ties by return. Report all seeds when comparing outcomes. A selected replay exaggerates typical performance.

## Checkpoint contract

Use **Results → Checkpoint** or the sandbox for a JSON example. Import reads parameter data only, with a 250 kB file limit. For an offline policy export, include the following fields.

| Field            | Meaning                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| version          | `jil-cartwheel-v1`                                                                                                             |
| seed, generation | Nonnegative integer training seed up to 2³¹−1 and snapshot index 0–36                                                          |
| config           | Training metadata matching `standard` in environment.ts                                                                        |
| policy           | Flat array of 30 finite numbers, in the order below                                                                            |
| trace            | Empty array when unavailable, or generation zero through the checkpoint index with mean reward, success fraction and stability |

Seven equally spaced knots, from 0 to 2.4 s every 400 ms, each contain preferred angular velocity (−2 to 7 rad/s), bilateral arm angle (7–110° from overhead), left hip and right hip opening (7–80° from downward). Linear interpolation supplies targets. Indices 28 and 29 are proportional and derivative gains (0–70 and 0–14). The feedback observes clockwise body angle in radians and angular speed in rad/s. The sandbox imports a policy for playback and fresh evaluation. Training starts from the neutral search distribution. An imported trace is caller-supplied history and is separate from the bundled results.

## Extend the project

- `environment.ts` contains the step equations, contact geometry, mass weights and terminal scoring. Increment the version when changing the simulator or action contract. Use a separate controller adapter and parity tests for a neural model.
- `learning.ts` defines the reference controllers, optimizer, variants and evaluation summaries. `measure.ts` generates the complete manifest. `data.ts` validates and selects it. Keep the JSON file present, with `{}` for a deliberately empty study.
- `Arena.tsx` projects simulated poses into a vector scene. The oblique camera is an orthographic view of the same plane. The agent has constrained contact, no free flight and no force or impact solver.
- `Plots.tsx` and `Results.tsx` read traces and simulated frames. `Paper.tsx` holds editable sections and interpretation. Revisit the discussion and experiment notes after changing the study.
- `Cartwheel.tsx` and `Sandbox.tsx` own playback, training and local imports. The sandbox schedules one generation per timer and cancels when paused or unmounted. Existing JIL localStorage keys remain untouched.
