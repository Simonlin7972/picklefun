/**
 * How much of the site is translated into each language that is written by hand
 * (Japanese, Vietnamese, Spanish, Korean). Every piece of text is an object with `zh` and `en`;
 * a translation adds its own key next to them.
 *
 *   node scripts/i18n-coverage.mjs           the share done in each language
 *   node scripts/i18n-coverage.mjs ja        and every text still missing in Japanese
 *
 * It fails when a language that is turned on in lib/i18n.ts is missing any text,
 * which keeps a half-translated language from going live.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const ROOT = new URL("..", import.meta.url).pathname;
const DIRS = ["app", "components", "lib"];
const LANGS = ["ja", "vi", "es", "ko"];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) && !name.endsWith(".generated.ts") ? [path] : [];
  });
}

const keyOf = (p) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : null);

/** Every object in the source with both a zh and an en, and where it is. */
function texts(path) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const found = [];
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const keys = new Set(node.properties.map(keyOf));
      // A table over every language (fonts, sizes) is not text to translate.
      if (keys.has("zh") && keys.has("en") && !keys.has("zh-Hans")) {
        const en = node.properties.find((p) => keyOf(p) === "en");
        const { line } = source.getLineAndCharacterOfPosition(node.getStart());
        found.push({ where: `${relative(ROOT, path)}:${line + 1}`, en: en.initializer?.getText(source) ?? "", keys });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

const all = DIRS.flatMap((d) => files(join(ROOT, d))).flatMap(texts);

// Which languages are turned on, read from the list in lib/i18n.ts.
const registry = readFileSync(join(ROOT, "lib/i18n.ts"), "utf8");
const enabled = (lang) => new RegExp(`id: "${lang}"[^}]*enabled: true`).test(registry);

let failed = false;
const only = process.argv[2];
for (const lang of LANGS) {
  const missing = all.filter((t) => !t.keys.has(lang));
  const done = all.length - missing.length;
  const on = enabled(lang);
  console.log(`${lang}  ${String(Math.round((done / all.length) * 100)).padStart(3)}%  ${done}/${all.length}${on ? "  (on)" : ""}`);
  if (only === lang) for (const t of missing) console.log(`  ${t.where}  ${t.en.slice(0, 70)}`);
  if (on && missing.length) failed = true;
}
if (failed) {
  console.error("A language that is turned on is missing translations: run with its code to list them.");
  process.exit(1);
}
