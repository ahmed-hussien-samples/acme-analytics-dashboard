// Mock API layer: simulates network latency so TanStack Query
// loading/error states behave like they would against a real backend.
import {
  activity,
  kpis,
  orders,
  planShare,
  revenueSeries,
  rolePermissions,
  signupSeries,
  users,
} from "./mock-data";

const LATENCY = 450;

function respond<T>(data: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), LATENCY));
}

export const api = {
  getKpis: () => respond(kpis),
  getRevenue: () => respond(revenueSeries),
  getSignups: () => respond(signupSeries),
  getPlanShare: () => respond(planShare),
  getActivity: () => respond(activity),
  getUsers: () => respond(users),
  getOrders: () => respond(orders),
  getRolePermissions: () => respond(rolePermissions),
};
