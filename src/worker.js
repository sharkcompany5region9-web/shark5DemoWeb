import { Pool } from 'pg';

let pool;

function getPool(connectionString) {
  if (!pool) {
    const parsed = new URL(connectionString);
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('sslrootcert');

    pool = new Pool({
      host: parsed.hostname,
      port: Number(parsed.port || 5432),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ''),
      ssl: {
        rejectUnauthorized: false,
      },
      max: 1,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 8000,
    });

    pool.on('error', () => {
      pool = null;
    });
  }
  return pool;
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/login') {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            Allow: 'POST, OPTIONS',
          },
        });
      }

      if (request.method !== 'POST') {
        return jsonResponse(
          { error: 'Method Not Allowed' },
          405,
          { Allow: 'POST, OPTIONS' }
        );
      }

      if (!env.DATABASE_URL) {
        return jsonResponse({ error: 'ยังไม่ได้ตั้งค่า DATABASE_URL' }, 500);
      }

      try {
        const body = await request.json().catch(() => null);
        const username = String(body?.username || '').trim();
        const password = String(body?.password || '');

        if (!username || !password) {
          return jsonResponse(
            { error: 'กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน' },
            400
          );
        }

        const db = getPool(env.DATABASE_URL);
        const result = await db.query(
          `SELECT *
           FROM public.user_name
           WHERE username = $1
           LIMIT 1`,
          [username]
        );

        const account = result.rows[0];
        if (!account || account.password !== password) {
          return jsonResponse(
            { error: 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง' },
            401
          );
        }

        const { password: _removed, ...safeUser } = account;
        return jsonResponse({ user: safeUser }, 200);
      } catch (err) {
        return jsonResponse(
          {
            error: 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ',
            detail: err?.message || String(err),
          },
          500
        );
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};