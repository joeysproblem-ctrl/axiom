"use client";
import { useCallback, useState, useMemo, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Map as MapIcon,
  BookOpen,
  ChartNoAxesCombined,
  Clapperboard,
  SlidersHorizontal,
  Star,
  Trophy,
  Pause,
  Play,
  StepForward,
  StepBack,
  RotateCcw,
  Camera,
  ScanLine,
  Columns2,
  Shuffle,
  Bot,
  Activity,
  Joystick,
  FastForward,
} from "lucide-react";
import { Arena, Mascot } from "./Arena";
import {
  simulate,
  dt,
  components,
  standard,
  feet,
  clamp,
  type Config,
  type Result,
} from "./environment";
import {
  reference,
  controller,
  labels,
  study,
  initialSeed,
  modes,
  type Mode,
} from "./data";
import type { Model } from "./learning";
import { Results } from "./Results";
import { Paper } from "./Paper";
import { Sandbox } from "./Sandbox";
import "./cartwheel.css";

const tabs = {
  Arena: Clapperboard,
  Sandbox: SlidersHorizontal,
  Results: ChartNoAxesCombined,
  Paper: BookOpen,
};
type Tab = keyof typeof tabs;
const icons = {
  trained: Trophy,
  early: Activity,
  untrained: Bot,
  random: Shuffle,
  baseline: Joystick,
  recorded: BookOpen,
  custom: Star,
};
const info = {
  trained: "Final checkpoint",
  early: "After one generation",
  untrained: "Before training",
  random: "Random motor targets",
  baseline: "Human-designed timing",
  recorded: "Test replay",
  custom: "Your checkpoint",
};
const tag = (m: Mode, model?: Model) =>
  m === "custom" && model ? "My agent · G" + model.generation : labels[m];
