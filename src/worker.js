import pg from 'pg';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

const { Client, types } = pg;

// คืนค่า DATE เป็น string YYYY-MM-DD ตรงตามฐานข้อมูล
types.setTypeParser(1082, (val) => val);

// กันการยิง /api/login ถี่เกินไปต่อ IP
const LOGIN_RATE_WINDOW_MS = 60_000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttemptsByIp = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (loginAttemptsByIp.get(ip) || []).filter(
    (ts) => now - ts < LOGIN_RATE_WINDOW_MS
  );

  if (recent.length >= LOGIN_MAX_ATTEMPTS) {
    loginAttemptsByIp.set(ip, recent);
    return true;
  }

  recent.push(now);
  loginAttemptsByIp.set(ip, recent);
  return false;
}

const memoryState = {
  slides: [
    {
      id: 1,
      badge_label: 'ภาพกิจกรรมเด่น',
      title: 'พร้อมรบทุกภารกิจ พิทักษ์อธิปไตยและประชาชน',
      subtitle:
        'การฝึกผสมเหล่าทัพและการปฏิบัติการยุทธวิธีขั้นสูง ประจำปีงบประมาณ 2569',
      image_url:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80',
      sort_order: 1,
    },
    {
      id: 2,
      badge_label: 'ภาพกิจกรรมเด่น',
      title: 'เสริมสร้างวินัย สมรรถภาพ และความสามัคคี กองร้อยที่ ๕',
      subtitle: 'การพัฒนาขีดความสามารถกำลังพล นสต.รุ่น ๑๗ ศฝร.ภ.๙',
      image_url:
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=80',
      sort_order: 2,
    },
    {
      id: 3,
      badge_label: 'ภาพกิจกรรมเด่น',
      title: 'ปฏิบัติการภาคสนามและจิตอาสาเพื่อชุมชน',
      subtitle: 'เคียงข้างประชาชนในทุกพื้นที่อย่างสง่างามและมีประสิทธิภาพ',
      image_url:
        'https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=1600&q=80',
      sort_order: 3,
    },
  ],
  announcements: [
    {
      id: 1,
      category: 'คำสั่งการ/ประกาศ',
      title: 'ประกาศกำหนดการตรวจสภาพความพร้อมรบและยุทโธปกรณ์ประจำเดือน',
      summary:
        'ตามคำสั่งกองบังคับการ ให้กำลังพลทุกหมวดปฏิบัติการเตรียมความพร้อมด้านเครื่องแต่งกาย อาวุธประจำกาย และเครื่องมือสื่อสาร เพื่อเข้ารับการตรวจ...',
      content:
        'ตามคำสั่งกองบังคับการ ให้กำลังพลทุกหมวดปฏิบัติการเตรียมความพร้อมด้านเครื่องแต่งกาย อาวุธประจำกาย และเครื่องมือสื่อสาร เพื่อเข้ารับการตรวจสภาพความพร้อมรบประจำเดือน ณ ลานอเนกประสงค์กองร้อยที่ ๕',
      image_url:
        'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=80',
      facebook_url: '',
      ig_url: '',
      tiktok_url: '',
      published_date: '2026-12-08',
      display_date: '8 ธ.ค 2569',
    },
  ],
  events: [
    {
      id: 1,
      event_date: '2026-12-08',
      event_type: 'mission',
      title: 'ประชุมชี้แจงภารกิจประจำสัปดาห์',
      detail: 'เวลา 09:00 น. ณ ห้องประชุมกองร้อย',
      time_label: '09:00 น.',
      location: 'ห้องประชุมกองร้อย',
      is_completed: false,
    },
  ],
};

const standbyMemoryState = {
  sheets: [
    {
      id: 1,
      sheet_code: '2569-11-13-15-p1',
      page_number: 1,
      date_range_label: '13 - 15',
      month_name: 'พฤศจิกายน',
      buddhist_year: 2569,
      return_deadline_text:
        'กลับเข้ากองร้อยที่ 5 ก่อนเวลา 17.00 น. ของวันที่ 15 พฤศจิกายน 2569',
      auto_sort_number: true,
      verified_label: 'ตรวจแล้วถูกต้อง',
      entries: [],
    },
  ],
};

const pxMemoryState = {
  weeks: [
    {
      id: 1,
      week_number: 1,
      label: 'สัปดาห์ที่ 1 (2 - 5 พ.ย. 2569)',
      start_date: '2026-11-02',
      end_date: '2026-11-05',
      is_active: true,
    },
  ],
  buyers: [
    { id: 1, seq_no: 1, full_name: 'นภาวรรณ ศรีสุข', is_active: true },
    { id: 2, seq_no: 2, full_name: 'อานนท์ วัฒนากูล', is_active: true },
    { id: 3, seq_no: 3, full_name: 'พิมพ์ชนก ทองดี', is_active: true },
    { id: 4, seq_no: 4, full_name: 'ธนพล เกียรติกุล', is_active: true },
    { id: 5, seq_no: 5, full_name: 'ศิริพร จันทร์เพ็ญ', is_active: true },
  ],
  entries: [],
};

const pxSummaryMem = {
  qrCodes: [
    {
      id: 1,
      title: 'พร้อมเพย์กองกลางหลัก (Admin 1)',
      account_detail: 'กองกลางค่าซื้อของประจำสัปดาห์ (Admin)',
      promptpay_or_account: '0891234567',
      qr_image_url: null,
      qr_mode: 'promptpay_dynamic',
      is_selected: true,
    },
    {
      id: 2,
      title: 'บัญชีสำรองพร้อมเพย์',
      account_detail: 'ผู้ดูแลกองกลางสำรอง',
      promptpay_or_account: '0123456789',
      qr_image_url: null,
      qr_mode: 'promptpay_dynamic',
      is_selected: false,
    },
  ],
  submissions: [],
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,x-user-role',
};

