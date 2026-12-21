// Draws a score card image people can post. It holds no name, email or transcript: only the
// question, the scores and Bolu.

const W = 1080;
const H = 1350;
const INK = "#16130f";
const PAPER = "#f4efe6";
const EMBER = "#e8552a";
const MUTED = "#675f54";
const HEADING = '"Bricolage Grotesque", "Segoe UI", sans-serif';
const BODY = 'Geist, "Segoe UI", sans-serif';

const wrap = (ctx, text, maxWidth, maxLines) => {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    lines.push(line);
    line = word;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && lines.join(" ").length < text.length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[\s,.;:]+\S*$/, "")}…`;
  }
  return lines;
};

const loadSvg = (svgElement) =>
  new Promise((resolve, reject) => {
    const markup = new XMLSerializer().serializeToString(svgElement);
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not draw Bolu."));
    };
    img.src = url;
  });

/** Returns a PNG blob. `mascot` is an <svg> element already on the page. */
export async function makeScoreCard({ score, prompt, metrics, fillerCount, mascot, site }) {
  await Promise.all([document.fonts.load(`700 100px ${HEADING}`), document.fonts.load(`500 40px ${BODY}`)]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = EMBER;
  ctx.fillRect(0, 0, W, 14);

  // Wordmark
  ctx.textBaseline = "alphabetic";
  ctx.font = `600 46px ${BODY}`;
  ctx.fillStyle = INK;
  ctx.fillText("Speak", 90, 140);
  const speak = ctx.measureText("Speak").width;
  ctx.fillStyle = EMBER;
  ctx.fillText("/", 90 + speak, 140);
  ctx.fillStyle = INK;
  ctx.fillText("Forge", 90 + speak + ctx.measureText("/").width, 140);

  ctx.font = `500 34px ${BODY}`;
  ctx.fillStyle = MUTED;
  ctx.fillText("My speaking score today", 90, 250);

  // Score ring
  const cx = 300;
  const cy = 500;
  const r = 190;
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#e2d9c8";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = EMBER;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.max(1, score)) / 100);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = `700 150px ${HEADING}`;
  ctx.fillText(String(score), cx, cy + 50);
  ctx.font = `500 30px ${BODY}`;
  ctx.fillStyle = MUTED;
  ctx.fillText("out of 100", cx, cy + 100);
  ctx.textAlign = "left";

  // Bolu
  if (mascot) {
    try {
      const img = await loadSvg(mascot);
      ctx.drawImage(img, 640, 300, 340, (340 * 140) / 120);
    } catch {
      // The card still works without the picture.
    }
  }

  // Question
  ctx.font = `500 30px ${BODY}`;
  ctx.fillStyle = MUTED;
  ctx.fillText("The question", 90, 800);
  ctx.font = `700 50px ${HEADING}`;
  ctx.fillStyle = INK;
  wrap(ctx, `“${prompt}”`, W - 180, 3).forEach((line, i) => ctx.fillText(line, 90, 870 + i * 62));

  // Small scores
  const items = [...metrics, { label: "Filler words", value: fillerCount }];
  const colW = (W - 180) / items.length;
  items.forEach((item, i) => {
    const x = 90 + i * colW;
    ctx.font = `700 64px ${HEADING}`;
    ctx.fillStyle = item.label === "Filler words" ? EMBER : INK;
    ctx.fillText(String(item.value), x, 1135);
    ctx.font = `500 28px ${BODY}`;
    ctx.fillStyle = MUTED;
    ctx.fillText(item.label, x, 1180);
  });

  ctx.fillStyle = INK;
  ctx.fillRect(0, H - 110, W, 110);
  ctx.font = `500 32px ${BODY}`;
  ctx.fillStyle = PAPER;
  ctx.fillText("Practice speaking free at", 90, H - 45);
  ctx.fillStyle = "#ff9a5c";
  ctx.textAlign = "right";
  ctx.fillText(site, W - 90, H - 45);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
