import type {
  ActivityItem,
  Order,
  PlanShare,
  RevenuePoint,
  Role,
  RolePermission,
  SignupPoint,
  User,
  UserStatus,
  OrderStatus,
} from "./types";

// Deterministic PRNG so screenshots and reloads are stable.
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);

const firstNames = [
  "Maya", "Omar", "Lena", "Karim", "Sofia", "Daniel", "Nora", "Adam", "Yara", "Felix",
  "Ines", "Tarek", "Clara", "Jonas", "Salma", "Victor", "Mariam", "Paul", "Dina", "Hassan",
  "Elif", "Marcus", "Aisha", "Tom", "Layla", "Ben", "Rana", "Chris", "Mona", "Sam",
];
const lastNames = [
  "Fischer", "Haddad", "Weber", "Nasser", "Berg", "Keller", "Aziz", "Schmidt", "Farouk", "Wagner",
  "Saleh", "Meyer", "Ibrahim", "Koch", "Osman", "Richter", "Youssef", "Hartmann", "Adel", "Neumann",
];
const domains = ["example.com", "mail.io", "corp.net", "studio.dev", "workmail.co"];
const roles: Role[] = ["Admin", "Editor", "Viewer"];
const statuses: UserStatus[] = ["Active", "Active", "Active", "Active", "Invited", "Suspended"];
const products = [
  "Analytics Pro", "Team Plan", "Starter Plan", "Enterprise Suite",
  "Add-on: Storage", "Add-on: SSO", "Reporting Pack", "API Access",
];
const orderStatuses: OrderStatus[] = ["Paid", "Paid", "Paid", "Paid", "Paid", "Pending", "Pending", "Refunded", "Failed"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function isoDaysAgo(days: number) {
  const d = new Date("2026-11-29T09:00:00Z");
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const users: User[] = Array.from({ length: 57 }, (_, i) => {
  const first = pick(firstNames);
  const last = pick(lastNames);
  const name = `${first} ${last}`;
  return {
    id: `usr_${String(i + 1).padStart(4, "0")}`,
    name,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@${pick(domains)}`,
    role: i === 0 ? "Admin" : pick(roles),
    status: pick(statuses),
    lastActive: isoDaysAgo(Math.floor(rand() * 30)),
    createdAt: isoDaysAgo(30 + Math.floor(rand() * 330)),
    initials: `${first[0]}${last[0]}`,
  };
});

export const orders: Order[] = Array.from({ length: 84 }, (_, i) => {
  const u = users[Math.floor(rand() * users.length)];
  return {
    id: `ORD-${3200 + i}`,
    customer: u.name,
    product: pick(products),
    amount: Math.round(20 + rand() * 980),
    status: pick(orderStatuses),
    date: isoDaysAgo(Math.floor(rand() * 90)),
  };
}).sort((a, b) => (a.date < b.date ? 1 : -1));

const months = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

export const revenueSeries: RevenuePoint[] = months.map((month, i) => {
  const base = 42000 + i * 3200;
  const revenue = Math.round(base + Math.sin(i * 1.3) * 6000 + rand() * 3000);
  const expenses = Math.round(revenue * (0.52 + rand() * 0.1));
  return { month, revenue, expenses };
});

export const signupSeries: SignupPoint[] = months.map((month, i) => ({
  month,
  signups: Math.round(320 + i * 28 + Math.sin(i * 0.9) * 90 + rand() * 40),
}));

export const planShare: PlanShare[] = [
  { plan: "Starter", users: 4820 },
  { plan: "Team", users: 2960 },
  { plan: "Enterprise", users: 1240 },
  { plan: "Trial", users: 880 },
];

export const activity: ActivityItem[] = [
  { id: "act1", actor: "Maya Fischer", initials: "MF", action: "invited", target: "3 new team members", time: "12 min ago" },
  { id: "act2", actor: "Omar Haddad", initials: "OH", action: "upgraded to", target: "Enterprise Suite", time: "44 min ago" },
  { id: "act3", actor: "Lena Weber", initials: "LW", action: "published a report in", target: "Q4 Analytics", time: "1 h ago" },
  { id: "act4", actor: "Karim Nasser", initials: "KN", action: "changed role of", target: "Dina Youssef to Editor", time: "2 h ago" },
  { id: "act5", actor: "Sofia Berg", initials: "SB", action: "requested a refund for", target: "ORD-3188", time: "3 h ago" },
  { id: "act6", actor: "Daniel Keller", initials: "DK", action: "enabled SSO in", target: "Security settings", time: "5 h ago" },
  { id: "act7", actor: "Nora Aziz", initials: "NA", action: "exported", target: "October invoices (CSV)", time: "8 h ago" },
  { id: "act8", actor: "Adam Schmidt", initials: "AS", action: "created a sandbox in", target: "API Access", time: "Yesterday" },
];

export const rolePermissions: RolePermission[] = [
  { capability: "View dashboards and reports", admin: true, editor: true, viewer: true },
  { capability: "Create and edit content", admin: true, editor: true, viewer: false },
  { capability: "Publish to production", admin: true, editor: true, viewer: false },
  { capability: "Manage team members", admin: true, editor: false, viewer: false },
  { capability: "Manage billing and plans", admin: true, editor: false, viewer: false },
  { capability: "Access audit logs", admin: true, editor: false, viewer: false },
  { capability: "Configure integrations & API keys", admin: true, editor: false, viewer: false },
];

export const kpis = {
  revenue: { value: 84260, delta: 12.4, label: "Monthly recurring revenue" },
  activeUsers: { value: 9182, delta: 4.1, label: "Active users this month" },
  conversion: { value: 3.6, delta: -0.4, label: "Trial to paid conversion" },
  churn: { value: 1.8, delta: -0.2, label: "Monthly churn rate" },
};
