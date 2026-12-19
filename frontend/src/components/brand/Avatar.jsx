// Our own speaking characters, drawn from the user's random 16-character hex seed.
// The same seed always gives the same character.

const INK = "#16130f";

const PALETTES = [
  { back: "#ffe3c2", body: "#e8552a", accent: "#3b4cca" },
  { back: "#2f5d50", body: "#ffc857", accent: "#f0835e" },
  { back: "#3b4cca", body: "#f7a8b8", accent: "#ffc857" },
  { back: "#f9d9c9", body: "#7fc4a8", accent: "#e8552a" },
  { back: "#ffc857", body: "#8fb0ff", accent: "#b83e17" },
  { back: "#7a3e6d", body: "#ffd9a0", accent: "#7fc4a8" },
  { back: "#d7e5dc", body: "#c3a6f0", accent: "#e8552a" },
  { back: "#2a251f", body: "#f0835e", accent: "#ffc857" },
];

// `face` is the middle of the face, `top` the top of the head, `side` half its width.
// `limbs` are lines that belong to the object: the mic stand, the mug's handle and steam, the radio's antenna.
const SHAPES = [
  { name: "bubble", face: [32, 28], top: 13, side: 21, body: "M20 13h24a9 9 0 0 1 9 9v13a9 9 0 0 1-9 9H32l-10 9v-9h-2a9 9 0 0 1-9-9V22a9 9 0 0 1 9-9z" },
  { name: "mic", face: [32, 28], top: 10, side: 16, body: "M16 26a16 16 0 0 1 32 0v6a16 16 0 0 1-32 0z", limbs: "M10 33a22 20 0 0 0 44 0M32 53v5M23 58h18" },
  { name: "flame", face: [32, 39], top: 14, side: 17, body: "M34 5c2 10 16 15 16 32a18 18 0 0 1-36 0c0-7 4-11 7-16 1 4 3 6 5 6 4-7 1-14 8-22z" },
  { name: "mug", face: [28, 35], top: 20, side: 16, body: "M12 20h32v24a9 9 0 0 1-9 9H21a9 9 0 0 1-9-9z", limbs: "M44 27h4a6 6 0 0 1 0 13h-4M22 14c-3-3 3-5 0-8M34 14c-3-3 3-5 0-8" },
  { name: "radio", face: [32, 34], top: 20, side: 22, body: "M15 20h34a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5z", limbs: "M41 20l8-11M18 50v5M46 50v5" },
  { name: "book", face: [32, 32], top: 17, side: 22, body: "M32 18c-6-4-14-5-22-3v33c8-2 16-1 22 4 6-5 14-6 22-4V15c-8-2-16-1-22 3z" },
];

const line = { fill: "none", stroke: INK, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };

const EYES = [
  (x, y) => [-6, 6].map((d) => <circle key={d} cx={x + d} cy={y} r="2.5" fill={INK} />),
  (x, y) =>
    [-6, 6].map((d) => (
      <g key={d}>
        <circle cx={x + d} cy={y} r="4.4" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <circle cx={x + d + 1} cy={y} r="2" fill={INK} />
      </g>
    )),
  (x, y) => <path d={`M${x - 9} ${y + 1}q3-4 6 0M${x + 3} ${y + 1}q3-4 6 0`} {...line} />,
  (x, y) => (
    <>
      <circle cx={x - 6} cy={y} r="2.5" fill={INK} />
      <path d={`M${x + 3} ${y}h6`} {...line} />
    </>
  ),
  (x, y) =>
    [-6, 6].map((d) => (
      <g key={d}>
        <circle cx={x + d} cy={y + 1} r="2.4" fill={INK} />
        <path d={`M${x + d - 3} ${y - 4}l6 ${d > 0 ? 1.5 : -1.5}`} {...line} strokeWidth="1.8" />
      </g>
    )),
];

