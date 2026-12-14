"""JIL Islands v1. Run train or evaluate from this directory."""
import argparse
import json
from pathlib import Path

import gymnasium as gym
import numpy as np
import torch
from torch import nn

GAPS = {"Lagoon": (2, 5, 8), "Towers": (3, 5, 7, 9), "Causeway": (1, 4, 6, 9)}
META = dict(environment="jil-islands-v1", algorithm="Fitted Q iteration",
            architecture="22-32-ReLU-3", preprocessing="one-hot(x + 11 * height)",
            actions=["Left", "Right", "Jump"], parameterFormat="row-major W1,b1,W2,b2")


def transition(state, action, cfg):
    height, x = divmod(state, 11)
    dest = x + (-1 if action == 0 else 1)
    invalid = not 0 <= dest <= 10 or (action == 2 and height == 1)
    x = min(10, max(0, dest))
    up = action == 2 and not height
    win = not up and x == 10
    fall = not up and x in GAPS[cfg["course"]]
    reward = cfg["move"] + (cfg["wall"] if invalid else 0)
    reward += cfg["goal"] if win else cfg["hazard"] if fall else 0
    return x + 11 * int(up), reward, win or fall, win


class Islands(gym.Env):
    def __init__(self, cfg):
        self.cfg = cfg
        self.observation_space = gym.spaces.Discrete(22)
        self.action_space = gym.spaces.Discrete(3)

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.state, self.steps = 0, 0
        return self.state, {}

    def step(self, action):
        self.state, r, end, win = transition(self.state, int(action), self.cfg)
        self.steps += 1
        return self.state, float(r), end, not end and self.steps >= self.cfg["limit"], {"success": win}


def data(cfg):
    # Enumerate every reachable nonterminal state-action transition, including mistakes.
    states, rows = [0], []
    for s in states:
        for a in range(3):
            nxt, r, end, _ = transition(s, a, cfg)
            if not end and nxt not in states:
                states.append(nxt)
            rows.append((s, a, r, nxt, float(not end)))
    return rows


@torch.no_grad()
def evaluate(net, cfg):
    ob = torch.eye(22)
    env = Islands(cfg)
    s, _ = env.reset(seed=cfg["seed"] + 1000)
    total, actions = 0.0, []
    while True:
        a = int(net(ob[s]).argmax())
        actions.append(a)
        s, r, end, cut, info = env.step(a)
        total += r
        if end or cut:
            return dict(actions=actions, total=total, success=info["success"], length=len(actions))


def train(net, cfg):
    s, a, r, nxt, live = map(torch.tensor, zip(*data(cfg)))
    opt = torch.optim.Adam(net.parameters(), lr=cfg["rate"])
    eye, metrics = torch.eye(22), []
    # Full-batch fitted Q iteration. Targets remain fixed within each sweep.
    for sweep in range(cfg["sweeps"]):
        with torch.no_grad():
            y = r + cfg["gamma"] * live * net(eye[nxt]).amax(dim=1)
        for _ in range(cfg["epochs"]):
            pred = net(eye[s]).gather(1, a[:, None]).flatten()
            loss = (pred - y).square().mean()
            opt.zero_grad()
            loss.backward()
            opt.step()
        metrics.append(dict(sweep=sweep+1, lastBatchMSE=loss.item(), rollout=evaluate(net, cfg)))
    return metrics


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["train", "evaluate"])
    parser.add_argument("--config", type=Path, default=Path("config.json"))
    parser.add_argument("--model", type=Path, default=Path("course.json"))
    parser.add_argument("--metrics", type=Path, default=Path("metrics.json"))
    args = parser.parse_args()
    doc = json.loads((args.config if args.mode == "train" else args.model).read_text())
    cfg = doc if args.mode == "train" else doc["settings"]
    torch.manual_seed(cfg["seed"])
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    net = nn.Sequential(nn.Linear(22, 32), nn.ReLU(), nn.Linear(32, 3))
    if args.mode == "train":
        metrics = train(net, cfg)
        args.metrics.write_text(json.dumps(metrics, indent=2))
        weights = nn.utils.parameters_to_vector(net.parameters()).detach().tolist()
        doc = dict(**META, settings=cfg, net=dict(inputs=22, hidden=32, outputs=3, weights=weights),
                   parity=net(torch.eye(22)).detach().tolist(), transitions=data(cfg), evaluation=evaluate(net, cfg))
        args.model.write_text(json.dumps(doc, allow_nan=False) + "\n")
    else:
        if any(doc.get(k) != v for k, v in META.items()):
            raise ValueError("Unsupported checkpoint")
        nn.utils.vector_to_parameters(torch.tensor(doc["net"]["weights"]), net.parameters())
        torch.testing.assert_close(net(torch.eye(22)), torch.tensor(doc["parity"]))
    print(json.dumps(evaluate(net, cfg)))


if __name__ == "__main__":
    main()
