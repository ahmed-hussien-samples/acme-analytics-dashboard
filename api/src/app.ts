import {Hono} from 'hono';
import {cors} from 'hono/cors';
import {neon} from '@neondatabase/serverless';
import {ensureWorkspace, migrate} from './db';
import type {Env} from './types';

const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROLES = ['Admin', 'Editor', 'Viewer'], USTAT = ['Active', 'Invited', 'Suspended'], OSTAT = ['Paid', 'Pending', 'Refunded', 'Failed'];
const userRow = (r: any) => ({id: r.id, name: r.name, email: r.email, role: r.role, status: r.status, lastActive: r.last_active, createdAt: r.created_at, initials: r.initials});

export function createApp() {
  const app = new Hono<{Bindings: Env}>();
  app.use('*', async (c, next) => {
    const allowed = (c.env.ALLOWED_ORIGINS ?? '*').split(',').map((s) => s.trim());
    return cors({origin: (o) => (allowed.includes('*') || allowed.includes(o) ? o : ''), allowHeaders: ['Content-Type', 'X-Workspace'], allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], maxAge: 86400})(c, next);
  });
  app.get('/api/health', async (c) => { const r = await (neon(c.env.DATABASE_URL) as any)`SELECT 1 AS ok`; return c.json({ok: r[0].ok === 1, service: 'acme-analytics-api'}); });
  app.post('/api/migrate', async (c) => {
    if (!c.env.ADMIN_KEY || c.req.header('X-Admin') !== c.env.ADMIN_KEY) return c.json({error: 'forbidden'}, 403);
    await migrate(neon(c.env.DATABASE_URL)); return c.json({ok: true});
  });

  app.all('/api/*', async (c) => {
    const err = (code: number, error: string) => c.json({error}, code as any);
    try {
      const ws = c.req.header('X-Workspace') ?? '';
      if (!uuidRe.test(ws)) return err(400, 'missing-workspace');
      const sql = neon(c.env.DATABASE_URL) as any;
      await ensureWorkspace(sql, ws);
      const Q = (t: string, ...p: any[]) => sql.query(t, p) as Promise<any[]>;
      const [, , res, id] = c.req.path.split('/');
      const m = c.req.method;
      const body: any = m === 'GET' || m === 'DELETE' ? {} : await c.req.json().catch(() => ({}));
      const log = async (actor: string, action: string, target: string) => {
        const [{p}] = await Q('SELECT COALESCE(MIN(pos),1)-1 AS p FROM ac_activity WHERE ws=$1', ws);
        await Q('INSERT INTO ac_activity (ws,id,pos,actor,initials,action,target,time) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', ws, 'act' + Date.now(), p, actor, actor.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), action, target, 'Just now');
        await Q('DELETE FROM ac_activity WHERE ws=$1 AND pos > (SELECT MIN(pos)+11 FROM ac_activity WHERE ws=$1)', ws);
      };
      const meta = async (k: string) => (await Q('SELECT data FROM ac_meta WHERE ws=$1 AND key=$2', ws, k))[0]?.data;

      if (m === 'GET') {
        if (res === 'kpis') return c.json(await meta('kpis'));
        if (res === 'revenue') return c.json(await meta('revenue'));
        if (res === 'signups') return c.json(await meta('signups'));
        if (res === 'plan-share') return c.json(await meta('planShare'));
        if (res === 'activity') return c.json((await Q('SELECT id,actor,initials,action,target,time FROM ac_activity WHERE ws=$1 ORDER BY pos LIMIT 8', ws)));
        if (res === 'users') return c.json((await Q('SELECT * FROM ac_users WHERE ws=$1 ORDER BY id', ws)).map(userRow));
        if (res === 'orders') return c.json(await Q('SELECT id,customer,product,amount,status,date FROM ac_orders WHERE ws=$1 ORDER BY date DESC, id DESC', ws));
        if (res === 'role-permissions') return c.json(await Q('SELECT capability,admin,editor,viewer FROM ac_permissions WHERE ws=$1 ORDER BY pos', ws));
      }
      if (res === 'users' && m === 'POST') {
        const name = String(body.name ?? '').trim().slice(0, 80), email = String(body.email ?? '').trim().slice(0, 120).toLowerCase();
        const role = ROLES.includes(body.role) ? body.role : 'Viewer';
        if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err(400, 'Enter a name and a valid email');
        if ((await Q('SELECT 1 FROM ac_users WHERE ws=$1 AND email=$2', ws, email)).length) return err(409, 'That email is already a member');
        const [{n}] = await Q("SELECT COALESCE(MAX(substr(id,5)::int),0)+1 AS n FROM ac_users WHERE ws=$1", ws);
        const uid = 'usr_' + String(n).padStart(4, '0'), now = new Date().toISOString();
        const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
        await Q('INSERT INTO ac_users (ws,id,name,email,role,status,last_active,created_at,initials) VALUES ($1,$2,$3,$4,$5,$6,$7,$7,$8)', ws, uid, name, email, role, 'Invited', now, initials);
        await log('You', 'invited', `${name} as ${role}`);
        return c.json({id: uid}, 201);
      }
      if (res === 'users' && id && m === 'PATCH') {
        const [u] = await Q('SELECT * FROM ac_users WHERE ws=$1 AND id=$2', ws, id); if (!u) return err(404, 'Not found');
        const role = body.role ?? u.role, status = body.status ?? u.status;
        if (!ROLES.includes(role) || !USTAT.includes(status)) return err(400, 'Invalid value');
        if (u.role === 'Admin' && role !== 'Admin') {
          const [{n}] = await Q("SELECT count(*)::int AS n FROM ac_users WHERE ws=$1 AND role='Admin' AND status<>'Suspended'", ws);
          if (n <= 1) return err(409, 'The workspace needs at least one active admin');
        }
        await Q('UPDATE ac_users SET role=$3,status=$4 WHERE ws=$1 AND id=$2', ws, id, role, status);
        if (role !== u.role) await log('You', 'changed role of', `${u.name} to ${role}`);
        if (status !== u.status) await log('You', status === 'Suspended' ? 'suspended' : 'reactivated', u.name);
        return c.json({ok: true});
      }
      if (res === 'orders' && id && m === 'PATCH') {
        const [o] = await Q('SELECT * FROM ac_orders WHERE ws=$1 AND id=$2', ws, id); if (!o) return err(404, 'Not found');
        if (!OSTAT.includes(body.status)) return err(400, 'Invalid status');
        if (o.status === 'Refunded') return err(409, 'Refunded orders cannot change');
        if (body.status === 'Refunded' && o.status !== 'Paid') return err(409, 'Only paid orders can be refunded');
        await Q('UPDATE ac_orders SET status=$3 WHERE ws=$1 AND id=$2', ws, id, body.status);
        await log('You', body.status === 'Refunded' ? 'refunded' : 'updated', `${id} to ${body.status}`);
        return c.json({ok: true});
      }
      if (res === 'role-permissions' && m === 'PUT') {
        const role = String(body.role ?? '').toLowerCase(), caps = body.capabilities;
        if (!['admin', 'editor', 'viewer'].includes(role) || typeof caps !== 'object' || !caps) return err(400, 'Invalid request');
        if (role === 'admin') return err(409, 'Admin always has every capability');
        for (const [cap, on] of Object.entries(caps)) await Q(`UPDATE ac_permissions SET ${role}=$3 WHERE ws=$1 AND capability=$2`, ws, cap, !!on);
        await log('You', 'updated permissions for', body.role);
        return c.json({ok: true});
      }
      return err(404, 'Unknown endpoint');
    } catch (e) { console.error(e); return c.json({error: 'Server error'}, 500); }
  });
  return app;
}