const MOUTHS = [
  (x, y) => <path d={`M${x - 5} ${y}q5 5 10 0`} {...line} />,
  (x, y) => (
    <>
      <path d={`M${x - 6} ${y - 1}h12a6 7 0 0 1-12 0z`} fill={INK} />
      <path d={`M${x - 3} ${y + 4.4}q3-3 6 0a5 5 0 0 1-6 0z`} fill="#f28b82" />
    </>
  ),
  (x, y) => <ellipse cx={x} cy={y + 1.5} rx="3" ry="3.8" fill={INK} />,
  (x, y) => <path d={`M${x - 6} ${y - 1}h12v2a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z`} fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />,
  (x, y) => <path d={`M${x - 4} ${y + 1}q5 2 9-3`} {...line} />,
];

const EXTRAS = [
  () => null,
  // Round glasses
  ({ face: [x, y] }, accent) => (
    <path d={`M${x - 12.5} ${y}a6 6 0 1 0 12 0a6 6 0 1 0-12 0M${x + 0.5} ${y}a6 6 0 1 0 12 0a6 6 0 1 0-12 0`} fill="none" stroke={accent} strokeWidth="2.2" />
  ),
  // Headphones
  ({ face: [x, y], top, side }, accent) => (
    <>
      <path d={`M${x - side} ${y}C${x - side} ${top - 9} ${x + side} ${top - 9} ${x + side} ${y}`} fill="none" stroke={accent} strokeWidth="3" />
      {[x - side - 3, x + side - 3].map((left) => (
        <rect key={left} x={left} y={y - 4} width="6" height="11" rx="3" fill={accent} stroke={INK} strokeWidth="1.4" />
      ))}
    </>
  ),
  // Cap
  ({ face: [x], top }, accent) => (
    <path d={`M${x - 11} ${top + 3}a11 10 0 0 1 22 0h7a2 2 0 0 1 0 3.4h-29z`} fill={accent} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
  ),
  // Bow
  ({ face: [x], top }, accent) => (
    <path d={`M${x + 7} ${top + 2}l-7-5v10zl7-5v10z`} fill={accent} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
  ),
  // Cheeks
  ({ face: [x, y] }, accent) => [-11, 11].map((d) => <circle key={d} cx={x + d} cy={y + 5} r="2.6" fill={accent} opacity="0.75" />),
];

/** Cartoon: flat colour on a bright back. Sketch: ink lines on paper, with the colour printed slightly off. */
function Character({ seed, size }) {
  const pick = (index, list) => list[parseInt(seed.slice(index * 2, index * 2 + 2), 16) % list.length];
  const { back, body, accent } = pick(0, PALETTES);
  const shape = pick(1, SHAPES);
  const isSketch = pick(2, [false, true]);
  const [x, y] = shape.face;

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="rounded-full shrink-0">
      <rect width="64" height="64" fill={isSketch ? "#fbf8f3" : back} />
      <path d={shape.body} fill={body} transform={isSketch ? "translate(2.5 2)" : undefined} />
      {shape.limbs && <path d={shape.limbs} {...line} stroke={isSketch ? INK : accent} strokeWidth="3" />}
      {isSketch && <path d={shape.body} {...line} strokeWidth="2" />}
      {shape.name === "book" && <path d="M32 46v6" {...line} strokeWidth="1.8" />}
      {pick(3, EYES)(x, y - 2)}
      {pick(4, MOUTHS)(x, y + 6)}
      {pick(5, EXTRAS)(shape, accent)}
    </svg>
  );
}

/** The user's Google photo, or their character when they have none. */
export default function Avatar({ user, size = 32 }) {
  if (user?.profilePicture) {
    return (
      <img
        src={user.profilePicture}
        alt=""
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className="rounded-full object-cover ring-1 ring-line shrink-0"
      />
    );
  }
  return <Character seed={user?.avatarSeed || "0000000000000000"} size={size} />;
}
