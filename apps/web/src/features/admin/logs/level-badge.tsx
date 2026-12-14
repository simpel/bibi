import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";

const LEVEL_COLOR: Record<string, string> = {
  trace: "var(--muted-foreground)",
  debug: "var(--muted-foreground)",
  info: "var(--primary)",
  warn: "var(--warning)",
  error: "var(--destructive)",
  fatal: "var(--destructive)",
};

const KNOWN = ["trace", "debug", "info", "warn", "error", "fatal"] as const;

type Known = (typeof KNOWN)[number];

const isKnown = ({ level }: { level: string }): boolean =>
  (KNOWN as readonly string[]).includes(level);

export type LevelBadgeProps = { level: string };

export function LevelBadge({ level }: LevelBadgeProps) {
  const t = useTranslations("admin.levels");
  return (
    <StatusBadge
      label={isKnown({ level }) ? t(level as Known) : level}
      color={LEVEL_COLOR[level] ?? "var(--muted-foreground)"}
    />
  );
}