const firstMode: Mode = reference ? "trained" : "baseline";
export default function Cartwheel({
  leave,
  map,
}: {
  leave: () => void;
  map?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("Arena"),
    [mode, choose] = useState<Mode>(firstMode),
    [other, rival] = useState<Mode>("early"),
    [compare, dual] = useState(false);
  const [recorded, archive] = useState<Model>();
  const [config, change] = useState<Config>(standard),
    [seed, setSeed] = useState(initialSeed),
    [model, save] = useState<Model>();
  const [angle, turn] = useState(false),
    [insight, inspect] = useState(true),
    [take, retake] = useState(0);
  const active = controller(mode, model, recorded) ?? "random",
    partner = controller(other, model, recorded);
  const run = useMemo(
    () => simulate(active, config, seed),
    [active, config, seed],
  );
  const second = useMemo(
    () => (compare && partner ? simulate(partner, config, seed) : undefined),
    [partner, config, seed, compare],
  );
  const [auto, start] = useState(true);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const links = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  function visit(next: Tab) {
    setTab(next);
    dialog.current?.scrollTo(0, 0);
    links.current[next]?.focus({ preventScroll: true });
  }
  function replay(next: Mode) {
    choose(next);
    start(true);
    retake((n) => n + 1);
    dialog.current?.scrollTo(0, 0);
  }
  function best() {
    if (!reference) return;
    change(standard);
    setSeed(initialSeed);
    dual(false);
    replay("trained");
    visit("Arena");
  }
  function select(next: Mode) {
    if (next === other) rival(mode);
    replay(next);
  }
  const load = useCallback((m: Model) => {
    save(m);
    choose("custom");
    dual(false);
    start(false);
  }, []);
  function watch(m: Model, trial: number) {
    archive(m);
    change(standard);
    setSeed(trial);
    dual(false);
    replay("recorded");
    visit("Arena");
  }
  function options(
    selected: Mode,
    onSelect: (v: Mode) => void,
    available: Mode[],
  ) {
    return (
      <select
        aria-label="Comparison agent"
        value={selected}
        onChange={(e) => onSelect(e.target.value as Mode)}
      >
        {available.map((v) => (
          <option value={v} key={v}>
            {tag(v, model)}
          </option>
        ))}
      </select>
    );
  }
  return (
    <dialog
      className="cw"
      aria-label="The Cartwheel Problem"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (tab !== "Arena" && e.cancelable) visit("Arena");
        else leave();
      }}
    >
      <div className="cw-wrap">
        <header className="cw-top">
          <div className="cw-back">
            <button onClick={leave} aria-label="Leave acrobatics lab">
              <ArrowLeft />
              Town
            </button>
            {map && (
              <button aria-label="Town map" onClick={map}>
                <MapIcon />
              </button>
            )}
          </div>
          <div className="cw-brand">
            <svg viewBox="-46 -49 92 89" aria-hidden="true">
              <Mascot happy />
            </svg>
            <div>
              <h1>The Cartwheel Problem</h1>
              <span>Teaching AI Acrobatics</span>
            </div>
          </div>
          <div className="cw-id">
            JIL <span>✦</span> LAB 09
          </div>
        </header>
        <nav className="cw-nav" aria-label="Acrobatics lab">
          {(Object.keys(tabs) as Tab[]).map((k) => {
            const Icon = tabs[k];
            return (
              <button
                key={k}
                ref={(el) => {
                  links.current[k] = el;
                }}
                aria-pressed={tab === k}
                onClick={() => visit(k)}
              >
                <Icon />
                {k}
              </button>
            );
          })}
        </nav>
        {!study && (
          <div className="cw-card" role="status">
            Awaiting experiment data. Try the baseline or train your own
            controller.
          </div>
        )}
        {tab === "Arena" && (
          <>
            <div className={"cw-grid" + (second ? " cw-pair" : "")}>
              <Playback
                key={take}
                run={run}
                second={second}
                label={tag(mode, model)}
                rival={tag(other, model)}
                auto={auto}
                angled={angle}
                turn={() => turn(!angle)}
                insight={insight}
                inspect={() => inspect(!insight)}
              />
              <aside className="cw-card cw-policies">
                <div className="cw-between">
                  <h2>Pilot select</h2>
                  <span className="cw-chip">AI / 01</span>
                </div>
                <div className="cw-list">
                  {modes
                    .filter((v) => controller(v, model, recorded))
                    .map((v) => {
                      const Icon = icons[v];
                      return (
                        <button
                          key={v}
                          aria-pressed={mode === v}
                          aria-label={labels[v]}
                          onClick={() => select(v)}
                        >
                          <Icon />
                          <span>
                            {labels[v]}
                            <small>
                              {v === "trained"
                                ? "Gen 36 · seed " + reference?.model.seed
                                : v === "recorded"
                                  ? "Run " + recorded?.seed
                                  : info[v]}
                            </small>
                          </span>
                          <i />
                        </button>
                      );
                    })}
                </div>
                <div className="cw-pairing">
                  <button
                    className="cw-mint"
                    aria-pressed={compare}
                    onClick={() => {
                      if (!partner || other === mode)
                        rival(mode === "baseline" ? "random" : "baseline");
                      dual(!compare);
                      replay(mode);
                    }}
                  >
                    <Columns2 />
                    Compare
                  </button>
                  {compare &&
                    options(
                      other,
                      (v) => {
                        rival(v);
                        replay(mode);
                      },
                      modes.filter(
                        (v) => v !== mode && controller(v, model, recorded),
                      ),
                    )}
                </div>
                {reference && (
                  <button className="cw-gold" onClick={best}>
                    <Star fill="#fff8d6" />
                    Watch best attempt
                  </button>
                )}
              </aside>
            </div>
            <div className="cw-strip">
              <b>Trial seed {seed}</b> · {config.gravity} m/s² ·{" "}
              {config.noise ? "Disturbances on" : "Noise off"}{" "}
              <button
                onClick={() => {
                  setSeed(seed + 1);
                  replay(mode);
                }}
              >
                Next trial <FastForward />
              </button>
              <button onClick={() => visit("Sandbox")}>Edit settings</button>
            </div>
            <div className="cw-two">
              <section className="cw-card">
                <span className="cw-over">Field notes / Orbit</span>
                <h2>Can a robot stick a cartwheel?</h2>
                <p>
                  Joey can do a cartwheel. Orbit has to learn one from scratch.
                  Watch for the right hand, the left hand, then the left foot. A
                  wide split and a quiet landing count too.
                </p>
                <p>
                  {mode === "trained"
                    ? "This final controller led the monitoring trials. Watch best attempt picks its highest-return successful test replay. See Results for all seeds."
                    : mode === "baseline"
                      ? "A hand-tuned speed profile, with no learning."
                      : mode === "random"
                        ? "New random motor targets on every trial seed."
                        : mode === "untrained"
                          ? "The neutral starting controller has no drive. Disturbances can still tip it."
                          : mode === "early"
                            ? "The mean of the first generation’s elite candidates."
                            : mode === "recorded"
                              ? "Test run from Results. The replay opens with standard scoring and the selected trial seed."
                              : "This custom controller runs with the arena’s current settings."}
                </p>
                <small>
                  Reduced planar simulation · time-based motor targets with
                  angle and speed feedback. The scenery and facial expressions
                  are illustrative.
                </small>
              </section>
              <Reward run={run} />
            </div>
          </>
        )}
        {tab === "Sandbox" && (
          <Sandbox
            config={config}
            change={change}
            seed={seed}
            setSeed={setSeed}
            mode={mode}
            choose={choose}
            model={model}
            recorded={recorded}
            load={load}
            reset={() => {
              save(undefined);
              archive(undefined);
              change(standard);
              choose(firstMode);
              setSeed(initialSeed);
              dual(false);
              start(true);
            }}
            show={() => {
              dual(false);
              replay(mode);
              visit("Arena");
            }}
          />
        )}
        {tab === "Results" && <Results watch={watch} best={best} />}
        {tab === "Paper" && <Paper results={() => visit("Results")} />}
        <footer>✧ &nbsp; World domination through cartwheels &nbsp; ✧</footer>
      </div>
    </dialog>
  );
}

