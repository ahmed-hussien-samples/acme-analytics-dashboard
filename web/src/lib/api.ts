import type { ActivityItem, Order, PlanShare, RevenuePoint, RolePermission, SignupPoint, User } from "./types";

const API = ((import.meta.env.VITE_API_URL as string | undefined) ?? "").replace(/\/$/, "");

function workspace() {
  let id = localStorage.getItem("acme-workspace");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("acme-workspace", id);
  }
  return id;
}

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(API + "/api" + path, {
    method,
    headers: { "content-type": "application/json", "x-workspace": workspace() },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as { error?: string }).error || "Request failed");
  return j as T;
}

export const api = {
  getKpis: () => call<Record<"revenue" | "activeUsers" | "conversion" | "churn", { value: number; delta: number; label: string }>>("/kpis"),
  getRevenue: () => call<RevenuePoint[]>("/revenue"),
  getSignups: () => call<SignupPoint[]>("/signups"),
  getPlanShare: () => call<PlanShare[]>("/plan-share"),
  getActivity: () => call<ActivityItem[]>("/activity"),
  getUsers: () => call<User[]>("/users"),
  getOrders: () => call<Order[]>("/orders"),
  getRolePermissions: () => call<RolePermission[]>("/role-permissions"),
  inviteUser: (b: { name: string; email: string; role: string }) => call("/users", "POST", b),
  updateUser: (id: string, b: { role?: string; status?: string }) => call("/users/" + id, "PATCH", b),
  updateOrder: (id: string, status: string) => call("/orders/" + id, "PATCH", { status }),
  saveRole: (role: string, capabilities: Record<string, boolean>) => call("/role-permissions", "PUT", { role, capabilities }),
};
