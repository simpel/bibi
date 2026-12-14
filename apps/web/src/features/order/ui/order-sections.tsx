import type { OrderDto, Permission } from "@bibi/core";
import type { Locale } from "@bibi/i18n";
import { DeferredSection } from "@/components/states/deferred-section";
import { CommentSection } from "@/features/comment/ui/comment-section";
import { OrderMessages } from "@/features/inbound-message/ui/order-messages";
import { ProgramSection } from "@/features/line/ui/program-section";
import { OrderVersions } from "@/features/order-version/ui/order-versions";
import { OrderPayments } from "@/features/payment/ui/order-payments";
import { OrderQuotes } from "@/features/quote/ui/order-quotes";
import { RequirementSection } from "@/features/requirement/ui/requirement-section";
import { RunSheetSection } from "@/features/run-sheet/ui/run-sheet-section";
import { OrderTaskSection } from "@/features/task/ui/order-task-section";
import { type CallerAbilities, can } from "@/server/caller-abilities";
import type { OrderTab } from "../order-tabs";
import { OrderDangerArea } from "./order-danger-area";
import {
  OrderAssignmentSection,
  OrderCustomerSection,
  OrderDetailsSection,
} from "./order-data-sections";
import { OrderEstimateHistory } from "./order-estimate-history";
import type { OrderFormData } from "./order-form-data";
import { OrderStatusHistory } from "./order-status-history";

export type OrderSectionsProps = {
  locale: Locale;
  order: OrderDto;
  statuses: OrderFormData["statuses"];
  abilities: CallerAbilities;
  tab: OrderTab;
};

type TabProps = Omit<OrderSectionsProps, "tab"> & {
  allowed: (input: { permission: Permission }) => boolean;
};

/** The program and the counted requirements. */
function ProgramTab({ locale, order }: TabProps) {
  return (
    <>
      <DeferredSection rows={5}>
        <ProgramSection locale={locale} order={order} />
      </DeferredSection>
      <DeferredSection>
        <RequirementSection locale={locale} order={order} />
      </DeferredSection>
    </>
  );
}

/** Quotes, the balance with its requests and payments, and the estimate over time. */
function MoneyTab({ locale, order, statuses, allowed }: TabProps) {
  return (
    <>
      {allowed({ permission: "quote:read" }) ? (
        <DeferredSection>
          <OrderQuotes locale={locale} order={order} statuses={statuses} />
        </DeferredSection>
      ) : null}
      {allowed({ permission: "payment:read" }) ? (
        <DeferredSection>
          <OrderPayments
            locale={locale}
            orderId={order.id}
            canRequest={allowed({ permission: "payment:write" })}
          />
        </DeferredSection>
      ) : null}
      <DeferredSection>
        <OrderEstimateHistory locale={locale} orderId={order.id} />
      </DeferredSection>
    </>
  );
}

/** Run sheets, and the tasks linked to the order. */
function WorkTab({ locale, order, allowed }: TabProps) {
  return (
    <>
      {allowed({ permission: "runSheet:read" }) ? (
        <DeferredSection>
          <RunSheetSection locale={locale} order={order} />
        </DeferredSection>
      ) : null}
      {allowed({ permission: "task:read" }) ? (
        <DeferredSection rows={2}>
          <OrderTaskSection locale={locale} order={order} />
        </DeferredSection>
      ) : null}
    </>
  );
}

/** Comments, the messages from the customer, and what happened on the order (ADR 0116). */
function ConversationTab({ locale, order, statuses, allowed }: TabProps) {
  return (
    <>
      {allowed({ permission: "comment:read" }) ? (
        <DeferredSection rows={3}>
          <CommentSection locale={locale} order={order} />
        </DeferredSection>
      ) : null}
      <DeferredSection>
        <OrderMessages locale={locale} orderId={order.id} address={order.inboundAddress} />
      </DeferredSection>
      <DeferredSection>
        <OrderStatusHistory locale={locale} orderId={order.id} statuses={statuses} />
      </DeferredSection>
      {allowed({ permission: "program:read" }) ? (
        <DeferredSection>
          <OrderVersions locale={locale} order={order} heading />
        </DeferredSection>
      ) : null}
    </>
  );
}

/** The customer, the order's own fields and people; the danger area is the last section. */
function DetailsTab({ locale, order, allowed }: TabProps) {
  return (
    <>
      <DeferredSection rows={2}>
        <OrderCustomerSection locale={locale} order={order} />
      </DeferredSection>
      <DeferredSection rows={3}>
        <OrderDetailsSection locale={locale} order={order} />
      </DeferredSection>
      <DeferredSection rows={2}>
        <OrderAssignmentSection locale={locale} order={order} />
      </DeferredSection>
      {allowed({ permission: "order:delete" }) ? <OrderDangerArea order={order} /> : null}
    </>
  );
}

/**
 * The open tab's sections, and only those: each tab is its own URL, so the others never load
 * (ADR 0097). Each section belongs to another feature (ADR 0050, feature scope): without that
 * feature's `read` it is left out, not shown as an error, and a tab with nothing readable is
 * left out of the tabs (`availableOrderTabs`). Every section streams in on its own.
 */
export function OrderSections({ tab, ...props }: OrderSectionsProps) {
  const allowed = ({ permission }: { permission: Permission }) =>
    can({ abilities: props.abilities, permission });
  const tabProps = { ...props, allowed };
  return (
    <div className="grid grid-cols-1 gap-12">
      {tab === "program" ? <ProgramTab {...tabProps} /> : null}
      {tab === "money" ? <MoneyTab {...tabProps} /> : null}
      {tab === "work" ? <WorkTab {...tabProps} /> : null}
      {tab === "conversation" ? <ConversationTab {...tabProps} /> : null}
      {tab === "details" ? <DetailsTab {...tabProps} /> : null}
    </div>
  );
}
