const hosts = new Set(["quartz-blog-anv.pages.dev", "127.0.0.1", "localhost"])
const cookieName = "__Host-notebook"
const lifetime = 7 * 86400
const privateGet = ["data", "inbox", "health"]
const statuses = ["pending", "seen", "resolved", "dismissed"]
const encoder = new TextEncoder()
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  Vary: "Cookie",
}
const empty = (status, extra = {}) =>
  new Response(null, { status, headers: { ...headers, ...extra } })
const cookie = (id, age) => ({
  "Set-Cookie":
    cookieName + "=" + id + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + age,
})
const hex = (bytes) =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("")
const digest = async (text) => hex(await crypto.subtle.digest("SHA-256", encoder.encode(text)))
const day = (now, offset = 0) =>
  new Date(now + (8 + 24 * offset) * 3600000).toISOString().slice(0, 10)
let catalog
let tablesReady = false

async function getPages(env, url) {
  if (catalog) return catalog
  const asset = await env.ASSETS.fetch(new URL("/static/pages.json", url).href)
  if (!asset.ok) throw Error("Page catalog unavailable")
  const pages = await asset.json()
  if (!Object.hasOwn(pages, "index")) throw Error("Invalid catalog")
  catalog = pages
  return pages
}

async function init(db) {
  if (tablesReady) return
  await db.batch([
    db.prepare(
      "CREATE TABLE IF NOT EXISTS stats_daily (day TEXT NOT NULL, slug TEXT NOT NULL, views INTEGER NOT NULL, PRIMARY KEY(day,slug))",
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS stats_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS note_errata (id INTEGER PRIMARY KEY, created INTEGER NOT NULL, slug TEXT NOT NULL, kind TEXT NOT NULL, anchor TEXT NOT NULL, excerpt TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending')",
    ),
    db.prepare("CREATE INDEX IF NOT EXISTS errata_status ON note_errata(status,id)"),
    db.prepare("CREATE INDEX IF NOT EXISTS errata_recent ON note_errata(created)"),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS errata_limits (bucket TEXT PRIMARY KEY, hour INTEGER NOT NULL, hits INTEGER NOT NULL)",
    ),
  ])
  tablesReady = true
}

// Bound the request even when Content-Length was not provided.
async function parseBody(req, limit = 2048) {
  if (!req.body || Number(req.headers.get("content-length")) > limit) return null
  const reader = req.body.getReader()
  const decoder = new TextDecoder()
  let size = 0,
    text = ""
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      void reader.cancel()
      return null
    }
    text += decoder.decode(value, { stream: true })
  }
  try {
    return JSON.parse(text + decoder.decode())
  } catch {
    return null
  }
}

function validText(s, max) {
  return (
    typeof s === "string" &&
    s.trim().length > 0 &&
    s.length <= max &&
    !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s)
  )
}

