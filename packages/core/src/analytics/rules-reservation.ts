import { constant, type EventRule, reservationProps } from "./props";

const guest = constant({ props: { channel: "guest" } });
const staff = constant({ props: { channel: "staff" } });

/** Restaurant table bookings (ADR 0119) and the guest-facing pages' views. */
export const RESERVATION_RULES: Record<string, EventRule> = {
  "reservation.publicCreate": {
    event: "reservation.booked",
    props: reservationProps({ channel: "guest" }),
  },
  "reservation.create": {
    event: "reservation.booked",
    props: reservationProps({ channel: "staff" }),
  },
  "reservation.publicChange": { event: "reservation.changed", props: guest },
  "reservation.update": { event: "reservation.changed", props: staff },
  "reservation.publicCancel": { event: "reservation.cancelled", props: guest },
  "reservation.cancel": { event: "reservation.cancelled", props: staff },
  "reservation.seat": { event: "reservation.seated" },
  "reservation.markNoShow": { event: "reservation.noshow" },
  "reservation.complete": { event: "reservation.completed" },
  "diningService.create": { event: "sitting.created" },
  // Guest pages: server-rendered reads, no cookie and no browser script.
  "payment.getPublic": { event: "guest.pay.viewed" },
  "quote.publicView": { event: "guest.quote.viewed" },
  "bookingPage.publicGet": { event: "guest.booking.viewed" },
};
