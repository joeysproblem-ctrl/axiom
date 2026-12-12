import { useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  FolderHeart,
  GraduationCap,
  Mail,
  FileText,
  Orbit,
  Sparkles,
  CodeXml,
} from "lucide-react";
import { asset } from "@/lib/assets";
import { github, type Place } from "./places";
import { Club } from "./Club";
import { joey, education, resume } from "./joeyProfile";

const sections = [
  ["Projects", FolderHeart],
  ["Résumé", FileText],
  ["Education", GraduationCap],
  ["Research Interests", Orbit],
  ["Future Ambitions", Sparkles],
  ["Technical Skills", CodeXml],
] as const;
type Section = (typeof sections)[number][0];

export function JoeyOS({
  visit,
  inbox,
  fold,
}: {
  visit: (id: Place) => void;
  inbox: () => void;
  fold: () => void;
}) {
  const [section, select] = useState<Section>("Projects");
  return (
    <div className="joey-system">
      <div className="os-bar">
        <span>♥ Joey · {joey.role}</span>
        <button onClick={inbox}>
          <Mail size={16} /> Inbox ♥
        </button>
      </div>
      <div className="os-tabs" role="group" aria-label="Joey.OS folders">
        {sections.map(([name, Icon]) => (
          <button
            key={name}
            aria-pressed={section === name}
            aria-controls="os-file"
            onClick={() => select(name)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </div>
      <section id="os-file" aria-label={section} aria-live="polite">
        {section === "Projects" ? (
          <>
            <div className="joey-projects">
              {joey.projects.map(({ name, detail, image, destination }) => {
                const contents = (
                  <>
                    <img alt="" src={asset(image)} />
                    <span>
                      <b>{name}</b>
                      {detail}
                    </span>
                  </>
                );
                return destination === "studio" ? (
                  <a key={name} href={asset("/portfolio/studio/")}>
                    {contents}
                    <ArrowUpRight />
                  </a>
                ) : (
                  <button key={name} onClick={() => visit(destination)}>
                    {contents}
                    <ChevronRight />
                  </button>
                );
              })}
            </div>
            <Club />
          </>
        ) : (
          <div key={section} className="os-paper">
            {section === "Résumé" && (
              <>
                <h2>Joey · {joey.role}</h2>
                <p>
                  I build AI systems, interactive software and mathematical
                  experiences. You’re driving around in one of them.
                </p>
                <a
                  className="j-action"
                  download="Joey-JIL-resume.txt"
                  href={
                    "data:text/plain;charset=utf-8," +
                    encodeURIComponent(resume)
                  }
                >
                  <Download size={17} /> Save résumé
                </a>
                <h3>Education</h3>
                {education.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <h3>What I work with</h3>
                <p>{joey.skills.map((s) => s.tools).join(" · ")}</p>
                <h3>What’s next</h3>
                <p>{joey.ambition}</p>
                <a
                  className="os-github"
                  href={github}
                  target="_blank"
                  rel="noreferrer"
                >
                  Find me on GitHub <ArrowUpRight size={16} />
                </a>
              </>
            )}
            {section === "Education" &&
              joey.education.map(({ school }, i) => (
                <article key={school}>
                  <small>
                    {i === 0 ? "01 / Where I started" : "02 / In progress"}
                  </small>
                  <h3>{school}</h3>
                  <p>{education[i]}</p>
                </article>
              ))}
            {section === "Research Interests" && (
              <>
                <h2>Computational origami</h2>
                <p>{joey.question}</p>
                <h3>Geometric learning</h3>
                <p>
                  I’m curious whether a model could learn which crease patterns
                  lead to similar shapes, even when the flat drawings look
                  completely different.
                </p>
                <h3>Adaptive design</h3>
                <p>
                  Imagine paper petals that open just enough to catch the
                  changing light. How could a system learn when to fold?
                </p>
                <button className="j-action" onClick={fold}>
                  Try the Origami Lab <ChevronRight size={16} />
                </button>
              </>
            )}
            {section === "Future Ambitions" && (
              <>
                <h2>Someday, a PhD</h2>
                <p>{joey.ambition}</p>
                <p>
                  I want a question strange enough that I’ll still be excited to
                  work on it years later.
                </p>
                <h3>One idea for a first experiment</h3>
                <p>
                  Fold the same model a hundred times. Measure where each one
                  ends up a little different. Could statistics help me design a
                  pattern that still works when my hands get tired?
                </p>
              </>
            )}
            {section === "Technical Skills" &&
              joey.skills.map((s) => (
                <article key={s.name}>
                  <h3>{s.name}</h3>
                  <strong>{s.tools}</strong>
                  <p>{s.use}</p>
                </article>
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
