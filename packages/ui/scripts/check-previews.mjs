// Runs each component preview's inline script against the built bundle without a browser:
// `ReactDOM.createRoot(el).render(node)` is server-rendered instead. Usage:
//   node scripts/check-previews.mjs [Comp ...]   (no names: every preview that mounts React)
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { loadDesignSystem } from "./design-system-vm.mjs";

const { context, dir } = await loadDesignSystem();
const { ReactDOM, __server } = context;
const element = () => ({
  style: {},
  dataset: {},
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  setAttribute() {},
  getAttribute: () => null,
  appendChild() {},
  addEventListener() {},
});
context.document.getElementById = element;
context.document.querySelector = element;
context.document.querySelectorAll = () => [element()];

const only = process.argv.slice(2);
const names = only.length
  ? only
  : (await readdir(dir, { withFileTypes: true }))
      .filter((d) => d.isDirectory() && !["lib", "Cover"].includes(d.name))
      .map((d) => d.name);

let failed = 0;
for (const name of names) {
  const html = await readFile(path.join(dir, name, "preview.html"), "utf8").catch(() => null);
  if (html === null) {
    console.log(`MISSING  ${name}`);
    failed++;
    continue;
  }
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => m[1],
  );
  if (!scripts.some((s) => s.includes("createRoot"))) {
    if (only.length) console.log(`STATIC   ${name}`);
    continue;
  }
  const rendered = [];
  const original = ReactDOM.createRoot;
  ReactDOM.createRoot = () => ({ render: (node) => rendered.push(__server.renderToString(node)) });
  try {
    for (const s of scripts) vm.runInContext(`(() => {${s}\n})()`, context, { filename: name });
    const size = rendered.join("").length;
    if (!size) throw new Error("rendered nothing");
    console.log(`ok       ${name} (${size} chars)`);
  } catch (error) {
    failed++;
    console.log(`FAIL     ${name}: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    ReactDOM.createRoot = original;
  }
}
process.exit(failed ? 1 : 0);
