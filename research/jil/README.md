# JIL Intelligence Laboratory

Enter the AI Lab from the town map or go straight to `/axiom/portfolio/lab/` on the Pages export. The standalone route, town dialog and non-WebGL fallback all use the same laboratory. The town is built with Three.js. The lab draws the simulations as SVG, including the projected 3D maze and hinged panels. It needs no Python server.

## Try a reproducible run

1. Open Maze Runner. In Setup, set the seed to 42 and leave the defaults at 600 episodes, the 7×7 Atrium and a 90-step cap. Apply. Save setup under Files if you want those defaults next time.
2. Choose Observe, train, pause and step. Inspect bot shows the state after the transition and the decision taken from the previous state. With fast training only a subset of transitions reaches the display. First and Last replay the full recorded episodes. The model bars and overlays always use the current snapshot. Decision Q uses the actual estimates at decision time.
3. Switch to Turbo and resume. Evaluate uses a frozen policy on 20 separate reset seeds. Evaluation replay shows the first one. Try Arrows and Values. A star changes the state even if the robot later returns to the same location. Bit 0 denotes the upper star and bit 1 the left star.
4. Compare policies retrains fresh models from three matched seeds. It does not replace your agent. Check the per-seed returns and completion rates. The shortest-path reference minimizes safe travel distance and ignores bonus rewards.
5. Under Versus, play against a policy on the same first evaluation reset. Your fastest successful run wins, or the higher return if neither agent finishes. CartPole ranks survival time. A challenge record is local to this browser and task configuration. Train for at least 100 episodes in a 7×7 or 9×9 Maze Runner and score at least 80% success in the automatic evaluation for the Gradient Star.
6. Export results + model under Files. The JSON includes episode metrics, first and last training traces, the evaluation trace and metrics, seeds, settings, learned parameters and any comparisons. Import the file into the same chamber for frozen evaluation. Training always starts from scratch. A checkpoint does not contain a paused optimizer or replay buffer. Leaving a chamber cancels its worker and drops unexported runs. Only saved setups, the trophy and personal records persist under `jil.intelligence.v1.`.

## Methods and limitations

The TypeScript implementation is in `app/portfolio/lab`. Protocol and configuration live in `protocol.ts`. Each simulator implements reset, step, state encoding, action names and observation labels. `agent.ts`, `neural.ts` and `training.ts` are independent of React. `jobs.ts` schedules worker batches by transition count and a time budget. Changing speed changes presentation and throughput, never the step equations. CPU steps/s excludes pauses, messaging, rendering and evaluation. Throughput depends on hardware.

Each episode has its own 32-bit seed derived from the run seed, episode index and a separate evaluation offset. Policy sampling, DQN initialization and replay use separate streams. Epsilon is multiplied by decay after each episode. Exploration is uniform over actions, including greedy ones. Training breaks ties randomly. Frozen greedy policies choose the first maximum. A random baseline or random teammate remains stochastic with a reproducible seed.

Q-learning uses the maximum next estimate. SARSA samples and carries the next action. Both set the continuation value to zero at termination and bootstrap through external time limits. Return is the sum of undiscounted rewards. The moving average covers up to 25 completed episodes. SD is sample standard deviation. A deterministic world with fixed start and greedy actions repeats the same path on different evaluation seeds. These repetitions are not independent evidence of generalization.

- **Balancing Act** uses explicit Euler integration at 50 Hz, a 1 kg cart and a uniform hinged rod. Reset samples each component uniformly in [−0.05, 0.05). Exceeding ±2.4 m or ±12° terminates an episode. A still-upright agent at the cap counts as a successful truncation. The table aggregates observations into 5 × 5 × 10 × 10 bins. DQN consumes [x/2.4, velocity/2, angle/(π/15), angular velocity/3]. Its 4 → 24 ReLU → 2 network learns with Adam, Huber loss, 8,192 replay slots, minibatches of 16 every four steps, 128 warmup steps and a frozen target copied every 200 updates. DQN is included in comparisons when selected. The displayed TD error is the sampled transition's error before the optimizer step.
- **Two Minds** starts the robots at position 2 on separate five-cell rails. Each needs to occupy its own randomly placed switch at the same time. Independent Q observes the agent's position, target and an optional one-bit partner occupancy sensor with independent bit flips. It can learn with a second learner, a uniform random partner or a scripted Navigator. Shared rewards average both progress terms. Individual mode gives each agent its own progress plus the common step and completion reward. The team return always uses their mean. The reported TD metric averages the learners' absolute errors. The centralized nine-action table observes both positions and both targets. The radio is an engineered sensor. Solving this task does not demonstrate learned language or a need for communication.
- **Reward Loophole** compares the same star values paid on every re-entry versus once per episode. Collision with a wall while standing on a star cannot pay again. Compare returns with flag completion. Reward changes can reverse the effect.
- **Folded Intelligence** uses three unit panels with parallel hinges around a fixed middle panel. Endpoints rotate rigidly in 45° increments up to ±90°. Progress is the decrease in root mean squared distance of corresponding vertices. An out-of-range action leaves geometry unchanged with a penalty. The two outer panels cannot cross at the allowed angles. This is a kinematic toy model without thickness, elasticity or contact forces.