export function Reward({ run }: { run: Result }) {
  return (
    <section className="cw-card">
      <div className="cw-between">
        <h2>Episode return</h2>
        <b className="cw-score">{run.reward.toFixed(2)}</b>
      </div>
      {components.map((k) => (
        <div className="cw-meter" key={k}>
          <span>{k === "cost" ? "Effort & falls" : k}</span>
          <span>
            <i
              style={{
                width:
                  clamp(
                    Math.abs(run.terms[k]) /
                      Math.max(6, ...Object.values(run.terms).map(Math.abs)),
                  ) *
                    100 +
                  "%",
                background: k === "cost" ? "#ff839f" : undefined,
              }}
            />
          </span>
          <b>{run.terms[k].toFixed(2)}</b>
        </div>
      ))}
      <small>
        All components include their reward weights. Values cover the whole
        replay.
      </small>
    </section>
  );
}
function Playback({
  run,
  second,
  label,
  rival,
  auto,
  angled,
  turn,
  insight,
  inspect,
}: {
  run: Result;
  second?: Result;
  label: string;
  rival: string;
  auto: boolean;
  angled: boolean;
  turn: () => void;
  insight: boolean;
  inspect: () => void;
}) {
  const end = Math.max(run.frames.length, second?.frames.length ?? 0) - 1;
  const [tick, seek] = useState(0),
    [playing, play] = useState(false),
    [rate, speed] = useState(0.75);
  const position = useRef(0);
  useEffect(() => {
    play(auto && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [auto]);
  useEffect(() => {
    if (!playing) return;
    let time = performance.now(),
      id = 0;
    function animate(now: number) {
      position.current +=
        (Math.min(100, Math.max(0, now - time)) * rate) / (dt * 1000);
      time = now;
      if (position.current > end + 32) position.current = 0;
      seek(Math.min(end, Math.floor(position.current)));
      id = requestAnimationFrame(animate);
    }
    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [playing, rate, end]);
  function go(t: number, run = false) {
    position.current = clamp(t, 0, end);
    seek(position.current);
    play(run);
  }
  function pane(r: Result, name: string) {
    const f = r.frames[Math.min(tick, r.frames.length - 1)];
    return (
      <div className="cw-view">
        <Arena run={r} index={tick} angled={angled} insight={insight} />
        <div className="cw-tele">
          <b>{name}</b>
          <span>{Math.round(f.angle)}°</span>
          <span>
            {feet.map((v, i) => (
              <i
                key={i}
                data-lit={!!(f.contacts & (1 << i))}
                title={v}
                aria-label={
                  v + (f.contacts & (1 << i) ? " supporting" : " free")
                }
              >
                {["RH", "LH", "LF", "RF"][i]}
              </i>
            ))}
          </span>
          <span>
            {second
              ? "R " + r.reward.toFixed(1)
              : "Peak " + Math.round(r.rotation) + "°"}
          </span>
        </div>
      </div>
    );
  }
  return (
    <section
      className="cw-tv"
      aria-label="Motion playback"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          go(tick + (e.key === "ArrowRight" ? 1 : -1));
        }
        if (e.key === " ") {
          e.preventDefault();
          go(tick === end ? 0 : tick, !playing);
        }
      }}
    >
      <div className="cw-tools">
        <b>
          <i /> {second ? "Twin replay" : "Motion lab"}
        </b>
        <button onClick={turn} aria-label="Angled camera" aria-pressed={angled}>
          <Camera />
          {angled ? "Angled" : "Side"}
        </button>
        <button aria-pressed={insight} onClick={inspect}>
          <ScanLine />
          Insight
        </button>
      </div>
      <div className="cw-panes">
        {pane(run, label)}
        {second && pane(second, rival)}
      </div>
      <div className="cw-controls">
        <button onClick={() => go(0)} aria-label="Reset playback">
          <RotateCcw />
        </button>
        <button onClick={() => go(tick - 1)} aria-label="Previous frame">
          <StepBack />
        </button>
        <button
          aria-label={playing ? "Pause" : "Play"}
          className="cw-go"
          onClick={() => go(tick === end ? 0 : tick, !playing)}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button onClick={() => go(tick + 1)} aria-label="Next frame">
          <StepForward />
        </button>
        <input
          type="range"
          min={0}
          max={end}
          value={tick}
          onChange={(e) => go(+e.target.value)}
          aria-label="Episode frame"
        />
        <output>{(tick * dt).toFixed(2)}s</output>
        <select
          value={rate}
          onChange={(e) => speed(+e.target.value)}
          aria-label="Playback speed"
        >
          {[0.25, 0.5, 0.75, 1, 1.5].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
        <button onClick={() => go(0, true)} aria-label="Replay">
          Replay
        </button>
      </div>
      <div className="cw-key">
        {insight
          ? "● Mass center   ·   RH / LH hands   ·   LF / RF feet"
          : "Insight reveals the mass path and support points."}
        {second ? " · Same seed, shared clock" : " · 40 ms / frame"}
      </div>
    </section>
  );
}
