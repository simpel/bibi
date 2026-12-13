import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Badge } from "../badge/badge";
import type { CardIssue } from "../booking-tone/booking-tone";
import { IssueBadge, oneIssue } from "../booking-tone/issue-badge";
import { Card, CardContent, CardFooter, CardHeader } from "../card/card";
import { type OrderViewFact, OrderViewFacts } from "./order-view-facts";
import { OrderViewMeta, type OrderViewMetaRow } from "./order-view-meta";

export type { OrderViewFact, OrderViewMetaRow };

export type OrderViewStatus = { name: string; color: string };

export type OrderViewProps = {
  /** The order's name, usually a link to its page. */
  title: ReactNode;
  /** A muted reference after the title, e.g. "#48". */
  reference?: ReactNode;
  /** A small line above the title, e.g. the date. */
  eyebrow?: ReactNode;
  /** A muted line under the title, e.g. guests and total. */
  subtitle?: ReactNode;
  /** The order's status; `null` hides the badge (no pipeline access). */
  status: OrderViewStatus | null;
  /** A prominent block under the header, e.g. what the booking is worth. */
  highlight?: ReactNode;
  /** Icon rows under the header, e.g. time and place. In `bare` the badge sits on the first row. */
  meta?: readonly OrderViewMetaRow[];
  facts?: readonly OrderViewFact[];
  /** Shown for a fact whose value is `null`, e.g. "–". */
  hidden?: string;
  /** Italic staff note between the rows and the facts. */
  notes?: ReactNode;
  /** Chips below the facts, e.g. clashes. */
  warnings?: ReactNode;
  footer?: ReactNode;
  /** Buttons on the right of the title row. */
  headerActions?: ReactNode;
  /** No card chrome, for popovers and trays that bring their own surface. */
  bare?: boolean;
  /** What is wrong; the card shows one attention badge (the first that blocks) beside its icons. */
  issues?: readonly CardIssue[] | undefined;
  className?: string;
};

function Header({ title, reference, eyebrow, subtitle, bare }: OrderViewProps) {
  const heading = (
    <>
      <span>{title}</span>
      {reference ? (
        <span className="ml-1.5 font-normal text-fg-muted tabular-nums">{reference}</span>
      ) : null}
    </>
  );
  return (
    <div className="min-w-0 flex-1">
      {eyebrow ? <p className="mb-0.5 text-caption text-fg-muted">{eyebrow}</p> : null}
      {bare ? (
        <div className="break-words font-semibold text-body-sm">{heading}</div>
      ) : (
        <div data-slot="card-title" className="break-words text-subheading">
          {heading}
        </div>
      )}
      {subtitle ? (
        <p className="mt-0.5 break-words text-caption text-fg-muted tabular-nums">{subtitle}</p>
      ) : null}
    </div>
  );
}

function Body(props: OrderViewProps) {
  const { highlight, meta, facts, hidden = "–", notes, warnings } = props;
  return (
    <>
      {highlight}
      {meta?.length ? <OrderViewMeta rows={meta} status={null} /> : null}
      {notes ? (
        <p className="border-t border-border-subtle pt-1.5 text-fg-muted italic leading-relaxed">
          {notes}
        </p>
      ) : null}
      {facts?.length ? <OrderViewFacts facts={facts} hidden={hidden} /> : null}
      {warnings ? <div className="flex flex-wrap gap-1 pt-1">{warnings}</div> : null}
    </>
  );
}

/** The bare card: the header ruled off, then each part under one thin rule, nothing under the last. */
function BareOrderView({ actions, ...props }: OrderViewProps & { actions: ReactNode }) {
  const { highlight, meta, facts, hidden = "–", notes, warnings, footer, status } = props;
  // The header is ruled off only from a body; a card with nothing under it has no rule.
  const hasBody = Boolean(
    highlight || meta?.length || notes || facts?.length || warnings || footer,
  );
  return (
    <div data-slot="order-view" className={cn("grid text-xs", props.className)}>
      <div
        className={cn(
          "flex items-start justify-between gap-2",
          hasBody && "border-b border-border-subtle pb-2",
        )}
      >
        <Header {...props} />
        {actions}
      </div>
      <div className="grid divide-y divide-border-subtle *:py-2 *:last:pb-0">
        {highlight}
        {meta?.length ? <OrderViewMeta rows={meta} status={status} /> : null}
        {notes ? <p className="text-fg-muted italic leading-relaxed">{notes}</p> : null}
        {facts?.length ? <OrderViewFacts facts={facts} hidden={hidden} bare /> : null}
        {warnings ? <div className="flex flex-wrap gap-1">{warnings}</div> : null}
        {footer ? <div>{footer}</div> : null}
      </div>
    </div>
  );
}

/**
 * The order's one status badge: the organisation's colour as a dot inside an outline badge.
 */
export function OrderStatusBadge({ status }: { status: OrderViewStatus }) {
  return (
    <Badge data-slot="status-badge" dot={status.color} className="min-w-0">
      <span className="truncate">{status.name}</span>
    </Badge>
  );
}

/**
 * One order at a glance (`order.view`): one status badge and at most one attention badge, then
 * party, people, program totals and balance.
 */
export function OrderView(props: OrderViewProps) {
  const { footer, headerActions, bare, className, status, meta, issues } = props;
  // In `bare` the badge sits on the first meta row, unless there is none.
  const badge = status && (!bare || !meta?.length) ? <OrderStatusBadge status={status} /> : null;
  // One attention badge beside the icons, so a glance down a list shows what needs you.
  const issue = oneIssue({ issues });
  const issueBadges = issue ? (
    <div data-slot="order-view-issues" className="flex min-w-0 max-w-44 justify-end">
      <IssueBadge issue={issue} />
    </div>
  ) : null;
  const actions =
    issueBadges || badge || headerActions ? (
      <div className="relative z-10 flex min-w-0 shrink-0 flex-wrap items-center justify-end gap-1">
        {issueBadges}
        {badge}
        {headerActions}
      </div>
    ) : null;

  if (bare) return <BareOrderView {...props} actions={actions} />;

  return (
    <Card data-slot="order-view" className={className}>
      <CardHeader className="flex-row items-start justify-between gap-2 p-4 pb-2">
        <Header {...props} />
        {actions}
      </CardHeader>
      <CardContent className="grid gap-2 p-4 pt-0">
        <Body {...props} />
      </CardContent>
      {footer ? <CardFooter className="p-4 pt-0 text-sm">{footer}</CardFooter> : null}
    </Card>
  );
}
