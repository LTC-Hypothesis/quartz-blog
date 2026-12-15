import { createHash } from "node:crypto"
import { readFile, mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import type { ProcessedContent } from "../plugins/vfile"
import type { BuildCtx } from "../util/ctx"
import initial from "./modified.json"

// A shallow Pages checkout can assign the newest commit time to every file.
// Reuse a published timestamp only for exactly the same slug and normalized source.
// The initial snapshot was generated with a full Git history. New entries are automatic.
export async function publicationDates(ctx: BuildCtx, content: ProcessedContent[]) {
  const previous: Record<string, string> = { ...initial }
  const next: Record<string, string> = {}
  const base = ctx.cfg.configuration.baseUrl
  const cloud = process.env.CF_PAGES === "1" || process.env.CF_PAGES === "true"
  const flat =
    content.length > 1 &&
    new Set(content.map(([, file]) => file.data.dates?.modified?.getTime())).size === 1
  if ((cloud || flat) && base === "quartz-blog-anv.pages.dev") {
    try {
      const res = await fetch("https://" + base + "/static/modified.json", {
        redirect: "error",
        signal: AbortSignal.timeout(6000),
      })
      if (res.ok && res.headers.get("content-type")?.includes("application/json")) {
        const dates = (await res.json()) as Record<string, string>
        for (const [k, v] of Object.entries(dates)) {
          if (/^[a-f0-9]{32}$/.test(k) && typeof v === "string" && Number.isFinite(Date.parse(v)))
            previous[k] = v
        }
      }
    } catch {
      console.warn("[dates] Using local history and the initial timestamp snapshot")
    }
  }
  for (const [, file] of content) {
    const data = file.data
    if (!data.dates) continue
    const md = await readFile(data.filePath!, "utf8")
    const key = createHash("sha256")
      .update(data.slug + "\n" + md.replace(/\r\n?/g, "\n"))
      .digest("hex")
      .slice(0, 32)
    if ((cloud || flat) && previous[key] && !data.frontmatter?.modified)
      data.dates.modified = new Date(previous[key])
    next[key] = data.dates.modified.toISOString()
  }
  const dir = join(ctx.argv.output, "static")
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, "modified.json"), JSON.stringify(next))
}
