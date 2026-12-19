import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";

// Architecture docs for Bibi. Mermaid must come before Starlight so its rehype plugin sees the code blocks.
export default defineConfig({
  integrations: [
    mermaid({ theme: "neutral", autoTheme: true }),
    starlight({
      title: "Bibi architecture",
      sidebar: [
        { label: "Overview", slug: "index" },
        { label: "Structure", items: [{ autogenerate: { directory: "structure" } }] },
        {
          label: "Platform",
          items: [
            "flows/request-lifecycle",
            "flows/parity",
            "flows/authentication",
            "flows/permissions",
            "flows/audit-and-logging",
          ],
        },
        {
          label: "AI",
          items: [
            "flows/assistant",
            "flows/change-preview",
            "flows/search-and-skills",
            "flows/inbound-messages",
          ],
        },
        {
          label: "Orders",
          items: [
            "flows/order-lifecycle",
            "flows/order-intake",
            "flows/requirements-and-run-sheets",
            "flows/tasks-and-notifications",
          ],
        },
        {
          label: "Money",
          items: [
            "flows/payment-providers",
            "flows/payments",
            "flows/invoicing",
            "flows/subscription-billing",
          ],
        },
        {
          label: "Operations",
          items: [
            "flows/table-reservations",
            "flows/background-jobs",
            "flows/mail-and-files",
            "flows/onboarding",
          ],
        },
      ],
    }),
  ],
});
