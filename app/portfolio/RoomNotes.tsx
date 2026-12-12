import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { journal } from "./joeyProfile";
import { Club, Portrait } from "./Club";
import { history, standings } from "./rivalry";
import { Sticker } from "./Sticker";
import type { RoomPage } from "./room";

type Open = { open: (page: RoomPage) => void };

export function Journal({ open }: Open) {
  const [index, flip] = useState(0);
  const page = journal[index];
  return (
    <>
      <div className="journal-turn">
        <button
          aria-label="Previous journal page"
          disabled={!index}
          onClick={() => flip(index - 1)}
        >
          <ChevronLeft size={19} /> Previous
        </button>
        <span aria-live="polite">
          {index + 1} / {journal.length}
        </span>
        <button
          aria-label="Next journal page"
          disabled={index === journal.length - 1}
          onClick={() => flip(index + 1)}
        >
          Next <ChevronRight size={19} />
        </button>
      </div>
      <article className="dream-paper" key={index} aria-live="polite">
        <Sticker type={page.stamp} />
        <h2>{page.title}</h2>
        {page.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <strong>{page.margin}</strong>
      </article>
      <div className="story-links">
        {index === 0 && (
          <button className="j-action" onClick={() => open("sweater")}>
            My lucky sweater
          </button>
        )}
        {index === 2 && (
          <button className="j-action" onClick={() => open("fold")}>
            Origami Lab
          </button>
        )}
        {index === 3 && (
          <button className="j-action" onClick={() => open("hall")}>
            Hubris Hall of Fame
          </button>
        )}
        <button className="j-action" onClick={() => open("pc")}>
          My work <ChevronRight size={17} />
        </button>
        <button className="j-action" onClick={() => open("album")}>
          Flip through my album
        </button>
      </div>
    </>
  );
}

export function Sweater({ open }: Open) {
  return (
    <>
      <article className="dream-paper pocket-paper">
        <Sticker type="cartwheel" />
        <h2>Note to future Joey</h2>
        <p>
          My favorite thing about myself is my passion. Keep that. Even when
          you’ve folded the same corner seventeen times and it still looks like
          a duck.
        </p>
        <p>
          When you get stuck, put on the lucky sweater. Do one cartwheel. Come
          back and try the fold again.
        </p>
        <p>If you’re still smiling at the duck, I think we’re winning.</p>
        <strong>Love, a very lucky Joey ♥</strong>
      </article>
      <div className="story-links">
        <button className="j-action" onClick={() => open("story")}>
          Read my journal
        </button>
        <button className="j-action" onClick={() => open("album")}>
          See my scrapbook
        </button>
      </div>
    </>
  );
}

export function FoldingLab() {
  const [angle, set] = useState(110);
  // The crease is the y-axis. Rotate the right half of the unit square
  // about it, then project both faces with the same oblique camera.
  const rad = (angle * Math.PI) / 180,
    x = Math.cos(rad),
    z = Math.sin(rad);
  const dx = 98 * x,
    dy = 32 * x - 82 * z;
  const point = (u: number, v: number) =>
    [130 + 76 * v + u * dx, 156 - 58 * v + u * dy].join(",");
  return (
    <>
      <p>
        I fold all kinds of models. A rose, a heart, a bird. I love the moment
        before the first crease, when a square could still be anything.
      </p>
      <div className="fold-grid">
        <div>
          <b>01 / One crease</b>
          <output htmlFor="fold-angle">{angle}°</output>
        </div>
        <svg
          viewBox="0 0 336 204"
          role="img"
          aria-label={
            "Paper folded " + angle + " degrees around its center crease"
          }
        >
          <g stroke="#573456" strokeWidth="2.4" strokeLinejoin="round">
            <path d="M130 156L206 98 108 66 32 124Z" fill="#88e3d7" />
            <path
              d="M130 156L206 98 304 130 228 188Z"
              fill="none"
              strokeDasharray="4 5"
              opacity=".45"
            />
            <path
              d="M32 124L206 98 M108 66L130 156"
              strokeDasharray="3 4"
              opacity=".35"
            />
            <polygon
              points={["130,156", "206,98", point(1, 1), point(1, 0)].join(" ")}
              fill={76 * dy + 58 * dx < 0 ? "#ff89ad" : "#ffc8c5"}
            />
            <line x1="130" y1="156" x2="206" y2="98" strokeDasharray="4 5" />
            <circle cx={130 + dx} cy={156 + dy} r="6" fill="#ffe05e" />
          </g>
          <text
            x={143 + dx}
            y={161 + dy}
            fill="#582747"
            fontFamily="Lilita"
            fontSize="15"
          >
            P
          </text>
        </svg>
        <label htmlFor="fold-angle">Fold angle</label>
        <input
          id="fold-angle"
          type="range"
          min="0"
          max="180"
          value={angle}
          onChange={(e) => set(Number(e.target.value))}
        />
        <div>
          {[0, 90, 180].map((n, i) => (
            <button key={n} aria-pressed={angle === n} onClick={() => set(n)}>
              {["Flat", "Upright", "Folded"][i]}
            </button>
          ))}
        </div>
        <code>
          P (x, z) = ({x.toFixed(2)}, {z.toFixed(2)})
        </code>
      </div>
      <h3>Why I love linear algebra</h3>
      <p>
        Follow the gold dot. It starts one unit to the right of the crease. At
        90° it’s one unit above it. At 180° it lands one unit to the left. A
        rotation in space gives me a reflection on the page.
      </p>
      <p>
        Linear algebra is my favorite part of math. Someday I want to dig into
        the statistics of real folds, too. If I miss a crease by a millimeter,
        where does the tip of a wing end up?
      </p>
    </>
  );
}

export function HubrisHall() {
  const [club] = useState(() => standings(history()));
  return (
    <>
      <div className="silver-award">
        <span>
          2<sup>nd</sup>
        </span>
        <div>
          <small>Joey’s honorary award</small>
          <h2>Bowling against Hannah</h2>
          The podium had room for three. Only two of us showed up.
        </div>
      </div>
      <p>
        I like to find out what someone’s really good at and immediately
        challenge them to it. Here’s how that’s going on this device.
      </p>
      {club.stats.map(
        ({ id, profile, wins, losses, draws, played, prize, achievements }) => (
          <article className="hall-card" key={id}>
            <Portrait id={id} />
            <div>
              <h3>
                {profile.name} · {profile.sport}
              </h3>
              <p>
                {id === "hannah"
                  ? "“You’ve got this, Joey!” she says, saving me the pink ball and bowling another strike. Almost impossible to beat."
                  : "“Out of my lane, loser! Sorry, I was talking to my reflection.”"}
              </p>
              <b>
                {played
                  ? wins +
                    (wins === 1 ? " win · " : " wins · ") +
                    losses +
                    (losses === 1 ? " loss" : " losses") +
                    (draws
                      ? " · " + draws + (draws === 1 ? " draw" : " draws")
                      : "")
                  : "No matches saved yet"}
              </b>
              <div>
                {prize
                  ? "★ " + prize.trophy + " · " + prize.reward + " badge"
                  : "Locked · " + profile.trophy}
              </div>
              {achievements
                .filter((a) => a.earned)
                .map((a) => (
                  <div key={a.label}>✓ {a.label}</div>
                ))}
            </div>
          </article>
        ),
      )}
      <Club />
    </>
  );
}
