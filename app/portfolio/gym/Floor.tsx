import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/assets";
import { anchor, stations, type Go, type Station } from "./stations";
import { posters } from "./profile";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Floor({ go, visible }: { go: Go; visible: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    view = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof import("./room").buildGym> | null>(
    null,
  );
  const [live, set] = useState(false),
    [poster, flip] = useState(1),
    [over, hover] = useState<Station>();
  useEffect(() => {
    const el = canvas.current!,
      scroll = view.current!;
    let dead = false;
    scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2;
    function lost() {
      set(false);
      scene.current?.dispose();
      scene.current = null;
    }
    el.addEventListener("webglcontextlost", lost);
    Promise.all([import("./room"), document.fonts.load("36px Lilita")])
      .then(([{ buildGym }]) => {
        if (
          dead ||
          !el.getContext("webgl2", {
            antialias: true,
            preserveDrawingBuffer: true,
          })
        )
          return;
        scene.current = buildGym(el);
        set(true);
      })
      .catch(() => set(false));
    return () => {
      dead = true;
      el.removeEventListener("webglcontextlost", lost);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);
  function visit(id: Station) {
    if (id === "squat" || id === "bench" || id === "curl")
      go(
        "strength",
        id === "squat"
          ? "Squat"
          : id === "bench"
            ? "Bench press"
            : "Dumbbell curls",
      );
    else go(id === "stair" ? "cardio" : id === "science" ? "lab" : id);
  }
  function hit(e: React.MouseEvent<HTMLCanvasElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    return scene.current?.pick(
      (e.clientX - b.left) / b.width,
      (e.clientY - b.top) / b.height,
    );
  }
  return (
    <div hidden={!visible}>
      <div
        className="fit-gallery"
        ref={view}
        tabIndex={0}
        aria-label="Pan around the gym"
      >
        <div
          className="fit-room"
          style={{
            backgroundImage: "url(" + asset("/portfolio/gym.webp") + ")",
          }}
        >
          <canvas
            ref={canvas}
            aria-hidden="true"
            style={{
              opacity: live ? 1 : 0,
              cursor: over ? "pointer" : "default",
            }}
            onPointerLeave={() => hover(undefined)}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") hover(hit(e));
            }}
            onClick={(e) => {
              const id = hit(e);
              if (id) visit(id);
            }}
          />
          {stations.map((s, i) => (
            <button
              type="button"
              key={s.id}
              className="fit-hot"
              data-hot={s.id === over}
              data-spot={s.id}
              style={anchor(s)}
              aria-label={s.label}
              onClick={() => visit(s.id)}
            >
              <i>✦</i>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="fit-quote">
        <button
          aria-label="Previous poster"
          onClick={() => flip((poster + posters.length - 1) % posters.length)}
        >
          <ChevronLeft />
        </button>
        <div aria-live="polite">
          <small>GYM POSTER · 0{poster + 1} / 08</small>
          <h3>{posters[poster]}</h3>
        </div>
        <button
          aria-label="Next poster"
          onClick={() => flip((poster + 1) % posters.length)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
