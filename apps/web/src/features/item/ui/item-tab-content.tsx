import type { EntityTypeDto, ItemDto } from "@bibi/core";
import type { Locale } from "@bibi/i18n";
import { getTranslations } from "next-intl/server";
import { DeferredSection } from "@/components/states/deferred-section";
import { EntityHistory } from "@/features/audit-log/ui/entity-history";
import { LastEdited } from "@/features/audit-log/ui/last-edited";
import { type CallerAbilities, can } from "@/server/caller-abilities";
import { LayoutsSection } from "../../floor-plan/ui/layouts-section";
import { DemandsSection } from "../../item-demand/ui/demands-section";
import { OccupancySection } from "../../occupancy/ui/occupancy-section";
import { ItemTableBookingSection } from "../../table-booking/ui/item-table-booking-section";
import { hoursKind, type ItemTab } from "../item-tabs";
import { hasCapability } from "./has-capability";
import { ItemDangerArea } from "./item-danger-area";
import { ItemDetailsSection } from "./item-details-section";
import type { ItemFormData } from "./item-form-data";
import { ItemHoursSection } from "./item-hours-section";
import { ItemResolutionSection } from "./item-resolution-section";
import { ItemSections } from "./item-sections";

export type ItemTabContentProps = {
  locale: Locale;
  item: ItemDto;
  type: EntityTypeDto | undefined;
  data: ItemFormData;
  canEdit: boolean;
  tab: ItemTab;
  abilities: CallerAbilities;
};

/** The open tab's sections; each that reads its own data streams in (ADR 0097). */
export async function ItemTabContent({
  locale,
  item,
  type,
  data,
  canEdit,
  tab,
  abilities,
}: ItemTabContentProps) {
  const canSeeOccupancy = can({ abilities, permission: "order:read" });
  const venueName = data.venues.find(({ id }) => id === item.venueId)?.name ?? "";
  switch (tab) {
    case "details":
      return (
        <>
          <ItemDetailsSection item={item} type={type} data={data} canEdit={canEdit} />
          {/* A room's setup and teardown belong to its layouts (ADR 0103), not the room. */}
          {hasCapability({ type, capability: "SETUPS" }) ? null : (
            <ItemSections item={item} type={type} data={data} canEdit={canEdit} show="buffers" />
          )}
          {/* Who edited it last is a footnote of the details, not the header. */}
          <DeferredSection>
            <LastEdited entityType="item" entityId={item.id} />
          </DeferredSection>
          {/* The danger area is the last section of the page's first tab (spec: danger-area). */}
          {can({ abilities, permission: "item:delete" }) ? <ItemDangerArea item={item} /> : null}
        </>
      );
    case "structure":
      return (
        <>
          {hasCapability({ type, capability: "SETUPS" }) ? (
            <>
              <DeferredSection>
                <LayoutsSection locale={locale} itemId={item.id} canEdit={canEdit} />
              </DeferredSection>
              <DeferredSection>
                <ItemTableBookingSection
                  itemId={item.id}
                  name={item.name}
                  timeZone={item.timeZone}
                />
              </DeferredSection>
            </>
          ) : null}
          <ItemSections item={item} type={type} data={data} canEdit={canEdit} show="contents" />
          {hasCapability({ type, capability: "BUNDLE" }) ? (
            <DeferredSection>
              <ItemResolutionSection locale={locale} itemId={item.id} />
            </DeferredSection>
          ) : null}
          <DeferredSection>
            <DemandsSection locale={locale} itemId={item.id} />
          </DeferredSection>
        </>
      );
    case "availability":
      return (
        <>
          <DeferredSection>
            <ItemHoursSection
              locale={locale}
              itemId={item.id}
              kind={hoursKind({ type })}
              venue={item.venueId ? { id: item.venueId, name: venueName } : null}
            />
          </DeferredSection>
          {canSeeOccupancy ? (
            <DeferredSection>
              <OccupancySection locale={locale} itemId={item.id} timeZone={item.timeZone} />
            </DeferredSection>
          ) : null}
        </>
      );
    case "history":
      return (
        <section className="grid grid-cols-1 gap-4">
          <h2 className="text-xl">{(await getTranslations("auditLog"))("history")}</h2>
          <DeferredSection>
            <EntityHistory locale={locale} entityType="item" entityId={item.id} />
          </DeferredSection>
        </section>
      );
  }
}
