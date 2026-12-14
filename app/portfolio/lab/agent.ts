import { local } from "./team";
import { features, forward, initialize, optimize } from "./neural";
import {
  serial,
  type Random,
  type Config,
  type Checkpoint,
  type Environment,
  type Policy,
  type Observation,
  type Transition,
  type Choice,
  type Table,
} from "./protocol";
export function fresh(c: Config): Checkpoint {
  return {
    config: c,
    version: serial,
    episodes: 0,
    tables: c.algorithm === "Independent Q" ? [{}, {}] : [{}],
    net: c.algorithm === "DQN" ? initialize(c) : undefined,
  };
}
export function values(table: Table, key: number, count: number) {
  return table[key] ?? Array<number>(count).fill(0);
}
export function greedy(q: number[]) {
  return q.indexOf(Math.max(...q));
}
export function sample(
  q: number[],
  epsilon: number,
  rand: Random,
  training: boolean,
): Choice {
  const explored = epsilon > 0 && rand() < epsilon;
  const best = greedy(q),
    winners = [best];
  if (training)
    for (let i = best + 1; i < q.length; i++)
      if (q[i] === q[best]) winners.push(i);
  const action = explored
    ? Math.floor(rand() * q.length)
    : training
      ? winners[Math.floor(rand() * winners.length)]
      : best;
  const probability =
    epsilon / q.length +
    (winners.includes(action) ? (1 - epsilon) / winners.length : 0);
  return { action, values: q.slice(), explored, epsilon, probability };
}
export function backup(
  old: number,
  reward: number,
  terminated: boolean,
  gamma: number,
  next: number[],
  sampled?: number,
) {
  return (
    reward +
    (terminated
      ? 0
      : gamma * (sampled === undefined ? Math.max(...next) : next[sampled])) -
    old
  );
}
export function agent(
  env: Environment,
  model: Checkpoint,
  rand: Random,
): Policy & {
  learn(obs: Observation, choice: Choice, t: Transition, next?: Choice): number;
} {
  const { config: c, tables } = model;
  if (c.algorithm === "Independent Q") {
    const read = (o: Observation, i: number) =>
      values(tables[i], local(o, i), 3);
    return {
      choose(o, epsilon, training) {
        const a = sample(read(o, 0), epsilon, rand, training);
        const b =
          c.partner === "Learner"
            ? sample(read(o, 1), epsilon, rand, training)
            : {
                values: [],
                probability: c.partner === "Random" ? 1 / 3 : 1,
                explored: c.partner === "Random",
                action:
                  c.partner === "Random"
                    ? Math.floor(rand() * 3)
                    : 1 + Math.sign(o[3] - o[1]),
              };
        return {
          action: a.action * 3 + b.action,
          probability: a.probability! * b.probability!,
          explored: a.explored || b.explored,
          values: [...a.values, ...b.values],
          epsilon,
        };
      },
      learn(o, choice, t) {
        const errors = [0, 1]
          .slice(0, c.partner === "Learner" ? 2 : 1)
          .map((i) => {
            const row = read(o, i),
              a = i ? choice.action % 3 : Math.floor(choice.action / 3);
            const td = backup(
              row[a],
              t.individual![i],
              t.terminated,
              c.gamma,
              read(t.observation, i),
            );
            row[a] += c.alpha * td;
            tables[i][local(o, i)] = row;
            return td;
          });
        return errors.reduce((s, v) => s + Math.abs(v), 0) / errors.length;
      },
    };
  }
  const read = (o: Observation) =>
    values(tables[0], env.state(o), env.actions.length);
  return {
    choose(o, epsilon, training) {
      if (c.algorithm === "Shortest path")
        return {
          action: env.reference!(o),
          probability: 1,
          values: [],
          explored: false,
          epsilon: 0,
        };
      if (c.algorithm === "Random")
        return {
          action: Math.floor(rand() * env.actions.length),
          probability: 1 / env.actions.length,
          values: [],
          explored: true,
          epsilon: 1,
        };
      return sample(
        model.net ? forward(model.net, features(c, o)).q : read(o),
        epsilon,
        rand,
        training,
      );
    },
    learn(o, choice, t, next) {
      if (model.net) return optimize(model, o, choice.action, t);
      const row = read(o);
      const td = backup(
        row[choice.action],
        t.reward,
        t.terminated,
        c.gamma,
        read(t.observation),
        next?.action,
      );
      row[choice.action] += c.alpha * td;
      tables[0][env.state(o)] = row;
      return td;
    },
  };
}
