import { courseActions } from "./course";
import { features, forward, validateNet, type Network } from "./neural";
import { fresh } from "./agent";
import { config, defaults, type Config } from "./protocol";
export type Transfer = { net: Network; trainedOn: Config; error: number };
export function policy(input: unknown): Transfer {
  if (!input || typeof input !== "object") throw Error("Missing export");
  const doc = input as Record<string, unknown>;
  if (
    doc.environment !== "jil-islands-v1" ||
    doc.algorithm !== "Fitted Q iteration" ||
    doc.parameterFormat !== "row-major W1,b1,W2,b2" ||
    doc.architecture !== "22-32-ReLU-3" ||
    doc.preprocessing !== "one-hot(x + 11 * height)" ||
    JSON.stringify(doc.actions) !== JSON.stringify(courseActions) ||
    !doc.settings ||
    typeof doc.settings !== "object"
  )
    throw Error("Unknown policy");
  const trainedOn = config({
    ...defaults(3),
    ...doc.settings,
    chamber: 3,
    algorithm: "Q-learning",
  });
  const net = validateNet(doc.net as Network, 22, 32, 3);
  const expected = doc.parity;
  if (!Array.isArray(expected) || expected.length !== 22)
    throw Error("Parity fixtures missing");
  let error = 0;
  for (let i = 0; i < 22; i++) {
    const row = expected[i];
    if (
      !Array.isArray(row) ||
      row.length !== 3 ||
      row.some((v) => !Number.isFinite(v))
    )
      throw Error("Parity fixture shape");
    const q = forward(net, features(trainedOn, [i % 11, Math.floor(i / 11)])).q;
    q.forEach((v, a) => (error = Math.max(error, Math.abs(v - row[a]))));
  }
  if (error > 1e-5) throw Error("Forward pass mismatch");
  return { net, trainedOn, error };
}
export function transferModel(c: Config, p: Transfer) {
  return { ...fresh({ ...c, algorithm: "Q-learning" }), net: p.net };
}
