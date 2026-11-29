import { alternativeGroupRoutes } from "./features/alternative-group/rest";
import { apiKeyRoutes } from "./features/api-key/rest";
import { archiveRoutes } from "./features/archive/rest";
import { assignmentRoutes } from "./features/assignment/rest";
import { auditLogRoutes } from "./features/audit-log/rest";
import { billingRoutes } from "./features/billing/rest";
import { boardRoutes as boardCrudRoutes, boardPhaseRoutes } from "./features/board/rest";
import { bookingPageRoutes } from "./features/booking-page/rest";
import { calendarRoutes } from "./features/calendar/rest";
import { changeSetRoutes } from "./features/change-set/rest";
import { commentRoutes } from "./features/comment/rest";
import { configurationRoutes } from "./features/configuration/rest";
import { contactRoutes } from "./features/contact/rest";
import { conversationRoutes } from "./features/conversation/rest";
import { creditNoteRoutes } from "./features/credit-note/rest";
import { customerRoutes } from "./features/customer/rest";
import { dashboardRoutes } from "./features/dashboard/rest";
import { depositRoutes } from "./features/deposit/rest";
import { diningRoomRoutes } from "./features/dining-room/rest";
import { diningServiceRoutes } from "./features/dining-service/rest";
import { entityTypeRoutes } from "./features/entity-type/rest";
import { fieldDefinitionRoutes } from "./features/field-definition/rest";
import { fileRoutes } from "./features/file/rest";
import { financeRoutes } from "./features/finance/rest";
import { floorPlanRoutes } from "./features/floor-plan/rest";
import { inboundMessageRoutes } from "./features/inbound-message/rest";
import { integrationRoutes } from "./features/integration/rest";
import { invoiceRoutes } from "./features/invoice/rest";
import { itemRoutes } from "./features/item/rest";
import { itemDemandRoutes } from "./features/item-demand/rest";
import { itemStateRoutes } from "./features/item-state/rest";
import { itemTypeGroupRoutes } from "./features/item-type-group/rest";
import { lineRoutes } from "./features/line/rest";
import { lineAllocationRoutes } from "./features/line-allocation/rest";
import { memberRoutes } from "./features/member/rest";
import { memberProfileRoutes } from "./features/member-profile/rest";
import { messageRoutes } from "./features/message/rest";
import { myWorkRoutes } from "./features/my-work/rest";
import { notificationRoutes } from "./features/notification/rest";
import { notificationPreferenceRoutes } from "./features/notification-preference/rest";
import { oauthGrantRoutes } from "./features/oauth-grant/rest";
import { occupancyRoutes } from "./features/occupancy/rest";
import { orderRoutes } from "./features/order/rest";
import { orderDraftRoutes } from "./features/order-draft/rest";
import { orderStatusRoutes } from "./features/order-status/rest";
import { orderTemplateRoutes } from "./features/order-template/rest";
import { orderVersionRoutes } from "./features/order-version/rest";
import { organizationProfileRoutes } from "./features/organization-profile/rest";
import { paymentRoutes } from "./features/payment/rest";
import { paymentAccountRoutes } from "./features/payment-account/rest";
import { permissionRoutes } from "./features/permission/rest";
import { pipelineRoutes } from "./features/pipeline/rest";
import { pipelineSetupRoutes } from "./features/pipeline-setup/rest";
import { priceListRoutes } from "./features/price-list/rest";
import { profileRoutes } from "./features/profile/rest";
import { quoteRoutes } from "./features/quote/rest";
import { requirementRoutes } from "./features/requirement/rest";
import { reservationRoutes } from "./features/reservation/rest";
import { responsibilityRoutes } from "./features/responsibility/rest";
import { runSheetRoutes } from "./features/run-sheet/rest";
import { runSheetDefinitionRoutes } from "./features/run-sheet-definition/rest";
import { settingsRoutes } from "./features/settings/rest";
import { setupChecklistRoutes } from "./features/setup-checklist/rest";
import { skillRoutes } from "./features/skill/rest";
import { statusGridRoutes } from "./features/status-grid/rest";
import { tableBlockRoutes } from "./features/table-block/rest";
import { tableCombinationRoutes } from "./features/table-combination/rest";
import { taskRoutes } from "./features/task/rest";
import { userPreferenceRoutes } from "./features/user-preference/rest";
import { userSettingsRoutes } from "./features/user-settings/rest";
import { venueRoutes } from "./features/venue/rest";
import { vocabularyRoutes } from "./features/vocabulary/rest";
import type { RestRoute } from "./rest-route";
import { searchRoutes } from "./search-rest";

