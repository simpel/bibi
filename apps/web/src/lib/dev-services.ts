export type DevService = { name: string; url: string; note: string };

export type DevServicesInput = { webUrl: string; mcpUrl: string; storybookUrl: string };

/** Local services a developer wants to find: the app plus what `docker compose up` runs. */
export function devServices({ webUrl, mcpUrl, storybookUrl }: DevServicesInput): DevService[] {
  return [
    { name: "Web", url: webUrl, note: "The app" },
    { name: "MCP", url: mcpUrl, note: "MCP server for the assistant" },
    {
      name: "Mailpit",
      url: "http://localhost:8025",
      note: "Inbox for all outgoing mail (SMTP :1025)",
    },
    {
      name: "Docs",
      url: "http://localhost:3336",
      note: "Architecture docs (apps/docs), developer API docs at /developers",
    },
    { name: "Storybook", url: storybookUrl, note: "Component library (@bibi/ui)" },
    {
      name: "Umami",
      url: "http://localhost:3334",
      note: "Analytics (admin / umami), needs `docker compose --profile analytics up -d`",
    },
    { name: "Postgres", url: "localhost:5432", note: "Database (pgvector), started by docker:up" },
  ];
}
