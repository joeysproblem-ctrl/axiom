# Architecture
Next.js App Router with a shared responsive client shell. Educational data lives in content, separate from domain logic in lib and presentation in components. The topic DAG is the source for discovery, navigation and recommendations. Store small revisioned learner records locally behind a hook. Treat imported files as untrusted. Isolate Python in a disposable worker. Keep simulated data separate from study records.

## Runtime

The optional catch-all app/[[...path]]/page.tsx dispatches the documented routes. Topic 6.1 lives at /learn/6/1. The layout retains the shell and study context across navigation. The client waits for the browser snapshot before drawing personal information. The shell supports reduced motion. Presentation and numeric state are separate. The notebook renderer, editor, laboratories and 3D surface are deferred. Small SVG experiments use D3 scales and paths. The 3D experiment needs WebGL 2.

The context in components/store.tsx loads axiom.v1 and validates it with the schema from lib/model.ts. Add data fields there, to blank and to a migration before changing the snapshot format. Validation failure pauses persistence. Keep UI consumers on useStudy so that an asynchronous IndexedDB adapter or an authenticated sync implementation can later replace localStorage. Badge counts and progress derive from real attempts and reviews. The first activity uses vectors as a bridge from coordinates to models. The first configured user name is empty.

## Add a track, topic or chapter

1. Edit content/courses.json. Use an unused numeric string for course id, a name and a chapters array. A chapter has a name and topics. Each topic has id, name, and requires containing zero or more existing topic IDs. IDs must be stable across revisions. Use the pattern courseNumber.topicNumber, such as 6.35. Never renumber prior topics to insert a new topic.
2. Put preparation in requires, including cross-course dependencies. The graph derives downstream edges automatically. Use an empty array only for a genuine entry point. Mirror the new row in CURRICULUM.md and update count assertions in tests/content.test.ts.
3. The topic is now discoverable as planned. Keep it in that state until a full lesson is ready. Run npm test to catch cycles, missing edges and duplicate keys.

## Publish a lesson

In content/lessons.ts call the typed lesson helper in sequence order. Supply the topic ID, objective, plain-language motivation, KaTeX equation using the raw template tag, symbol definitions and derivation, two distinct worked examples, a misconception, recall question, takeaway, lab slug or empty string, and two independent generators. Lesson placement follows this array for the next link and the chapter sequence for the displayed lesson number. Provide a verified reading entry for the course in lib/model.ts. Review placement selection in components/Training.tsx when adding a track.

Each generator accepts every integer from 2 through 9 and returns a four-element tuple of prompt, finite numerical target, first hint and worked solution. The second hint combines the equation and takeaway. Avoid giving the final number in the first hint. The practice generator drives the input exploration. The test generator supplies the independent mastery question. Update the independent expected-answer list in tests/content.test.ts in the same lesson order. Provide separate worked examples rather than restating the generators. Preview the compact and wide layouts.

## Extend practice, projects or papers

- content/challenges.ts defines extra problems. Set a difficulty, linked topic, prompt, two hints and a solution. Use options and a zero-based answer for choice, fields and values for multi-part numerical answers or a coefficient vector in ascending degree for polynomial equivalence. Omit auto-graded targets for rubric prompts. lib/polynomial.ts restricts grammar, input length and degree. Do not evaluate user-supplied JavaScript.
- content/projects.ts describes Python tasks. Supply a lesson id, objective, milestones, starter, executable assertions and reference code. Exercise reference solutions and failure cases in the browser. Browser tests can be inspected or changed by the learner. Heavy training should use a separate local guide.
- For a paper verify the title, authors and permanent URL, add them to content/papers.json and use the same key in content/reading.ts. Include venue, subject, prerequisite, question, contribution, a limitation, a reproduction activity and a check question. Clearly distinguish reading suggestions from reported results.

## Add a simulation

1. Add the slug and title to labs in lib/model.ts. Define the numerical kernel in lib/math.ts with deterministic test cases in tests/math.test.ts. Include domain restrictions, failure modes and an analytically known answer.
2. Add the explanatory text to tips in components/Labs.tsx. Render a dedicated component in Laboratory before the general Graph case. Give it a reset key, labeled controls, keyboard alternatives for dragging and textual numeric readouts. Dispose of intervals and WebGL resources on unmount. Offload expensive loops to a worker.
3. Set the lab slug on relevant lessons. The index and related lesson links derive from these values. Update browser coverage for the additional route.

## Dependency choices

The lockfile pins tested versions. Postinstall builds a Python-only editor with esbuild and copies local Pyodide assets. The editor replaces its vendored DOMPurify with the patched package resolved by npm overrides. The Markdown pipeline shares the direct KaTeX version. Recheck these overrides and run the rendering and Python tests after any upgrade.
