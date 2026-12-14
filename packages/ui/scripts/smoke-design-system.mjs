// Smoke test without a browser: loads the built libs and bundle into one vm context and
// server-renders a few real components with the bundled React (no DOM library is installed).
import { loadDesignSystem } from "./design-system-vm.mjs";

const { context } = await loadDesignSystem();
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
