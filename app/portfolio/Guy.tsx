import { useId } from "react";

const ink = "#321638";
const skin = "#ffb586";
const both = ["", "translate(360 0) scale(-1 1)"];
export function Glint({
  x,
  y,
  size = 1,
}: {
  x: number;
  y: number;
  size?: number;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      fill="#fffbd1"
      stroke="none"
      d="M0-18C2-4 3-2 13 0C3 2 2 4 0 18C-2 4-3 2-13 0C-3-2-2-4 0-18"
    />
  );
}

function Quiff({ slick }: { slick: boolean }) {
  return (
    <g fill="#482051">
      {slick ? (
        <>
          <path d="M94 138Q73 94 94 67Q61 40 86 16Q92 41 116 26Q174 -9 222 23L211 9Q247 10 256 47Q291 61 266 138L251 119L244 76Q209 54 180 80Q149 54 115 76L108 121Z" />
          <path
            fill="#843777"
            stroke="none"
            d="M94 50Q77 36 87 23Q96 47 125 27Q158 8 196 20Q148 21 134 42Q170 17 214 37Q161 22 144 48Q220 16 246 54Q188 36 179 69Q150 47 108 64Z"
          />
          <path
            fill="#dc6293"
            stroke="none"
            d="M103 47Q128 40 143 29L132 42L166 33Q142 45 131 51L134 44Z"
          />
          <path
            d="M173 74Q169 45 222 47M197 65Q233 46 263 66M104 68Q108 54 133 52"
            fill="none"
            strokeWidth="3.5"
          />
          <path d="M196 62Q157 63 184 91Q155 89 158 65" strokeWidth="4" />
          <path
            d="M258 79L274 70M256 91L270 85M96 81L88 76M96 93L87 87"
            strokeWidth="3"
          />
        </>
      ) : (
        <>
          <path d="M99 147Q72 119 77 90L58 94Q67 70 97 61L75 48Q102 42 121 53Q105 34 110 16Q127 39 148 37Q175 17 190 11L186 27Q233 8 247 26L227 36Q260 31 282 61L266 60Q293 87 263 147L248 129L250 92Q225 108 200 87Q222 90 222 72Q201 101 155 94Q174 88 175 72Q161 89 129 86L111 110L105 134Z" />
          <path
            d="M90 77Q111 57 146 55L125 45Q149 45 173 34L168 44Q203 25 219 27Q177 47 164 62L161 54Q142 71 121 71L132 63Z"
            fill="#944683"
            stroke="none"
          />
          <path
            d="M220 53Q251 43 266 81Q248 64 235 68ZM92 100L105 86L97 117Z"
            fill="#7c3778"
            stroke="none"
          />
          <path
            d="M127 78Q97 104 130 111Q116 106 141 86M228 79Q234 100 254 101M152 36Q152 12 127 13"
            strokeWidth="4"
          />
        </>
      )}
    </g>
  );
}

function Eye({ t, right }: { t: number; right: boolean }) {
  // The round, mismatched eyes and eyebrows narrow and tilt as the face changes.
  const tilt = (1 - t) * (right ? 9 : -12) - t * 11;
  const height = (right ? 20 : 25) * (1 - t) + 9 * t;
  const offset = (right ? 10 : -5) * (1 - t);
  const iris = 8 + 2 * t;
  const clip = useId();
  const shape = `M-24 0Q-21 ${-height * 1.45} 0 ${-height}Q20 ${-height} 24 0Q14 ${height * 1.42} 0 ${height}Q-21 ${height} -24 0Z`;
  return (
    <g
      transform={`translate(143 ${136 + (right ? 5 : -2) * (1 - t)}) rotate(${-tilt})`}
      strokeWidth="3.2"
    >
      <path
        d={`M-29 2Q-18 ${height + 24} 22 ${height - 2}Q-11 ${height + 31} -29 2`}
        fill="#dc736b"
        stroke="none"
      />
      <path d={shape} fill="#fff9e4" />
      <clipPath id={clip}>
        <path d={shape} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <circle cx={offset} r={iris} fill={t >= 0.5 ? "#42e2d4" : "#854261"} />
        <circle cx={offset} r="5.2" fill={ink} stroke="none" />
        <circle cx={offset - 3} cy="-4" r="2.8" fill="white" stroke="none" />
        <path
          d={`M-24 0Q-5 ${-height * 1.35} 24 0V-34H-26Z`}
          fill="#a94160"
          opacity={t * 0.48}
          stroke="none"
        />
      </g>
      <path
        d={`M-29 1Q-15 ${-height * 1.9} 23 -1`}
        fill="none"
        strokeWidth={2 + t * 3}
      />
      <path
        transform={`translate(0 ${-height - 10}) rotate(${right ? -13 * (1 - t) : 13 * (1 - t)})`}
        d={`M-33 -1Q-25 -14 -10 -11L${14 + 12 * t} -7L23 ${1 + 5 * t}Q-11 -9 -33 -1Z`}
        fill="#4d2048"
      />
    </g>
  );
}

