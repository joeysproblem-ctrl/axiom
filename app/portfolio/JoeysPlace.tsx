import { useEffect, useRef, useState, type RefObject } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Map as TownMap,
  X,
  Check,
  Play,
  Moon,
  Sun,
  Heart,
  Pause,
} from "lucide-react";
import { asset } from "@/lib/assets";
import { github, type Place } from "./places";
import { notes, solves, type RoomPage } from "./room";
import type { Drive } from "./drive/engine";
import { Sticker } from "./Sticker";
import { Club } from "./Club";
import { Hanukkah } from "./Festival";
import "./bedroom.css";

const pages = {
  story: "Story",
  pc: "My PC",
  album: "Album",
  music: "Stereo",
  phone: "Contact",
};
const icons = Object.keys(pages) as RoomPage[];
type Page = RoomPage | "envelopes" | number;
type Props = {
  drive: RefObject<Drive | null>;
  live: boolean;
  visit: (id: Place | "map" | null) => void;
  found: number[];
  collect: (index: number) => void;
};
const album = [
  {
    image: "boulevard.jpg",
    title: "Sunset Boulevard",
    text: "My commute to the gym is about three seconds.",
  },
  {
    icon: "paper",
    title: "Origami",
    text: "Cranes, roses and hearts. One square of paper, three ways to say I love you.",
  },
  {
    icon: "cartwheel",
    title: "Cartwheels",
    text: "A quick way to see the world from a different angle.",
  },
  {
    icon: "trophy",
    title: "Winning",
    text: "An important hobby. Very serious about this one.",
  },
  {
    image: "room-desk.jpg",
    title: "My little lab",
    text: "This is where the math turns into something you can play with.",
  },
  {
    image: "joey.jpg",
    title: "3D Studio",
    text: "One of my Three.js sculptures, out by the lake.",
  },
] as const;
function Album() {
  const [idx, show] = useState(0);
  const item = album[idx];
  return (
    <div className="joey-album">
      <div className="snap-print">
        {"image" in item ? (
          <img alt={item.title} src={asset("/portfolio/" + item.image)} />
        ) : (
          <div className={"snapshot art-" + item.icon}>
            <Sticker type={item.icon} />
          </div>
        )}
        <h2>{item.title}</h2>
      </div>
      <p>{item.text}</p>
      <div className="flip-photo">
        <button
          className="candy"
          aria-label="Previous postcard"
          onClick={() => show((idx + album.length - 1) % album.length)}
        >
          <ChevronLeft />
        </button>
        <strong aria-live="polite">
          {idx + 1} / {album.length}
        </strong>
        <button
          className="candy"
          aria-label="Next postcard"
          onClick={() => show((idx + 1) % album.length)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}

const resume = `Joey | Joes in Love
AI engineer
${github}

Interested in building AI products and machine learning research.

Education
Data science with a minor in mathematics
Graduate studies in computer science

Selected work
Axiom | Interactive math labs and a browser-based Python workspace
Battle Lab | Reinforcement learning experiment in progress
JIL | A drivable Three.js portfolio with mini-games

Skills
Python, JavaScript, TypeScript, React, Three.js, data science and mathematics
`;

function Computer({
  visit,
  go,
}: Pick<Props, "visit"> & { go: (p: Page) => void }) {
  const [cv, select] = useState(false);
  return (
    <>
      <div className="os-tabs">
        <button aria-pressed={!cv} onClick={() => select(false)}>
          Projects
        </button>
        <button aria-pressed={cv} onClick={() => select(true)}>
          Résumé
        </button>
        <button onClick={() => go("envelopes")}>Inbox ♥</button>
      </div>
      {cv ? (
        <div className="resume">
          <h2>Joey · AI engineer</h2>
          <p>
            I studied data science with a minor in mathematics, then pursued
            graduate studies in computer science.
          </p>
          <h3>What I work with</h3>
          <p>
            Python, JavaScript, TypeScript, React, Three.js and the math behind
            machine learning.
          </p>
          <h3>What’s next</h3>
          <p>
            I’d love to build AI products or work on machine learning research.
          </p>
          <a
            className="j-action"
            download="Joey-JIL-resume.txt"
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(resume)}
          >
            <Download size={17} /> Save résumé
          </a>
        </div>
      ) : (
        <>
          <div className="joey-projects">
            <button onClick={() => visit("axiom")}>
              <img alt="" src={asset("/dream.webp")} />
              <span>
                <b>Axiom</b>Interactive math and AI labs
              </span>
              <ChevronRight />
            </button>
            <button onClick={() => visit("battle")}>
              <img alt="" src={asset("/portfolio/game.webp")} />
              <span>
                <b>Battle Lab</b>Reinforcement learning experiments
              </span>
              <ChevronRight />
            </button>
            <a href={asset("/portfolio/studio/")}>
              <img alt="" src={asset("/portfolio/joey.jpg")} />
              <span>
                <b>3D Studio</b>Three interactive sculptures
              </span>
              <ArrowUpRight />
            </a>
          </div>
          <Club />
        </>
      )}
    </>
  );
}

// An original eight-bar loop. The external track has a separate link.
function playLoop() {
  const audio = new AudioContext();
  const notes = [
    60, 64, 67, 71, 69, 67, 64, 62, 57, 60, 64, 72, 71, 67, 64, 60, 53, 57, 60,
    67, 69, 72, 76, 72, 55, 59, 62, 69, 67, 64, 62, 59,
  ];
  let beat = 0,
    next = audio.currentTime + 0.03;
  function schedule() {
    while (next < audio.currentTime + 0.32) {
      for (const bass of [true, false]) {
        if (bass && beat % 4) continue;
        const voice = audio.createOscillator(),
          level = audio.createGain();
        const n = bass ? notes[beat - (beat % 8)] - 12 : notes[beat] + 12;
        voice.frequency.value = 440 * 2 ** ((n - 69) / 12);
        voice.type = bass ? "triangle" : "sine";
        level.gain.setValueAtTime(0, next);
        level.gain.linearRampToValueAtTime(bass ? 0.106 : 0.071, next + 0.015);
        level.gain.exponentialRampToValueAtTime(
          0.0001,
          next + (bass ? 1.27 : 0.71),
        );
        voice.connect(level).connect(audio.destination);
        voice.start(next);
        voice.stop(next + 1.28);
      }
      next += 0.34;
      beat = (beat + 1) % notes.length;
    }
  }
  schedule();
  const timer = window.setInterval(schedule, 130);
  const pause = () => {
    if (document.hidden) void audio.suspend();
    else void audio.resume();
  };
  document.addEventListener("visibilitychange", pause);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", pause);
    void audio.close();
  };
}