function sendJson(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

async function readBody(request) {
  try {
    const text = await request.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function isAdminUser(body, request) {
  const role = String(
    body?.type_user || request.headers.get('x-user-role') || ''
  ).toLowerCase();
  return role === 'admin';
}

function isPxAdminUser(body, request) {
  const role = String(
    body?.type_user || request.headers.get('x-user-role') || ''
  ).toLowerCase();
  return role === 'admin' || role === 'adminpx';
}

function formatThaiTimeNow() {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return now.toISOString().slice(11, 16);
}

function toSafeIsoDate(raw, fallback = '2026-12-08') {
  if (!raw) return fallback;
  if (raw instanceof Date) {
    const shifted = new Date(raw.getTime() + 7 * 60 * 60 * 1000);
    return shifted.toISOString().slice(0, 10);
  }
  const str = String(raw).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : fallback;
}

function formatThaiDisplayDate(isoDate) {
  if (!isoDate) return '';
  const clean = toSafeIsoDate(isoDate, '');
  const [y, m, d] = clean.split('-').map(Number);
  const shortMonths = [
    'ม.ค',
    'ก.พ',
    'มี.ค',
    'เม.ย',
    'พ.ค',
    'มิ.ย',
    'ก.ค',
    'ส.ค',
    'ก.ย',
    'ต.ค',
    'พ.ย',
    'ธ.ค',
  ];
  if (!y || !m || !d) return clean;
  return `${d} ${shortMonths[(m || 1) - 1]} ${y + 543}`;
}

function cleanOptionalUrl(raw) {
  if (raw === undefined || raw === null) return null;
  const trimmed = String(raw).trim();
  return trimmed ? trimmed : null;
}

function normalizePromptPayId(raw) {
  return String(raw || '').replace(/\D/g, '');
}

function isValidPromptPayId(digits) {
  return digits.length === 10 || digits.length === 13 || digits.length >= 15;
}

function buildPgConfig(rawUrl, isHyperdrive = false) {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('sslrootcert');
    parsed.searchParams.delete('uselibpqcompat');
    return {
      connectionString: parsed.toString(),
      ssl: isHyperdrive ? false : { rejectUnauthorized: false },
    };
  } catch {
    return {
      connectionString: rawUrl,
      ssl: isHyperdrive ? false : { rejectUnauthorized: false },
    };
  }
}

async function getDbClient(env) {
  const hyperdriveUrl = env.HYPERDRIVE?.connectionString;
  const connStr = hyperdriveUrl || env.DATABASE_URL;
  const cfg = buildPgConfig(connStr, Boolean(hyperdriveUrl));
  if (!cfg) return null;
  const client = new Client(cfg);
  await client.connect();
  return client;
}

function getR2Client(env) {
  if (
    !env.R2_ACCOUNT_ID ||
    !env.R2_ACCESS_KEY_ID ||
    !env.R2_SECRET_ACCESS_KEY
  ) {
    return null;
  }
  return new S3Client({
    region: 'auto',
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
}

function getPublicR2Base(env) {
  return (
    env.R2_PUBLIC_URL ||
    'https://pub-137c192488314e859c5dda39708ebb11.r2.dev'
  ).replace(/\/+$/, '');
}

function extractR2KeyFromUrl(rawUrl, env) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (!/^https?:\/\//i.test(trimmed)) {
    return decodeURIComponent(trimmed.replace(/^\/+/, '')) || null;
  }

  const publicBase = getPublicR2Base(env);
  if (publicBase && trimmed.startsWith(`${publicBase}/`)) {
    return decodeURIComponent(trimmed.slice(publicBase.length + 1));
  }

  try {
    const parsed = new URL(trimmed);
    const key = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
    return key || null;
  } catch {
    return null;
  }
}

async function deleteR2ObjectByUrl(rawUrl, env) {
  const key = extractR2KeyFromUrl(rawUrl, env);
  if (!key) {
    return { deleted: false, reason: 'not_r2_key', rawUrl };
  }

  if (env.SHARK5_UPLOADS) {
    try {
      await env.SHARK5_UPLOADS.delete(key);
      return { deleted: true, key };
    } catch (err) {
      return { deleted: false, key, error: err.message };
    }
  }

  const r2 = getR2Client(env);
  const bucketName = env.R2_BUCKET || 'shark5-uploads';
  if (!r2 || !bucketName) {
    return { deleted: false, reason: 'r2_not_configured', key };
  }

  try {
    await r2.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      })
    );
    return { deleted: true, key };
  } catch (err) {
    return { deleted: false, key, error: err.message };
  }
}

