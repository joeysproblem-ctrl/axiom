"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { blank, schema, day, type State } from "@/lib/model";
export type Update = (
  change: Partial<State> | ((s: State) => Partial<State>),
) => void;
const Context = createContext<{ s: State; update: Update; now: number }>({
  s: blank,
  update: () => {},
  now: 0,
});
export const useStudy = () => useContext(Context);
const key = "axiom.v1";
export function Store({ children }: { children: ReactNode }) {
  const [s, set] = useState(blank),
    [now, tick] = useState(0),
    [error, warn] = useState(""),
    frozen = useRef(false);
  const path = usePathname();
  const update: Update = (v) =>
    set((p) => ({ ...p, ...(typeof v === "function" ? v(p) : v) }));
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) set(schema.parse(JSON.parse(raw)));
    } catch {
      warn(
        "Unable to read saved progress. Saving paused to preserve the original data.",
      );
      frozen.current = true;
    }
    tick(Date.now());
  }, []);
  useEffect(() => {
    if (now && !frozen.current)
      try {
        localStorage.setItem(key, JSON.stringify(s));
      } catch {
        warn("Storage unavailable. Export progress before closing.");
      }
  }, [s, !!now]);
  useEffect(() => {
    let last = Date.now(),
      active = last;
    function touch() {
      active = Date.now();
    }
    function record() {
      const time = Date.now(),
        duration = Math.floor((time - last) / 1000);
      last = time;
      tick(time);
      if (
        duration > 0 &&
        duration < 15 &&
        time - active < 180000 &&
        /^\/(practice|daily-training|projects|laboratory\/.+|learn\/\d+\/\d+|flashcards|assessments|notebook|research)/.test(
          path,
        )
      ) {
        const k = day();
        update((p) => ({
          seconds: { ...p.seconds, [k]: (p.seconds[k] || 0) + duration },
        }));
      }
    }
    function interval() {
      if (document.hidden) last = Date.now();
      else record();
    }
    const timer = setInterval(interval, 5000);
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    window.addEventListener("scroll", touch);
    document.addEventListener("visibilitychange", interval);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
      window.removeEventListener("scroll", touch);
      document.removeEventListener("visibilitychange", interval);
      interval();
    };
  }, [path]);
  return (
    <Context.Provider value={{ s, update, now }}>
      <div className={s.night ? "night" : "day"}>
        {error && (
          <div className="panel" role="alert">
            {error}
          </div>
        )}
        {now ? children : <div className="sky" />}
      </div>
    </Context.Provider>
  );
}
