import { useState, type ReactNode } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { study, percent, aggregate } from "./data";
import { standard, version } from "./environment";
import { generations, population, elite } from "./learning";

const title = "The Cartwheel Problem";
function chapters(results: () => void): [string, ReactNode][] {
  const arms = study?.experiments ?? [];
  const full = arms[0]?.runs;
  return [
    [
      "Abstract",
      <>
        Can a motor controller discover a recognizable cartwheel from scalar
        rewards? We study this question with Orbit, a planar robot, and a small
        distribution over motor programs. By isolating landing, symmetry and
        disturbance curriculum, we can separate turning over from arriving
        safely. This interactive project reports simulation experiments carried
        out for JIL.
      </>,
    ],
    [
      "Introduction",
      <>
        I like cartwheels enough to teach one to a machine. My first mistake was
        assuming that turning 360° was the hard part. A spinning body can finish
        a turn on its head. A useful definition of success has to care about the
        route through the movement, too.
      </>,
    ],
    [
      "Problem setup",
      <>
        Each trial starts upright and lasts at most 60 steps of 40 ms. A
        successful robot reaches at least 350° clockwise, supports itself in
        order on the right hand, left hand and left foot between 60° and 345°,
        and averages at least 85° of leg separation during inversion (145–215°).
        In the final three samples it must stay within 13° of upright with |ω|
        &lt; 0.88 rad/s, each hip below 31° and left–right difference below 12°.
        Head contact, rotation past 409° or tipping back past −70° ends a trial
        early.
      </>,
    ],
    [
      "Environment design",
      <>
        The body moves in a vertical plane. Both arms share an opening angle.
        The hips move independently. Three joint servos close 34% of target
        error per step, capped at 10°. The lowest pad determines body height.
        The previous support anchors horizontal translation before support
        transfers. The mass marker combines the pelvis (30%), trunk (30%), head
        (16%) and four limb midpoints (6% each).
        <code>
          α = 5(mu − ω) + 0.36g sin θ + b + ε + F<br />ω ← ω + Δt α &nbsp; ·
          &nbsp; θ ← θ + Δt ω
        </code>
        Here u is commanded angular speed. The effective gravity term is a
        pendulum approximation. Motor scale m varies uniformly by ±4.5%, bias b
        by ±0.085 rad/s², and per-step disturbance ε by ±0.48 rad/s². The angle
        uses radians in the equations.
      </>,
    ],
    [
      "Reward function",
      <>
        An undiscounted episodic objective scores the entire attempt.
        <code>
          R = {standard.rotation}P + {standard.contact}C + {standard.pose}D +{" "}
          {standard.symmetry}S + {standard.landing}L − E
        </code>
        P is peak turn divided by 360°, clipped to [0,1]. C is the fraction of
        three ordered supports achieved. D is 78% normalized mean inverted split
        (saturating at 120°) and 22% the 85° threshold indicator. S is one minus
        mean absolute hip difference divided by 50°, floored at zero. Missing
        inversion gets zero for D and S.
        <code>
          B = exp(−|360−θ°|/24 − |ω|/2 − |l−r|/25
          <br /> − max(0, max(l,r)−22)/38)
          <br />L = 0.75 B + 0.25 I(settled)
        </code>
        B scores terminal stability using hip angles l and r in degrees. Head
        contact sets B to zero. E sums 0.00013α² and 0.00015 times squared joint
        changes in degrees per tick, plus two points for head contact or
        overshoot. This is an effort proxy. There is no direct bonus for passing
        the whole task.
      </>,
    ],
    [
      "Methods",
      <>
        We use the cross-entropy method for episodic policy search. Seven evenly
        spaced knots specify speed and three joint targets. Between knots,
        targets interpolate linearly. Two learned gains correct orientation and
        speed. Their contribution F ramps from zero at 285° to full strength at
        340°, clipping kₚ(2π−θ) − kᵈω to ±18 rad/s² before the ramp. The
        feedback structure is hand-designed. Search learns its gains and the 28
        target values.
        <code>
          μ ← 0.2 μ + 0.8 mean(elites)
          <br />σ ← max(floor, 0.32 σ + 0.68 SD(elites))
        </code>
        Each generation evaluates the current mean and {population - 1} bounded
        Gaussian proposals on the same two disturbances. The top {elite} by mean
        return update the independent sampling distributions. We save the mean
        after {generations} generations. This is direct policy optimization
        without demonstrations or a neural network.
      </>,
    ],
    [
      "Experiments",
      <>
        Each condition starts with the same neutral controller. The default
        curriculum ramps the disturbance scale from 2/18 to one over 17
        generations. Comparisons remove the ramp, the symmetry bonus or the
        entire landing term, one change at a time. Each run spends{" "}
        {generations * population * 2} search trials. Twelve fixed monitoring
        seeds (41001–41012) give a learning curve. Monitoring return for the
        final generation selects the featured training seed. Test seeds are
        separate.
        {study && (
          <>
            {" "}
            Training seeds are {full.map((r) => r.model.seed).join(", ")}. Each
            final controller runs on seeds {study.testStart}–
            {study.testStart + study.testCount - 1}. Every test uses the same
            default reward. The handcrafted reference has a fixed, symmetric
            motion plan and no feedback. The random reference samples new
            targets and gains for each episode.
          </>
        )}
      </>,
    ],
    [
      "Results",
      full?.length ? (
        <>
          {full.filter((r) => r.metrics.success === 1).length} of {full.length}{" "}
          full-reward controllers passed every test. Mean success was{" "}
          {percent(aggregate(full, "success").mean)}. The handcrafted controller
          passed {percent(study!.baselines.baseline.success)}.
          <span className="cw-table">
            <table>
              <thead>
                <tr>
                  <th>Training condition</th>
                  <th>Success</th>
                  <th>Symmetry</th>
                  <th>Turn</th>
                </tr>
              </thead>
              <tbody>
                {arms.map((a) => (
                  <tr key={a.name}>
                    <th>{a.name}</th>
                    <td>{percent(aggregate(a.runs, "success").mean)}</td>
                    <td>{percent(aggregate(a.runs, "symmetry").mean)}</td>
                    <td>{percent(aggregate(a.runs, "full").mean)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </span>
          <button onClick={results}>
            Inspect individual runs <ArrowRight />
          </button>
        </>
      ) : (
        "Awaiting experiment data."
      ),
    ],
    [
      "Discussion",
      study ? (
        <>
          Removing the landing term left the robot able to turn but unable to
          pass the full test. Removing the symmetry term lowered measured
          symmetry while leaving average success unchanged. The difference
          between curriculum conditions is small relative to the spread between
          training seeds. The replay marked best ranks successes first and then
          return. It illustrates what one controller can do. It cannot estimate
          typical performance.
        </>
      ) : (
        "New results are needed for a comparison."
      ),
    ],
    [
      "Limitations",
      <>
        These are exploratory runs. Trials sharing a policy are correlated. The
        small number of training seeds and the chosen thresholds limit
        generalization. Support is imposed geometrically. There is no flight
        phase, contact force solution, self-collision, or full humanoid balance.
        The projected camera, robot shell, clouds and expressions are
        illustrations. This simulator cannot establish real-world safety or
        robot performance.
      </>,
    ],
    [
      "Future work",
      <>
        Test mirrored left-first cartwheels, independent arm control, and a
        larger set of seeds. A future offline model could learn a feedback
        policy in a contact simulator. That would require a new observation
        contract, matching deployed inference and a fresh evaluation.
      </>,
    ],
    [
      "References",
      <>
        1. Mannor, S., Rubinstein, R. Y., and Gat, Y. (2003).{" "}
        <i>The Cross Entropy Method for Fast Policy Search.</i> ICML.
        <br />
        <br />
        2. Sutton, R. S. and Barto, A. G. (2018).{" "}
        <i>Reinforcement Learning: An Introduction.</i> 2nd edition. MIT Press.
      </>,
    ],
  ];
}
export function Paper({ results }: { results: () => void }) {
  const sections = chapters(results);
  const [focus, pick] = useState(0);
  return (
    <div className="cw-reader">
      <nav className="cw-card" aria-label="Paper sections">
        <h3>
          <BookOpen /> Contents
        </h3>
        {sections.map(([label], i) => (
          <button
            key={label}
            aria-pressed={focus === i}
            onClick={() => {
              pick(i);
              document
                .getElementById("cw-section-" + i)
                ?.scrollIntoView({ block: "start" });
              document
                .getElementById("cw-section-" + i)
                ?.focus({ preventScroll: true });
            }}
          >
            {String(i + 1).padStart(2, "0")} · {label}
          </button>
        ))}
      </nav>
      <article>
        <div className="cw-over">
          JIL working paper &nbsp; / &nbsp; {version}
        </div>
        <h2>{title}</h2>
        <h3>Symmetry-Aware Reinforcement Learning for Acrobatic Control</h3>
        <p>Joey · Joes in Love · Computational experiments</p>
        {sections.map(([label, body], i) => (
          <section key={label}>
            <h3 id={"cw-section-" + i} tabIndex={-1}>
              {i + 1}. {label}
            </h3>
            <div>{body}</div>
          </section>
        ))}
        <button
          onClick={() => document.querySelector("dialog.cw")?.scrollTo(0, 0)}
        >
          Back to title
        </button>
      </article>
    </div>
  );
}
