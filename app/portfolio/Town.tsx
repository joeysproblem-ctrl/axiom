"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  AudioLines,
  Bot,
  Camera,
  CircleHelp,
  Disc3,
  Orbit,
  Dumbbell,
  FlaskConical,
  Gamepad2,
  Heart,
  House,
  Map as MapIcon,
  MoonStar,
  Navigation,
  Palette,
  RotateCcw,
  Telescope,
  VolumeX,
  Waves,
  X,
  ChevronRight,
} from "lucide-react";
import { asset } from "@/lib/assets";
import { stops, hearts, byId, spawn, type Place } from "./places";
import type { Drive, Dashboard } from "./drive/engine";
import { soundscape } from "./sound";
import { Club, Portrait } from "./Club";
import { Bowling } from "./Bowling";
import { history, standings, type Rival } from "./rivalry";
import { PoolRace } from "./PoolRace";
import { Story } from "./Destinations";
import Arcade from "./Arcade";
import { JoeysPlace } from "./JoeysPlace";
import { notes, letterKey, readLetters, wingKey } from "./room";
import { Sticker } from "./Sticker";

type Sheet = Place | "map" | "help" | "garage" | null;
const Cartwheel = dynamic(() => import("./cartwheel/Cartwheel"), {
  loading: () => (
    <div role="status" className="jil-toast">
      Unrolling the mats…
    </div>
  ),
});
const Gym = dynamic(() => import("./gym/Gym"), {
  loading: () => (
    <div role="status" className="jil-toast">
      Opening the gym…
    </div>
  ),
});
const Laboratory = dynamic(() => import("./lab/Laboratory"), {
  loading: () => (
    <div role="status" className="jil-toast">
      Opening the lab…
    </div>
  ),
});
const icons = {
  cartwheel: Orbit,
  intelligence: Bot,
  joey: House,
  axiom: Telescope,
  battle: FlaskConical,
  arcade: Gamepad2,
  gym: Dumbbell,
  pool: Waves,
  bowling: Disc3,
};
function hasLabStar() {
  try {
    return localStorage.getItem("jil.intelligence.v1.trophy") === "1";
  } catch {
    return false;
  }
}
const cameras = ["Boulevard", "Overhead", "Close-up"];
const driving: Record<string, string> = {
  KeyW: "gas",
  ArrowUp: "gas",
  KeyS: "reverse",
  ArrowDown: "reverse",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  Space: "brake",
};
const prize = "jil.sunset-hearts.v1";
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function Radar({
  p,
  found,
  large = false,
}: {
  p: Dashboard;
  found: number[];
  large?: boolean;
}) {
  return (
    <svg className="radar" viewBox="-43 -49 86 98" aria-hidden="true">
      <rect
        x="-50"
        y="-65"
        width="100"
        height="130"
        fill="var(--lagoon, #7bdadb)"
      />
      <rect
        x="-36"
        y="-45"
        width="72"
        height="90"
        rx="8"
        fill="#ffebd6"
        stroke="#fffadc"
        strokeWidth="1.6"
      />
      {[-1, 1].map((side) => (
        <g key={side}>
          <path
            d={
              "M" +
              side * 28 +
              " -37v75H0M" +
              side * 28 +
              " -37H0M0 -11.5H" +
              side * 28 +
              "M0 13H" +
              side * 28
            }
            fill="none"
            stroke="#a391bc"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </g>
      ))}
      <path d="M0 -40V41" stroke="#a391bc" strokeWidth="8" />
      {large && (
        <path
          d="M0 -41V41 M-28 -37H28V38H-28Z M-28 -11.5H28 M-28 13H28"
          fill="none"
          stroke="#fff4ce"
          strokeWidth=".55"
          strokeDasharray="1.6 1.9"
        />
      )}
      {stops.map((s, i) => (
        <g
          key={s.id}
          transform={
            "translate(" +
            s.x +
            " " +
            s.z +
            ")" +
            (s.id === "cartwheel" ? " scale(.69)" : "")
          }
        >
          {large && (
            <rect
              x="-8.5"
              y="-6.1"
              width="17"
              height="14.8"
              rx="3"
              fill={s.ink}
            />
          )}
          <rect
            x="-8.5"
            y="-7.4"
            width="17"
            height="14.8"
            rx="3"
            fill={s.color}
            stroke={s.ink}
            strokeWidth=".8"
          />
          {large && (
            <text
              y="2.6"
              fontSize="7.5"
              fontFamily="Lilita"
              textAnchor="middle"
              fill="#492444"
            >
              {i + 1}
            </text>
          )}
        </g>
      ))}
      {hearts.map(
        ([x, z], i) =>
          !found.includes(i) && (
            <path
              key={i}
              d="M0 2.7Q-4.7 -.6 -2 -2 Q-.6 -2.6 0 -1.3Q.7 -2.6 2 -2 Q4.7 -.6 0 2.7"
              fill="#ff367f"
              stroke="#fff1df"
              strokeWidth=".5"
              transform={"translate(" + x + " " + z + ")"}
            />
          ),
      )}
      <path
        d="M0 -5.4L4 4L0 2.7L-4 4Z"
        fill="#452039"
        stroke="#fff"
        strokeWidth="1.4"
        strokeLinejoin="round"
        transform={
          "translate(" +
          p.x +
          " " +
          p.z +
          ") rotate(" +
          (-p.angle * 180) / Math.PI +
          ")"
        }
      />
    </svg>
  );
}
export default function Town() {
  const canvas = useRef<HTMLCanvasElement>(null),
    engine = useRef<Drive | null>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [sheet, setSheet] = useState<Sheet>(null),
    [state, ready] = useState<"loading" | "live" | "still">("loading");
  const [hud, setHud] = useState<Dashboard>({ ...spawn, speed: 0, steer: 0 });
  const [found, collect] = useState<number[]>([]),
    [gold, paint] = useState(false),
    [view, setView] = useState(0),
    [moonlight, setMoonlight] = useState(false);
  const [letters, setLetters] = useState<number[]>([]),
    [wings, setWings] = useState(false);
  function equip(value: boolean) {
    setWings(value);
    engine.current?.wings(value);
    save(wingKey, value ? "on" : "off");
  }
  function readNote(index: number) {
    if (letters.includes(index)) return;
    const next = [...letters, index];
    setLetters(next);
    save(letterKey, JSON.stringify(next.map((i) => notes[i].id)));
    if (next.length === notes.length) equip(true);
  }
  const [sound, mute] = useState(false),
    [note, announce] = useState("");
  const music = useRef<ReturnType<typeof soundscape> | null>(null);
  const timer = useRef<number>(0);
  const collected = useRef<number[]>([]);
  const [cameo, showCameo] = useState<{ id: Rival; line: string } | null>(null);
  const greet = useCallback((id: Rival) => {
    const won = standings(history()).stats.find((s) => s.id === id)?.wins;
    showCameo({
      id,
      line:
        id === "alex"
          ? won
            ? "Rematch? My tears filled the pool."
            : "Last one in is a loser. It’s me."
          : won
            ? "I’ve been practicing. Rematch?"
            : "Meet me at the north pier. Bring that confidence!",
    });
  }, []);
  useEffect(() => {
    if (!cameo || note) return;
    const id = setTimeout(() => showCameo(null), 3600);
    return () => clearTimeout(id);
  }, [cameo, note]);

  const panel = useRef<Sheet>(null);
  const live = state === "live",
    win = found.length === hearts.length;
  const toast = useCallback((label: string) => {
    announce(label);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => announce(""), 2250);
  }, []);
  const open = useCallback((id: Sheet) => {
    const scene = engine.current;
    showCameo(null);
    panel.current = id;
    if (id && id !== "map" && id !== "help" && id !== "garage")
      scene?.reset(id);
    scene?.mode(
      id === "pool" ? "pool" : id === "joey" ? "room" : id ? "pause" : "drive",
    );
    setSheet(id);
    if (!id) canvas.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    let dead = false;
    let owned: number[] = [];
    let equipped = false;
    try {
      const saved = readLetters(localStorage.getItem(letterKey));
      setLetters(saved);
      equipped =
        saved.length === notes.length &&
        localStorage.getItem(wingKey) !== "off";
      setWings(equipped);
    } catch {}
    try {
      const v = JSON.parse(localStorage.getItem(prize) || "[]");
      if (Array.isArray(v))
        owned = hearts.flatMap((_, i) => (v.includes(i) ? [i] : []));
    } catch {}
    collected.current = owned;
    collect(owned);
    const fallback = () => {
      if (!dead) ready("still");
    };
    Promise.all([import("./drive/engine"), document.fonts.load("24px Lilita")])
      .then(([mod]) => {
        if (dead || !canvas.current) return;
        const drive = mod.launch(
          canvas.current,
          {
            status: setHud,
            greet,
            visit: open,
            loss: fallback,
            pick: (i) => {
              const set = [...collected.current, i];
              collected.current = set;
              collect(set);
              save(prize, JSON.stringify(set));
              if (set.length === hearts.length) {
                paint(true);
                engine.current?.paint(true);
                save("jil.paint", "gold");
                toast("Sunrise Gold unlocked!");
              } else toast("+1 heart");
            },
          },
          owned,
        );
        engine.current = drive;
        drive.wings(equipped);
        if (owned.length === hearts.length) {
          try {
            if (localStorage.getItem("jil.paint") === "gold") {
              drive.paint(true);
              paint(true);
            }
          } catch {}
        }
        if (panel.current) open(panel.current);
        ready("live");
      })
      .catch((error) => {
        console.warn("Town unavailable", error);
        fallback();
      });
    return () => {
      dead = true;
      engine.current?.dispose();
      engine.current = null;
      music.current?.dispose();
      music.current = null;
      clearTimeout(timer.current);
    };
  }, [open, toast, greet]);
  const cycle = useCallback(() => {
    const n = (view + 1) % 3;
    engine.current?.camera(n);
    setView(n);
    toast(cameras[n]);
  }, [view, toast]);
  const reset = useCallback(() => {
    engine.current?.reset();
    engine.current?.camera(0);
    setView(0);
    open(null);
    toast("Sunset Boulevard");
  }, [open, toast]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const action = driving[e.code];
      if (e.type === "keyup") {
        if (action) engine.current?.keys.delete(action);
        return;
      }
      if (document.querySelector(".club-book[open]")) return;
      if (panel.current) {
        if (e.key === "Escape" && panel.current === "pool") open(null);
        if (e.code === "KeyM" && panel.current === "map") open(null);
        return;
      }
      if (e.code === "Space" && e.target instanceof HTMLButtonElement) return;
      if (action && live) {
        e.preventDefault();
        engine.current?.keys.add(action);
        return;
      }
      if (e.repeat) return;
      if (e.code === "KeyM") open("map");
      if (e.code === "KeyH") open("help");
      if (live) {
        if (e.code === "KeyC") cycle();
        if (e.code === "KeyR") reset();
        if (e.code === "KeyE" && hud.place) open(hud.place);
      }
    }
    function blur() {
      engine.current?.stop();
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", blur);
    };
  }, [hud.place, live, cycle, open, reset]);
  useEffect(() => {
    const d = dialog.current;
    if (
      sheet &&
      sheet !== "intelligence" &&
      sheet !== "cartwheel" &&
      sheet !== "gym" &&
      sheet !== "bowling" &&
      sheet !== "pool" &&
      sheet !== "joey"
    ) {
      if (!d?.open) d?.showModal();
      d?.scrollTo(0, 0);
    } else d?.close();
  }, [sheet]);
  function audio() {
    const a = (music.current ??= soundscape());
    a.play(!sound);
    mute(!sound);
  }
  function pedal(name: string, label: string, Icon: typeof ArrowLeft) {
    return (
      <button
        aria-label={label}
        className="pedal"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          engine.current?.keys.add(name);
        }}
        onLostPointerCapture={() => engine.current?.keys.delete(name)}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Icon />
      </button>
    );
  }
  const current =
    sheet && sheet !== "map" && sheet !== "garage" && sheet !== "help"
      ? byId(sheet)
      : null;
  return (
    <main
      className="jil"
      data-moonlight={live && moonlight}
      aria-label="Joes in Love, Joey’s interactive portfolio"
    >
      <div
        className="town-view"
        style={{
          backgroundImage: 'url("' + asset("/portfolio/boulevard.jpg") + '")',
        }}
      >
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label="Tap the road or a building to drive. Arrows or WASD also drive. Press M for the town map."
          className={live ? "running" : ""}
        />
      </div>
      {sheet === "cartwheel" ? (
        <Cartwheel leave={() => open(null)} map={() => open("map")} />
      ) : sheet === "gym" ? (
        <Gym
          leave={() => open(null)}
          map={() => open("map")}
          race={() => open("pool")}
        />
      ) : sheet === "intelligence" ? (
        <Laboratory
          leave={() => open(null)}
          map={() => open("map")}
          sound={sound}
          toggle={audio}
        />
      ) : sheet === "bowling" ? (
        <Bowling
          close={() => open(null)}
          map={() => open("map")}
          sound={sound}
          toggle={audio}
          music={music}
        />
      ) : sheet === "joey" ? (
        <JoeysPlace
          live={live}
          drive={engine}
          visit={open}
          found={letters}
          collect={readNote}
        />
      ) : sheet === "pool" ? (
        <PoolRace
          drive={engine}
          live={live}
          close={() => open(null)}
          map={() => open("map")}
        />
      ) : (
        <>
          <header className="hud-top">
            <button
              className="jil-logo"
              aria-label="About Joey"
              onClick={() => open("joey")}
            >
              <span>
                JIL
                <Heart fill="currentColor" />
              </span>
              <strong>JOES IN LOVE</strong>
            </button>
            <div className="tools">
              <button
                className="candy heart-count"
                onClick={() => open("garage")}
                aria-label={"Garage, " + found.length + " of 8 hearts"}
              >
                <Heart fill="#fc5186" stroke="#b22b64" />
                {found.length}
                <small>/8</small>
              </button>
              <button
                className="candy map-btn"
                onClick={() => open("map")}
                aria-label="Town map"
                title="Town map (M)"
              >
                <MapIcon /> <span>Map</span>
              </button>
              {live && (
                <button
                  className="candy"
                  title="Change view (C)"
                  aria-label={"Change camera, " + cameras[view]}
                  onClick={cycle}
                >
                  <Camera />
                </button>
              )}
              {live && (
                <button
                  className="candy sky-btn"
                  title={moonlight ? "Return to sunset" : "Drive in moonlight"}
                  aria-label="Town moonlight"
                  aria-pressed={moonlight}
                  onClick={() => {
                    engine.current?.moonlight(!moonlight);
                    setMoonlight(!moonlight);
                  }}
                >
                  <MoonStar />
                </button>
              )}
              <button
                className="candy"
                title="Sound"
                aria-label={sound ? "Mute sound" : "Play sound"}
                aria-pressed={sound}
                onClick={audio}
              >
                {sound ? <AudioLines /> : <VolumeX />}
              </button>
              <button
                className="candy"
                aria-label="How to play"
                title="How to play (H)"
                onClick={() => open("help")}
              >
                <CircleHelp />
              </button>
            </div>
          </header>
          <footer className="hud-foot">
            <button
              className="mini-map"
              aria-label="Open mini-map"
              onClick={() => open("map")}
            >
              <Radar p={hud} found={found} />
            </button>
            <div className="drive-info">
              {live ? (
                hud.guiding ? (
                  <button
                    className="candy enter"
                    onClick={() => engine.current?.stop()}
                  >
                    <X size={18} /> Stop car
                  </button>
                ) : hud.place ? (
                  <button
                    className="candy enter"
                    onClick={() => open(hud.place!)}
                  >
                    <kbd>E</kbd> Enter {byId(hud.place).name}
                    <ChevronRight />
                  </button>
                ) : (
                  <>
                    <button
                      className="key-hints"
                      onClick={() => open("help")}
                      aria-label="Driving instructions"
                    >
                      <span>
                        <kbd>W</kbd>
                        <kbd>A</kbd>
                        <kbd>S</kbd>
                        <kbd>D</kbd> Drive
                      </span>
                      <span>
                        <kbd>Space</kbd> Brake
                      </span>
                      <span>
                        <Navigation size={16} /> Click to drive
                      </span>
                    </button>
                    <button
                      className="mobile-hint candy"
                      onClick={() => open("help")}
                    >
                      <Navigation size={16} /> Tap to drive
                    </button>
                  </>
                )
              ) : (
                <button className="candy enter" onClick={() => open("map")}>
                  {state === "loading" ? "Loading town…" : "Explore by map"}
                  <MapIcon />
                </button>
              )}
            </div>
            {live && (
              <div className="speed">
                <strong>
                  {hud.speed < -0.15 ? "R " : ""}
                  {Math.round(Math.abs(hud.speed) * 3.6)
                    .toString()
                    .padStart(2, "0")}
                </strong>
                <b>KM/H</b>
                <div>
                  {Array.from({ length: 12 }, (_, i) => (
                    <i
                      className={Math.abs(hud.speed) * 0.72 > i ? "hot" : ""}
                      key={i}
                    />
                  ))}
                </div>
              </div>
            )}
          </footer>
          {live && (
            <div className="pedals">
              <div>
                {pedal("left", "Steer left", ArrowLeft)}
                {pedal("right", "Steer right", ArrowRight)}
              </div>
              <div>
                {pedal("reverse", "Reverse", ArrowDown)}
                {pedal("gas", "Accelerate", ArrowUp)}
              </div>
            </div>
          )}
          {cameo && !note && (
            <div className="town-cameo rival-says">
              <Portrait id={cameo.id} />
              <div>
                <b>{cameo.id === "alex" ? "Alex" : "Hannah"}</b>
                {cameo.line}
              </div>
            </div>
          )}
          <div className="jil-toast" role="status">
            {note}
          </div>
        </>
      )}
      <dialog
        className="town-dialog"
        data-sheet={sheet}
        ref={dialog}
        aria-label={current?.name || sheet || "Town"}
        onCancel={(e) => {
          e.preventDefault();
          open(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) open(null);
        }}
      >
        <div className="sheet" key={sheet}>
          <div className="sheet-nav">
            <button onClick={() => open(sheet === "map" ? null : "map")}>
              <MapIcon size={18} />
              {sheet === "map" ? "Back to town" : "Town map"}
            </button>
            <button aria-label="Close" onClick={() => open(null)}>
              <X size={22} />
            </button>
          </div>
          {sheet === "map" && (
            <>
              <h1>Town map</h1>
              <p>
                {state === "still"
                  ? "3D is unavailable here. Choose any stop to explore it."
                  : "Choose a stop to park there, or drive to it yourself."}
              </p>
              <div className="map-layout">
                <div className="directory">
                  <Radar large p={hud} found={found} />
                  <div aria-hidden="true">
                    <Navigation size={14} fill="currentColor" /> You are here
                  </div>
                </div>
                <div className="route-list">
                  {stops.map((s, i) => {
                    const Icon = icons[s.id];
                    return (
                      <button key={s.id} onClick={() => open(s.id)}>
                        <span style={{ background: s.color }}>
                          <Icon />
                        </span>
                        <div>
                          <b>
                            {i + 1}. {s.name}
                          </b>
                          <small>{s.tag}</small>
                        </div>
                        <ChevronRight size={18} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <Club />
              {live && (
                <button className="j-action" onClick={reset}>
                  <RotateCcw size={17} /> Reset car
                </button>
              )}
            </>
          )}
          {sheet === "help" && (
            <>
              <h1>How to play</h1>
              <p>
                Tap the road, a heart or a building to drive there. Tap again to
                change course. Drive into a stop to open it automatically, or
                pick a stop on the map to skip the drive.
              </p>
              <div className="controls-list">
                {[
                  ["WASD / arrows", "Drive, steer and reverse"],
                  ["Space", "Brake"],
                  ["E", "Enter a nearby stop"],
                  ["Drag", "Look around the car"],
                  ["M", "Open the town map"],
                  ["C", "Change the camera"],
                  ["R", "Return to the boulevard"],
                  ["Esc", "Leave a stop"],
                ].map(([key, desc]) => (
                  <div key={key}>
                    <kbd>{key}</kbd>
                    {desc}
                  </div>
                ))}
              </div>
              <p>
                Use the arrows to take over steering. Hold the opposite pedal to
                slow down. Collect eight hearts for a new paint color.
              </p>
              <button className="j-action" onClick={reset}>
                <Navigation size={17} /> Return to start
              </button>
            </>
          )}
          {sheet === "garage" && (
            <>
              <h1>Heart garage</h1>
              {hasLabStar() && (
                <div className="wing-prize">
                  <Bot size={32} />
                  <div>
                    <h3>✦ Gradient Star</h3>
                    <p>Maze Runner · Intelligence Laboratory</p>
                  </div>
                </div>
              )}
              <p>
                Collect all eight hearts marked on the map to unlock Sunrise
                Gold.
              </p>
              <div className="prize">
                {hearts.map((_, i) => (
                  <Heart key={i} fill={i < found.length ? "#fc5186" : "none"} />
                ))}
              </div>
              <p>{found.length} of 8 collected on this device</p>
              <button
                className="j-action"
                disabled={!win}
                onClick={() => {
                  save("jil.paint", gold ? "pink" : "gold");
                  engine.current?.paint(!gold);
                  paint(!gold);
                  open(null);
                }}
              >
                <Palette size={20} />
                {!win
                  ? "Sunrise Gold locked"
                  : gold
                    ? "Paint it pink"
                    : "Use Sunrise Gold"}
              </button>
              <div className="wing-prize">
                <Sticker type="wings" />
                <div>
                  <h3>Winged heart</h3>
                  <p>
                    {letters.length === notes.length
                      ? "Three love letters found"
                      : letters.length + " / 3 love letters at Joey’s Place"}
                  </p>
                </div>
                {letters.length === notes.length ? (
                  <button
                    className="j-action"
                    onClick={() => {
                      equip(!wings);
                      open(null);
                    }}
                  >
                    {wings ? "Remove wings" : "Equip wings"}
                  </button>
                ) : (
                  <button className="j-action" onClick={() => open("joey")}>
                    Visit Joey’s Place
                  </button>
                )}
              </div>
            </>
          )}
          {sheet === "arcade" && (
            <Arcade
              onBonk={(streak, finish) => music.current?.bonk(streak, finish)}
            />
          )}
          {(sheet === "battle" || sheet === "axiom") && <Story id={sheet} />}
        </div>
      </dialog>
    </main>
  );
}
