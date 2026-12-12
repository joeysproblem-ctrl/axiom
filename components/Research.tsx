import { papers } from "@/content/reading";
import { PageTitle, Topic } from "./Learn";
import { useState } from "react";
export function Research() {
  const [group, G] = useState("");
  return (
    <div className="reader">
      <PageTitle
        title="Research library"
        sub="Foundational papers with reading guides and small reproduction exercises."
      />
      <div className="panel flow">
        <select
          aria-label="Research topic"
          value={group}
          onChange={(e) => G(e.target.value)}
        >
          <option value="">All topics</option>
          {[...new Set(papers.map((p) => p.topic))].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {papers
          .filter((p) => !group || p.topic === group)
          .map((p) => (
            <details key={p.title}>
              <summary>
                {p.title} · {p.venue}
              </summary>
              <div className="flow">
                <small>{p.authors}</small>
                <a href={p.url} target="_blank" rel="noreferrer">
                  Original paper ↗
                </a>
                <p>Suggested preparation</p>
                <Topic id={p.requires} />
                <h3>{p.question}</h3>
                <p>{p.result}</p>
                <span className="eyebrow">Axiom reading notes</span>
                <p>{p.limitation}</p>
                <p>{p.exercise}</p>
                <b>{p.check}</b>
              </div>
            </details>
          ))}
      </div>
    </div>
  );
}
