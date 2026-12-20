import { listOrganizationActivity } from "./activity/operations";
import { createAiSettingOperations, listAiFeatures } from "./ai-settings/operations";
import type { ListCompatibleModels } from "./ai-settings/schema";
import { getBillingConfig, updateBillingConfig } from "./billing/config-operations";
import { getBillingFinancials } from "./billing/financials-operations";
import {
  listBillingOrganizations,
  updateBillingOrganization,
} from "./billing/organization-operations";
import { listBillingProducts, syncBillingProducts } from "./billing/product-operations";
import {
  getBillingSubscriptionStats,
  listBillingSubscriptions,
  syncBillingSubscriptions,
} from "./billing/subscription-operations";
import { listSignups } from "./signups/operations";
import { getSystemLog, listSystemLogs } from "./system-log/operations";
import type { AnyPlatformOperation } from "./types";

export type CreatePlatformOperationsInput = { listCompatibleModels: ListCompatibleModels };

/**
 * Platform operations (ADR 0015). Deliberately NOT part of `createCoreOperations` or the
 * registry: they are web-only, so GraphQL, REST and MCP never see them, except the read-only
 * ones marked `mcp: true` (ADR 0126), served to a superadmin's OAuth token only.
 */
export function createPlatformOperations({ listCompatibleModels }: CreatePlatformOperationsInput) {
  const { listAiModels, updateAiFeature } = createAiSettingOperations({ listCompatibleModels });
  return {
    listSystemLogs,
    getSystemLog,
    listAiFeatures,
    listAiModels,
    updateAiFeature,
    getBillingConfig,
    updateBillingConfig,
    getBillingFinancials,
    listBillingOrganizations,
    updateBillingOrganization,
    listBillingSubscriptions,
    syncBillingSubscriptions,
    getBillingSubscriptionStats,
    listBillingProducts,
    syncBillingProducts,
    listSignups,
    listOrganizationActivity,
  } as const;
}

export type PlatformOperations = ReturnType<typeof createPlatformOperations>;

/** Platform operations served on MCP to a superadmin's OAuth token (ADR 0126). Queries only. */
export const PLATFORM_MCP_OPERATIONS: readonly AnyPlatformOperation[] = [
  listSignups,
  listOrganizationActivity,
  listBillingOrganizations,
  listBillingSubscriptions,
  getBillingSubscriptionStats,
  getBillingFinancials,
  listSystemLogs,
  getSystemLog,
];
