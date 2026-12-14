"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Map, Volume2, VolumeX, X } from "lucide-react";
import { chambers, type Chamber } from "./protocol";
import { Badge, Hall, colors, pad } from "./Art";
import Console from "./Console";
import "./lab.css";

const openRooms: Chamber[] = [1, 2, 3, 4, 5, 6];
const labels = [
  "Tabular learning",
  "Control & physics",
  "Policy transfer",
  "Cooperation",
  "Reward design",
  "Computational origami",
];
export default function Laboratory({
  leave,
  map,
  sound,
  toggle,
}: {
  leave: () => void;
  map?: () => void;
  sound: boolean;
  toggle: () => void;
}) {
  const [id, enter] = useState<Chamber>();
  const dialog = useRef<HTMLDialogElement>(null),
    back = useRef<HTMLButtonElement>(null),
    last = useRef<Chamber | undefined>(undefined),
    doors = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    dialog.current?.scrollTo(0, 0);
    if (id) back.current?.focus({ preventScroll: true });
    else if (last.current) doors.current[last.current]?.focus();
  }, [id]);
  function exit() {
    if (id) enter(undefined);
    else leave();
  }
  return (
    <dialog
      ref={dialog}
      aria-label="JIL Intelligence Laboratory"
      className="il"
      onKeyDown={(e) => {
        // Handle chamber navigation before the browser's native close request.
        // Consecutive close requests can deliver a non-cancelable cancel event.
        if (e.key === "Escape" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          if (!e.repeat) exit();
        }
      }}
      onCancel={(e) => {
        if (!e.cancelable) return leave();
        e.preventDefault();
        exit();
      }}
    >
      <div className={"il-shell " + (id ? "il-inside" : "il-lobby")}>
        {!id && <Hall />}
        <header className="il-head">
          <button ref={back} onClick={exit}>
            <ArrowLeft size={19} />
            {id ? "Chambers" : "Town"}
          </button>
          <span>
            JIL <i>✦</i> {id ? "CHAMBER " + pad(id) : "RESEARCH DIVISION"}
          </span>
          <div>
            {map && (
              <button aria-label="Town map" onClick={map}>
                <Map size={19} />
              </button>
            )}
            <button
              aria-label="Ambient sound"
              aria-pressed={sound}
              onClick={toggle}
            >
              {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            {id && (
              <button aria-label="Leave laboratory" onClick={leave}>
                <X size={19} />
              </button>
            )}
          </div>
        </header>
        {id ? (
          <Console key={id} id={id} />
        ) : (
          <>
            <div className="il-title">
              <div>✦ THE AI TRAINING GROUND ✦</div>
              <h1>
                <span>JIL Intelligence</span>
                <br /> Laboratory
              </h1>
            </div>
            <section className="il-dock" aria-label="Research chambers">
              <h2>Choose a chamber</h2>
              <div className="il-rooms">
                {chambers.map((name, i) => {
                  const n = (i + 1) as Chamber,
                    open = openRooms.includes(n);
                  return (
                    <button
                      key={name}
                      disabled={!open}
                      style={{ "--tone": colors[i] } as React.CSSProperties}
                      ref={(el) => {
                        doors.current[n] = el;
                      }}
                      onClick={() => {
                        last.current = n;
                        enter(n);
                      }}
                    >
                      <span className="il-hatch">
                        <Badge id={n} />
                        <b>{pad(n)}</b>
                      </span>
                      <strong>{name}</strong>
                      <small>{open ? labels[i] : "Upcoming"}</small>
                    </button>
                  );
                })}
              </div>
              <p>
                Experiments run on your device. No sign-in or cloud training.
              </p>
            </section>
          </>
        )}
      </div>
    </dialog>
  );
}
