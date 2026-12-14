import type { DemoContact, DemoCustomer } from "../../customer-types";
import type { DemoOrderTemplate } from "../../template-types";

type PersonInput = { name: string; role: string; email?: string };

const person = ({ name, role, email }: PersonInput): DemoContact => ({
  name,
  type: "Contact person",
  fields: { Role: role },
  ...(email ? { email } : {}),
});

/** Locaura Inc's customers: fictional companies, a public body and a club. */
export const locauraIncCustomers: readonly DemoCustomer[] = [
  {
    ...{ name: "Wobbly Widgets Ltd", type: "Company", organizationNumber: "559900-0101" },
    fields: { "Key account": true },
    ...{ invoiceCity: "Fictionville", paymentTermsDays: 30 },
    priceList: { name: "Wobbly Widgets key account", discountPercent: 10 },
    contacts: [
      person({ name: "Penny Sprocket", role: "Booker", email: "penny@wobbly-widgets.test" }),
      person({ name: "Accounts Payable", role: "Invoice recipient" }),
    ],
  },
  {
    ...{ name: "Quantum Teapot Labs", type: "Company", organizationNumber: "559900-0202" },
    contacts: [person({ name: "Ada Kettleworth", role: "Booker" })],
  },
  {
    ...{ name: "Department of Unusual Measures", type: "Public body" },
    ...{ organizationNumber: "202100-0303", requiresBuyerReference: true },
    ...{ invoiceCity: "Fictionville", paymentTermsDays: 30 },
    contacts: [
      { ...person({ name: "Harold Inchworth", role: "Organizer" }), buyerReference: "DUM-042" },
    ],
  },
  {
    ...{ name: "Moonbeam Bakeries Ltd", type: "Company", organizationNumber: "559900-0404" },
    contacts: [person({ name: "Rosa Crumb", role: "Booker", email: "rosa@moonbeam.test" })],
  },
  {
    ...{ name: "Paperclip Partners LLP", type: "Company", organizationNumber: "969900-0505" },
    contacts: [person({ name: "Clive Fastener", role: "Booker" })],
  },
  {
    ...{ name: "The Rubber Duck Society", type: "Club", organizationNumber: "802500-0606" },
    contacts: [person({ name: "Molly Puddle", role: "Organizer" })],
  },
];

/** Locaura Inc's predefined orders, both starting in Confirmed so the grid books and orders at once. */
export const locauraIncTemplates: readonly DemoOrderTemplate[] = [
  {
    ...{ name: "Small meeting", type: "Meeting", status: "Confirmed", minGuests: 2, maxGuests: 6 },
    lines: [
      {
        ...{ item: "Lightbulb", layout: "Boardroom", name: "Meeting room" },
        ...{ offsetMinutes: 0, durationMinutes: 120 },
      },
      {
        ...{ item: "Coffee and tea", name: "Coffee and tea" },
        ...{ offsetMinutes: 0, durationMinutes: 120 },
      },
    ],
  },
  {
    ...{ name: "Afternoon break", type: "Meeting", status: "Confirmed" },
    ...{ minGuests: 4, maxGuests: 30 },
    lines: [
      {
        ...{ item: "Eureka", layout: "Cabaret", name: "Break room" },
        ...{ offsetMinutes: 0, durationMinutes: 180 },
      },
      {
        ...{ item: "Afternoon break", name: "Afternoon break buffet" },
        ...{ offsetMinutes: 60, durationMinutes: 30, options: ["Suspiciously good brownie"] },
      },
    ],
  },
];
