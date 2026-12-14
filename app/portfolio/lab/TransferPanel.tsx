import type { Transfer } from "./transfer";
import { transferModel } from "./transfer";
import type { Config, Checkpoint, Frame } from "./protocol";
import { evaluate } from "./training";
import { num } from "./Panels";
export function TransferPanel({
  c,
  policy,
  watch,
}: {
  c: Config;
  policy?: Transfer;
  watch: (t: Frame[], m: Checkpoint) => void;
}) {
  if (!policy)
    return (
      <p>
        Waiting for a verified policy. You can also import the Python JSON in
        Files.
      </p>
    );
  const model = transferModel(c, policy),
    trial = evaluate(model, 1);
  return (
    <div className="il-eval">
      <strong>PyTorch · Fitted Q iteration</strong>
      <p>
        Trained offline on {policy.trainedOn.course}. One frozen run here on{" "}
        {c.course} · {trial.summary.successRate ? "finished" : "missed"} ·{" "}
        {trial.summary.steps} steps · return {num(trial.summary.meanReturn)}.
      </p>
      <button onClick={() => watch(trial.trace, model)}>
        Watch PyTorch policy
      </button>
      <small>
        22 states checked on load · max Q difference{" "}
        {policy.error.toExponential(2)}. The network sees position and jump
        phase. Changing the gaps tests transfer to a new course.
      </small>
    </div>
  );
}
