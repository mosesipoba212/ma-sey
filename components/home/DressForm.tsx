/**
 * Dress form on a wooden tripod, drawn as SVG, with one outfit layer per look.
 * Layers are flat, simplified illustrations of the six looks in data/products.ts.
 */
import { formMeasurements } from "@/data/products";

const S = "#9a9a96"; // garment outline
const ICE = "#eef1f2";
const IVORY = "#f4f2ed";
const BLACK = "#1a1a1a";
const MARL = "#b8bcbf";

// shared shapes
const JACKET =
  "M128 58 C 140 66 160 66 172 58 C 204 66 230 76 236 96 L 246 300 L 228 302 L 222 140 C 216 175 200 205 202 240 C 206 265 218 280 220 306 H 80 C 82 280 94 265 98 240 C 100 205 84 175 78 140 L 72 302 L 54 300 L 64 96 C 70 76 96 66 128 58 Z";
const PENCIL = "M90 296 H210 L 205 472 H 95 Z";
const KNIT =
  "M132 54 h36 v10 C 200 70 226 78 232 96 L 244 290 L 230 292 L 220 140 C 216 175 200 210 202 272 H 98 C 100 210 84 175 80 140 L 70 292 L 56 290 L 68 96 C 74 78 100 70 132 64 Z";