function Stereo() {
  const stop = useRef<(() => void) | null>(null);
  const [playing, play] = useState(false);
  useEffect(
    () => () => {
      stop.current?.();
    },
    [],
  );
  return (
    <>
      <div className={"cassette" + (playing ? " spinning" : "")}>
        <Sticker type="music" />
        <div>
          <small>On Joey’s playlist</small>
          <h2>TATI</h2>
          <p>6ix9ine feat. DJ SPINKING</p>
        </div>
      </div>
      <a
        className="j-action"
        href="https://open.spotify.com/search/TATI%206ix9ine%20DJ%20SPINKING"
        target="_blank"
        rel="noreferrer"
      >
        Find TATI on Spotify <ArrowUpRight size={18} />
      </a>
      <div className="joey-demo">
        <div>
          <small>JIL original</small>
          <h3>Bedroom Sunset</h3>
        </div>
        <button
          className="candy"
          aria-label={playing ? "Pause Bedroom Sunset" : "Play Bedroom Sunset"}
          onClick={() => {
            if (playing) {
              stop.current?.();
              stop.current = null;
            } else stop.current = playLoop();
            play(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
    </>
  );
}

function Profile({
  page,
  visit,
  go,
}: {
  page: RoomPage;
  visit: Props["visit"];
  go: (p: Page) => void;
}) {
  switch (page) {
    case "pc":
      return <Computer visit={visit} go={go} />;
    case "album":
      return <Album />;
    case "music":
      return <Stereo />;
    case "phone":
      return (
        <>
          <div className="joey-message">Hey Joey! Let’s talk about AI.</div>
          <p>
            I’d love to hear about AI products you’re building and machine
            learning research you’re excited about.
          </p>
          <a
            className="j-action"
            target="_blank"
            rel="noreferrer"
            href={github}
          >
            Find me on GitHub <ArrowUpRight />
          </a>
          <p className="joey-handle">@joeysproblem-ctrl</p>
        </>
      );
    case "story":
      return (
        <>
          <p>
            I’m the AI engineer behind JIL. It stands for Joes in Love, because
            I fall in love with whatever I’m building.
          </p>
          <p>
            Sometimes I’ll start with a math question and end up building a
            whole lab so I can play with the answer. Sometimes I’ll put the lab
            down the street from an arcade and give you a pink car.
          </p>
          <p>
            Off the clock, I fold origami, do cartwheels and practice my third
            hobby, winning.
          </p>
          <div className="story-links">
            <button className="j-action" onClick={() => go("pc")}>
              My work <ChevronRight size={17} />
            </button>
            <button className="j-action" onClick={() => go("album")}>
              Flip through my album
            </button>
          </div>
        </>
      );
  }
}
const titles = {
  story: "Hey, I’m Joey.",
  pc: "Joey.OS",
  album: "Scrapbook",
  music: "The stereo",
  phone: "Get in touch",
  envelopes: "Joey.OS · Inbox",
};

function Inbox({
  found,
  read,
  restart,
}: {
  found: number[];
  read: (i: number) => void;
  restart: () => void;
}) {
  const [wrong, setWrong] = useState(false);
  const [hint, reveal] = useState(false);
  const next = notes.findIndex((_, i) => !found.includes(i));
  const clue = notes[next];
  return (
    <>
      {clue ? (
        <form
          key={next}
          className="dream-terminal"
          onSubmit={(e) => {
            e.preventDefault();
            const field = e.currentTarget.elements.namedItem(
              "answer",
            ) as HTMLInputElement;
            if (solves(next, field.value)) {
              read(next);
            } else {
              setWrong(true);
              field.focus();
              field.select();
            }
          }}
        >
          <div className="terminal-bar">
            <span /> <span />
            <span /> <strong>Mail · {next + 1} / 3</strong>
          </div>
          <div className="terminal-body">
            <p>{clue.riddle}</p>
            <label htmlFor="dream-word">Secret word</label>
            <div className="dream-input">
              <input
                name="answer"
                id="dream-word"
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="none"
                maxLength={45}
                required
                onChange={() => setWrong(false)}
              />
              <button>Unlock</button>
            </div>
            {wrong && (
              <div className="wrong-answer" role="status">
                Still sealed. Try another word.
              </div>
            )}
            <button
              type="button"
              aria-expanded={hint}
              className="tip-toggle"
              onClick={() => reveal(!hint)}
            >
              {hint ? "Hide hint" : "Need a hint?"}
            </button>
            {hint && <div className="word-hint">{clue.hint}</div>}
          </div>
        </form>
      ) : (
        <button className="play-hunt" onClick={restart}>
          Replay riddles
        </button>
      )}
      {next !== -1 && (
        <p className="inbox-tip">
          Open all three love letters to unlock a winged heart for your car.
        </p>
      )}
      {found.length > 0 && (
        <div className="letter-list">
          {found.map((i) => (
            <button key={i} onClick={() => read(i)}>
              <span>
                <Check />
              </span>
              <div>
                <b>{notes[i].title}</b>Read again
              </div>
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export function JoeysPlace({ drive, live, visit, found, collect }: Props) {
  const [page, go] = useState<Page | null>(null),
    [view, point] = useState(1);
  const pane = useRef<HTMLDialogElement>(null);
  const room = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [night, dim] = useState(false);
  const [roof, enterRoof] = useState(false);
  const [lights, setLights] = useState(0);
  const doorway = useRef<HTMLButtonElement>(null);
  function returnInside() {
    enterRoof(false);
    requestAnimationFrame(() =>
      doorway.current?.focus({ preventScroll: true }),
    );
  }
  const [wave, waveToBear] = useState(0);
  const [replay, repeat] = useState<number[] | null>(null);
  const progress = replay ?? found;
  const done = progress.length === notes.length;
  useEffect(() => {
    drive.current?.lights(night);
  }, [night, drive, live]);
  function greet() {
    drive.current?.wave();
    waveToBear((k) => k + 1);
  }
  const backdrop = night ? "/portfolio/sleep-" : "/portfolio/room-";
  useEffect(() => {
    if (!live) return;
    const engine = drive.current;
    engine?.roomMarkers(
      Array.from(
        room.current!.querySelectorAll<HTMLButtonElement>(".room-prop"),
      ),
    );
    return () => engine?.roomMarkers([]);
  }, [drive, live]);
  useEffect(() => {
    drive.current?.panRoom(view - 1);
  }, [view, drive, live]);
  useEffect(() => {
    if (page !== null) {
      pane.current?.showModal();
      pane.current?.scrollTo(0, 0);
    } else pane.current?.close();
  }, [page]);
  function step(direction: number) {
    point((v) => (v + direction + 3) % 3);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (page !== null || e.repeat) return;
      if (roof) {
        if (e.code === "Escape") returnInside();
        return;
      }
      if (e.code === "Escape") visit(null);
      if (e.code === "ArrowRight") step(1);
      if (e.code === "ArrowLeft") step(-1);
      if (e.code === "KeyM") visit("map");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [page, visit, roof]);
  function read(i: number) {
    if (replay) {
      if (!replay.includes(i)) repeat([...replay, i]);
    } else collect(i);
    go(i);
  }
  return (
    <section
      ref={room}
      className={
        "joey-room" +
        (roof ? " on-roof" : "") +
        (night ? " midnight" : "") +
        (live ? " live-room" : " still-room")
      }
      aria-label="Joey’s Place"
      data-view={view}
    >
      {roof && (
        <Hanukkah
          drive={drive}
          live={live}
          count={lights}
          setCount={setLights}
          back={returnInside}
        />
      )}
      {!live && !roof && (
        <picture className="room-still">
          <source
            media="(max-aspect-ratio: 4/5)"
            srcSet={asset(backdrop + ["pc", "phone", "bed"][view] + ".jpg")}
          />
          <img
            alt=""
            src={asset(backdrop + ["desk", "wall", "teddy"][view] + ".jpg")}
          />
        </picture>
      )}
      <div
        className="room-stage"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          start.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary || !start.current) return;
          const dx = e.clientX - start.current.x,
            dy = e.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy))
            step(dx < 0 ? 1 : -1);
          else if (Math.hypot(dx, dy) < 10) {
            const pick = drive.current?.roomTarget(
              e.clientX / innerWidth,
              e.clientY / innerHeight,
            );
            if (pick) go(pick);
          }
        }}
      />
      <header className="room-header">
        <div>
          <button
            className="candy"
            aria-label="Town map"
            onClick={() => visit("map")}
          >
            <TownMap />
          </button>
          <button
            className="candy"
            aria-label={night ? "Return to sunset" : "Switch to night"}
            onClick={() => dim(!night)}
          >
            {night ? <Sun /> : <Moon />}
          </button>
        </div>
        <h1>Joey’s Place</h1>
        <div>
          <button
            className="candy mail-count"
            aria-label={"Love letters, " + progress.length + " of 3"}
            onClick={() => go("envelopes")}
          >
            <Sticker type={done ? "wings" : "letter"} />
            {progress.length}/3
          </button>
          <button
            className="candy"
            aria-label="Leave Joey’s Place"
            onClick={() => visit(null)}
          >
            <X />
          </button>
        </div>
      </header>
      <div className="room-items">
        <button
          className="room-prop bedside-lamp"
          aria-label="Tap the bedside lamp"
          aria-pressed={night}
          onClick={() => dim(!night)}
          hidden={!live && view !== 1}
        />
        <button
          className="room-prop little-bear"
          aria-label="Wave to the bear"
          onClick={greet}
          hidden={!live && view !== 2}
        >
          {wave > 0 && (
            <span
              key={wave}
              className="bear-love"
              onAnimationEnd={() => waveToBear(0)}
            >
              <Heart fill="currentColor" />
              <Heart fill="currentColor" />
              <Heart fill="currentColor" />
            </span>
          )}
        </button>
        <button
          ref={doorway}
          className="room-prop sky-door"
          aria-label="Enter the Hanukkah rooftop"
          title="Hanukkah rooftop"
          hidden={!live && view !== 1}
          onClick={() => enterRoof(true)}
        />
        <button
          className="candy room-left"
          aria-label="Look left"
          onClick={() => step(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="candy room-right"
          aria-label="Look right"
          onClick={() => step(1)}
        >
          <ChevronRight />
        </button>
        <footer>
          <button className="letter-hint" onClick={() => go("envelopes")}>
            {done ? "Winged heart unlocked" : "Solve three riddles"}{" "}
            <ChevronRight size={16} />
          </button>
          <nav aria-label="Explore Joey’s Place">
            {icons.map((k) => (
              <button key={k} onClick={() => go(k)}>
                <Sticker type={k} />
                {pages[k]}
              </button>
            ))}
          </nav>
        </footer>
      </div>
      <dialog
        className="town-dialog keepsake"
        ref={pane}
        onCancel={(e) => {
          e.preventDefault();
          go(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) go(null);
        }}
        aria-labelledby="keepsake-heading"
      >
        {page !== null && (
          <div className="sheet" key={page}>
            <div className="sheet-nav">
              <button onClick={() => go(null)}>
                <ChevronLeft size={18} /> Back to room
              </button>
              <button aria-label="Close" onClick={() => go(null)}>
                <X size={19} />
              </button>
            </div>
            <div className="keepsake-heading">
              <Sticker
                type={
                  page === "envelopes" || typeof page === "number"
                    ? "letter"
                    : page
                }
              />
              <h1 id="keepsake-heading">
                {typeof page === "number" ? notes[page].title : titles[page]}
              </h1>
            </div>
            {typeof page === "number" ? (
              <>
                <p className="joey-note">{notes[page].message}</p>
                <strong className="love-joey">Love, Joey ♥</strong>
                {!done && (
                  <button className="j-action" onClick={() => go("envelopes")}>
                    Next riddle · {progress.length}/3 solved
                  </button>
                )}
              </>
            ) : page === "envelopes" ? (
              <Inbox found={progress} read={read} restart={() => repeat([])} />
            ) : (
              <Profile page={page} go={go} visit={visit} />
            )}
            {(page === "envelopes" || typeof page === "number") && done && (
              <div className="wing-prize">
                <Sticker type="wings" />
                <div>
                  <h3>Winged heart unlocked!</h3>
                  <p>Change it in the heart garage.</p>
                  {typeof page === "number" && (
                    <button
                      className="play-hunt"
                      onClick={() => go("envelopes")}
                    >
                      Read all letters
                    </button>
                  )}
                </div>
                <button className="j-action" onClick={() => visit(null)}>
                  Back to the car
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