async function receive(request, db, env, url, now, owner) {
  const data = await parseBody(request, 16384)
  const { slug, kind, anchor, excerpt, message } = data ?? {}
  if (
    !validText(slug, 640) ||
    !["proof", "formula", "paragraph"].includes(kind) ||
    !validText(anchor, 320) ||
    /[\s#\\/?<>"']/.test(anchor) ||
    !validText(excerpt, 2400) ||
    !validText(message, 800)
  )
    return empty(400)
  const pages = await getPages(env, url)
  if (!Object.hasOwn(pages, slug) || pages[slug][1] !== true || /^(movie|teleplay)\//.test(slug))
    return empty(400)
  const hour = Math.floor(now / 3600000)
  // Isolate the short-lived abuse counter from feedback. No IP, browser ID,
  // browsing history or authentication cookie is stored with the report.
  const bucket = await digest(
    [owner, "errata", hour, request.headers.get("CF-Connecting-IP") ?? "local"].join(":"),
  )
  await init(db)
  const [, limit] = await db.batch([
    db.prepare("DELETE FROM errata_limits WHERE hour < ?").bind(hour),
    db
      .prepare(
        "INSERT INTO errata_limits(bucket,hour,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits",
      )
      .bind(bucket, hour),
    db
      .prepare(
        "INSERT INTO note_errata(created,slug,kind,anchor,excerpt,message) SELECT ?,?,?,?,?,? WHERE (SELECT hits FROM errata_limits WHERE bucket=?)<=12 AND NOT EXISTS (SELECT 1 FROM note_errata WHERE created>=? AND slug=? AND kind=? AND anchor=? AND message=?)",
      )
      .bind(
        now,
        slug,
        kind,
        anchor,
        excerpt.trim(),
        message.trim(),
        bucket,
        now - 60000,
        slug,
        kind,
        anchor,
        message.trim(),
      ),
  ])
  if (limit.results[0].hits > 12)
    return empty(429, { "Retry-After": String(Math.ceil(((hour + 1) * 3600000 - now) / 1000)) })
  return empty(204)
}

async function inbox(db, url) {
  const filter = url.searchParams.get("status") ?? "pending"
  const page = Number(url.searchParams.get("page") ?? 0)
  if (
    ![...statuses, "all"].includes(filter) ||
    !Number.isInteger(page) ||
    page < 0 ||
    page > 100000
  )
    return empty(400)
  const size = 15
  const [counts, items] = await db.batch([
    db.prepare("SELECT status,COUNT(*) AS n FROM note_errata GROUP BY status"),
    db
      .prepare(
        "SELECT id,created,slug,kind,anchor,excerpt,message,status FROM note_errata WHERE ?='all' OR status=? ORDER BY id DESC LIMIT ? OFFSET ?",
      )
      .bind(filter, filter, size, page * size),
  ])
  return Response.json(
    {
      counts: Object.fromEntries(counts.results.map((r) => [r.status, r.n])),
      items: items.results,
      page,
      size,
    },
    { headers },
  )
}

export async function onRequest({ request, params, env }) {
  const url = new URL(request.url)
  const action = params.action
  const db = env.STATS_DB
  if (
    !hosts.has(url.hostname) ||
    !["view", "login", "logout", "feedback", "review", ...privateGet].includes(action)
  )
    return empty(404)
  if (url.hostname.endsWith(".pages.dev") && url.protocol !== "https:") return empty(403)
  if (request.method !== (privateGet.includes(action) ? "GET" : "POST")) return empty(405)
  if (request.method === "POST") {
    if (request.headers.get("origin") !== url.origin) return empty(403)
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
      return empty(415)
  }
  const from = request.headers.get("sec-fetch-site")
  if (from && !["same-origin", "none"].includes(from)) return empty(403)
  if (!db) return empty(503)
  const now = Date.now()
  // Only use a server-side verifier of a random 256-bit code. Changing the
  // deployment secret also invalidates previously issued browser sessions.
  const owner = env.STATS_OWNER_SHA256
  const configured = typeof owner === "string" && /^[0-9a-f]{64}$/.test(owner)
  const token = request.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((s) => s.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1)
  try {
    if (!configured && action !== "view") return empty(503)
    const sessionId =
      configured && /^[0-9a-f]{64}$/.test(token ?? "") ? await digest(owner + ":" + token) : null
    if ((privateGet.includes(action) || action === "review") && !sessionId) return empty(401)
    if (action === "feedback") return await receive(request, db, env, url, now, owner)
    if (action === "login") {
      const input = await parseBody(request)
      if (typeof input?.code !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(input.code))
        return empty(401)
      const hash = await digest(input.code)
      if (!crypto.subtle.timingSafeEqual(encoder.encode(hash), encoder.encode(owner)))
        return empty(401)
      const newToken = hex(crypto.getRandomValues(new Uint8Array(32)))
      await init(db)
      await db.batch([
        db
          .prepare("DELETE FROM stats_sessions WHERE expires <= ? OR id = ?")
          .bind(now, sessionId ?? ""),
        db
          .prepare("INSERT INTO stats_sessions(id,expires) VALUES(?,?)")
          .bind(await digest(owner + ":" + newToken), now + lifetime * 1000),
      ])
      return empty(204, cookie(newToken, lifetime))
    }
    if (action === "logout") {
      if (sessionId) {
        await init(db)
        await db.prepare("DELETE FROM stats_sessions WHERE id = ?").bind(sessionId).run()
      }
      return empty(204, cookie("", 0))
    }
    let signedIn = false
    if (sessionId) {
      await init(db)
      signedIn = !!(await db
        .prepare("SELECT 1 AS ok FROM stats_sessions WHERE id=? AND expires>?")
        .bind(sessionId, now)
        .first())
    }
    if (action === "view") {
      if (
        signedIn ||
        /bot\b|spider|crawler|headlesschrome|preview|slurp/i.test(
          request.headers.get("user-agent") ?? "",
        )
      )
        return empty(204)
      const input = await parseBody(request)
      if (typeof input?.slug !== "string" || !Object.hasOwn(await getPages(env, url), input.slug))
        return empty(400)
      await init(db)
      await db
        .prepare(
          "INSERT INTO stats_daily(day,slug,views) VALUES (?,?,1) ON CONFLICT(day,slug) DO UPDATE SET views=views+1",
        )
        .bind(day(now), input.slug)
        .run()
      return empty(204)
    }
    if (!signedIn) return empty(401, cookie("", 0))
    if (action === "inbox") return await inbox(db, url)
    if (action === "review") {
      const { id, status } = (await parseBody(request)) ?? {}
      if (!Number.isSafeInteger(id) || id < 1 || !statuses.includes(status)) return empty(400)
      const result = await db
        .prepare("UPDATE note_errata SET status=? WHERE id=?")
        .bind(status, id)
        .run()
      return empty(result.meta.changes ? 204 : 404)
    }
    if (action === "health") {
      const report = await env.ASSETS.fetch(new URL("/api/stats/_report.json", url).href)
      if (!report.ok) return empty(503)
      const health = await report.json()
      if (health?.schema !== 1) return empty(503)
      return Response.json(health, { headers })
    }
    const days = Number(url.searchParams.get("days") ?? "7")
    if (![7, 30, 90].includes(days)) return empty(400)
    const start = day(now, 1 - days),
      today = day(now)
    const previousStart = day(now, 1 - 2 * days)
    const [series, totals, history, pending] = await db.batch([
      db
        .prepare(
          "SELECT day, SUM(views) AS views FROM stats_daily WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day",
        )
        .bind(start, today),
      db
        .prepare(
          "SELECT slug, SUM(views) AS total, SUM(CASE WHEN day BETWEEN ? AND ? THEN views ELSE 0 END) AS period, SUM(CASE WHEN day=? THEN views ELSE 0 END) AS today, SUM(CASE WHEN day>=? AND day<? THEN views ELSE 0 END) AS previous FROM stats_daily GROUP BY slug",
        )
        .bind(start, today, today, previousStart, start),
      db.prepare("SELECT MIN(day) AS firstDay FROM stats_daily"),
      db.prepare("SELECT COUNT(*) AS n FROM note_errata WHERE status='pending'"),
    ])
    const pages = await getPages(env, url)
    return Response.json(
      {
        today,
        days,
        series: series.results,
        totals: totals.results,
        pages,
        firstDay: history.results[0].firstDay,
        previousStart,
        pending: pending.results[0].n,
      },
      { headers },
    )
  } catch {
    // Do not expose SQL diagnostics, request bodies or authentication tokens.
    return empty(503)
  }
}
