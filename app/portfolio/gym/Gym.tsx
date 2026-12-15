"use client";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import {
  Map,
  ArrowLeft,
  X,
  LockKeyhole,
  Dumbbell,
  ChartSpline,
  NotebookPen,
  Trophy,
  Waves,
  Shirt,
  Timer,
  Calculator as Calc,
} from "lucide-react";
import { Floor } from "./Floor";
import { Strength, Calculator } from "./Strength";
import { Science } from "./Science";
import { CardioBoard, Swimming } from "./Endurance";
import { Notebook, openLog } from "./Notebook";
import { Trends } from "./Trends";
import { Cabinet, Locker, jerseys } from "./Awards";
import type { Journal } from "./storage";
import { privateSections, sections, type Section, type Go } from "./stations";
import type { Unit } from "./math";
import "./gym.css";
const menu = [
  ["strength", Dumbbell],
  ["calculator", Calc],
  ["lab", ChartSpline],
  ["swim", Waves],
  ["cardio", Timer],
  ["trophy", Trophy],
  ["locker", Shirt],
  ["journal", NotebookPen],
] as const;
const titles = {
  ...sections,
  floor: "The Science of Winning",
  strength: "Joey’s public dashboard",
  journal: "My private training journal",
  lab: "Sports science laboratory",
  research: "My statistical analysis",
  swim: "Operation: Defeat Alex",
  analytics: "My strength trends",
};
export default function Gym({
  leave,
  map,
  race,
}: {
  leave: () => void;
  map?: () => void;
  race?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    last = useRef<HTMLElement | null>(null),
    title = useRef<HTMLHeadingElement>(null);
  const [id, show] = useState<Section>("floor"),
    [selection, pick] = useState<string>();
  const [journal, update] = useState<Journal | null>(),
    [u, units] = useState<Unit>("lb"),
    [shirt, equip] = useState(0);
  const home = id === "floor",
    personal = privateSections.includes(id),
    rows = journal?.rows ?? [],
    lifts = rows.filter((r) => r.kind === "lift");
  const go: Go = (next, name) => {
    if (home && document.activeElement instanceof HTMLElement)
      last.current = document.activeElement;
    update(privateSections.includes(next) ? openLog() : undefined);
    pick(name);
    show(next);
  };
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    if (home) last.current?.focus({ preventScroll: true });
    else title.current?.focus({ preventScroll: true });
  }, [id, home, selection]);
  const back = () => (home ? leave() : go("floor"));
  const jersey = jerseys[shirt];
  return (
    <dialog
      className="fit"
      aria-label="JIL Gym"
      ref={ref}
      style={
        { "--accent": jersey.color, "--thread": jersey.ink } as CSSProperties
      }
      onCancel={(e) => {
        e.preventDefault();
        if (e.cancelable) back();
        else leave();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          if (!e.repeat) back();
        }
      }}
    >
      <div className="fit-wrap">
        <header className="fit-hud">
          <button onClick={back}>
            <ArrowLeft size={18} />
            {home ? "Town" : "Gym floor"}
          </button>
          <div className="fit-logo">
            JIL <span>GYM</span>
          </div>
          <div>
            {map && (
              <button onClick={map}>
                <Map size={18} />
                <span>Town map</span>
              </button>
            )}
            {!home && (
              <button aria-label="Close gym" onClick={leave}>
                <X size={18} />
              </button>
            )}
          </div>
        </header>
        <div className="fit-title">
          <div>
            <small>
              {personal
                ? "PRIVATE   /   ON THIS DEVICE"
                : home
                  ? "SUNSET MALL   ✦   FITNESS CENTER"
                  : "JIL   ✦   SPORTS SCIENCE"}
            </small>
            <h1 tabIndex={-1} ref={title}>
              {titles[id]}
            </h1>
          </div>
          {home ? (
            <p>
              Choose a machine or use the directory.
              <span> Swipe to explore the room.</span>
            </p>
          ) : (
            ["strength", "calculator", "lab", "research", "analytics"].includes(
              id,
            ) && (
              <div className="fit-tabs">
                {(["lb", "kg"] as const).map((v) => (
                  <button
                    key={v}
                    aria-pressed={u === v}
                    onClick={() => units(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )
          )}
        </div>
        <Floor visible={home} go={go} />
        <nav className="fit-menu" aria-label="Gym directory">
          {menu.map(([key, Icon]) => (
            <button key={key} aria-pressed={key === id} onClick={() => go(key)}>
              <Icon size={20} />
              {sections[key]}
            </button>
          ))}
        </nav>
        {personal && (
          <nav className="fit-tabs fit-private" aria-label="Private training">
            <LockKeyhole size={17} />
            {privateSections.slice(1).map((key) => (
              <button
                key={key}
                aria-pressed={id === key}
                onClick={() => go(key)}
              >
                {sections[key]}
              </button>
            ))}
          </nav>
        )}
        {!home && (
          <div key={id + selection} className="fit-content">
            {personal && !journal ? (
              <section className="fit-card" role="alert">
                Unable to read this browser’s log. All existing data has been
                left untouched. Check storage settings and reopen the gym.
              </section>
            ) : (
              <>
                {id === "strength" && (
                  <Strength u={u} exercise={selection} go={go} />
                )}
                {id === "calculator" && (
                  <Calculator u={u} exercise={selection} />
                )}
                {(id === "lab" || id === "research") && (
                  <Science
                    go={go}
                    u={u}
                    lifts={personal ? lifts : undefined}
                    initial={selection}
                  />
                )}
                {id === "analytics" && <Trends lifts={lifts} u={u} go={go} />}
                {(id === "swim" || id === "training") && (
                  <Swimming
                    go={go}
                    race={race}
                    swims={
                      personal
                        ? rows.filter((r) => r.kind === "swim")
                        : undefined
                    }
                  />
                )}
                {(id === "cardio" || id === "aerobic") && (
                  <CardioBoard
                    go={go}
                    cardio={
                      personal
                        ? rows.filter((r) => r.kind === "cardio")
                        : undefined
                    }
                  />
                )}
                {id === "journal" && journal && (
                  <Notebook
                    go={go}
                    u={u}
                    kind={
                      selection === "cardio" || selection === "swim"
                        ? selection
                        : "lift"
                    }
                    journal={journal}
                    onSave={update}
                  />
                )}
                {(id === "trophy" || id === "earned") && (
                  <Cabinet rows={personal ? rows : undefined} go={go} />
                )}
                {(id === "locker" || id === "closet") && (
                  <Locker
                    rows={personal ? rows : undefined}
                    index={shirt}
                    equip={equip}
                    go={go}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
