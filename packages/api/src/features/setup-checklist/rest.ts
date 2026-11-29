import { restRoute } from "../../rest-route";

export const setupChecklistRoutes = [
  restRoute({ operation: "setupChecklist.get", method: "GET", path: "/setup-checklist" }),
  restRoute({
    operation: "setupChecklist.markStep",
    method: "POST",
    path: "/setup-checklist/marks",
  }),
  restRoute({
    operation: "setupChecklist.setHidden",
    method: "POST",
    path: "/setup-checklist/hidden",
  }),
];
