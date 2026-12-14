import { transferModel, type Transfer } from "./transfer";
import { useState } from "react";
import { fresh } from "./agent";
import { evaluate, trainable } from "./training";
import { experimentKey, load, save } from "./storage";
import { num } from "./Panels";
import type { Checkpoint, Config, Frame } from "./protocol";

export function better(c: Config, a: Frame, b: Frame) {
  if (a.success !== b.success) return Number(a.success) - Number(b.success);
  if (c.chamber === 2) return a.step - b.step;
  return a.success ? b.step - a.step : a.total - b.total;
}
export function score(c: Config, last: Frame) {
  const key = "record." + experimentKey(c);
  try {
    const best = JSON.parse(load(key) ?? "null");
    if (!best || better(c, last, best) > 0)
      save(
        key,
        JSON.stringify({
          step: last.step,
          total: last.total,
          success: last.success,
        }),
      );
  } catch {}
}
function describe(f: Frame) {
  return (
    (f.success ? "Success" : "Miss") +
    " · " +
    f.step +
    " steps · " +
    num(f.total) +
    " return"
  );
}
export function Challenge({
  model,
  human,
  watch,
  transfer,
}: {
  model: Checkpoint;
  transfer?: Transfer;
  human?: Frame;
  watch: (t: Frame[], m: Checkpoint) => void;
}) {
  const c = model.config;
  const [rival, set] = useState("Random");
  const trained = trainable(c) && model.episodes > 0;
  const opponent =
    transfer && rival === "PyTorch"
      ? transferModel(c, transfer)
      : rival === "My model" && trained
        ? model
        : fresh({
            ...c,
            algorithm:
              rival === "Random"
                ? "Random"
                : trainable(c)
                  ? c.algorithm
                  : c.chamber === 4
                    ? "Joint Q"
                    : "Q-learning",
          });
  const ai = evaluate(opponent, 1).trace,
    last = ai.at(-1)!;
  const delta = human ? better(c, human, last) : 0;
  let best;
  try {
    best = JSON.parse(load("record." + experimentKey(c)) ?? "null");
  } catch {}
  return (
    <>
      <h3>Challenge board</h3>
      <p>
        Play with the controls under the window. Both players get the first
        evaluation reset on this setup.{" "}
        {c.chamber === 2
          ? "Survive the most steps."
          : "Finish first. Fewer steps win on success. Returns break ties between misses."}
      </p>
      <label>
        Opponent
        <select value={rival} onChange={(e) => set(e.target.value)}>
          <option>Random</option>
          {transfer && <option value="PyTorch">Pretrained · PyTorch</option>}
          <option value="Untrained">Untrained greedy policy</option>
          <option value="My model" disabled={!trained}>
            My trained or imported model
          </option>
        </select>
      </label>
      <div className="il-eval">
        <strong>
          {human
            ? delta > 0
              ? "You win!"
              : delta === 0
                ? "Tie game"
                : "Robot wins"
            : "Your turn"}
        </strong>
        <p>You · {human ? describe(human) : "Finish a manual run"}</p>
        <p>Bot · {describe(last)}</p>
        <button onClick={() => watch(ai, opponent)}>Watch opponent</button>
      </div>
      <p>Local best · {best ? describe(best) : "No runs for this setup yet"}</p>
      <p>
        ✦{" "}
        {load("trophy")
          ? "Gradient Star earned · displayed in your garage"
          : "Gradient Star · Train in Maze Runner for 100+ episodes on a 7×7 or larger board and reach 80% evaluation success."}
      </p>
    </>
  );
}
