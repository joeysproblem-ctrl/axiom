import { asset } from "@/lib/assets";
import { useState, useEffect, useRef } from "react";
import type * as monaco from "monaco-editor";
import { projects, type Project } from "@/content/projects";
import { useStudy } from "./store";
import { PageTitle, Topic, Action } from "./Learn";
function Editor({
  project,
  onPass,
}: {
  project: Project;
  onPass?: () => void;
}) {
  const { s, update } = useStudy(),
    [code, C] = useState(s.code[project.title] ?? project.starter),
    [loaded, L] = useState(false),
    [output, O] = useState(""),
    [busy, B] = useState(false);
  const div = useRef<HTMLDivElement>(null),
    worker = useRef<Worker | null>(null),
    timeout = useRef(0);
  function stop() {
    clearTimeout(timeout.current);
    worker.current?.terminate();
    worker.current = null;
    B(false);
  }
  useEffect(() => {
    const w = window as unknown as { monaco: typeof monaco };
    let disposed = false,
      editor: monaco.editor.IStandaloneCodeEditor | undefined;
    function load() {
      if (disposed || !div.current) return;
      editor = w.monaco.editor.create(div.current, {
        value: code,
        language: "python",
        theme: "vs-dark",
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 15,
        wordWrap: "on",
        scrollBeyondLastLine: false,
      });
      editor.onDidChangeModelContent(() => C(editor!.getValue()));
      L(true);
    }
    if (w.monaco) load();
    else {
      if (!document.querySelector('link[href$="/vs/editor.css"]')) {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = asset("/vs/editor.css");
        document.head.appendChild(css);
      }
      const script =
        document.querySelector('script[src$="/vs/editor.js"]') ||
        document.createElement("script");
      script.addEventListener("load", load, { once: true });
      if (!script.isConnected) {
        script.setAttribute("src", asset("/vs/editor.js"));
        document.head.appendChild(script);
      }
    }
    return () => {
      disposed = true;
      editor?.dispose();
      worker.current?.terminate();
      clearTimeout(timeout.current);
    };
  }, []);
  useEffect(() => {
    update((p) => ({ code: { ...p.code, [project.title]: code } }));
  }, [code]);
  function run(test: boolean) {
    stop();
    const workerRef = (worker.current = new Worker(asset("/python.js"), {
      type: "module",
    }));
    B(true);
    O("Loading Python and running…");
    timeout.current = window.setTimeout(() => {
      stop();
      O("Stopped after 15 seconds.");
    }, 15000);
    workerRef.onmessage = ({ data }) => {
      stop();
      O(
        data.text +
          (data.ok ? (test ? "\nAll tests passed." : "\nFinished.") : ""),
      );
      if (data.ok && test) {
        update((p) => ({
          projects: [...new Set([...p.projects, project.title])],
        }));
        onPass?.();
      }
    };
    workerRef.onerror = () => {
      stop();
      O("Python worker failed to load.");
    };
    workerRef.postMessage({ source: code, tests: test ? project.tests : "" });
  }
  return (
    <div className="flow">
      <div ref={div} style={{ height: loaded ? 280 : 1, overflow: "hidden" }} />
      {!loaded && (
        <textarea
          aria-label="Python code"
          value={code}
          onChange={(e) => C(e.target.value)}
        />
      )}
      <div className="row">
        <Action disabled={busy} onClick={() => run(false)}>
          Run Python
        </Action>
        <button className="secondary" disabled={busy} onClick={() => run(true)}>
          Run tests
        </button>
        {busy && (
          <button
            onClick={() => {
              stop();
              O("Stopped.");
            }}
          >
            Stop
          </button>
        )}
      </div>
      <pre role="status">
        {output || "Python · Standard library · 15 second limit"}
      </pre>
      <details>
        <summary>Test cases</summary>
        <pre>{project.tests}</pre>
      </details>
      <details>
        <summary>Reference implementation</summary>
        <pre>{project.solution}</pre>
      </details>
    </div>
  );
}
export function Projects({ daily }: { daily?: () => void }) {
  const [index, I] = useState(0),
    p = projects[index],
    { s } = useStudy();
  return (
    <>
      {!daily && (
        <PageTitle
          title="Python projects"
          sub="Code runs in a disposable browser worker. Run only code you trust."
        />
      )}
      <section className="panel flow">
        {!daily && (
          <select
            aria-label="Project"
            value={index}
            onChange={(e) => I(+e.target.value)}
          >
            {projects.map((item, i) => (
              <option key={i} value={i}>
                {item.title}
                {s.projects.includes(item.title) ? " ✓" : ""}
              </option>
            ))}
          </select>
        )}
        <h2>{p.title}</h2>
        <p>{p.objective}</p>
        <details>
          <summary>Preparation and milestones</summary>
          <Topic id={p.id} />
          {p.steps.map((step, i) => (
            <p key={i}>
              {i + 1}. {step}
            </p>
          ))}
          <p>
            Pass all tests, justify your edge cases and record the reasoning in
            your notebook.
          </p>
        </details>
        <Editor project={p} key={index} onPass={daily} />
      </section>
    </>
  );
}