function Smile({ t }: { t: number }) {
  if (t < 0.5)
    return (
      <g transform={`rotate(${-8 + 10 * t} 180 202)`} strokeWidth="3.6">
        <path
          d="M145 201Q149 186 171 191Q203 186 209 200Q209 220 180 216Q150 218 145 201Z"
          fill="#722743"
        />
        <path
          d="M161 212Q179 198 200 212Q181 219 161 212"
          fill="#ff7982"
          stroke="none"
        />
        <path
          d="M151 193L154 205L171 209L175 193L179 208L196 205L199 192Q180 188 151 193"
          fill="#fffbd6"
          strokeWidth="2.7"
        />
        <path d="M142 192L138 199M212 193L217 198" fill="none" />
      </g>
    );
  return (
    <g strokeWidth="3" transform={`translate(0 ${-t * 4})`}>
      <path
        fill="#dc625e"
        stroke="none"
        d="M141 199Q169 187 179 191Q188 187 201 191L219 185Q197 219 169 211Z"
      />
      <path d="M143 198Q179 206 217 185M167 213Q178 217 190 212" fill="none" />
      <path
        d="M153 199Q180 204 210 190Q189 212 153 199"
        stroke="none"
        fill="#fffadd"
      />
      <path
        d="M149 192L140 201M210 182Q217 181 222 189"
        fill="none"
        strokeWidth="2.5"
      />
    </g>
  );
}