function Ball({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <circle cx={cx} cy={cy} r={r} fill="url(#ms-steel)" />;
}

function Belt({ y = 232 }: { y?: number }) {
  return (
    <g>
      <rect x="94" y={y} width="112" height="8" fill="#f3f1ec" stroke={S} strokeWidth=".6" />
      <Ball cx={130} cy={y + 4} r={3} />
      <Ball cx={142} cy={y + 4} r={2.2} />
    </g>
  );
}

function KnitRibs() {
  return (
    <g stroke="#a7abae" strokeWidth=".5">
      <path d="M110 120 V268" /><path d="M124 100 V270" /><path d="M138 90 V272" />
      <path d="M162 90 V272" /><path d="M176 100 V270" /><path d="M190 120 V268" />
    </g>
  );
}

/** Six outfit layers, index = look index (0–5). */
const LAYERS = [
  // 01 — ice collarless V-neck jacket, ice pencil skirt
  <g key="0">
    <path d={PENCIL} fill={ICE} stroke={S} strokeWidth=".8" />
    <path d="M150 444 V472" stroke={S} strokeWidth=".8" />
    <path d={JACKET} fill={ICE} stroke={S} strokeWidth=".8" />
    <path d="M128 58 L150 168 L172 58" fill="none" stroke={S} strokeWidth=".8" />
    <path d="M150 168 V306" stroke={S} strokeWidth=".6" />
    <Ball cx={150} cy={186} r={4.2} />
  </g>,
  // 02 — ice funnel-collar jacket, steel-ball belt, ice pencil skirt
  <g key="1">
    <path d={PENCIL} fill={ICE} stroke={S} strokeWidth=".8" />
    <path d="M150 444 V472" stroke={S} strokeWidth=".8" />
    <path d={JACKET} fill={ICE} stroke={S} strokeWidth=".8" />
    <path d="M122 28 L178 28 L180 70 C 162 78 138 78 120 70 Z" fill={ICE} stroke={S} strokeWidth=".8" />
    <path d="M150 74 V306" stroke={S} strokeWidth=".6" />
    <Belt y={234} />
    <Ball cx={237} cy={294} r={3} />
    <Ball cx={63} cy={294} r={3} />
  </g>,
  // 03 — grey marl knit, ice pencil skirt, belt
  <g key="2">
    <path d="M92 270 H208 L 205 472 H 95 Z" fill={ICE} stroke={S} strokeWidth=".8" />
    <path d="M150 444 V472" stroke={S} strokeWidth=".8" />
    <path d={KNIT} fill={MARL} />
    <path d="M132 54 h36" stroke="#9fa3a6" strokeWidth="3" />
    <KnitRibs />
    <Belt y={266} />
  </g>,
  // 04 — grey marl knit, black pencil skirt (steel-stud gather at back)
  <g key="3">
    <path d="M100 262 H200 C 206 330 208 400 204 452 H 96 C 92 400 94 330 100 262 Z" fill={BLACK} />
    <path d="M150 420 V452" stroke="#444" strokeWidth=".8" />
    <path d={KNIT} fill={MARL} />
    <path d="M132 54 h36" stroke="#9fa3a6" strokeWidth="3" />
    <KnitRibs />
  </g>,
  // 05 — black leather collarless jacket (snap front), black pencil skirt
  <g key="4">
    <path d="M92 290 H208 L 204 470 C 180 476 168 462 150 470 H 96 Z" fill={BLACK} />
    <path
      d="M128 56 C 140 62 160 62 172 56 C 204 64 230 74 236 96 L 250 312 L 230 314 L 222 140 C 216 175 202 205 204 240 C 206 262 214 278 214 298 H 86 C 86 278 94 262 96 240 C 98 205 84 175 78 140 L 70 314 L 50 312 L 64 96 C 70 74 96 64 128 56 Z"
      fill="#1c1c1c"
    />
    <path d="M128 56 C 140 66 160 66 172 56" fill="none" stroke="#3a3a3a" strokeWidth="1" />
    <path d="M150 64 V298" stroke="#333" strokeWidth=".8" />
    {[96, 146, 196, 246].map((y) => (
      <circle key={y} cx={150} cy={y} r={2.4} fill="#2e2e2e" stroke="#444" strokeWidth=".4" />
    ))}
  </g>,
  // 06 — ivory collarless jacket, ivory skirt gathered to a steel ball
  <g key="5">
    <path d="M92 282 H208 C 212 340 208 390 202 446 C 186 454 168 442 150 452 C 132 442 114 454 98 446 C 92 390 88 340 92 282 Z" fill={IVORY} stroke="#a6a39b" strokeWidth=".8" />
    <g stroke="#b9b6ae" strokeWidth=".6" fill="none">
      <path d="M150 336 C 130 320 112 300 100 288" /><path d="M150 336 C 170 320 188 300 200 288" />
      <path d="M150 336 C 124 350 110 380 104 420" /><path d="M150 336 C 176 350 190 380 196 420" />
      <path d="M150 336 C 140 370 136 410 134 446" /><path d="M150 336 C 160 370 164 410 166 446" />
      <path d="M150 336 C 146 310 146 296 146 284" /><path d="M150 336 C 154 310 154 296 154 284" />
    </g>
    <Ball cx={150} cy={336} r={6} />
    <path d={JACKET} fill={IVORY} stroke="#a6a39b" strokeWidth=".8" transform="translate(150 0) scale(1 .96) translate(-150 0)" />
    <path d="M128 56 L150 150 L172 56" fill="none" stroke="#a6a39b" strokeWidth=".8" />
    <path d="M150 150 V294" stroke="#a6a39b" strokeWidth=".6" />
    <Ball cx={150} cy={168} r={4} />
  </g>,
];

export function DressFormSvg({ active, label }: { active: number; label: string }) {
  const m = formMeasurements;
  return (
    <svg viewBox="0 0 300 620" role="img" aria-label={label} className="block h-full w-full overflow-visible">
      <defs>
        <radialGradient id="ms-steel" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".25" stopColor="#cfd3d6" />
          <stop offset=".6" stopColor="#7d8286" />
          <stop offset="1" stopColor="#232527" />
        </radialGradient>
        <linearGradient id="ms-wood" x1="0" x2="1">
          <stop offset="0" stopColor="#b98653" />
          <stop offset=".5" stopColor="#d6a874" />
          <stop offset="1" stopColor="#b07e4c" />
        </linearGradient>
      </defs>

      {/* wooden tripod stand */}
      <g fill="url(#ms-wood)">
        <rect x="145" y="340" width="10" height="170" rx="3" />
        <path d="M146 500 C 130 540 112 575 96 606 L 104 610 C 122 580 140 548 154 512 Z" />
        <path d="M154 500 C 170 540 188 575 204 606 L 196 610 C 178 580 160 548 146 512 Z" />
        <path d="M146 505 L 147 614 L 153 614 L 154 505 Z" opacity=".8" />
      </g>

      {/* torso */}
      <path
        d="M130 40 h40 v18 C 200 66 228 74 232 92 C 236 110 222 120 220 150 C 218 185 196 210 196 240 C 196 270 218 290 216 330 L 206 352 H 94 L 84 330 C 82 290 104 270 104 240 C 104 210 82 185 80 150 C 78 120 64 110 68 92 C 72 74 100 66 130 58 Z"
        fill="#f1efea"
        stroke="#c9c6bf"
        strokeWidth="1"
      />
      <ellipse cx="150" cy="40" rx="22" ry="5" fill="url(#ms-wood)" />
      <rect x="147" y="28" width="6" height="12" fill="url(#ms-wood)" />
      <path d="M150 62 V 350" stroke="#d8d5ce" strokeWidth=".6" />

      {LAYERS.map((layer, i) => (
        <g key={i} className={`ms-look ${i === active ? "is-on" : ""}`} aria-hidden={i !== active}>
          {layer}
        </g>
      ))}

      {/* measurements */}
      <g className="ms-measure" aria-hidden="true">
        <line x1="40" y1="150" x2="260" y2="150" />
        <text x="264" y="152">BUST {m.bust}</text>
        <line x1="40" y1="240" x2="260" y2="240" />
        <text x="264" y="242">WAIST {m.waist}</text>
        <line x1="40" y1="325" x2="260" y2="325" />
        <text x="264" y="327">HIP {m.hip}</text>
        <text x="264" y="342" className="ms-note">{m.unit.toUpperCase()} · {m.note}</text>
      </g>
    </svg>
  );
}
