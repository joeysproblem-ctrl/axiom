import { cpSync } from "node:fs";
import { build } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
cpSync("node_modules/pyodide", "public/pyodide", {
  recursive: true,
  filter: (p) => !p.endsWith(".map"),
});
// Build only the editor and Python language. Supply the maintained sanitizer package
// in place of the older vendored snapshot in the editor distribution.
const options = {
  bundle: true,
  minify: true,
  loader: { ".ttf": "file" },
  plugins: [
    {
      name: "sanitizer",
      setup(build) {
        build.onResolve({ filter: /dompurify\/dompurify\.js$/ }, () => ({
          path: require.resolve("dompurify"),
        }));
      },
    },
  ],
};
await build({
  ...options,
  entryPoints: ["node_modules/monaco-editor/esm/vs/editor/editor.worker.js"],
  outfile: "public/vs/worker.js",
});
await build({
  ...options,
  stdin: {
    contents: `
import * as monaco from 'monaco-editor/editor/editor.api.js'
import {conf,language} from 'monaco-editor/languages/definitions/python/python.js'
const workerURL = new URL('worker.js',document.currentScript.src)
self.MonacoEnvironment={getWorker:()=>new Worker(workerURL)}
monaco.languages.register({id:'python'})
monaco.languages.setLanguageConfiguration('python',conf)
monaco.languages.setMonarchTokensProvider('python',language)
window.monaco=monaco
`,
    resolveDir: process.cwd(),
  },
  outfile: "public/vs/editor.js",
});
