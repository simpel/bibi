import type { DemoContact, DemoCustomer } from "../../customer-types";
import type { DemoOrderTemplate } from "../../template-types";

type PersonInput = { name: string; role: string; email?: string };

const person = ({ name, role, email }: PersonInput): DemoContact => ({
  name,
  type: "Kontaktperson",
  fields: { Roll: role },
  ...(email ? { email } : {}),
});

/** Locaura AB's customers: fictional Swedish companies, a municipality and a club. */
export const locauraAbCustomers: readonly DemoCustomer[] = [
  {
    ...{ name: "Påhittat Bygg AB", type: "Företag", organizationNumber: "559900-0101" },
    fields: { Storkund: true },
    ...{ invoiceCity: "Låtsasby", paymentTermsDays: 30 },
    priceList: { name: "Påhittat Bygg ramavtal", discountPercent: 10 },
    contacts: [
      person({ name: "Karin Hammarström", role: "Beställare", email: "karin@pahittat-bygg.test" }),
      person({ name: "Fakturor Påhittat Bygg", role: "Fakturamottagare" }),
    ],
  },
  {
    ...{ name: "Kaffekoppen Konsult AB", type: "Företag", organizationNumber: "559900-0202" },
    contacts: [person({ name: "Lisa Bönberg", role: "Beställare" })],
  },
  {
    ...{ name: "Exempelkommunen", type: "Offentlig sektor" },
    ...{ organizationNumber: "202100-0303", requiresBuyerReference: true },
    ...{ invoiceCity: "Låtsasby", paymentTermsDays: 30 },
    contacts: [
      { ...person({ name: "Bengt Paragrafsson", role: "Arrangör" }), buyerReference: "EXK-042" },
    ],
  },
  {
    ...{ name: "Bullbaket i Låtsasby AB", type: "Företag", organizationNumber: "559900-0404" },
    contacts: [person({ name: "Rut Kavel", role: "Beställare", email: "rut@bullbaket.test" })],
  },
  {
    ...{ name: "Gem & Gem HB", type: "Företag", organizationNumber: "969900-0505" },
    contacts: [person({ name: "Klas Häftberg", role: "Beställare" })],
  },
  {
    ...{ name: "Föreningen Glada Gäddan", type: "Förening", organizationNumber: "802500-0606" },
    contacts: [person({ name: "Gunnar Spö", role: "Arrangör" })],
  },
];

/** Locaura AB's predefined orders, both starting in Bekräftad (booked and ordered at once). */
export const locauraAbTemplates: readonly DemoOrderTemplate[] = [
  {
    ...{ name: "Litet möte", type: "Möte", status: "Bekräftad", minGuests: 2, maxGuests: 6 },
    lines: [
      {
        ...{ item: "Hönshuset", layout: "Styrelsebord", name: "Mötesrum" },
        ...{ offsetMinutes: 0, durationMinutes: 120 },
      },
      {
        ...{ item: "Kaffe och te", name: "Kaffe och te" },
        ...{ offsetMinutes: 0, durationMinutes: 120 },
      },
    ],
  },
  {
    ...{ name: "Eftermiddagsfika", type: "Möte", status: "Bekräftad" },
    ...{ minGuests: 4, maxGuests: 30 },
    lines: [
      {
        ...{ item: "Höskullen", layout: "Kabaré", name: "Fikarum" },
        ...{ offsetMinutes: 0, durationMinutes: 180 },
      },
      {
        ...{ item: "Eftermiddagsfika", name: "Fikabuffé" },
        ...{ offsetMinutes: 60, durationMinutes: 30, options: ["Misstänkt god brownie"] },
      },
    ],
  },
];
