export type Role = "Admin" | "Editor" | "Viewer";
export type UserStatus = "Active" | "Invited" | "Suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  lastActive: string;
  createdAt: string;
  initials: string;
}

export type OrderStatus = "Paid" | "Pending" | "Refunded" | "Failed";

export interface Order {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: OrderStatus;
  date: string;
}

export interface RevenuePoint {
  month: string;
  revenue: number;
  expenses: number;
}

export interface SignupPoint {
  month: string;
  signups: number;
}

export interface PlanShare {
  plan: string;
  users: number;
}

export interface ActivityItem {
  id: string;
  actor: string;
  initials: string;
  action: string;
  target: string;
  time: string;
}

export interface RolePermission {
  capability: string;
  admin: boolean;
  editor: boolean;
  viewer: boolean;
}