function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomHex(byteLength = 4) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function safeQuery(db, sql, params = [], fallbackRows = []) {
  if (!db) return { rows: fallbackRows, fromDb: false };
  try {
    const result = await db.query(sql, params);
    return { rows: result.rows, fromDb: true };
  } catch (err) {
    console.warn('[DB fallback]', err.message);
    return { rows: fallbackRows, fromDb: false };
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method || 'GET';

    // ส่ง static assets / หน้าเว็บที่ไม่ใช่ /api/* ให้ Vite SPA จัดการ
    if (!pathname.startsWith('/api/')) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response('Not found', { status: 404 });
    }

    if (method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS,
      });
    }

    let db = null;
    try {
      // POST /api/login
      if (pathname === '/api/login' && method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (isRateLimited(ip)) {
          return sendJson(429, {
            error: 'ลองเข้าสู่ระบบถี่เกินไป กรุณารอสักครู่แล้วลองใหม่',
          });
        }

        const body = await readBody(request);
        const username = String(body.username || body.user || '').trim();
        const password = String(body.password || '');

        if (!username) {
          return sendJson(400, { error: 'กรุณาระบุชื่อผู้ใช้งาน' });
        }

        db = await getDbClient(env);
        if (db) {
          const found = await db.query(
            `SELECT id, username, password, fullname, type_user, user_img, cadet_no, phone, blood_type
             FROM user_name
             WHERE username = $1
             LIMIT 1`,
            [username]
          );

          if (!found.rows.length) {
            return sendJson(401, { error: 'ไม่พบชื่อผู้ใช้งานนี้ในระบบ' });
          }

          const u = found.rows[0];
          if (u.password && u.password !== password) {
            return sendJson(401, { error: 'รหัสผ่านไม่ถูกต้อง' });
          }

          const { password: _removed, ...safeUser } = u;
          return sendJson(200, {
            user: {
              ...safeUser,
              type_user: safeUser.type_user || 'user',
            },
          });
        }

        const lower = username.toLowerCase();
        const role = lower.includes('adminpx')
          ? 'adminpx'
          : lower.includes('admin')
            ? 'admin'
            : 'user';
        return sendJson(200, {
          user: {
            id: 1,
            username,
            type_user: role,
          },
        });
      }

      // GET /api/home
      if (pathname === '/api/home' && method === 'GET') {
        db = await getDbClient(env);
        const [slidesRes, newsRes, eventsRes] = await Promise.all([
          safeQuery(
            db,
            'SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC',
            [],
            memoryState.slides
          ),
          safeQuery(
            db,
            'SELECT * FROM announcements ORDER BY published_date DESC, id DESC',
            [],
            memoryState.announcements
          ),
          safeQuery(
            db,
            'SELECT * FROM calendar_events ORDER BY event_date ASC, id ASC',
            [],
            memoryState.events
          ),
        ]);

        const announcements = newsRes.rows.map((row) => {
          const isoDate = toSafeIsoDate(row.published_date, '2026-12-10');
          return {
            ...row,
            facebook_url: row.facebook_url || '',
            ig_url: row.ig_url || '',
            tiktok_url: row.tiktok_url || '',
            published_date: isoDate,
            display_date: row.display_date || formatThaiDisplayDate(isoDate),
          };
        });

        const events = eventsRes.rows.map((ev) => ({
          ...ev,
          event_date: toSafeIsoDate(ev.event_date, '2026-12-08'),
        }));

        return sendJson(200, {
          slides: slidesRes.rows,
          announcements,
          events,
        });
      }

      // Standby Sheets Endpoints
      if (pathname === '/api/standby-sheets' && method === 'GET') {
        db = await getDbClient(env);
        if (db) {
          try {
            const [sheetsRes, rowsRes] = await Promise.all([
              db.query(
                'SELECT * FROM standby_sheets ORDER BY page_number ASC, id ASC'
              ),
              db.query(
                'SELECT * FROM standby_sheet_rows ORDER BY sort_order ASC, id ASC'
              ),
            ]);

            const rowsBySheetId = new Map();
            for (const row of rowsRes.rows) {
              const list = rowsBySheetId.get(row.sheet_id) || [];
              list.push(row);
              rowsBySheetId.set(row.sheet_id, list);
            }

            const sheets = sheetsRes.rows.map((sheet) => ({
              ...sheet,
              entries: rowsBySheetId.get(sheet.id) || [],
            }));

            return sendJson(200, { ok: true, sheets });
          } catch (err) {
            console.warn('[standby-sheets GET fallback]', err.message);
          }
        }

        return sendJson(200, { ok: true, sheets: standbyMemoryState.sheets });
      }

      const standbyPutMatch = pathname.match(/^\/api\/standby-sheets\/(.+)$/);
      if (standbyPutMatch && method === 'PUT') {
        const sheetCodeParam = decodeURIComponent(standbyPutMatch[1]);
        const body = await readBody(request);
        if (!isAdminUser(body, request)) {
          return sendJson(403, { error: 'เฉพาะ Admin เท่านั้นที่แก้ไขได้' });
        }

        const pageNumber = Number(body.page_number || 1);
        const dateRangeLabel = String(body.date_range_label || '13 - 15').trim();
        const monthName = String(body.month_name || 'พฤศจิกายน').trim();
        const buddhistYear = Number(body.buddhist_year || 2569);
        const returnDeadlineText = String(
          body.return_deadline_text ||
            'กลับเข้ากองร้อยที่ 5 ก่อนเวลา 17.00 น. ของวันที่ 15 พฤศจิกายน 2569'
        ).trim();
        const autoSortNumber = Boolean(body.auto_sort_number);
        const verifiedLabel = String(
          body.verified_label || 'ตรวจแล้วถูกต้อง'
        ).trim();
        const rawEntries = Array.isArray(body.entries) ? body.entries : [];

        const normalizedEntries = autoSortNumber
          ? [...rawEntries].sort(
              (a, b) => Number(a.member_number || 0) - Number(b.member_number || 0)
            )
          : rawEntries;

        db = await getDbClient(env);
        if (db) {
          try {
            await db.query('BEGIN');

            const sheetResult = await db.query(
              `INSERT INTO standby_sheets (
                sheet_code, page_number, date_range_label, month_name,
                buddhist_year, return_deadline_text, auto_sort_number,
                verified_label, updated_by, updated_at
              )
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
              ON CONFLICT (sheet_code) DO UPDATE SET
                page_number = EXCLUDED.page_number,
                date_range_label = EXCLUDED.date_range_label,
                month_name = EXCLUDED.month_name,
                buddhist_year = EXCLUDED.buddhist_year,
                return_deadline_text = EXCLUDED.return_deadline_text,
                auto_sort_number = EXCLUDED.auto_sort_number,
                verified_label = EXCLUDED.verified_label,
                updated_by = EXCLUDED.updated_by,
                updated_at = NOW()
              RETURNING *`,
              [
                sheetCodeParam,
                pageNumber,
                dateRangeLabel,
                monthName,
                buddhistYear,
                returnDeadlineText,
                autoSortNumber,
                verifiedLabel,
                body.user_id || null,
              ]
            );

            const savedSheet = sheetResult.rows[0];

            await db.query(
              'DELETE FROM standby_sheet_rows WHERE sheet_id = $1',
              [savedSheet.id]
            );

            const validEntries = normalizedEntries
              .map((row, idx) => ({
                sort_order: idx + 1,
                member_number: Number(row.member_number),
                rank_title: String(row.rank_title || 'นสต.').trim(),
                first_name: String(row.first_name || '').trim(),
                last_name: String(row.last_name || '').trim(),
                remark: String(row.remark || '').trim(),
              }))
              .filter((r) => Number.isFinite(r.member_number));

            let insertedRows = [];
            if (validEntries.length > 0) {
              const { rows } = await db.query(
                `INSERT INTO standby_sheet_rows (
                  sheet_id, sort_order, member_number, rank_title,
                  first_name, last_name, remark
                )
                SELECT $1, t.sort_order, t.member_number, t.rank_title, t.first_name, t.last_name, t.remark
                FROM unnest($2::int[], $3::int[], $4::text[], $5::text[], $6::text[], $7::text[])
                  AS t(sort_order, member_number, rank_title, first_name, last_name, remark)
                RETURNING *`,
                [
                  savedSheet.id,
                  validEntries.map((r) => r.sort_order),
                  validEntries.map((r) => r.member_number),
                  validEntries.map((r) => r.rank_title),
                  validEntries.map((r) => r.first_name),
                  validEntries.map((r) => r.last_name),
                  validEntries.map((r) => r.remark),
                ]
              );
              insertedRows = rows;
            }

            await db.query('COMMIT');
            return sendJson(200, {
              ok: true,
              sheet: { ...savedSheet, entries: insertedRows },
            });
          } catch (err) {
            await db.query('ROLLBACK');
            return sendJson(500, {
              error: 'บันทึกตารางเตรียมการณ์ไม่สำเร็จ',
              detail: err.message,
            });
          }
        }

        const cleanedEntries = normalizedEntries.map((row, idx) => ({
          id: row.id || Date.now() + idx,
          sort_order: idx + 1,
          member_number: Number(row.member_number),
          rank_title: String(row.rank_title || 'นสต.').trim(),
          first_name: String(row.first_name || '').trim(),
          last_name: String(row.last_name || '').trim(),
          remark: String(row.remark || '').trim(),
        }));

        const nextSheet = {
          id: Date.now(),
          sheet_code: sheetCodeParam,
          page_number: pageNumber,
          date_range_label: dateRangeLabel,
          month_name: monthName,
          buddhist_year: buddhistYear,
          return_deadline_text: returnDeadlineText,
          auto_sort_number: autoSortNumber,
          verified_label: verifiedLabel,
          entries: cleanedEntries,
        };

        const existingIdx = standbyMemoryState.sheets.findIndex(
          (s) => s.sheet_code === sheetCodeParam
        );
        if (existingIdx >= 0) {
          standbyMemoryState.sheets[existingIdx] = nextSheet;
        } else {
          standbyMemoryState.sheets.push(nextSheet);
        }

        return sendJson(200, { ok: true, sheet: nextSheet });
      }

      if (standbyPutMatch && method === 'DELETE') {
        const param = decodeURIComponent(standbyPutMatch[1]);
        const body = await readBody(request);
        if (!isAdminUser(body, request)) {
          return sendJson(403, { error: 'เฉพาะ Admin เท่านั้นที่ลบหน้าเอกสารได้' });
        }

        db = await getDbClient(env);
        if (db) {
          try {
            const colsRes = await db.query(
              `SELECT column_name
               FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'standby_sheets'`
            );
            const colNames = new Set(colsRes.rows.map((r) => r.column_name));

            if (colNames.has('sheet_code')) {
              await db.query(
                'DELETE FROM standby_sheets WHERE sheet_code = $1',
                [param]
              );
            } else if (/^\d+$/.test(param) && colNames.has('id')) {
              await db.query(
                'DELETE FROM standby_sheets WHERE id = $1',
                [Number(param)]
              );
            } else {
              const pageMatch =
                param.match(/-p(\d+)$/) || param.match(/^(\d+)$/);
              if (pageMatch && colNames.has('page_number')) {
                await db.query(
                  'DELETE FROM standby_sheets WHERE page_number = $1',
                  [Number(pageMatch[1])]
                );
              } else {
                return sendJson(400, {
                  error: 'ไม่พบคอลัมน์ sheet_code ในตาราง standby_sheets',
                  columns: [...colNames],
                });
              }
            }

            return sendJson(200, { ok: true, deleted: param });
          } catch (err) {
            return sendJson(500, {
              error: 'ลบหน้าเอกสารไม่สำเร็จ',
              detail: err.message,
            });
          }
        }

        standbyMemoryState.sheets = standbyMemoryState.sheets.filter(
          (s) => s.sheet_code !== param && String(s.id) !== param
        );
        return sendJson(200, { ok: true, deleted: param });
      }

      // POST /api/upload
      if (pathname === '/api/upload' && method === 'POST') {
        const body = await readBody(request);
        const targetFolder =
          String(body?.folder || 'uploads').replace(/[^a-zA-Z0-9_-]/g, '') ||
          'uploads';
        const allowUserSlipUpload = targetFolder === 'px-slips';

        if (!isPxAdminUser(body, request) && !allowUserSlipUpload) {
          return sendJson(403, {
            error: 'เฉพาะสิทธิ์ admin หรือ adminpx เท่านั้นที่อัปโหลดรูปได้',
          });
        }

        const { mimeType, base64Data } = body;
        if (!base64Data) {
          return sendJson(400, { error: 'ไม่พบข้อมูลไฟล์รูปภาพ' });
        }

        const cleanBase64 = String(base64Data).replace(
          /^data:image\/\w+;base64,/,
          ''
        );
        const rawBytes = base64ToUint8Array(cleanBase64);

        if (rawBytes.byteLength > 10 * 1024 * 1024) {
          return sendJson(400, { error: 'ไฟล์ต้นฉบับต้องไม่เกิน 10 MB' });
        }

        const extMap = {
          'image/jpeg': 'jpg',
          'image/jpg': 'jpg',
          'image/png': 'png',
          'image/webp': 'webp',
          'image/gif': 'gif',
        };
        const safeMime = mimeType || 'image/jpeg';
        const ext = extMap[safeMime] || 'jpg';
        const key = `${targetFolder}/${Date.now()}-${randomHex(4)}.${ext}`;
        const publicBase = getPublicR2Base(env);

        if (env.SHARK5_UPLOADS) {
          await env.SHARK5_UPLOADS.put(key, rawBytes, {
            httpMetadata: { contentType: safeMime },
          });
        } else {
          const r2 = getR2Client(env);
          const bucketName = env.R2_BUCKET || 'shark5-uploads';
          if (!r2 || !bucketName) {
            return sendJson(500, {
              error:
                'ยังตั้งค่า R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY ไม่ครบ',
            });
          }

          await r2.send(
            new PutObjectCommand({
              Bucket: bucketName,
              Key: key,
              Body: rawBytes,
              ContentType: safeMime,
            })
          );
        }

        return sendJson(200, {
          url: `${publicBase}/${key}`,
          key,
          storage: 'r2',
          originalSize: rawBytes.byteLength,
          compressedSize: rawBytes.byteLength,
          compressed: false,
        });
      }

      // POST /api/upload/delete
      if (pathname === '/api/upload/delete' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, {
            error: 'เฉพาะสิทธิ์ admin หรือ adminpx เท่านั้นที่ลบรูปได้',
          });
        }

        const targetUrl = body?.url || body?.image_url || body?.key || '';
        const result = await deleteR2ObjectByUrl(targetUrl, env);
        return sendJson(200, { ok: true, ...result });
      }

      // Announcements CRUD
      if (pathname === '/api/announcements' && method === 'POST') {
        const body = await readBody(request);
        if (!isAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }

        const publishedDate = toSafeIsoDate(body.published_date, '2026-12-10');
        const imageUrl = cleanOptionalUrl(body.image_url);
        const facebookUrl = cleanOptionalUrl(body.facebook_url);
        const igUrl = cleanOptionalUrl(body.ig_url);
        const tiktokUrl = cleanOptionalUrl(body.tiktok_url);

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO announcements
              (category, title, summary, content, image_url, facebook_url, ig_url, tiktok_url, published_date)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::date)
             RETURNING *`,
            [
              body.category || 'กิจกรรมทั่วไป',
              body.title || '',
              body.summary || '',
              body.content || body.summary || '',
              imageUrl,
              facebookUrl,
              igUrl,
              tiktokUrl,
              publishedDate,
            ]
          );
          const created = rows[0];
          const isoDate = toSafeIsoDate(created.published_date, publishedDate);
          return sendJson(201, {
            announcement: {
              ...created,
              facebook_url: created.facebook_url || '',
              ig_url: created.ig_url || '',
              tiktok_url: created.tiktok_url || '',
              published_date: isoDate,
              display_date: formatThaiDisplayDate(isoDate),
            },
          });
        }

        const created = {
          id: Date.now(),
          category: body.category || 'กิจกรรมทั่วไป',
          title: body.title || '',
          summary: body.summary || '',
          content: body.content || body.summary || '',
          image_url: imageUrl,
          facebook_url: facebookUrl || '',
          ig_url: igUrl || '',
          tiktok_url: tiktokUrl || '',
          published_date: publishedDate,
          display_date: formatThaiDisplayDate(publishedDate),
        };
        memoryState.announcements.unshift(created);
        return sendJson(201, { announcement: created });
      }

      const newsMatch = pathname.match(/^\/api\/announcements\/(\d+)$/);
      if (newsMatch) {
        const id = Number(newsMatch[1]);
        if (method === 'PUT') {
          const body = await readBody(request);
          if (!isAdminUser(body, request)) {
            return sendJson(403, { error: 'Forbidden' });
          }

          const publishedDate = toSafeIsoDate(
            body.published_date,
            '2026-12-10'
          );
          const imageUrl = cleanOptionalUrl(body.image_url);
          const facebookUrl = cleanOptionalUrl(body.facebook_url);
          const igUrl = cleanOptionalUrl(body.ig_url);
          const tiktokUrl = cleanOptionalUrl(body.tiktok_url);

          db = await getDbClient(env);
          if (db) {
            const prevRes = await db.query(
              'SELECT image_url FROM announcements WHERE id = $1',
              [id]
            );
            const prevImageUrl = prevRes.rows[0]?.image_url || '';

            const { rows } = await db.query(
              `UPDATE announcements
               SET category = COALESCE($1, category),
                   title = COALESCE($2, title),
                   summary = COALESCE($3, summary),
                   content = COALESCE($4, content),
                   image_url = $5,
                   facebook_url = $6,
                   ig_url = $7,
                   tiktok_url = $8,
                   published_date = COALESCE($9::date, published_date)
               WHERE id = $10
               RETURNING *`,
              [
                body.category,
                body.title,
                body.summary,
                body.content ?? body.summary,
                imageUrl,
                facebookUrl,
                igUrl,
                tiktokUrl,
                publishedDate,
                id,
              ]
            );

            if (prevImageUrl && prevImageUrl !== (imageUrl || '')) {
              ctx.waitUntil(deleteR2ObjectByUrl(prevImageUrl, env));
            }

            const updated = rows[0];
            const isoDate = updated
              ? toSafeIsoDate(updated.published_date, publishedDate)
              : publishedDate;
            return sendJson(200, {
              announcement: updated
                ? {
                    ...updated,
                    facebook_url: updated.facebook_url || '',
                    ig_url: updated.ig_url || '',
                    tiktok_url: updated.tiktok_url || '',
                    published_date: isoDate,
                    display_date: formatThaiDisplayDate(isoDate),
                  }
                : null,
            });
          }

          let updated = null;
          let prevImageUrl = '';
          memoryState.announcements = memoryState.announcements.map((n) => {
            if (n.id === id) {
              prevImageUrl = n.image_url || '';
              updated = {
                ...n,
                ...body,
                image_url: imageUrl,
                facebook_url: facebookUrl || '',
                ig_url: igUrl || '',
                tiktok_url: tiktokUrl || '',
                id,
              };
              return updated;
            }
            return n;
          });

          if (prevImageUrl && prevImageUrl !== (imageUrl || '')) {
            ctx.waitUntil(deleteR2ObjectByUrl(prevImageUrl, env));
          }

          return sendJson(200, { announcement: updated });
        }

        if (method === 'DELETE') {
          const body = await readBody(request);
          if (!isAdminUser(body, request)) {
            return sendJson(403, { error: 'Forbidden' });
          }

          let targetImageUrl = body?.image_url || '';
          db = await getDbClient(env);
          if (db) {
            const existing = await db.query(
              'DELETE FROM announcements WHERE id = $1 RETURNING image_url',
              [id]
            );
            targetImageUrl = existing.rows[0]?.image_url || targetImageUrl;
          } else {
            const found = memoryState.announcements.find((n) => n.id === id);
            targetImageUrl = found?.image_url || targetImageUrl;
            memoryState.announcements = memoryState.announcements.filter(
              (n) => n.id !== id
            );
          }

          const r2Delete = targetImageUrl
            ? await deleteR2ObjectByUrl(targetImageUrl, env)
            : { deleted: false, reason: 'no_image' };
          return sendJson(200, { ok: true, r2Delete });
        }
      }

      // Hero Slides CRUD
      if (pathname === '/api/slides' && method === 'POST') {
        const body = await readBody(request);
        if (!isAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }
        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO hero_slides (badge_label, title, subtitle, image_url, sort_order)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
              body.badge_label || 'ภาพกิจกรรมเด่น',
              body.title || '',
              body.subtitle || '',
              body.image_url || '',
              Number(body.sort_order || 1),
            ]
          );
          return sendJson(201, { slide: rows[0] });
        }
        const created = {
          id: Date.now(),
          badge_label: body.badge_label || 'ภาพกิจกรรมเด่น',
          title: body.title || '',
          subtitle: body.subtitle || '',
          image_url: body.image_url || '',
          sort_order: Number(body.sort_order || 1),
        };
        memoryState.slides.push(created);
        return sendJson(201, { slide: created });
      }

      const slideMatch = pathname.match(/^\/api\/slides\/(\d+)$/);
      if (slideMatch) {
        const id = Number(slideMatch[1]);
        if (method === 'PUT') {
          const body = await readBody(request);
          if (!isAdminUser(body, request)) {
            return sendJson(403, { error: 'Forbidden' });
          }
          db = await getDbClient(env);
          if (db) {
            const prevRes = await db.query(
              'SELECT image_url FROM hero_slides WHERE id = $1',
              [id]
            );
            const prevImageUrl = prevRes.rows[0]?.image_url || '';

            const { rows } = await db.query(
              `UPDATE hero_slides
               SET badge_label = COALESCE($1, badge_label),
                   title = COALESCE($2, title),
                   subtitle = COALESCE($3, subtitle),
                   image_url = COALESCE($4, image_url),
                   sort_order = COALESCE($5, sort_order)
               WHERE id = $6
               RETURNING *`,
              [
                body.badge_label,
                body.title,
                body.subtitle,
                body.image_url,
                body.sort_order,
                id,
              ]
            );

            if (
              prevImageUrl &&
              body.image_url !== undefined &&
              prevImageUrl !== body.image_url
            ) {
              ctx.waitUntil(deleteR2ObjectByUrl(prevImageUrl, env));
            }

            return sendJson(200, { slide: rows[0] || null });
          }

          let updated = null;
          let prevImageUrl = '';
          memoryState.slides = memoryState.slides.map((s) => {
            if (s.id === id) {
              prevImageUrl = s.image_url || '';
              updated = { ...s, ...body, id };
              return updated;
            }
            return s;
          });

          if (
            prevImageUrl &&
            body.image_url !== undefined &&
            prevImageUrl !== body.image_url
          ) {
            ctx.waitUntil(deleteR2ObjectByUrl(prevImageUrl, env));
          }

          return sendJson(200, { slide: updated });
        }

        if (method === 'DELETE') {
          const body = await readBody(request);
          if (!isAdminUser(body, request)) {
            return sendJson(403, { error: 'Forbidden' });
          }

          let targetImageUrl = body?.image_url || '';
          db = await getDbClient(env);
          if (db) {
            const existing = await db.query(
              'DELETE FROM hero_slides WHERE id = $1 RETURNING image_url',
              [id]
            );
            targetImageUrl = existing.rows[0]?.image_url || targetImageUrl;
          } else {
            const found = memoryState.slides.find((s) => s.id === id);
            targetImageUrl = found?.image_url || targetImageUrl;
            memoryState.slides = memoryState.slides.filter((s) => s.id !== id);
          }

          const r2Delete = targetImageUrl
            ? await deleteR2ObjectByUrl(targetImageUrl, env)
            : { deleted: false, reason: 'no_image' };
          return sendJson(200, { ok: true, r2Delete });
        }
      }

      // Calendar Events CRUD
      if (pathname === '/api/events' && method === 'POST') {
        const body = await readBody(request);
        if (!isAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }
        const eventDate = toSafeIsoDate(body.event_date, '2026-12-08');
        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO calendar_events
              (event_date, event_type, title, time_label, location, detail, is_completed)
             VALUES ($1::date, $2, $3, $4, $5, $6, false)
             RETURNING *`,
            [
              eventDate,
              body.event_type || 'mission',
              body.title || '',
              body.time_label || 'ตลอดวัน',
              body.location || 'กองร้อยที่ ๕',
              body.detail || '',
            ]
          );
          const ev = rows[0];
          return sendJson(201, {
            event: {
              ...ev,
              event_date: toSafeIsoDate(ev.event_date, eventDate),
            },
          });
        }
        const created = {
          id: Date.now(),
          event_date: eventDate,
          event_type: body.event_type || 'mission',
          title: body.title || '',
          time_label: body.time_label || 'ตลอดวัน',
          location: body.location || 'กองร้อยที่ ๕',
          detail: body.detail || '',
          is_completed: false,
        };
        memoryState.events.push(created);
        return sendJson(201, { event: created });
      }

      const eventMatch = pathname.match(/^\/api\/events\/(\d+)$/);
      if (eventMatch) {
        const id = Number(eventMatch[1]);
        if (method === 'PUT') {
          const body = await readBody(request);
          const isCompletionOnly =
            Object.keys(body).length === 1 && 'is_completed' in body;
          if (!isCompletionOnly && !isAdminUser(body, request)) {
            return sendJson(403, { error: 'Forbidden' });
          }

          db = await getDbClient(env);
          if (db) {
            if (isCompletionOnly) {
              const { rows } = await db.query(
                `UPDATE calendar_events SET is_completed = $1 WHERE id = $2 RETURNING *`,
                [Boolean(body.is_completed), id]
              );
              const ev = rows[0];
              return sendJson(200, {
                event: ev
                  ? {
                      ...ev,
                      event_date: toSafeIsoDate(ev.event_date, '2026-12-08'),
                    }
                  : null,
              });
            }

            const nextDate = body.event_date
              ? toSafeIsoDate(body.event_date, '2026-12-08')
              : null;
            const { rows } = await db.query(
              `UPDATE calendar_events
               SET event_date = COALESCE($1::date, event_date),
                   event_type = COALESCE($2, event_type),
                   title = COALESCE($3, title),
                   time_label = COALESCE($4, time_label),
                   location = COALESCE($5, location),
                   detail = COALESCE($6, detail)
               WHERE id = $7
               RETURNING *`,
              [
                nextDate,
                body.event_type,
                body.title,
                body.time_label,
                body.location,
                body.detail,
                id,
              ]
            );
            const ev = rows[0];
            return sendJson(200, {
              event: ev
                ? {
                    ...ev,
                    event_date: toSafeIsoDate(
                      ev.event_date,
                      nextDate || '2026-12-08'
                    ),
                  }
                : null,
            });
          }

          let updated = null;
          memoryState.events = memoryState.events.map((ev) => {
            if (ev.id === id) {
              updated = { ...ev, ...body, id };
              return updated;
            }
            return ev;
          });
          return sendJson(200, { event: updated });
        }

        if (method === 'DELETE') {
          const body = await readBody(request);
          if (!isAdminUser(body, request)) {
            return sendJson(403, { error: 'Forbidden' });
          }
          db = await getDbClient(env);
          if (db) {
            await db.query('DELETE FROM calendar_events WHERE id = $1', [id]);
          } else {
            memoryState.events = memoryState.events.filter((ev) => ev.id !== id);
          }
          return sendJson(200, { ok: true });
        }
      }

      // PX Daily Endpoints
      if (pathname === '/api/px/daily' && method === 'GET') {
        const requestedWeekId = Number(url.searchParams.get('weekId') || 0);

        db = await getDbClient(env);
        if (db) {
          const [weeksRes, buyersRes] = await Promise.all([
            db.query('SELECT * FROM px_weeks ORDER BY week_number ASC, id ASC'),
            db.query(
              'SELECT * FROM px_buyers WHERE is_active = TRUE ORDER BY seq_no ASC, id ASC'
            ),
          ]);

          const activeWeek =
            weeksRes.rows.find((w) => w.id === requestedWeekId) ||
            weeksRes.rows[weeksRes.rows.length - 1] ||
            null;

          const entriesRes = activeWeek
            ? await db.query(
                `SELECT * FROM px_purchase_entries
                 WHERE week_id = $1
                 ORDER BY id ASC`,
                [activeWeek.id]
              )
            : { rows: [] };

          return sendJson(200, {
            weeks: weeksRes.rows.map((w) => ({
              ...w,
              start_date: toSafeIsoDate(w.start_date, '2026-11-02'),
              end_date: toSafeIsoDate(w.end_date, '2026-11-05'),
            })),
            activeWeekId: activeWeek ? activeWeek.id : null,
            buyers: buyersRes.rows,
            entries: entriesRes.rows.map((e) => ({
              ...e,
              amount: Number(e.amount || 0),
            })),
          });
        }

        const activeWeek =
          pxMemoryState.weeks.find((w) => w.id === requestedWeekId) ||
          pxMemoryState.weeks[pxMemoryState.weeks.length - 1] ||
          null;
        const entries = activeWeek
          ? pxMemoryState.entries.filter((e) => e.week_id === activeWeek.id)
          : [];

        return sendJson(200, {
          weeks: pxMemoryState.weeks,
          activeWeekId: activeWeek ? activeWeek.id : null,
          buyers: pxMemoryState.buyers,
          entries,
        });
      }

      if (pathname === '/api/px/weeks' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์จัดการรอบสัปดาห์ PX' });
        }

        const startDate = toSafeIsoDate(body.start_date, '2026-11-09');
        const endDate = toSafeIsoDate(body.end_date, '2026-11-12');
        const weekNumber = Number(body.week_number || 1);
        const label =
          String(body.label || '').trim() ||
          `สัปดาห์ที่ ${weekNumber} (${formatThaiDisplayDate(startDate)} - ${formatThaiDisplayDate(endDate)})`;

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO px_weeks (week_number, label, start_date, end_date, is_active)
             VALUES ($1, $2, $3::date, $4::date, TRUE)
             RETURNING *`,
            [weekNumber, label, startDate, endDate]
          );
          const w = rows[0];
          return sendJson(201, {
            week: {
              ...w,
              start_date: toSafeIsoDate(w.start_date, startDate),
              end_date: toSafeIsoDate(w.end_date, endDate),
            },
          });
        }

        const created = {
          id: Date.now(),
          week_number: weekNumber,
          label,
          start_date: startDate,
          end_date: endDate,
          is_active: true,
        };
        pxMemoryState.weeks.push(created);
        return sendJson(201, { week: created });
      }

      if (pathname === '/api/px/buyers' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์เพิ่มรายชื่อผู้ซื้อ' });
        }

        const fullName = String(body.full_name || '').trim();
        if (!fullName) {
          return sendJson(400, { error: 'กรุณาระบุชื่อ-นามสกุลผู้ซื้อ' });
        }

        db = await getDbClient(env);
        if (db) {
          let seqNo = Number(body.seq_no || 0);
          if (!seqNo) {
            const maxRes = await db.query(
              'SELECT COALESCE(MAX(seq_no), 0) + 1 AS next_seq FROM px_buyers'
            );
            seqNo = Number(maxRes.rows[0]?.next_seq || 1);
          }

          const { rows } = await db.query(
            `INSERT INTO px_buyers (seq_no, full_name, cadet_no, unit_label, is_active)
             VALUES ($1, $2, $3, $4, TRUE)
             ON CONFLICT (seq_no) DO UPDATE
               SET full_name = EXCLUDED.full_name,
                   cadet_no = COALESCE(EXCLUDED.cadet_no, px_buyers.cadet_no),
                   is_active = TRUE
             RETURNING *`,
            [seqNo, fullName, body.cadet_no || null, body.unit_label || null]
          );
          return sendJson(201, { buyer: rows[0] });
        }

        const nextSeq =
          Number(body.seq_no) ||
          Math.max(0, ...pxMemoryState.buyers.map((b) => b.seq_no)) + 1;
        const created = {
          id: Date.now(),
          seq_no: nextSeq,
          full_name: fullName,
          cadet_no: body.cadet_no || null,
          is_active: true,
        };
        pxMemoryState.buyers.push(created);
        return sendJson(201, { buyer: created });
      }

      const buyerIdMatch = pathname.match(/^\/api\/px\/buyers\/(\d+)$/);
      if (buyerIdMatch) {
        const id = Number(buyerIdMatch[1]);
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }

        db = await getDbClient(env);
        if (method === 'PUT') {
          if (db) {
            const { rows } = await db.query(
              `UPDATE px_buyers
               SET seq_no = COALESCE($1, seq_no),
                   full_name = COALESCE($2, full_name),
                   cadet_no = COALESCE($3, cadet_no)
               WHERE id = $4
               RETURNING *`,
              [body.seq_no || null, body.full_name, body.cadet_no || null, id]
            );
            return sendJson(200, { buyer: rows[0] || null });
          }
          let updated = null;
          pxMemoryState.buyers = pxMemoryState.buyers.map((b) => {
            if (b.id === id) {
              updated = { ...b, ...body };
              return updated;
            }
            return b;
          });
          return sendJson(200, { buyer: updated });
        }

        if (method === 'DELETE') {
          if (db) {
            await db.query(
              'UPDATE px_buyers SET is_active = FALSE WHERE id = $1',
              [id]
            );
          } else {
            pxMemoryState.buyers = pxMemoryState.buyers.filter(
              (b) => b.id !== id
            );
          }
          return sendJson(200, { ok: true });
        }
      }

      if (pathname === '/api/px/entries' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์บันทึกยอด PX' });
        }

        const weekId = Number(body.week_id);
        const buyerId = Number(body.buyer_id);
        const dayKey = String(body.day_key || '').toLowerCase();
        const amount = Number(body.amount);
        const note = String(body.note || '').trim();
        const timeLabel = String(body.time_label || formatThaiTimeNow()).trim();

        if (
          !weekId ||
          !buyerId ||
          !['mon', 'tue', 'wed', 'thu'].includes(dayKey)
        ) {
          return sendJson(400, {
            error: 'ข้อมูลสัปดาห์ ผู้ซื้อ หรือวันไม่ถูกต้อง',
          });
        }
        if (!Number.isFinite(amount) || amount <= 0) {
          return sendJson(400, { error: 'ยอดเงินต้องมากกว่า 0 บาท' });
        }

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO px_purchase_entries
              (week_id, buyer_id, day_key, amount, note, time_label, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
              weekId,
              buyerId,
              dayKey,
              amount,
              note,
              timeLabel,
              body.created_by || null,
            ]
          );
          const entry = rows[0];
          return sendJson(201, {
            entry: { ...entry, amount: Number(entry.amount || 0) },
          });
        }

        const created = {
          id: Date.now(),
          week_id: weekId,
          buyer_id: buyerId,
          day_key: dayKey,
          amount,
          note,
          time_label: timeLabel,
        };
        pxMemoryState.entries.push(created);
        return sendJson(201, { entry: created });
      }

      // Bulk Insert คำสั่งเดียวด้วย unnest() ลดดีเลย์จาก N รอบเหลือ 1 รอบ
      if (pathname === '/api/px/entries/bulk' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์นำเข้าข้อมูล PX' });
        }

        const weekId = Number(body.week_id);
        const items = Array.isArray(body.items) ? body.items : [];
        if (!weekId || !items.length) {
          return sendJson(400, { error: 'ไม่พบรายการที่ต้องการนำเข้า' });
        }

        const nowTime = formatThaiTimeNow();
        const validItems = items
          .map((item) => ({
            buyer_id: Number(item.buyer_id),
            day_key: String(item.day_key || '').toLowerCase(),
            amount: Number(item.amount),
            note: String(item.note || '').trim(),
            time_label: String(item.time_label || nowTime).trim(),
          }))
          .filter(
            (i) =>
              i.buyer_id &&
              ['mon', 'tue', 'wed', 'thu'].includes(i.day_key) &&
              Number.isFinite(i.amount) &&
              i.amount > 0
          );

        if (!validItems.length) {
          return sendJson(400, { error: 'ไม่พบรายการที่ถูกต้องสำหรับนำเข้า' });
        }

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO px_purchase_entries
              (week_id, buyer_id, day_key, amount, note, time_label)
             SELECT $1, t.buyer_id, t.day_key, t.amount, t.note, t.time_label
             FROM unnest($2::int[], $3::text[], $4::numeric[], $5::text[], $6::text[])
               AS t(buyer_id, day_key, amount, note, time_label)
             RETURNING *`,
            [
              weekId,
              validItems.map((i) => i.buyer_id),
              validItems.map((i) => i.day_key),
              validItems.map((i) => i.amount),
              validItems.map((i) => i.note),
              validItems.map((i) => i.time_label),
            ]
          );
          const inserted = rows.map((r) => ({
            ...r,
            amount: Number(r.amount || 0),
          }));
          return sendJson(201, {
            entries: inserted,
            count: inserted.length,
          });
        }

        const inserted = validItems.map((i, idx) => {
          const created = {
            id: Date.now() + idx,
            week_id: weekId,
            ...i,
          };
          pxMemoryState.entries.push(created);
          return created;
        });
        return sendJson(201, { entries: inserted, count: inserted.length });
      }

      const pxEntryMatch = pathname.match(/^\/api\/px\/entries\/(\d+)$/);
      if (pxEntryMatch && method === 'DELETE') {
        const id = Number(pxEntryMatch[1]);
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์ลบรายการ PX' });
        }

        db = await getDbClient(env);
        if (db) {
          await db.query('DELETE FROM px_purchase_entries WHERE id = $1', [id]);
        } else {
          pxMemoryState.entries = pxMemoryState.entries.filter(
            (e) => e.id !== id
          );
        }
        return sendJson(200, { ok: true });
      }

      // PX Summary & Payment Endpoints
      if (pathname === '/api/px/summary' && method === 'GET') {
        const requestedWeekId = Number(url.searchParams.get('weekId') || 0);

        db = await getDbClient(env);
        if (db) {
          const [weeksRes, buyersRes, qrDb] = await Promise.all([
            db.query('SELECT * FROM px_weeks ORDER BY week_number ASC, id ASC'),
            db.query(
              'SELECT * FROM px_buyers WHERE is_active = TRUE ORDER BY seq_no ASC, id ASC'
            ),
            db.query(
              `SELECT id, title, account_detail, promptpay_or_account, qr_image_url, qr_mode, is_selected, created_at
               FROM px_qr_codes
               ORDER BY id ASC`
            ),
          ]);

          const activeWeek =
            weeksRes.rows.find((w) => w.id === requestedWeekId) ||
            weeksRes.rows[weeksRes.rows.length - 1] ||
            null;

          const [entriesRes, subDb] = activeWeek
            ? await Promise.all([
                db.query(
                  'SELECT * FROM px_purchase_entries WHERE week_id = $1 ORDER BY id ASC',
                  [activeWeek.id]
                ),
                db.query(
                  `SELECT id, week_id, buyer_id, payment_status, slip_url, note, updated_at
                   FROM px_payment_submissions
                   WHERE week_id = $1
                   ORDER BY id ASC`,
                  [activeWeek.id]
                ),
              ])
            : [{ rows: [] }, { rows: [] }];

          return sendJson(200, {
            weeks: weeksRes.rows.map((w) => ({
              ...w,
              start_date: toSafeIsoDate(w.start_date, '2026-11-02'),
              end_date: toSafeIsoDate(w.end_date, '2026-11-05'),
            })),
            activeWeekId: activeWeek ? activeWeek.id : null,
            buyers: buyersRes.rows,
            entries: entriesRes.rows.map((e) => ({
              ...e,
              amount: Number(e.amount || 0),
            })),
            qrCodes: qrDb.rows,
            submissions: subDb.rows,
          });
        }

        const activeWeek =
          pxMemoryState.weeks.find((w) => w.id === requestedWeekId) ||
          pxMemoryState.weeks[pxMemoryState.weeks.length - 1] ||
          null;
        const entries = activeWeek
          ? pxMemoryState.entries.filter((e) => e.week_id === activeWeek.id)
          : [];
        const submissions = pxSummaryMem.submissions.filter(
          (s) => s.week_id === activeWeek?.id
        );

        return sendJson(200, {
          weeks: pxMemoryState.weeks,
          activeWeekId: activeWeek ? activeWeek.id : null,
          buyers: pxMemoryState.buyers,
          entries,
          qrCodes: pxSummaryMem.qrCodes,
          submissions,
        });
      }

      if (pathname === '/api/px/summary/cell' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์แก้ไขยอด PX' });
        }

        const weekId = Number(body.week_id);
        const buyerId = Number(body.buyer_id);
        const dayKey = String(body.day_key || '').toLowerCase();
        const targetAmount = Number(body.amount);

        if (
          !weekId ||
          !buyerId ||
          !['mon', 'tue', 'wed', 'thu'].includes(dayKey) ||
          !Number.isFinite(targetAmount) ||
          targetAmount < 0
        ) {
          return sendJson(400, { error: 'ข้อมูลไม่ถูกต้อง' });
        }

        db = await getDbClient(env);
        if (db) {
          await db.query(
            `DELETE FROM px_purchase_entries
             WHERE week_id = $1 AND buyer_id = $2 AND day_key = $3`,
            [weekId, buyerId, dayKey]
          );
          if (targetAmount > 0) {
            await db.query(
              `INSERT INTO px_purchase_entries
                (week_id, buyer_id, day_key, amount, note, time_label)
               VALUES ($1, $2, $3, $4, 'แก้ไขจากหน้ารวมยอด', $5)`,
              [weekId, buyerId, dayKey, targetAmount, formatThaiTimeNow()]
            );
          }
          return sendJson(200, { ok: true });
        }

        pxMemoryState.entries = pxMemoryState.entries.filter(
          (e) =>
            !(
              e.week_id === weekId &&
              e.buyer_id === buyerId &&
              e.day_key === dayKey
            )
        );
        if (targetAmount > 0) {
          pxMemoryState.entries.push({
            id: Date.now(),
            week_id: weekId,
            buyer_id: buyerId,
            day_key: dayKey,
            amount: targetAmount,
            note: 'แก้ไขจากหน้ารวมยอด',
            time_label: formatThaiTimeNow(),
          });
        }
        return sendJson(200, { ok: true });
      }

      if (pathname === '/api/px/payment-submit' && method === 'POST') {
        const body = await readBody(request);
        const weekId = Number(body.week_id);
        const buyerId = Number(body.buyer_id);
        const slipUrl = String(body.slip_url || '').trim();
        const note = String(body.note || '').trim();
        const paymentStatus = 'pending_review';

        if (!weekId || !buyerId || !slipUrl) {
          return sendJson(400, {
            error: 'กรุณาระบุรอบสัปดาห์ ผู้ซื้อ และแนบรูปสลิป',
          });
        }

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO px_payment_submissions
              (week_id, buyer_id, payment_status, slip_url, note, updated_at)
             VALUES ($1, $2, $3, $4, $5, NOW())
             ON CONFLICT (week_id, buyer_id) DO UPDATE
               SET payment_status = EXCLUDED.payment_status,
                   slip_url = EXCLUDED.slip_url,
                   note = EXCLUDED.note,
                   updated_at = NOW()
             RETURNING *`,
            [weekId, buyerId, paymentStatus, slipUrl, note]
          );
          return sendJson(200, { submission: rows[0] });
        }

        const record = {
          week_id: weekId,
          buyer_id: buyerId,
          payment_status: paymentStatus,
          slip_url: slipUrl,
          note,
        };
        const idx = pxSummaryMem.submissions.findIndex(
          (s) => s.week_id === weekId && s.buyer_id === buyerId
        );
        if (idx >= 0) pxSummaryMem.submissions[idx] = record;
        else pxSummaryMem.submissions.push(record);

        return sendJson(200, { submission: record });
      }

      if (pathname === '/api/px/payment-status' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'ไม่มีสิทธิ์อัปเดตสถานะจ่ายเงิน' });
        }

        const weekId = Number(body.week_id);
        const buyerId = Number(body.buyer_id);
        const paymentStatus = String(body.payment_status || 'unpaid');
        const slipUrl = String(body.slip_url || '');
        const note = String(body.note || '');

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO px_payment_submissions
              (week_id, buyer_id, payment_status, slip_url, note, updated_at)
             VALUES ($1, $2, $3, $4, $5, NOW())
             ON CONFLICT (week_id, buyer_id) DO UPDATE
               SET payment_status = EXCLUDED.payment_status,
                   slip_url = COALESCE(NULLIF(EXCLUDED.slip_url, ''), px_payment_submissions.slip_url),
                   note = EXCLUDED.note,
                   updated_at = NOW()
             RETURNING *`,
            [weekId, buyerId, paymentStatus, slipUrl, note]
          );
          return sendJson(200, { submission: rows[0] });
        }

        const record = {
          week_id: weekId,
          buyer_id: buyerId,
          payment_status: paymentStatus,
          slip_url: slipUrl,
          note,
        };
        const idx = pxSummaryMem.submissions.findIndex(
          (s) => s.week_id === weekId && s.buyer_id === buyerId
        );
        if (idx >= 0) pxSummaryMem.submissions[idx] = record;
        else pxSummaryMem.submissions.push(record);

        return sendJson(200, { submission: record });
      }

      // ผูกพร้อมเพย์ล้วน (Dynamic PromptPay QR)
      if (pathname === '/api/px/qr-codes' && method === 'POST') {
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }

        const title = String(body.title || '').trim();
        const accountDetail = String(body.account_detail || '').trim();
        const promptpayDigits = normalizePromptPayId(body.promptpay_or_account);
        const qrMode = String(body.qr_mode || 'promptpay_dynamic').trim();
        const qrImageUrl = cleanOptionalUrl(body.qr_image_url);

        if (!title) {
          return sendJson(400, { error: 'กรุณาระบุชื่อบัญชีรับเงิน' });
        }
        if (!isValidPromptPayId(promptpayDigits)) {
          return sendJson(400, {
            error:
              'กรุณาระบุเลขพร้อมเพย์ให้ถูกต้อง (เบอร์โทร 10 หลัก, เลขบัตร 13 หลัก หรือ e-Wallet 15 หลัก)',
          });
        }

        db = await getDbClient(env);
        if (db) {
          const { rows } = await db.query(
            `INSERT INTO px_qr_codes
              (title, account_detail, promptpay_or_account, qr_image_url, qr_mode, is_selected, updated_at)
             VALUES ($1, $2, $3, $4, $5, FALSE, NOW())
             RETURNING *`,
            [title, accountDetail, promptpayDigits, qrImageUrl, qrMode]
          );
          return sendJson(201, { qrCode: rows[0] });
        }

        const created = {
          id: Date.now(),
          title,
          account_detail: accountDetail,
          promptpay_or_account: promptpayDigits,
          qr_image_url: qrImageUrl,
          qr_mode: qrMode,
          is_selected: false,
        };
        pxSummaryMem.qrCodes.push(created);
        return sendJson(201, { qrCode: created });
      }

      const qrSelectMatch = pathname.match(
        /^\/api\/px\/qr-codes\/(\d+)\/select$/
      );
      if (qrSelectMatch && method === 'POST') {
        const id = Number(qrSelectMatch[1]);
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }

        db = await getDbClient(env);
        if (db) {
          await db.query(
            'UPDATE px_qr_codes SET is_selected = (id = $1), updated_at = NOW()',
            [id]
          );
        }
        pxSummaryMem.qrCodes = pxSummaryMem.qrCodes.map((q) => ({
          ...q,
          is_selected: q.id === id,
        }));
        return sendJson(200, { ok: true });
      }

      const qrDelMatch = pathname.match(/^\/api\/px\/qr-codes\/(\d+)$/);
      if (qrDelMatch && method === 'DELETE') {
        const id = Number(qrDelMatch[1]);
        const body = await readBody(request);
        if (!isPxAdminUser(body, request)) {
          return sendJson(403, { error: 'Forbidden' });
        }

        let targetQrUrl = '';
        db = await getDbClient(env);
        if (db) {
          const existing = await db.query(
            'DELETE FROM px_qr_codes WHERE id = $1 RETURNING qr_image_url',
            [id]
          );
          targetQrUrl = existing.rows[0]?.qr_image_url || '';
        } else {
          const found = pxSummaryMem.qrCodes.find((q) => q.id === id);
          targetQrUrl = found?.qr_image_url || '';
          pxSummaryMem.qrCodes = pxSummaryMem.qrCodes.filter((q) => q.id !== id);
        }

        if (targetQrUrl) {
          await deleteR2ObjectByUrl(targetQrUrl, env);
        }
        return sendJson(200, { ok: true });
      }

      return sendJson(404, { error: 'Not found' });
    } catch (err) {
      console.error('[Worker API error]', err);
      return sendJson(500, {
        error: 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์',
        detail: err.message,
      });
    } finally {
      if (db) {
        ctx.waitUntil(db.end().catch(() => {}));
      }
    }
  },
};