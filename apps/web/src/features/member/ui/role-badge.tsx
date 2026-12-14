import type { FixedRole } from "@bibi/core/schemas";
import { StatusBadge } from "@bibi/ui";
import { useTranslations } from "next-intl";

export type RoleBadgeProps = { role: FixedRole | null };

/** A member's or invitation's fixed role (ADR 0034); admins are outlined. */
export function RoleBadge({ role }: RoleBadgeProps) {
  const t = useTranslations("role");
  return (
    <StatusBadge
      label={t(role ?? "unknown")}
      color={role === "admin" ? "var(--primary)" : undefined}
    />
  );
}
