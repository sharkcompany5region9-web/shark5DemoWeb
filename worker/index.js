import { Pool } from "pg";

const THAI_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

function formatThaiShortDate(dateValue) {
  if (!dateValue) return "";
  if (typeof dateValue === "string") {
    const match = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const year = parseInt(match[1], 10) + 543;
      const month = THAI_MONTHS_SHORT[parseInt(match[2], 10) - 1];
      const day = parseInt(match[3], 10);
      return `${day} ${month} ${year}`;
    }
  }
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return `${d.getDate()} ${THAI_MONTHS_SHORT[d.getMonth()]} ${d.getFullYear() + 543}`;
}

let cachedPool;
let cachedConnStr;

function getPool(env) {
  const connStr = env.HYPERDRIVE?.connectionString || env.DATABASE_URL;
  if (!connStr) {
    throw new Error("Missing DATABASE_URL or HYPERDRIVE binding");
  }
  if (!cachedPool || cachedConnStr !== connStr) {
    cachedConnStr = connStr;
    cachedPool = new Pool({
      connectionString: connStr,
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return cachedPool;
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "*";
  const allowed = (env.ALLOWED_ORIGIN || "*").trim();
  const allowOrigin =
    allowed === "*"
      ? "*"
      : allowed
          .split(",")
          .map((s) => s.trim())
          .includes(origin)
        ? origin
        : allowed.split(",")[0].trim();

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

function jsonRes(data, status = 200, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...getCorsHeaders(request, env),
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: getCorsHeaders(request, env),
      });
    }

    // =========================================================
    // 0. อัปโหลดและดึงไฟล์ผ่าน Cloudflare R2 (env.R2_BUCKET)
    // =========================================================
    if (url.pathname === "/api/upload" && request.method === "POST") {
      try {
        if (!env.R2_BUCKET) {
          return jsonRes({ error: "ยังไม่ได้ผูก R2_BUCKET" }, 500, request, env);
        }
        const formData = await request.formData();
        const file = formData.get("file");
        const folder =
          String(formData.get("folder") || "px")
            .replace(/[^a-zA-Z0-9/_-]/g, "")
            .replace(/^\/+|\/+$/g, "") || "px";

        if (!file || typeof file.arrayBuffer !== "function") {
          return jsonRes({ error: "ไม่พบไฟล์ที่อัปโหลด" }, 400, request, env);
        }

        const ext = (file.name || "bin").split(".").pop()?.toLowerCase() || "bin";
        const key = `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const buf = await file.arrayBuffer();

        await env.R2_BUCKET.put(key, buf, {
          httpMetadata: { contentType: file.type || "application/octet-stream" },
        });

        const fileUrl = env.R2_PUBLIC_URL
          ? `${env.R2_PUBLIC_URL.replace(/\/+$/, "")}/${key}`
          : `${url.origin}/api/files/${encodeURIComponent(key)}`;

        return jsonRes({ ok: true, key, url: fileUrl }, 201, request, env);
      } catch (err) {
        console.error("R2 upload error:", err);
        return jsonRes({ error: "อัปโหลดไฟล์ไม่สำเร็จ" }, 500, request, env);
      }
    }

    if (url.pathname.startsWith("/api/files/") && request.method === "GET") {
      if (!env.R2_BUCKET) {
        return jsonRes({ error: "ยังไม่ได้ผูก R2_BUCKET" }, 500, request, env);
      }
      const key = decodeURIComponent(url.pathname.replace("/api/files/", ""));
      const obj = await env.R2_BUCKET.get(key);
      if (!obj) {
        return new Response("Not Found", {
          status: 404,
          headers: getCorsHeaders(request, env),
        });
      }
      const headers = new Headers(getCorsHeaders(request, env));
      obj.writeHttpMetadata(headers);
      headers.set("etag", obj.httpEtag);
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
      return new Response(obj.body, { headers });
    }

    // =========================================================
    // 1. จัดการภาพกิจกรรมเด่น (Hero Slides) -> GET, POST, PUT, DELETE
    // =========================================================
    if (url.pathname === "/api/slides") {
      try {
        const pool = getPool(env);
        if (request.method === "GET") {
          const result = await pool.query(`
            SELECT id, title, caption, image_url, sort_order
            FROM unit_slides
            WHERE is_active = TRUE
            ORDER BY sort_order ASC, id ASC;
          `);
          const slides = result.rows.map((row) => ({
            id: row.id,
            title: row.title,
            caption: row.caption || "",
            image: row.image_url,
            sort_order: row.sort_order,
          }));
          return jsonRes({ slides }, 200, request, env);
        }

        if (request.method === "POST") {
          const { title, caption, image, sort_order = 0, created_by = "admin" } = await request.json();
          if (!title || !image) {
            return jsonRes({ error: "กรุณากรอกหัวข้อและลิงก์รูปภาพ" }, 400, request, env);
          }
          const result = await pool.query(
            `INSERT INTO unit_slides (title, caption, image_url, sort_order, is_active, created_by)
             VALUES ($1, $2, $3, $4, TRUE, $5)
             RETURNING id, title, caption, image_url AS image, sort_order;`,
            [title, caption || "", image, Number(sort_order) || 0, created_by]
          );
          return jsonRes({ message: "เพิ่มรูปสไลด์สำเร็จ", slide: result.rows[0] }, 200, request, env);
        }

        if (request.method === "PUT") {
          const { id, title, caption, image, sort_order = 0 } = await request.json();
          if (!id || !title || !image) {
            return jsonRes({ error: "ข้อมูลไม่ครบถ้วนสำหรับการแก้ไข" }, 400, request, env);
          }
          const result = await pool.query(
            `UPDATE unit_slides SET title = $1, caption = $2, image_url = $3, sort_order = $4, updated_at = NOW()
             WHERE id = $5 RETURNING id, title, caption, image_url AS image, sort_order;`,
            [title, caption || "", image, Number(sort_order) || 0, id]
          );
          if (result.rowCount === 0) {
            return jsonRes({ error: "ไม่พบสไลด์ที่ต้องการแก้ไข" }, 404, request, env);
          }
          return jsonRes({ message: "แก้ไขรูปสไลด์สำเร็จ", slide: result.rows[0] }, 200, request, env);
        }

        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          if (!id) return jsonRes({ error: "ต้องระบุ id สไลด์" }, 400, request, env);
          await pool.query("DELETE FROM unit_slides WHERE id = $1;", [id]);
          return jsonRes({ message: "ลบรูปสไลด์สำเร็จ" }, 200, request, env);
        }
        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG slides error:", err);
        return jsonRes({ error: "ดำเนินการกับข้อมูลสไลด์ไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 2. จัดการข่าวประชาสัมพันธ์ -> GET, POST, PUT, DELETE
    // =========================================================
    if (url.pathname === "/api/news") {
      try {
        const pool = getPool(env);
        if (request.method === "GET") {
          const result = await pool.query(`
            SELECT id, category, title, content, image_url, TO_CHAR(published_date, 'YYYY-MM-DD') AS raw_date, is_pinned
            FROM unit_news WHERE is_active = TRUE
            ORDER BY is_pinned DESC, published_date DESC, id DESC LIMIT 12;
          `);
          const news = result.rows.map((row) => ({
            id: row.id,
            category: row.category,
            date: formatThaiShortDate(row.raw_date),
            rawDate: row.raw_date,
            title: row.title,
            content: row.content,
            image: row.image_url || "",
            isPinned: Boolean(row.is_pinned),
          }));
          return jsonRes({ news }, 200, request, env);
        }

        if (request.method === "POST") {
          const { category, title, content, image, published_date, is_pinned = false, created_by = "admin" } = await request.json();
          if (!category || !title || !content) {
            return jsonRes({ error: "กรุณากรอกหมวดหมู่ หัวข้อ และเนื้อหาข่าว" }, 400, request, env);
          }
          const dateToSave = published_date || new Date().toISOString().slice(0, 10);
          const result = await pool.query(
            `INSERT INTO unit_news (category, title, content, image_url, published_date, is_pinned, is_active, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
             RETURNING id, category, title, content, image_url, TO_CHAR(published_date, 'YYYY-MM-DD') AS raw_date, is_pinned;`,
            [category, title, content, image || null, dateToSave, Boolean(is_pinned), created_by]
          );
          const row = result.rows[0];
          return jsonRes({
            message: "เพิ่มข่าวประชาสัมพันธ์สำเร็จ",
            newsItem: {
              id: row.id,
              category: row.category,
              date: formatThaiShortDate(row.raw_date),
              rawDate: row.raw_date,
              title: row.title,
              content: row.content,
              image: row.image_url || "",
              isPinned: Boolean(row.is_pinned),
            },
          }, 200, request, env);
        }

        if (request.method === "PUT") {
          const { id, category, title, content, image, published_date, is_pinned = false } = await request.json();
          if (!id || !category || !title || !content) {
            return jsonRes({ error: "ข้อมูลไม่ครบถ้วนสำหรับการแก้ไขข่าว" }, 400, request, env);
          }
          const result = await pool.query(
            `UPDATE unit_news SET category = $1, title = $2, content = $3, image_url = $4,
             published_date = COALESCE($5::date, published_date), is_pinned = $6, updated_at = NOW()
             WHERE id = $7 RETURNING id, category, title, content, image_url, TO_CHAR(published_date, 'YYYY-MM-DD') AS raw_date, is_pinned;`,
            [category, title, content, image || null, published_date || null, Boolean(is_pinned), id]
          );
          if (result.rowCount === 0) return jsonRes({ error: "ไม่พบข่าวที่ต้องการแก้ไข" }, 404, request, env);
          const row = result.rows[0];
          return jsonRes({
            message: "แก้ไขข่าวประชาสัมพันธ์สำเร็จ",
            newsItem: {
              id: row.id,
              category: row.category,
              date: formatThaiShortDate(row.raw_date),
              rawDate: row.raw_date,
              title: row.title,
              content: row.content,
              image: row.image_url || "",
              isPinned: Boolean(row.is_pinned),
            },
          }, 200, request, env);
        }

        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          if (!id) return jsonRes({ error: "ต้องระบุ id ข่าว" }, 400, request, env);
          await pool.query("DELETE FROM unit_news WHERE id = $1;", [id]);
          return jsonRes({ message: "ลบข่าวประชาสัมพันธ์สำเร็จ" }, 200, request, env);
        }
        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG news error:", err);
        return jsonRes({ error: "ดำเนินการกับข้อมูลข่าวไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 3. จัดการปฏิทินกิจกรรม -> GET, POST, PATCH, DELETE
    // =========================================================
    if (url.pathname === "/api/events") {
      try {
        const pool = getPool(env);
        if (request.method === "GET") {
          const result = await pool.query(`
            SELECT id, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date, event_type, title, description, is_done
            FROM unit_events ORDER BY event_date ASC, id ASC;
          `);
          const eventsByDate = {};
          for (const row of result.rows) {
            const dateKey = row.event_date;
            if (!eventsByDate[dateKey]) eventsByDate[dateKey] = [];
            eventsByDate[dateKey].push({
              id: row.id,
              type: row.event_type,
              title: row.title,
              desc: row.description || "",
              done: Boolean(row.is_done),
            });
          }
          return jsonRes({ events: eventsByDate }, 200, request, env);
        }

        if (request.method === "POST") {
          const { event_date, type, title, desc = "", created_by = "admin" } = await request.json();
          if (!event_date || !type || !title) {
            return jsonRes({ error: "กรุณาระบุวันที่ ประเภท และหัวข้อรายการ" }, 400, request, env);
          }
          const result = await pool.query(
            `INSERT INTO unit_events (event_date, event_type, title, description, is_done, created_by)
             VALUES ($1, $2, $3, $4, FALSE, $5)
             RETURNING id, TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date, event_type AS type, title, description AS desc, is_done AS done;`,
            [event_date, type, title, desc || null, created_by]
          );
          return jsonRes({ message: "เพิ่มรายการปฏิทินสำเร็จ", event: result.rows[0] }, 200, request, env);
        }

        if (request.method === "PATCH") {
          const { id, done } = await request.json();
          if (id === undefined || typeof done !== "boolean") {
            return jsonRes({ error: "ข้อมูลไม่ถูกต้อง" }, 400, request, env);
          }
          const result = await pool.query(
            `UPDATE unit_events SET is_done = $1, updated_at = NOW() WHERE id = $2 RETURNING id, is_done;`,
            [done, id]
          );
          if (result.rowCount === 0) return jsonRes({ error: "ไม่พบรายการ" }, 404, request, env);
          return jsonRes({ message: "อัปเดตสถานะสำเร็จ", event: result.rows[0] }, 200, request, env);
        }

        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          if (!id) return jsonRes({ error: "ต้องระบุ id รายการ" }, 400, request, env);
          await pool.query("DELETE FROM unit_events WHERE id = $1;", [id]);
          return jsonRes({ message: "ลบรายการปฏิทินสำเร็จ" }, 200, request, env);
        }
        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG events error:", err);
        return jsonRes({ error: "ดำเนินการกับข้อมูลปฏิทินไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 4. ระบบ PX: ดึงข้อมูลทั้งหมด
    // =========================================================
    if (url.pathname === "/api/px/data") {
      if (request.method !== "GET") {
        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      }

      try {
        const pool = getPool(env);
        const weeksRes = await pool.query(`
          SELECT id, label FROM px_weeks WHERE is_active = TRUE ORDER BY id ASC;
        `);

        const buyersRes = await pool.query(`
          SELECT id, seq, name FROM px_buyers WHERE is_active = TRUE ORDER BY seq ASC, id ASC;
        `);

        const txRes = await pool.query(`
          SELECT id, week_id, buyer_id, day_key, amount, note, tx_time
          FROM px_transactions ORDER BY id ASC;
        `);

        const qrRes = await pool
          .query(`
            SELECT id, title, account_name, account_no, qr_image_url, is_selected
            FROM px_qr_codes ORDER BY id ASC;
          `)
          .catch(() => ({ rows: [] }));

        const payRes = await pool
          .query(`
            SELECT id, week_id, buyer_id, status, slip_url, user_note, admin_note
            FROM px_payments ORDER BY id ASC;
          `)
          .catch(() => ({ rows: [] }));

        const transactions = txRes.rows.map((row) => ({
          id: row.id,
          weekId: row.week_id,
          buyerId: row.buyer_id,
          day: row.day_key,
          amount: parseFloat(row.amount),
          note: row.note || "รายการซื้อของ",
          time: row.tx_time || "",
        }));

        const qrCodes = qrRes.rows.map((row) => ({
          id: row.id,
          title: row.title,
          accountName: row.account_name,
          accountNo: row.account_no,
          qrImageUrl: row.qr_image_url || "",
          isSelected: Boolean(row.is_selected),
        }));

        const payments = payRes.rows.map((row) => ({
          id: row.id,
          weekId: row.week_id,
          buyerId: row.buyer_id,
          status: row.status,
          slipUrl: row.slip_url || "",
          userNote: row.user_note || "",
          adminNote: row.admin_note || "",
        }));

        return jsonRes({
          weeks: weeksRes.rows,
          buyers: buyersRes.rows,
          transactions,
          qrCodes,
          payments,
        }, 200, request, env);
      } catch (err) {
        console.error("PG px/data error:", err);
        return jsonRes({ error: "ดึงข้อมูลระบบ PX ไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 5. ระบบ PX: เพิ่มรอบสัปดาห์ใหม่ (POST /api/px/weeks)
    // =========================================================
    if (url.pathname === "/api/px/weeks") {
      if (request.method !== "POST") {
        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      }
      try {
        const pool = getPool(env);
        const { label } = await request.json();
        if (!label || !label.trim()) {
          return jsonRes({ error: "กรุณาระบุชื่อรอบสัปดาห์" }, 400, request, env);
        }
        const result = await pool.query(
          `INSERT INTO px_weeks (label, is_active) VALUES ($1, TRUE) RETURNING id, label;`,
          [label.trim()]
        );
        return jsonRes({ message: "เพิ่มสัปดาห์สำเร็จ", week: result.rows[0] }, 200, request, env);
      } catch (err) {
        console.error("PG px/weeks error:", err);
        return jsonRes({ error: "เพิ่มรอบสัปดาห์ไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 6. ระบบ PX: จัดการรายชื่อผู้ซื้อ (POST, PUT, DELETE /api/px/buyers)
    // =========================================================
    if (url.pathname === "/api/px/buyers") {
      try {
        const pool = getPool(env);

        if (request.method === "POST") {
          const { name } = await request.json();
          if (!name || !name.trim()) {
            return jsonRes({ error: "กรุณาระบุชื่อผู้ซื้อ" }, 400, request, env);
          }
          const seqRes = await pool.query(
            "SELECT COALESCE(MAX(seq), 0) + 1 AS next_seq FROM px_buyers WHERE is_active = TRUE;"
          );
          const nextSeq = seqRes.rows[0].next_seq;
          const result = await pool.query(
            `INSERT INTO px_buyers (seq, name, is_active) VALUES ($1, $2, TRUE) RETURNING id, seq, name;`,
            [nextSeq, name.trim()]
          );
          return jsonRes({ message: "เพิ่มรายชื่อผู้ซื้อสำเร็จ", buyer: result.rows[0] }, 200, request, env);
        }

        if (request.method === "PUT") {
          const { id, name } = await request.json();
          if (!id || !name || !name.trim()) {
            return jsonRes({ error: "ข้อมูลไม่ครบถ้วน" }, 400, request, env);
          }
          await pool.query("UPDATE px_buyers SET name = $1 WHERE id = $2;", [name.trim(), id]);
          return jsonRes({ message: "แก้ไขชื่อผู้ซื้อสำเร็จ" }, 200, request, env);
        }

        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          if (!id) return jsonRes({ error: "ต้องระบุ id ผู้ซื้อ" }, 400, request, env);
          await pool.query("UPDATE px_buyers SET is_active = FALSE WHERE id = $1;", [id]);
          return jsonRes({ message: "ลบรายชื่อผู้ซื้อสำเร็จ" }, 200, request, env);
        }

        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG px/buyers error:", err);
        return jsonRes({ error: "ดำเนินการกับรายชื่อผู้ซื้อไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 7. ระบบ PX: จัดการรายการซื้อของ (/api/px/transactions)
    // =========================================================
    if (url.pathname === "/api/px/transactions") {
      try {
        const pool = getPool(env);

        if (request.method === "PUT") {
          const { week_id, buyer_id, day, amount, created_by = "admin_px" } = await request.json();
          if (!week_id || !buyer_id || !["mon", "tue", "wed", "thu"].includes(day)) {
            return jsonRes({ error: "ข้อมูลไม่ถูกต้อง" }, 400, request, env);
          }
          const numAmount = parseFloat(amount) || 0;

          await pool.query(
            "DELETE FROM px_transactions WHERE week_id = $1 AND buyer_id = $2 AND day_key = $3;",
            [week_id, buyer_id, day]
          );

          if (numAmount > 0) {
            await pool.query(
              `INSERT INTO px_transactions (week_id, buyer_id, day_key, amount, note, tx_time, created_by)
               VALUES ($1, $2, $3, $4, 'แก้ไขจากตารางรวมยอด', '', $5);`,
              [week_id, buyer_id, day, numAmount, created_by]
            );
          }

          return jsonRes({ message: "อัปเดตยอดรายวันสำเร็จ" }, 200, request, env);
        }

        if (request.method === "POST") {
          const body = await request.json();

          if (Array.isArray(body.items)) {
            const { week_id, items, created_by = "admin_px" } = body;
            if (!week_id || items.length === 0) {
              return jsonRes({ error: "ไม่มีข้อมูลสำหรับนำเข้า" }, 400, request, env);
            }

            let insertedCount = 0;
            for (const item of items) {
              const buyerName = String(item.buyerName || "").trim();
              const dayKey = String(item.day || "").trim();
              const amount = parseFloat(item.amount);
              const note = String(item.note || "นำเข้าจากไฟล์").trim();
              const txTime = String(item.time || "").trim();

              if (!buyerName || !["mon", "tue", "wed", "thu"].includes(dayKey) || Number.isNaN(amount) || amount <= 0) {
                continue;
              }

              const buyerRes = await pool.query(
                "SELECT id FROM px_buyers WHERE name = $1 AND is_active = TRUE LIMIT 1;",
                [buyerName]
              );
              let buyerId;
              if (buyerRes.rowCount > 0) {
                buyerId = buyerRes.rows[0].id;
              } else {
                const seqRes = await pool.query(
                  "SELECT COALESCE(MAX(seq), 0) + 1 AS next_seq FROM px_buyers WHERE is_active = TRUE;"
                );
                const newBuyer = await pool.query(
                  "INSERT INTO px_buyers (seq, name, is_active) VALUES ($1, $2, TRUE) RETURNING id;",
                  [seqRes.rows[0].next_seq, buyerName]
                );
                buyerId = newBuyer.rows[0].id;
              }

              await pool.query(
                `INSERT INTO px_transactions (week_id, buyer_id, day_key, amount, note, tx_time, created_by)
                 VALUES ($1, $2, $3, $4, $5, $6, $7);`,
                [week_id, buyerId, dayKey, amount, note, txTime, created_by]
              );
              insertedCount++;
            }

            return jsonRes({
              message: `นำเข้าข้อมูลสำเร็จ ${insertedCount} รายการ`,
              insertedCount,
            }, 200, request, env);
          }

          const { week_id, buyer_id, day, amount, note = "รายการซื้อของ", time = "", created_by = "admin_px" } = body;
          if (!week_id || !buyer_id || !day || !amount || Number(amount) <= 0) {
            return jsonRes({ error: "ข้อมูลรายการซื้อไม่ครบถ้วน" }, 400, request, env);
          }

          const result = await pool.query(
            `INSERT INTO px_transactions (week_id, buyer_id, day_key, amount, note, tx_time, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, week_id AS "weekId", buyer_id AS "buyerId", day_key AS day, amount, note, tx_time AS time;`,
            [week_id, buyer_id, day, Number(amount), note || "รายการซื้อของ", time, created_by]
          );

          const saved = result.rows[0];
          saved.amount = parseFloat(saved.amount);
          return jsonRes({ message: "บันทึกรายการซื้อสำเร็จ", transaction: saved }, 200, request, env);
        }

        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          if (!id) return jsonRes({ error: "ต้องระบุ id รายการ" }, 400, request, env);
          await pool.query("DELETE FROM px_transactions WHERE id = $1;", [id]);
          return jsonRes({ message: "ลบรายการซื้อสำเร็จ" }, 200, request, env);
        }

        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG px/transactions error:", err);
        return jsonRes({ error: "ดำเนินการกับรายการซื้อไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 8. ระบบ PX: จัดการ QR Code รับเงิน (/api/px/qr)
    // =========================================================
    if (url.pathname === "/api/px/qr") {
      try {
        const pool = getPool(env);

        if (request.method === "POST") {
          const { title, account_name, account_no, qr_image_url = "" } = await request.json();
          if (!title || !account_name || !account_no) {
            return jsonRes({ error: "กรุณากรอกข้อมูลบัญชีให้ครบถ้วน" }, 400, request, env);
          }
          const result = await pool.query(
            `INSERT INTO px_qr_codes (title, account_name, account_no, qr_image_url, is_selected)
             VALUES ($1, $2, $3, $4, FALSE)
             RETURNING id, title, account_name AS "accountName", account_no AS "accountNo", qr_image_url AS "qrImageUrl", is_selected AS "isSelected";`,
            [title.trim(), account_name.trim(), account_no.trim(), qr_image_url]
          );
          return jsonRes({ message: "เพิ่ม QR Code สำเร็จ", qr: result.rows[0] }, 200, request, env);
        }

        if (request.method === "PATCH") {
          const { id } = await request.json();
          if (!id) return jsonRes({ error: "ต้องระบุ id ของ QR Code" }, 400, request, env);
          await pool.query("UPDATE px_qr_codes SET is_selected = FALSE;");
          await pool.query("UPDATE px_qr_codes SET is_selected = TRUE WHERE id = $1;", [id]);
          return jsonRes({ message: "เลือก QR Code สำหรับใช้งานสำเร็จ" }, 200, request, env);
        }

        if (request.method === "DELETE") {
          const id = url.searchParams.get("id");
          if (!id) return jsonRes({ error: "ต้องระบุ id ของ QR Code" }, 400, request, env);
          await pool.query("DELETE FROM px_qr_codes WHERE id = $1;", [id]);
          return jsonRes({ message: "ลบ QR Code สำเร็จ" }, 200, request, env);
        }

        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG px/qr error:", err);
        return jsonRes({ error: "ดำเนินการกับ QR Code ไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 9. ระบบ PX: ตรวจสอบสลิป & อัปเดตสถานะการจ่ายเงิน (/api/px/payments)
    // =========================================================
    if (url.pathname === "/api/px/payments") {
      try {
        const pool = getPool(env);

        if (request.method === "PATCH" || request.method === "POST") {
          const { week_id, buyer_id, status, admin_note = "", user_note, slip_url } = await request.json();
          if (!week_id || !buyer_id || !status) {
            return jsonRes({ error: "ข้อมูลไม่ครบถ้วน" }, 400, request, env);
          }

          await pool.query(
            `
            INSERT INTO px_payments (week_id, buyer_id, status, admin_note, user_note, slip_url, updated_at)
            VALUES ($1, $2, $3, $4, COALESCE($5, ''), COALESCE($6, ''), NOW())
            ON CONFLICT (week_id, buyer_id)
            DO UPDATE SET
              status = EXCLUDED.status,
              admin_note = EXCLUDED.admin_note,
              user_note = COALESCE($5, px_payments.user_note),
              slip_url = COALESCE($6, px_payments.slip_url),
              updated_at = NOW();
            `,
            [week_id, buyer_id, status, admin_note, user_note ?? null, slip_url ?? null]
          );

          return jsonRes({ message: "อัปเดตสถานะการชำระเงินสำเร็จ" }, 200, request, env);
        }

        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      } catch (err) {
        console.error("PG px/payments error:", err);
        return jsonRes({ error: "อัปเดตสถานะการชำระเงินไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 10. ดึงรายชื่อผู้ใช้งาน
    // =========================================================
    if (url.pathname === "/api/users") {
      try {
        const pool = getPool(env);
        const result = await pool.query(
          "SELECT id, username, fullname, type_user, user_img FROM user_name ORDER BY id ASC;"
        );
        return jsonRes({ users: result.rows }, 200, request, env);
      } catch (err) {
        console.error("PG error:", err);
        return jsonRes({ error: "เชื่อมต่อฐานข้อมูลไม่สำเร็จ" }, 500, request, env);
      }
    }

    // =========================================================
    // 11. เข้าสู่ระบบ (Login)
    // =========================================================
    if (url.pathname === "/api/login") {
      if (request.method !== "POST") {
        return jsonRes({ error: "Method not allowed" }, 405, request, env);
      }
      try {
        const pool = getPool(env);
        const { username, password } = await request.json();
        if (!username || !password) {
          return jsonRes({ error: "กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน" }, 400, request, env);
        }
        const result = await pool.query(
          "SELECT id, username, password, fullname, type_user, user_img FROM user_name WHERE username = $1;",
          [username]
        );
        const user = result.rows[0];
        if (!user || user.password !== password) {
          return jsonRes({ error: "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง" }, 401, request, env);
        }
        return jsonRes({
          message: "เข้าสู่ระบบสำเร็จ",
          user: {
            id: user.id,
            username: user.username,
            fullname: user.fullname,
            type_user: user.type_user,
            user_type: user.type_user,
            user_img: user.user_img,
          },
        }, 200, request, env);
      } catch (err) {
        console.error("PG error:", err);
        return jsonRes({ error: "เชื่อมต่อฐานข้อมูลไม่สำเร็จ" }, 500, request, env);
      }
    }

    return new Response(null, {
      status: 404,
      headers: getCorsHeaders(request, env),
    });
  },
};