## Reproduce the offline obstacle-course policy

From this directory, use a separate Python environment. Tested on CPU with Python 3.12. PyTorch is optional for site visitors.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python islands.py train --config config.json --model course.json --metrics metrics.json
python islands.py evaluate --model course.json
```

For the smaller CPU-only build on Linux, install torch from the PyTorch CPU wheel index before installing requirements. The command-line tool uses one CPU thread and deterministic algorithms. The config controls seed, gap layout, time limit, rewards, discount, learning rate, sweeps and epochs per sweep. The metrics export contains the final minibatch MSE of each full-batch sweep and a measured greedy rollout. Run the Gymnasium checker with `python -c 'from gymnasium.utils.env_checker import check_env; from islands import Islands; import json; check_env(Islands(json.load(open("config.json"))), skip_render_check=True)'`.

Open chamber 03 and use Files → Import model with `course.json`. Signals shows the frozen result on the current layout. Watch PyTorch policy replays it, and Versus includes this opponent. Switch courses to probe transfer. A new import supersedes the packaged policy for the current visit. The bundled version is `public/portfolio/lab/course.json`. No request is made to an inference service.

### A transfer experiment

Start on Lagoon with seed 42. Watch the pretrained policy, then select Towers in Setup and apply. Repeat for Causeway. In each case, leave the weights of the pretrained opponent untouched and train a fresh Q-learning agent on the new course for 800 episodes. Both robots receive the same observations and move under the same rules.

The supplied Lagoon network fell on move 3 on Towers and move 1 on Causeway. The freshly trained tables finished both courses in 10 moves. The first observation is identical across courses even though the correct first move can differ. To investigate generalization, try adding a forward-looking gap sensor to the observation and training across multiple layouts. Version the input format when changing the simulator.

### Islands v1 interchange

- The ten-move crossing uses platforms 0–10. Action 0 moves left, 1 moves right and 2 jumps forward. A jump raises the robot one unit and the next move lands. An attempted double jump advances and lands with an invalid-action penalty. Movement clamps to the track. Landing in a gap ends the episode. The flag requires a grounded landing at 10.
- The browser exposes [position, height, next vertical displacement]. Displacement is determined by height. Gymnasium encodes the same state as position + 11 × height in Discrete(22). The model consumes a length-22 one-hot vector. The network has no gap sensor. The three outputs are Q estimates ordered Left, Right, Jump.
- The Python agent performs fitted Q iteration over the complete reachable transition table. Each sweep freezes its Bellman targets and fits them with a 22 → 32 ReLU → 3 PyTorch network. This is full-batch learning with access to the simulator. The live browser agent learns from sampled experience.
- The JSON includes environment version, training settings, preprocessing, action mapping, architecture, row-major parameters W1, b1, W2, b2, transition fixtures, PyTorch outputs for every input and the greedy evaluation. The browser rejects incompatible metadata, malformed parameters and output errors above 1e−5. From the repository root, `npm test -- tests/islands.test.ts` checks numerical parity, transition parity and greedy rollout agreement.

## Reference runs

The defaults were developed and checked on seeds 42, 43 and 44. These are development checks, not held-out benchmarks. Change seeds and layouts to test another hypothesis.

| Experiment | Observed outcome |
| --- | --- |
| Maze, Q-learning and SARSA | Both finished in 12 moves at all three seeds. The safe-path baseline matched them. Random reached no flags in the 60 resets. |
| CartPole, 2,100 episodes | Tabular Q averaged 193.8, 169.75 and 172.5 steps. DQN averaged 200, 91.85 and 200. Random averaged 20.85, 25.35 and 25. |
| Reward Loophole | Renewable payouts yielded 67 return with no finishes. One-use stars yielded 14.6, 12.2 and 14.6 with successful finishes. |
| Two Minds | Independent and centralized tables achieved 100% cooperation in the default evaluations. Random joint moves achieved 40%, 30% and 30%. |
| Offline Lagoon | The exported network reached the flag in 10 moves with return 9. Maximum absolute output difference between Python and browser was about 1.15 × 10⁻⁶. |
