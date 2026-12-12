self.onmessage = async ({ data }) => {
  try {
    const { loadPyodide } = await import("./pyodide/pyodide.mjs");
    const py = await loadPyodide({
      indexURL: new URL("./pyodide/", self.location.href).href,
    });
    py.runPython("import io,sys\nsys.stdout=io.StringIO()");
    await py.runPythonAsync(data.source);
    const out = py.runPython("sys.stdout.getvalue()[:10000]");
    if (data.tests) await py.runPythonAsync(data.tests);
    self.postMessage({ ok: true, text: out });
  } catch (e) {
    self.postMessage({ ok: false, text: String(e).slice(-1800) });
  }
};
