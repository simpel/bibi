// Builds the runtime of the published Bibi design system from the real @bibi/ui components.
// Writes design-system/bibi/project/components/{bundle.js,bundle.css,lib/react.js,lib/react-dom.js}.

import { realpathSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compile, optimize } from "@tailwindcss/node";
import { build } from "esbuild";

const uiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dsRoot = path.resolve(uiRoot, "../../design-system/bibi");
const outDir = path.join(dsRoot, "project/components");
const libDir = path.join(outDir, "lib");
const MAX_BUNDLE = 6 * 1024 * 1024;
const MAX_LIB = 2 * 1024 * 1024;

const GLOBALS = {
  react: "window.React",
  "react-dom": "window.ReactDOM",
  "react-dom/client": "window.ReactDOM",
};

// Maps react and react-dom to the globals set by lib/react.js and lib/react-dom.js.
function globalsPlugin({ filter }) {
  return {
    name: "react-globals",
    setup(b) {
      b.onResolve({ filter }, (args) => ({ path: args.path, namespace: "react-global" }));
      b.onLoad({ filter: /.*/, namespace: "react-global" }, (args) => ({
        contents: `module.exports = ${GLOBALS[args.path]};`,
        loader: "js",
      }));
      // Stylesheets are compiled separately into bundle.css.
      b.onLoad({ filter: /\.css$/ }, () => ({ contents: "", loader: "js" }));
    },
  };
}
const appGlobals = globalsPlugin({ filter: /^react(-dom(\/client)?)?$/ });
const reactOnly = globalsPlugin({ filter: /^react$/ });

// Mirrors data-theme="dark" on <html> to the `dark` class the app's tokens and `dark:` variants use.
const darkBridge = `(function(){if(typeof document==="undefined")return;var h=document.documentElement;function s(){h.classList.toggle("dark",h.getAttribute("data-theme")==="dark")}s();new MutationObserver(s).observe(h,{attributes:true,attributeFilter:["data-theme"]})})();`;

const common = {
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2020",
  legalComments: "none",
  logLevel: "error",
  define: { "process.env.NODE_ENV": '"production"' },
};

async function buildLib({ name, source, extra = "" }) {
  const result = await build({
    ...common,
    stdin: { contents: source, resolveDir: uiRoot },
    globalName: "__lib",
    footer: { js: `window.${name}=__lib;${extra}` },
    write: false,
    plugins: name === "ReactDOM" ? [reactOnly] : [],
  });
  const file = path.join(libDir, name === "React" ? "react.js" : "react-dom.js");
  await writeFile(file, result.outputFiles[0].text);
  return file;
}

async function buildJs() {
  const result = await build({
    ...common,
    // `useForm` is not part of @bibi/ui's API (apps import react-hook-form), but previews need it to drive `Form`.
    stdin: {
      contents: 'export * from "./src/index.ts";\nexport { useForm } from "react-hook-form";',
      resolveDir: uiRoot,
      loader: "ts",
    },
    globalName: "__bibi",
    plugins: [appGlobals],
    write: false,
    jsx: "automatic",
    banner: { js: darkBridge },
    footer: { js: "window.Bibi=__bibi;" },
  });
  // The IIFE build has no export list; an ESM pass over the workspace source only (packages external) gives it.
  const esm = await build({
    entryPoints: [path.join(uiRoot, "src/index.ts")],
    bundle: true,
    format: "esm",
    packages: "external",
    write: false,
    metafile: true,
    logLevel: "error",
    jsx: "automatic",
    outdir: "out",
    loader: { ".css": "empty" },
  });
  const meta = Object.values(esm.metafile.outputs)[0];
  const components = meta.exports
    .filter((n) => /^[A-Z]/.test(n))
    .sort()
    .map((name) => ({ name }));
  let code = result.outputFiles[0].text;
  const risky = code.match(/<\/script|<!--/g)?.length ?? 0;
  code = code.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
  const head = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: "Bibi", components })} */\n`;
  await writeFile(path.join(outDir, "bundle.js"), head + code);
  return { components: components.length, risky };
}

// Both token files declare --accent: the app's is the shadcn grey hover fill, the design system's is the
// interactive blue that preview.css uses. The compiled app CSS is renamed to --ui-accent so it cannot
// override the design system's value (bundle.css loads after tokens.css). All other shared names resolve alike.
const RENAMED_TOKENS = ["--accent"];

async function buildCss() {
  const base = path.join(uiRoot, "src/styles");
  const source = await readFile(path.join(base, "index.css"), "utf8");
  const compiler = await compile(source, { base, onDependency: () => {} });
  const oxideEntry = path.join(
    realpathSync(path.join(uiRoot, "node_modules/@tailwindcss/vite")),
    "x.js",
  );
  const { Scanner } = createRequire(oxideEntry)("@tailwindcss/oxide");
  const sources = [
    ...(compiler.root === "none"
      ? []
      : compiler.root
        ? [{ ...compiler.root, negated: false }]
        : [{ base, pattern: "**/*", negated: false }]),
    ...compiler.sources,
  ];
  const candidates = new Scanner({ sources }).scan();
  let tailwind = optimize(compiler.build(candidates), { minify: true }).code;
  for (const name of RENAMED_TOKENS)
    tailwind = tailwind.replace(new RegExp(`${name}(?![\\w-])`, "g"), `--ui-${name.slice(2)}`);
  const preview = await readFile(path.join(dsRoot, "preview.css"), "utf8");
  // Previews load the other faces from Google Fonts; the tabular digits are Bibi's own, so inline them.
  const tabular = await readFile(path.join(uiRoot, "src/fonts/schibsted-tabular.woff2"));
  const tabularFace = `@font-face{font-family:"Schibsted Tabular";src:url(data:font/woff2;base64,${tabular.toString("base64")}) format("woff2");font-weight:400 900;font-display:swap;unicode-range:U+0030-0039,U+2212}`;
  const banner =
    "/* Generated by `pnpm --filter @bibi/ui build:design-system`: compiled @bibi/ui CSS, then design-system/bibi/preview.css. */\n";
  await writeFile(
    path.join(outDir, "bundle.css"),
    `${banner}${tabularFace}\n${tailwind}\n/* ---- preview.css ---- */\n${preview}`,
  );
}

await mkdir(libDir, { recursive: true });
await buildLib({ name: "React", source: `module.exports = Object.assign({}, require("react"));` });
await buildLib({
  name: "ReactDOM",
  source: `module.exports = Object.assign({}, require("react-dom"), require("react-dom/client"));`,
});
const { components, risky } = await buildJs();
await buildCss();

let failed = false;
for (const [file, max] of [
  ["bundle.js", MAX_BUNDLE],
  ["lib/react.js", MAX_LIB],
  ["lib/react-dom.js", MAX_LIB],
  ["bundle.css", Infinity],
]) {
  const { size } = await stat(path.join(outDir, file));
  console.log(`${file}: ${(size / 1024).toFixed(1)} KB`);
  if (size > max) {
    failed = true;
    console.error(`${file} exceeds ${max} bytes`);
  }
}
console.log(`components: ${components}; escaped script/comment sequences: ${risky}`);
if (failed) process.exit(1);
