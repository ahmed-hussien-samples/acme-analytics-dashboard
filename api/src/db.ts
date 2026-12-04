import seed from './seed.json';
export type Sql = any;
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ac_workspaces (id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), last_seen timestamptz NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS ac_users (ws uuid NOT NULL REFERENCES ac_workspaces(id) ON DELETE CASCADE, id text NOT NULL, name text NOT NULL, email text NOT NULL, role text NOT NULL, status text NOT NULL, last_active text NOT NULL, created_at text NOT NULL, initials text NOT NULL, PRIMARY KEY (ws, id))`,
  `CREATE TABLE IF NOT EXISTS ac_orders (ws uuid NOT NULL REFERENCES ac_workspaces(id) ON DELETE CASCADE, id text NOT NULL, customer text NOT NULL, product text NOT NULL, amount float8 NOT NULL, status text NOT NULL, date text NOT NULL, PRIMARY KEY (ws, id))`,
  `CREATE TABLE IF NOT EXISTS ac_activity (ws uuid NOT NULL REFERENCES ac_workspaces(id) ON DELETE CASCADE, id text NOT NULL, pos int NOT NULL, actor text NOT NULL, initials text NOT NULL, action text NOT NULL, target text NOT NULL, time text NOT NULL, PRIMARY KEY (ws, id))`,
  `CREATE TABLE IF NOT EXISTS ac_permissions (ws uuid NOT NULL REFERENCES ac_workspaces(id) ON DELETE CASCADE, pos int NOT NULL, capability text NOT NULL, admin boolean NOT NULL, editor boolean NOT NULL, viewer boolean NOT NULL, PRIMARY KEY (ws, pos))`,
  `CREATE TABLE IF NOT EXISTS ac_meta (ws uuid NOT NULL REFERENCES ac_workspaces(id) ON DELETE CASCADE, key text NOT NULL, data jsonb NOT NULL, PRIMARY KEY (ws, key))`
];
export async function migrate(sql: Sql) { for (const q of SCHEMA) await sql.query(q); }

const S: any = seed;
const js = (x: any) => JSON.stringify(x);
export function seedQueries(s: Sql, ws: string) {
  const q: any[] = [s.query('INSERT INTO ac_workspaces (id) VALUES ($1) ON CONFLICT (id) DO NOTHING', [ws])];
  q.push(s.query(`INSERT INTO ac_users (ws,id,name,email,role,status,last_active,created_at,initials) SELECT $1::uuid,id,name,email,role,status,"lastActive","createdAt",initials FROM jsonb_to_recordset($2::jsonb) AS x(id text,name text,email text,role text,status text,"lastActive" text,"createdAt" text,initials text)`, [ws, js(S.users)]));
  q.push(s.query(`INSERT INTO ac_orders (ws,id,customer,product,amount,status,date) SELECT $1::uuid,id,customer,product,amount,status,date FROM jsonb_to_recordset($2::jsonb) AS x(id text,customer text,product text,amount float8,status text,date text)`, [ws, js(S.orders)]));
  q.push(s.query(`INSERT INTO ac_activity (ws,id,pos,actor,initials,action,target,time) SELECT $1::uuid,id,pos,actor,initials,action,target,time FROM jsonb_to_recordset($2::jsonb) AS x(id text,pos int,actor text,initials text,action text,target text,time text)`, [ws, js(S.activity.map((a: any, i: number) => ({...a, pos: i + 1})))]));
  q.push(s.query(`INSERT INTO ac_permissions (ws,pos,capability,admin,editor,viewer) SELECT $1::uuid,pos,capability,admin,editor,viewer FROM jsonb_to_recordset($2::jsonb) AS x(pos int,capability text,admin boolean,editor boolean,viewer boolean)`, [ws, js(S.rolePermissions.map((a: any, i: number) => ({...a, pos: i + 1})))]));
  for (const [k, v] of [['kpis', S.kpis], ['revenue', S.revenueSeries], ['signups', S.signupSeries], ['planShare', S.planShare]]) {
    q.push(s.query('INSERT INTO ac_meta (ws,key,data) VALUES ($1,$2,$3::jsonb)', [ws, k, js(v)]));
  }
  return q;
}
export async function ensureWorkspace(s: Sql, ws: string) {
  const rows = await s.query('UPDATE ac_workspaces SET last_seen = now() WHERE id = $1 RETURNING id', [ws]);
  if (!rows.length) {
    try { await s.transaction(seedQueries(s, ws)); }
    catch (e) { if (!(await s.query('SELECT id FROM ac_workspaces WHERE id=$1', [ws])).length) throw e; }
  }
}
