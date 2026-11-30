import { useMemo } from "react";

// générateur pseudo-aléatoire stable (le sapin est identique à chaque chargement)
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CX = 150;
const TIERS = [
  { top: 22, bot: 118, w: 52, c: ["#3f8f55", "#1d5a35"] },
  { top: 70, bot: 188, w: 82, c: ["#378550", "#18502f"] },
  { top: 128, bot: 258, w: 110, c: ["#2f7a49", "#14472a"] },
  { top: 190, bot: 322, w: 134, c: ["#2a7043", "#10401f"] },
  { top: 250, bot: 360, w: 148, c: ["#25663d", "#0d3a1e"] },
];
const BAUBLES = ["#e63946", "#ffd166", "#4cc9f0", "#e63946", "#f1a7ff", "#ffd166", "#e63946", "#4cc9f0"];

function build() {
  const r = rng(7);
  const tiers = TIERS.map((t, i) => {
    const { top, bot, w } = t;
    // bord du bas : branches qui retombent en dents irrégulières
    const n = 7 + i;
    let d = `M${CX} ${top} Q${CX - w * 0.35} ${top + (bot - top) * 0.45} ${CX - w} ${bot - 6}`;
    const tips = [];
    for (let k = 0; k < n; k++) {
      const x0 = CX - w + (2 * w * k) / n;
      const x1 = CX - w + (2 * w * (k + 1)) / n;
      const tipY = bot + 8 + r() * 12;
      const tipX = (x0 + x1) / 2 + (r() - 0.5) * 6;
      d += ` Q${x0 + (x1 - x0) * 0.1} ${tipY - 2} ${tipX} ${tipY} Q${x1 - (x1 - x0) * 0.05} ${bot - 4} ${x1} ${bot - 6}`;
      tips.push([tipX, tipY]);
    }
    d += ` Q${CX + w * 0.35} ${top + (bot - top) * 0.45} ${CX} ${top} Z`;

    // aiguilles : petits traits répartis dans l'étage
    const needles = [];
    const count = 110 + i * 25;
    for (let k = 0; k < count; k++) {
      const p = r();
      const y = top + 6 + p * (bot - top - 4);
      const half = w * (0.1 + 0.9 * p) * 0.92;
      const x = CX + (r() * 2 - 1) * half;
      const dir = x < CX ? -1 : 1;
      const len = 6 + r() * 7;
      const ang = (0.5 + r() * 0.6) * dir;
      needles.push({
        x1: x, y1: y,
        x2: x + Math.sin(ang) * len, y2: y + Math.cos(ang) * len,
        light: r() > 0.55,
      });
    }
    return { ...t, d, tips, needles, id: i };
  });

  // guirlande lumineuse + boules, posées sur le bord des étages
  const lights = [];
  const baubles = [];
  tiers.forEach((t, i) => {
    t.tips.forEach(([x, y], k) => {
      if (k % 2 === 1 && k !== 0 && k !== t.tips.length - 1) {
        lights.push({ x, y: y - 3, delay: (i * 7 + k) * 0.37 % 3, hue: ["#ffe08a", "#ff9aa2", "#9ad7ff", "#ffe08a"][k % 4] });
      }
    });
  });
  const picks = [[0, 3], [1, 1], [1, 5], [2, 2], [2, 6], [3, 3], [3, 7], [4, 1], [4, 5], [4, 9]];
  picks.forEach(([ti, ki], n) => {
    const t = tiers[ti]; const tip = t.tips[ki];
    if (tip) baubles.push({ x: tip[0], y: tip[1] - 11, c: BAUBLES[n % BAUBLES.length] });
  });
  return { tiers, lights, baubles };
}

export default function Tree() {
  const { tiers, lights, baubles } = useMemo(build, []);
  const draw = [...tiers].reverse(); // du plus grand (bas) au plus petit (haut)

  return (
    <svg className="tree-svg" viewBox="0 0 300 400" aria-hidden="true">
      <defs>
        {tiers.map((t) => (
          <linearGradient key={t.id} id={`tg${t.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={t.c[0]} />
            <stop offset="1" stopColor={t.c[1]} />
          </linearGradient>
        ))}
        <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a2a15" />
          <stop offset="0.5" stopColor="#7a4a2b" />
          <stop offset="1" stopColor="#3d2210" />
        </linearGradient>
        <radialGradient id="starg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fffbd0" />
          <stop offset="1" stopColor="#ffc933" />
        </radialGradient>
        <filter id="glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <clipPath id="none"><rect width="300" height="400" /></clipPath>
      </defs>

      {/* ombre au sol */}
      <ellipse cx="150" cy="392" rx="95" ry="7" fill="#000" opacity="0.28" />
      {/* tronc */}
      <rect x="136" y="340" width="28" height="52" rx="3" fill="url(#trunk)" />

      {draw.map((t) => (
        <g key={t.id}>
          {/* ombre portée sous l'étage */}
          <path d={t.d} transform="translate(0 5)" fill="#04200f" opacity="0.5" />
          <path d={t.d} fill={`url(#tg${t.id})`} />
          <clipPath id={`cp${t.id}`}><path d={t.d} /></clipPath>
          <g clipPath={`url(#cp${t.id})`} strokeLinecap="round" strokeWidth="1.4">
            {t.needles.map((n, k) => (
              <line
                key={k}
                x1={n.x1} y1={n.y1} x2={n.x2} y2={n.y2}
                stroke={n.light ? "#5fb877" : "#0b3319"}
                opacity={n.light ? 0.5 : 0.55}
              />
            ))}
            {/* léger voile de neige sur le haut de l'étage */}
            <path d={`M${CX - t.w * 0.45} ${t.top + (t.bot - t.top) * 0.5} Q${CX} ${t.top - 6} ${CX + t.w * 0.45} ${t.top + (t.bot - t.top) * 0.5}`} fill="none" stroke="#fff" strokeWidth="3" opacity="0.18" />
          </g>
        </g>
      ))}

      {/* guirlande de lumières */}
      {lights.map((l, i) => (
        <g key={i}>
          <circle className="bulb" cx={l.x} cy={l.y} r="4.5" fill={l.hue} filter="url(#glow)" style={{ animationDelay: `${l.delay}s` }} />
          <circle cx={l.x} cy={l.y} r="1.8" fill="#fff" opacity="0.95" />
        </g>
      ))}

      {/* boules */}
      {baubles.map((b, i) => (
        <g key={i}>
          <rect x={b.x - 1.5} y={b.y - 9} width="3" height="3" fill="#d4af37" />
          <circle cx={b.x} cy={b.y} r="6.5" fill={b.c} />
          <circle cx={b.x - 2} cy={b.y - 2.2} r="2" fill="#fff" opacity="0.7" />
        </g>
      ))}

      {/* étoile */}
      <g className="star">
        <polygon
          points="150,-2 157,16 177,17 162,29 167,48 150,37 133,48 138,29 123,17 143,16"
          fill="url(#starg)"
          transform="translate(0 8)"
        />
      </g>
    </svg>
  );
}
