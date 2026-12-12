"use client";
export default function Failure({ reset }: { reset: () => void }) {
  return (
    <div className="panel flow">
      <h2>This page could not load</h2>
      <p>Try opening the page again. Saved progress is kept on this device.</p>
      <button className="primary" onClick={reset}>
        Retry
      </button>
      <a href={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/"}>Return home</a>
    </div>
  );
}
