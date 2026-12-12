"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  MoveHorizontal,
  Pause,
  Play,
  X,
} from "lucide-react";
import { asset } from "@/lib/assets";
import type { Installation } from "./sculpture";
import { soundscape } from "./sound";

const github = "https://github.com/joeysproblem-ctrl";
const pieces = ["Liquid knot", "Phase shift", "Bloom"];
const projects = [
  {
    title: "Axiom",
    image: "/dream.webp",
    tag: "Interactive education",
    number: "01",
    description:
      "A mathematics and AI learning platform with a working Python editor and eight interactive labs.",
    story:
      "I built Axiom to revisit the math behind the models I work with. The idea is to move from intuition to an experiment in the same sitting. You can change the learning rate, watch a policy emerge in Gridworld, then write the update rule yourself.",
    detail:
      "The labs run in the browser. A separate worker runs Python, so a long computation can be stopped without interrupting the rest of the page.",
    tools: ["TypeScript", "Next.js", "D3", "Pyodide"],
    url: asset("/"),
    action: "Launch Axiom",
    url2: github + "/axiom",
    action2: "Code",
  },
  {
    title: "Pokémon Battle RL",
    image: "/portfolio/game.webp",
    number: "02",
    tag: "Reinforcement learning",
    description:
      "A research project exploring how an agent might learn when to attack and when to switch.",
    story:
      "I’m exploring a decision that comes up in turn-based battles. Should an agent maximize damage now, or switch to a better matchup for the next turn? This is a work in progress.",
    detail:
      "Here’s a two-turn example with made-up rewards. Attacking earns 6 points now. Switching earns 10 next turn. Change how much the agent values the future to see which choice wins.",
    tools: ["Agent design", "Reward modeling", "Strategy"],
  },
];

function RewardExample() {
  const [weight, setWeight] = useState(80);
  const next = weight / 10;
  return (
    <div className="reward-demo">
      <label htmlFor="weight">
        Weight on next turn <b>{weight}%</b>
      </label>
      <input
        type="range"
        id="weight"
        value={weight}
        onChange={(e) => setWeight(e.currentTarget.valueAsNumber)}
        min="0"
        max="100"
        step="5"
      />
      <div>
        Attack{" "}
        <span>
          <i style={{ width: "60%" }} />
        </span>
        6.0
      </div>
      <div>
        Switch{" "}
        <span>
          <i style={{ width: weight + "%" }} />
        </span>
        {next.toFixed(1)}
      </div>
      <output htmlFor="weight">
        {next === 6
          ? "Both choices tie."
          : next > 6
            ? "Switching has the higher value."
            : "Attacking has the higher value."}
      </output>
    </div>
  );
}

function GitHub() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="currentColor"
    >
      <path d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.24.78-.55v-2.2c-3.17.69-3.84-1.34-3.84-1.34-.52-1.33-1.27-1.68-1.27-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.03 1.75 2.69 1.25 3.34.95.11-.74.4-1.25.73-1.54-2.53-.29-5.19-1.27-5.19-5.65 0-1.24.44-2.27 1.18-3.07-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.17a10.94 10.94 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.73.11 3.02.74.8 1.18 1.83 1.18 3.07 0 4.39-2.67 5.35-5.21 5.64.41.35.78 1.05.78 2.12v3.2c0 .31.2.66.79.55A11.4 11.4 0 0 0 12 .9Z" />
    </svg>
  );
}

function Star({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={className}
      viewBox="0 0 52 52"
      fill="currentColor"
    >
      <path d="M26 0c3.9 19.8 6.2 22.1 26 26-19.8 3.9-22.1 6.2-26 26C22.1 32.2 19.8 29.9 0 26 19.8 22.1 22.1 19.8 26 0Z" />
    </svg>
  );
}

function Sound() {
  const player = useRef<ReturnType<typeof soundscape> | null>(null);
  const [on, set] = useState(false);
  useEffect(
    () => () => {
      player.current?.dispose();
    },
    [],
  );
  function toggle() {
    const music = (player.current ??= soundscape());
    music.play(!on);
    set(!on);
  }
  return (
    <button
      className={"ambience " + (on ? "playing" : "")}
      onClick={toggle}
      aria-pressed={on}
    >
      <span aria-hidden>
        {[7, 15, 23, 13, 19, 9, 5].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: -i * 0.24 + "s" }} />
        ))}
      </span>
      Sound {on ? "on" : "off"}
    </button>
  );
}

