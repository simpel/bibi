// Loads the built design-system libs and bundle into one vm context (no DOM library is
// installed) with react-dom/server bound to the same window.React. Shared by the smoke test and
// the preview check.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { build } from "esbuild";

export async function loadDesignSystem() {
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
  return { context, dir };
}
