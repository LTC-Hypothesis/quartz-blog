const hosts = new Set(["quartz-blog-anv.pages.dev", "127.0.0.1", "localhost"])
const cookieName = "__Host-notebook"
const lifetime = 7 * 86400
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
  ])
  tablesReady = true
}

// Bound the request even when Content-Length was not provided.
async function parseBody(req) {
  if (!req.body || Number(req.headers.get("content-length")) > 2048) return null
  const reader = req.body.getReader()
  const decoder = new TextDecoder()
  let size = 0,
    text = ""
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > 2048) {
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

export async function onRequest({ request, params, env }) {
  const url = new URL(request.url)
  const action = params.action
  const db = env.STATS_DB
  if (!hosts.has(url.hostname) || !["view", "login", "logout", "data"].includes(action))
    return empty(404)
  if (url.hostname.endsWith(".pages.dev") && url.protocol !== "https:") return empty(403)
  if (request.method !== (action === "data" ? "GET" : "POST")) return empty(405)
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
    if (action === "data" && !sessionId) return empty(401)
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
    const days = Number(url.searchParams.get("days") ?? "7")
    if (![7, 30, 90].includes(days)) return empty(400)
    const start = day(now, 1 - days),
      today = day(now)
    const [series, totals] = await db.batch([
      db
        .prepare(
          "SELECT day, SUM(views) AS views FROM stats_daily WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day",
        )
        .bind(start, today),
      db
        .prepare(
          "SELECT slug, SUM(views) AS total, SUM(CASE WHEN day>=? THEN views ELSE 0 END) AS period, SUM(CASE WHEN day=? THEN views ELSE 0 END) AS today FROM stats_daily GROUP BY slug",
        )
        .bind(start, today),
    ])
    const pages = await getPages(env, url)
    return Response.json(
      { today, days, series: series.results, totals: totals.results, pages },
      { headers },
    )
  } catch {
    // Do not expose SQL diagnostics, request bodies or authentication tokens.
    return empty(503)
  }
}