function Gallery() {
  const anchor = useRef<HTMLDivElement>(null);
  const install = useRef<Installation | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, pause] = useState(false);
  const [state, ready] = useState<"loading" | "live" | "static">("loading");
  const current = useRef(0),
    still = useRef(false);
  useEffect(() => {
    let disposed = false;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function setMotion() {
      still.current = preference.matches;
      pause(still.current);
      install.current?.freeze(still.current);
    }
    setMotion();
    preference.addEventListener("change", setMotion);
    function fallback() {
      if (!disposed) ready("static");
    }
    import("./sculpture")
      .then(async ({ createInstallation }) => {
        if (disposed || !anchor.current) return;
        const scene = await createInstallation(
          anchor.current,
          asset("/portfolio/dusk.webp"),
          fallback,
        );
        if (disposed) {
          scene.dispose();
          return;
        }
        install.current = scene;
        scene.select(current.current);
        scene.freeze(still.current);
        ready("live");
      })
      .catch(fallback);
    return () => {
      disposed = true;
      preference.removeEventListener("change", setMotion);
      install.current?.dispose();
      install.current = null;
    };
  }, []);
  function change(delta: number) {
    const n = (current.current + delta + pieces.length) % pieces.length;
    current.current = n;
    setIndex(n);
    install.current?.select(n);
  }
  return (
    <>
      <div
        className={"exhibit " + state}
        ref={anchor}
        aria-hidden={state !== "live"}
      >
        <img
          className="poster"
          alt=""
          src={asset("/portfolio/form" + index + ".webp")}
        />
      </div>
      <div className="hero-foot">
        <Sound />
        <a className="scroll-cue" href="#work" aria-label="Scroll to work">
          <span></span>Scroll
        </a>
        <div className="gallery-controls" aria-label="Sculpture controls">
          <span className="sr-only" aria-live="polite">
            {pieces[index]} · {index + 1} of {pieces.length}
          </span>
          <span className="counter" aria-hidden="true">
            0{index + 1}
            <span>
              <b style={{ width: (100 * (index + 1)) / 3 + "%" }} />
            </span>
            <em>03</em>
          </span>
          <button
            className="round"
            aria-label="Previous sculpture"
            onClick={() => change(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="round"
            aria-label="Next sculpture"
            onClick={() => change(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      {state === "live" && (
        <div className="art-tools">
          <span className="drag-hint">
            <MoveHorizontal size={17} /> Drag to rotate
          </span>
          <button
            className="art-pause"
            aria-label={paused ? "Play motion" : "Pause motion"}
            title={paused ? "Play motion" : "Pause motion"}
            onClick={() => {
              still.current = !paused;
              pause(!paused);
              install.current?.freeze(!paused);
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      )}
    </>
  );
}

export default function Portfolio() {
  const [open, menu] = useState(false),
    [selected, choose] = useState(0),
    [copied, copy] = useState(false);
  const project = projects[selected];
  const modal = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && open) {
        menu(false);
        toggle.current?.focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);
  return (
    <main className="folio">
      <a className="skip-hero" href="#work">
        Skip to projects
      </a>
      <section className="hero" id="home" aria-label="Introduction">
        <img
          className="vista"
          alt=""
          fetchPriority="high"
          src={asset("/portfolio/dusk.webp")}
        />
        <div className="haze" />
        <header className="mast">
          <a
            className="wordmark"
            aria-label="JIL · Joes in Love"
            title="JIL — Joes in Love"
            href="#home"
          >
            <img
              alt="JIL"
              width="73"
              height="39"
              src={asset("/portfolio/jil.svg")}
            />
          </a>
          <nav
            className={open ? "show" : ""}
            id="navigation"
            onClick={() => menu(false)}
          >
            <a className="active" href="#home">
              Home
            </a>
            <a href="#work">Work</a>
            <a href="#about">About</a>
          </nav>
          <a
            className="contact-button"
            href="#contact"
            onClick={() => menu(false)}
          >
            Get in touch <ArrowUpRight size={18} />
          </a>
          <button
            className="menu-icon"
            aria-expanded={open}
            aria-controls="navigation"
            aria-label="Menu"
            ref={toggle}
            onClick={() => menu(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </header>
        <Gallery />
        <div className="intro">
          <div className="kicker">
            <span className="signal" />
            AI Engineer
          </div>
          <h1>
            Joey
            <Star />
          </h1>
          <p>
            I build AI agents and interactive tools for exploring how machines
            learn.
          </p>
          <div className="calls">
            <a className="pill" href="#work">
              View my work <ArrowDown size={19} />
            </a>
            <a className="git" href={github} target="_blank" rel="noreferrer">
              <GitHub />
              GitHub <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>
      <section className="section work" id="work">
        <div className="section-head">
          <h2>
            Selected work
            <Star />
          </h2>
          <span className="kicker">01 — 02</span>
        </div>
        <div className="projects">
          {projects.map((p, i) => (
            <button
              key={p.title}
              className="project"
              onClick={() => {
                choose(i);
                modal.current?.showModal();
                modal.current?.scrollTo(0, 0);
              }}
              aria-haspopup="dialog"
            >
              <span className="picture">
                <img src={asset(p.image)} loading="lazy" alt="" />
                {i === 0 && <span className="axiom-logo">Axiom</span>}
              </span>
              <span className="kicker">
                {p.number} &nbsp;/&nbsp; {p.tag}
              </span>
              <span className="project-name">
                {p.title}
                <ArrowUpRight />
              </span>
              <span className="description">{p.description}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="section about" id="about">
        <div className="kicker">
          <Star />
          About me
        </div>
        <div>
          <h2>
            I’m Joey, the engineer behind <span>JIL.</span>
          </h2>
          <p>
            JIL stands for Joes in Love. I’m an AI engineer. I studied data
            science with a minor in mathematics, then pursued graduate studies
            in computer science.
          </p>
          <p>
            I like to take a question I can’t quite answer on paper and build
            something I can play with. What happens when a learning agent takes
            a risk? What does a matrix do to space? Those questions led to the
            experiments here.
          </p>
          <p className="behind">
            I made the three sculptures on this site with Three.js.{" "}
            <a href="#home">
              Explore the gallery <ArrowUp size={16} />
            </a>
          </p>
        </div>
      </section>
      <footer
        id="contact"
        className="section contact"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #080912 0%, #06051470 60%, #060514ce),url(" +
            asset("/portfolio/dusk.webp") +
            ")",
        }}
      >
        <h2>
          Let’s connect
          <Star />
        </h2>
        <div className="calls">
          <a className="pill" href={github} target="_blank" rel="noreferrer">
            <GitHub />
            Find me on GitHub <ArrowUpRight size={19} />
          </a>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(github);
                copy(true);
                window.setTimeout(() => copy(false), 2400);
              } catch {
                window.prompt("Copy profile link", github);
              }
            }}
            className="git"
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            <span aria-live="polite">
              {copied ? "Copied" : "Copy profile link"}
            </span>
          </button>
        </div>
        <div className="end">
          <span>© Joey · JIL</span>
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
      <dialog
        aria-labelledby="project-title"
        ref={modal}
        onClick={(e) => {
          if (e.target === modal.current) modal.current?.close();
        }}
      >
        <div className="case">
          <div className="close-wrap">
            <button
              autoFocus
              className="round close"
              aria-label="Close project"
              onClick={() => modal.current?.close()}
            >
              <X />
            </button>
          </div>
          <img src={asset(project.image)} loading="lazy" alt="" />
          <div className="casebody">
            <div className="kicker">{project.tag}</div>
            <h2 id="project-title">{project.title}</h2>
            <p>{project.story}</p>
            <p>{project.detail}</p>
            {!project.url && <RewardExample />}
            <div className="tags">
              {project.tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            {project.url && (
              <div className="calls">
                <a
                  className="pill"
                  target="_blank"
                  rel="noreferrer"
                  href={project.url}
                >
                  {project.action}
                  <ArrowUpRight size={19} />
                </a>
                <a
                  className="git"
                  target="_blank"
                  rel="noreferrer"
                  href={project.url2}
                >
                  <GitHub />
                  {project.action2}
                </a>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </main>
  );
}
