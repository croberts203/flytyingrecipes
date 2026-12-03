// Builds voiceover text for ElevenLabs from a video script doc.
// Usage: node tools/vo-from-doc.mjs docs/fly-bench-videos.md > tools/vo/features-2026-12.json
// Each "## N. Title" section becomes one entry (key: slug of the title); its table's last column (Voice) is joined in order.
// Shorts rows (| V1 | hook | clips | voice |) become one entry each, keyed "short-v1" etc.
import { readFileSync } from "node:fs";
const md = readFileSync(process.argv[2], "utf8");
const slug = (t) => t.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = {};
let key = null;
for (const line of md.split("\n")) {
  const h = line.match(/^## (\d+)\. (.+)$/);
  if (h) { key = slug(h[2]); out[key] = []; continue; }
  if (/^## /.test(line)) { key = null; continue; }
  if (!line.startsWith("|") || /^\|\s*-/.test(line)) continue;
  const cells = line.split("|").slice(1, -1).map((c) => c.trim());
  if (/^(Time|#)$/.test(cells[0])) continue;
  const v = cells[0].match(/^V(\d+)$/);
  if (v) { out["short-v" + v[1]] = cells[cells.length - 1]; continue; }
  if (key && /^\d/.test(cells[0])) out[key].push(cells[cells.length - 1]);
}
for (const k in out) if (Array.isArray(out[k])) out[k] = out[k].join("\n\n");
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
