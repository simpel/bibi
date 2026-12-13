// Smoke test without a browser: loads the built libs and bundle into one vm context and
// server-renders a few real components with the bundled React (no DOM library is installed).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { build } from "esbuild";

const uiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(uiRoot, "../../design-system/bibi/project/components");

const context = vm.createContext({
  console,
  setTimeout,
  clearTimeout,
  queueMicrotask,
  MessageChannel,
  TextEncoder,
  TextDecoder,
});
// Minimal stand-in: some dependencies create a scratch element when they load.
const node = () => ({
  style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  childNodes: [],
  setAttribute() {},
  appendChild() {},
  insertBefore() {},
  removeChild() {},
  addEventListener() {},
  removeEventListener() {},
});
context.document = {
  ...node(),
  head: node(),
  body: node(),
  documentElement: { ...node(), getAttribute: () => null },
  createElement: node,
  createTextNode: node,
  createComment: node,
  createDocumentFragment: node,
  getElementsByTagName: () => [],
  querySelector: () => null,
  querySelectorAll: () => [],
};
context.MutationObserver = class {
  observe() {}
};
context.window = context;
context.self = context;
const load = async (file) =>
  vm.runInContext(await readFile(path.join(dir, file), "utf8"), context, { filename: file });

await load("lib/react.js");
await load("lib/react-dom.js");
await load("bundle.js");

// react-dom/server bound to the same window.React as the bundle.
const server = await build({
  stdin: { contents: `window.__server = require("react-dom/server");`, resolveDir: uiRoot },
  bundle: true,
  format: "iife",
  platform: "browser",
  write: false,
  minify: true,
  logLevel: "error",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "g",
      setup(b) {
        b.onResolve({ filter: /^react$/ }, (a) => ({ path: a.path, namespace: "g" }));
        b.onLoad({ filter: /.*/, namespace: "g" }, () => ({
          contents: "module.exports = window.React;",
        }));
      },
    },
  ],
});
vm.runInContext(server.outputFiles[0].text, context);

const { React, Bibi, ReactDOM, __server } = context;
const names = ["Button", "Badge", "Card", "CardHeader", "CardTitle", "CardContent"];
const missing = names.filter((n) => !Bibi[n]);
if (missing.length || typeof ReactDOM.createRoot !== "function") {
  console.error("missing:", missing, "createRoot:", typeof ReactDOM.createRoot);
  process.exit(1);
}
const h = React.createElement;
const html = __server.renderToString(
  h(
    "div",
    null,
    h(Bibi.Button, null, "Save"),
    h(Bibi.Badge, null, "Confirmed"),
    h(
      Bibi.Card,
      null,
      h(Bibi.CardHeader, null, h(Bibi.CardTitle, null, "Lunch")),
      h(Bibi.CardContent, null, "12 guests"),
    ),
  ),
);
console.log(html);
console.log(`ok: ${Object.keys(Bibi).length} exports, ReactDOM.createRoot present`);
process.exit(0);