const accessRoutes = [...memberRoutes, ...apiKeyRoutes, ...permissionRoutes];
/** The read models staff work from: the pipeline board, the calendar and the financials. */
const boardRoutes = [
  ...pipelineRoutes,
  ...calendarRoutes,
  ...settingsRoutes,
  ...dashboardRoutes,
  ...myWorkRoutes,
  ...setupChecklistRoutes,
  ...archiveRoutes,
  ...orderVersionRoutes,
  ...financeRoutes,
  ...boardCrudRoutes,
  ...boardPhaseRoutes,
];
const gridAndSetupRoutes = [...statusGridRoutes, ...pipelineSetupRoutes, ...changeSetRoutes];
const lineAndGroupRoutes = [...lineRoutes, ...lineAllocationRoutes, ...alternativeGroupRoutes];
const selfRoutes = [
  ...notificationRoutes,
  ...notificationPreferenceRoutes,
  ...userPreferenceRoutes,
  ...userSettingsRoutes,
  ...profileRoutes,
  ...fileRoutes,
];

/** Payments, the receivables they settle (ADR 0057) and the payout account. */
const moneyRoutes = [
  ...integrationRoutes,
  ...paymentAccountRoutes,
  ...billingRoutes,
  ...paymentRoutes,
  ...depositRoutes,
  ...invoiceRoutes,
  ...creditNoteRoutes,
];

/** The organization's profile and its members' profiles (ADR 0061, 0068). */
const organizationAndMemberProfileRoutes = [...organizationProfileRoutes, ...memberProfileRoutes];

/** Customers and the order draft read from a message (ADR 0081, 0084). */
const intakeRoutes = [...customerRoutes, ...orderDraftRoutes];

/** Every declared REST route; add a feature's routes here when it gets a `rest.ts`. */
export function listRestRoutes(): RestRoute[] {
  return [
    ...venueRoutes,
    ...entityTypeRoutes,
    ...itemTypeGroupRoutes,
    ...fieldDefinitionRoutes,
    ...vocabularyRoutes,
    ...floorPlanRoutes,
    ...diningRoomRoutes,
    ...diningServiceRoutes,
    ...reservationRoutes,
    ...tableBlockRoutes,
    ...tableCombinationRoutes,
    ...bookingPageRoutes,
    ...responsibilityRoutes,
    ...assignmentRoutes,
    ...runSheetDefinitionRoutes,
    ...configurationRoutes,
    ...itemRoutes,
    ...itemDemandRoutes,
    ...intakeRoutes,
    ...priceListRoutes,
    ...contactRoutes,
    ...occupancyRoutes,
    ...orderStatusRoutes,
    ...orderTemplateRoutes,
    ...itemStateRoutes,
    ...gridAndSetupRoutes,
    ...orderRoutes,
    ...lineAndGroupRoutes,
    ...requirementRoutes,
    ...commentRoutes,
    ...taskRoutes,
    ...runSheetRoutes,
    ...boardRoutes,
    ...quoteRoutes,
    ...inboundMessageRoutes,
    ...moneyRoutes,
    ...conversationRoutes,
    ...messageRoutes,
    ...skillRoutes,
    ...auditLogRoutes,
    ...accessRoutes,
    ...oauthGrantRoutes,
    ...selfRoutes,
    ...organizationAndMemberProfileRoutes,
    ...searchRoutes,
  ];
}

/** Unique names of the core operations exposed over REST (for the parity test). */
export function listRestOperationNames(): string[] {
  return [...new Set(listRestRoutes().map((route) => route.operation))].sort();
}
