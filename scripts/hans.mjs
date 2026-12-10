/**
 * Writes lib/hans.generated.ts, the tables that turn the site's Traditional Chinese
 * into Simplified Chinese (mainland wording: 影片 → 视频, 列印 → 打印).
 *
 * Every Chinese string in the source is converted here with OpenCC, so the converter
 * and its dictionaries stay out of the page. The page gets a character table, plus
 * the whole strings whose wording changes beyond their characters.
 *
 *   node scripts/hans.mjs          rewrite the tables
 *   node scripts/hans.mjs --check  fail if they are out of date
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import OpenCC from "opencc-js";
import ts from "typescript";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "lib/hans.generated.ts");
const DIRS = ["app", "components", "lib"];

/** Wording OpenCC gets wrong for this site: Traditional on the left, what to write instead. */
const OVERRIDES = {
  // "On the line", not "online": 廚房線上, 邊線上.
  線上: "线上",
  // Mainland sites say 离线 for offline; 脱机 reads as dated.
  離線: "离线",
  觸控: "触控",
  // Mainland units and place names.
  公尺: "米",
  公分: "厘米",
  雪梨: "悉尼",
};

const CJK = /[㐀-鿿豈-﫿]/;
const opencc = OpenCC.Converter({ from: "twp", to: "cn" });
/** The whole-string conversion, with the overrides kept out of OpenCC's hands. */
const phrase = (s, keys = Object.keys(OVERRIDES)) => {
  if (!keys.length) return opencc(s);
  const [key, ...rest] = keys;
  return s
    .split(key)
    .map((part) => phrase(part, rest))
    .join(OVERRIDES[key]);
};
const char = OpenCC.Converter({ from: "tw", to: "cn" });

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) && path !== OUT ? [path] : [];
  });
}

/** A translation's own text (`ja: "…"` and the like), which is not Chinese to convert. */
const inTranslation = (node) => {
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isPropertyAssignment(n)) return ["ja", "vi", "es"].includes(n.name.getText());
    if (ts.isObjectLiteralExpression(n) || ts.isStatement(n)) return false;
  }
  return false;
};

/** Every piece of text written in the source that has Chinese in it. */
function strings(path) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const found = [];
  const visit = (node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      if (CJK.test(node.text) && !inTranslation(node)) found.push(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

const all = new Set(DIRS.flatMap((d) => files(join(ROOT, d))).flatMap(strings));
const sorted = [...all].sort();

const chars = new Map();
for (const s of sorted) {
  for (const c of s) {
    if (!CJK.test(c) || chars.has(c)) continue;
    const to = char(c);
    if (to !== c) chars.set(c, to);
  }
}
const byChar = (s) => [...s].map((c) => chars.get(c) ?? c).join("");

const phrases = {};
for (const s of sorted) {
  const to = phrase(s);
  if (to !== byChar(s)) phrases[s] = to;
}

const keys = [...chars.keys()].join("");
const values = [...chars.values()].join("");
if (keys.length !== values.length) throw new Error("A character converted to more than one character.");

const out = `// Written by scripts/hans.mjs from the Chinese in the source. Do not edit: run \`node scripts/hans.mjs\`.

/** Traditional characters, and at the same place in the next string, their Simplified forms. */
export const HANT = ${JSON.stringify(keys)};
export const HANS = ${JSON.stringify(values)};

/** Whole strings whose mainland wording differs from a character-by-character conversion. */
export const PHRASES: Record<string, string> = ${JSON.stringify(phrases, null, 2)};
`;

if (process.argv.includes("--check")) {
  const now = (() => {
    try {
      return readFileSync(OUT, "utf8");
    } catch {
      return "";
    }
  })();
  if (now !== out) {
    console.error(`${relative(ROOT, OUT)} is out of date: run node scripts/hans.mjs`);
    process.exit(1);
  }
  console.log(`${relative(ROOT, OUT)} is up to date.`);
} else {
  writeFileSync(OUT, out);
  console.log(`Wrote ${relative(ROOT, OUT)}: ${chars.size} characters, ${Object.keys(phrases).length} phrases from ${all.size} strings.`);
}
