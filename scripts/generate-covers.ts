import { writeFileSync } from "node:fs";
import { seedWorks } from "../src/db/seed/data";

// Draws the seed covers: npx tsx scripts/generate-covers.ts
const palettes = [
  ["#23395b", "#f1e3c6", "#d98e4a"],
  ["#5b2a36", "#f4dfd0", "#d9a05b"],
  ["#2f4a3c", "#efe8d0", "#c9b458"],
  ["#3d3557", "#ece2f0", "#d98ba3"],
  ["#7a4a2b", "#f7ead6", "#8fb8a8"],
  ["#1f4e5a", "#e6efe6", "#e0a458"],
];

const motifs = [
  (c: string) => `<circle cx="200" cy="400" r="92" fill="${c}"/><path d="M60 470h280M60 500h280M60 530h280" stroke="${c}" stroke-width="6"/>`,
  (c: string) => [0, 1, 2, 3].map((i) => `<circle cx="200" cy="430" r="${34 + i * 34}" fill="none" stroke="${c}" stroke-width="8"/>`).join(""),
  (c: string) => `<path d="M40 540 150 350l60 100 50-70 100 160Z" fill="${c}"/><circle cx="290" cy="330" r="28" fill="${c}"/>`,
  (c: string) => [0, 1, 2, 3, 4].map((i) => `<path d="M40 ${370 + i * 38}q40-34 80 0t80 0 80 0 80 0" fill="none" stroke="${c}" stroke-width="9"/>`).join(""),
  (c: string) => `<path d="M200 310v230M200 350q-90 0-90 90 90 0 90-90M200 400q90 0 90 90-90 0-90-90" fill="${c}" stroke="${c}" stroke-width="8"/>`,
];

function wrap(text: string, max: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines[lines.length - 1];
    if (line && line.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

seedWorks.forEach((work, i) => {
  const [bg, ink, accent] = palettes[i % palettes.length];
  const title = wrap(work.title, 16)
    .map((line, n) => `<tspan x="40" y="${96 + n * 44}">${line}</tspan>`)
    .join("");
  writeFileSync(
    `public/covers/${work.slug}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600"><rect width="400" height="600" fill="${bg}"/><rect x="16" y="16" width="368" height="568" fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="2"/>${motifs[i % motifs.length](accent)}<text fill="${ink}" font-family="Georgia, serif" font-size="36" font-weight="700">${title}</text><text x="40" y="568" fill="${ink}" font-family="Georgia, serif" font-size="20">${work.author}</text></svg>\n`,
  );
});
console.log(`Wrote ${seedWorks.length} covers.`);