export function Guy({ progress: t }: { progress: number }) {
  // A single continuous outline keeps the ears, hollow cheeks and broadening
  // jaw attached at every stage. Coordinates are mirrored around x = 180.
  const id = useId();
  const jaw = 115 - 27 * t,
    base = 241 + t * 25,
    chin = 151 - 12 * t;
  const side = `M180 51Q93 43 97 133Q${66 + 25 * t} ${185 - 26 * t} ${jaw} ${216 + 12 * t}Q${130 - 37 * t} ${234 + t * 3} ${chin} ${base - 3}Q${163 - 15 * t} ${base + 2} 180 ${base}`;
  const head = `${side}Q${197 + 15 * t} ${base + 2} ${360 - chin} ${base - 3}Q${230 + 37 * t} ${234 + t * 3} ${360 - jaw} ${216 + 12 * t}Q${294 - 25 * t} ${185 - 26 * t} 263 133Q267 43 180 51Z`;
  return (
    <g
      stroke={ink}
      strokeWidth="5.6"
      fill={skin}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <clipPath id={id}>
          <path d={head} />
        </clipPath>
      </defs>
      {/* Track jacket and heart chain */}
      <g
        transform={`translate(180 0) scale(${0.88 + t * 0.34} 1) translate(-180 0)`}
      >
        <path
          d="M5 332L18 300Q28 284 94 267L80 234Q180 214 280 234L266 267Q331 278 342 300L355 332"
          fill="#733eae"
        />
        <path d="M113 330L97 241L180 234L263 241L247 330" fill="#321e53" />
        <path
          d="M140 210L135 266L113 279L180 332L247 279L225 266L220 210"
          fill="#dc6b63"
        />
        <path
          d="M136 267Q180 286 224 265L239 280L180 324L120 279Z"
          stroke="none"
          fill={skin}
        />
        {both.map((f) => (
          <g key={f} transform={f}>
            <path
              d="M18 312L90 280L96 296L24 329Z"
              fill="#ffbbd1"
              stroke="none"
            />
            <path d="M69 247L108 233L156 330L94 292L105 278Z" fill="#fa509a" />
            <path d="M92 249L103 244L136 306" fill="#ffb390" stroke="none" />
            <path
              d="M129 278Q145 305 180 307"
              stroke="#ffcf45"
              strokeWidth="7"
              fill="none"
            />
          </g>
        ))}
        <path
          d="M180 322C149 306 170 293 180 305C191 292 210 307 180 322Z"
          fill="#ffdb44"
          strokeWidth="3"
        />
      </g>
      {both.map((f) => (
        <g transform={f} key={f}>
          <path
            d="M108 143C77 112 54 144 80 176Q94 197 108 177Z"
            fill="#ed8171"
          />
          <path
            d="M80 151Q85 142 97 160Q85 156 91 169"
            fill="none"
            strokeWidth="3"
          />
        </g>
      ))}
      <path d={head} />
      <g clipPath={`url(#${id})`} stroke="none">
        <path
          d="M79 155L109 99Q169 114 249 91L293 177L290 24L73 22Z"
          fill="#ea8666"
        />
        <path
          d={`M83 176Q92 ${base - 42} 180 ${base - 12}Q253 ${base - 25} 257 110L298 257L173 296L75 239Z`}
          fill="#e57d60"
        />
        {both.map((f) => (
          <g transform={f} key={f}>
            <ellipse
              cx="119"
              cy="172"
              rx="22"
              ry="12"
              opacity={0.64 * (1 - t)}
              fill="#ff7165"
            />
            <g fill="#aa4142" opacity={1 - t}>
              <circle cx="115" cy="168" r="2.6" />
              <circle cx="124" cy="175" r="2" />
              <circle cx="131" cy="168" r="1.8" />
            </g>
            <g opacity={t}>
              <path
                d="M88 153L130 169L151 179L124 198L122 216L137 236L94 220Z"
                fill="#d96c57"
              />
              <path d="M108 163L153 177L123 183Z" fill="#ac4451" />
              <path d="M106 150L133 157L148 169L114 159Z" fill="#ffe0a5" />
              <path d="M105 198L108 221L137 241L103 225Z" fill="#ffda9d" />
            </g>
          </g>
        ))}
        <g opacity={t}>
          <path
            d="M146 225Q180 216 214 225L227 247Q180 267 133 247Z"
            fill="#ffc597"
          />
          <path d="M180 233Q168 247 180 250Q190 245 180 233" fill="#df7e66" />
          <path
            d="M174 244L180 238L186 244"
            fill="none"
            stroke="#8d3748"
            strokeWidth="2.5"
          />
        </g>
      </g>
      <path d={head} fill="none" />
      {t >= 0.75 && (
        <g>
          <circle cx="275" cy="177" r="8" fill="#ffca3d" strokeWidth="3" />
          <Glint x={278} y={173} size={0.64} />
        </g>
      )}
      <Quiff slick={t >= 0.5} />
      {both.map((f, i) => (
        <g transform={f} key={f}>
          <Eye t={t} right={!!i} />
        </g>
      ))}
      <g
        transform={`translate(180 164) scale(${1.17 - 0.49 * t} ${1 - 0.11 * t})`}
        strokeWidth="3.5"
      >
        <path
          d="M-4-21L-19 0Q-25 12 -10 11Q-4 20 8 12Q24 15 20 4L16 1"
          fill={t < 0.5 ? "#fa8a73" : "#ef8965"}
        />
        <path
          d="M-11-2L-5-10M-12 10L-9 11M9 11L12 10"
          stroke="#ffe7ab"
          strokeWidth="4"
        />
      </g>
      <Smile t={t} />
      {t >= 0.75 && (
        <>
          <Glint x={116} y={57} size={0.76} />
          <Glint x={210} y={192} size={0.64} />
        </>
      )}
    </g>
  );
}

export function Mallet() {
  return (
    <g stroke={ink} strokeWidth="4.5" strokeLinejoin="round">
      <rect x="-9" y="10" width="18" height="115" rx="9" fill="#ffb43c" />
      <path d="M-3 33V86" fill="none" stroke="#fff694" strokeWidth="5" />
      <rect x="-12" y="85" width="24" height="42" rx="9" fill="#8b58ed" />
      <path
        d="M-9 99L9 92M-9 111L9 104M-9 122L9 115"
        stroke="#462366"
        strokeWidth="4"
      />
      <rect x="-42" y="-30" width="84" height="60" rx="9" fill="#ff4484" />
      <path d="M-40 11Q0 24 40 11L39 26H-39Z" fill="#c62473" stroke="none" />
      <path d="M-34 -20H34" stroke="#ffb69e" strokeWidth="7" />
      {[-1, 1].map((i) => (
        <g key={i} transform={`scale(${i} 1)`}>
          <rect x="29" y="-34" width="19" height="68" rx="8" fill="#ffcc4d" />
          <path
            d="M35 -25V6"
            stroke="#fff9af"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path
        d="M0 17C-39 -3-12 -27 0 -12C12 -27 39 -3 0 17Z"
        fill="#fff2b5"
        strokeWidth="3.3"
      />
    </g>
  );
}
