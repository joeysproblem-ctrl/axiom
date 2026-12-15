import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { github } from "./places";
import { asset } from "@/lib/assets";

export function Story({ id }: { id: "axiom" | "battle" }) {
  const [value, set] = useState(80);
  if (id === "axiom")
    return (
      <>
        <img
          className="cover"
          src={asset("/dream.webp")}
          alt="A hillside path climbing to a stone arch"
        />
        <span className="eyebrow">Interactive education</span>
        <h1>Axiom</h1>
        <p>
          I built Axiom to revisit the math behind AI. Drag a vector, change a
          learning rate or watch an agent learn its way through Gridworld.
        </p>
        <p>
          There are eight interactive labs and a Python workspace. I put Python
          in a separate browser worker so you can stop an experiment without
          interrupting a lesson.
        </p>
        <div className="links">
          <a
            className="j-action"
            target="_blank"
            rel="noreferrer"
            href={asset("/")}
          >
            Launch Axiom <ArrowUpRight />
          </a>
          <a target="_blank" rel="noreferrer" href={github + "/axiom"}>
            Source code <ArrowUpRight />
          </a>
        </div>
      </>
    );
  return (
    <>
      <img
        className="cover"
        src={asset("/portfolio/game.webp")}
        alt="A purple handheld console"
      />
      <span className="eyebrow">Reinforcement learning · In progress</span>
      <h1>Battle Lab</h1>
      <p>
        When should a Pokémon battle agent switch instead of attacking? I’m
        exploring how its choices change when it values rewards several turns
        away.
      </p>
      <p>
        Try this two-turn example with invented rewards. Attack earns 6 now.
        Switch earns 10 next turn.
      </p>
      <div className="experiment">
        <label>
          Weight on next turn · {value}%
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={value}
            onChange={(e) => set(Number(e.target.value))}
          />
        </label>
        <div>
          Attack <i style={{ width: "45%" }} />6
        </div>
        <div>
          Switch <i style={{ width: value * 0.75 + "%" }} />
          {value / 10}
        </div>
        <b aria-live="polite">
          {value === 60
            ? "Both choices tie."
            : value > 60
              ? "Switching has the higher value."
              : "Attacking has the higher value."}
        </b>
      </div>
    </>
  );
}
