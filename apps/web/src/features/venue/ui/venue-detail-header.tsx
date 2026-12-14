import type { VenueDto } from "@bibi/core";
import { StatusBadge } from "@bibi/ui";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/states/page-header";
import type { RowAccess } from "@/lib/can";
import { VenueRowActions } from "./venue-row-actions";

export type VenueDetailHeaderProps = {
  venue: VenueDto;
  access: RowAccess;
  /** The history list for the "View history" menu entry; `null` without `audit:read`. */
  history?: ReactNode | null;
};

export async function VenueDetailHeader({ venue, access, history }: VenueDetailHeaderProps) {
  const common = await getTranslations("common");
  return (
    <div className="grid gap-4">
      <PageHeader
        title={venue.name}
        description={venue.description ?? undefined}
        actions={
          access.canEdit || history ? (
            <VenueRowActions venue={venue} access={access} history={history} />
          ) : undefined
        }
      />
      <StatusBadge label={common("active")} color={"var(--success)"} />
    </div>
  );
}
