import {
  BAS_ACCOUNTS,
  createMemoryProvider,
  createSystemContext,
  type ExecuteContext,
  execute,
  type MemoryProvider,
  retryCredits,
  setProviderAdapter,
  updatePaymentSettings,
} from "../src/index";
import { unwrap } from "./helpers";

export type ConnectLedgerInput = { context: ExecuteContext };

/**
 * An accounting system in Visma's place (ADR 0106): a memory ledger that issues invoices and
 * books payments taken elsewhere, CONNECTED and chosen for INVOICE. `resetProviderAdapters`
 * undoes the adapter.
 */
export async function connectLedger({ context }: ConnectLedgerInput): Promise<MemoryProvider> {
  const fake = createMemoryProvider({
    key: "VISMA",
    connectKind: "HOSTED_ONBOARDING",
    invoicing: true,
    ledger: true,
    registerPayment: true,
    accounts: BAS_ACCOUNTS,
  });
  setProviderAdapter({ key: "VISMA", adapter: fake.adapter });
  const connection = await context.db.providerConnection.upsert({
    where: {
      organizationId_provider: { organizationId: context.organizationId, provider: "VISMA" },
    },
    create: {
      organizationId: context.organizationId,
      provider: "VISMA",
      status: "CONNECTED",
      externalAccountId: `ledger-${context.organizationId}`,
      connectedAt: new Date(),
    },
    update: { status: "CONNECTED", disconnectedAt: null },
  });
  // Deposits and Default revenue mapped, as a connect on a BAS chart does (ADR 0123).
  const mapped = await context.db.accountMapping.count({ where: { connectionId: connection.id } });
  if (mapped === 0) {
    for (const [purpose, providerAccount] of [
      ["ADVANCES", "2420"],
      ["REVENUE_DEFAULT", "3001"],
    ] as const) {
      await context.db.accountMapping.create({
        data: {
          organizationId: context.organizationId,
          connectionId: connection.id,
          purpose,
          entityTypeId: null,
          providerAccount,
        },
      });
    }
  }
  const routes = [{ method: "INVOICE" as const, provider: "VISMA" as const }];
  unwrap({
    result: await execute({ operation: updatePaymentSettings, input: { routes }, context }),
  });
  return fake;
}

export type CreditRetryInput = { context: ExecuteContext; minutes?: number };

/** The worker's credit retry (`invoice.retryCredits`) as SYSTEM, `minutes` after now. */
export function runCreditRetry({ context, minutes = 0 }: CreditRetryInput) {
  const system = createSystemContext({ organizationId: context.organizationId });
  const now = () => new Date(Date.now() + minutes * 60_000);
  return execute({ operation: retryCredits, input: {}, context: { ...system, now } });
}
