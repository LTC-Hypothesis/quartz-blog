import { copyFile, readdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import type { ProcessedContent } from "../plugins/vfile"

// This public lookup contains only page names. View counts never go in the build.
export async function publishStats(output: string, content: ProcessedContent[]) {
  const titles = new Map<string, [string, boolean]>([
    ["index", ["首页", false]],
    ["archive", ["全部笔记", false]],
    ["math-index", ["数学索引", false]],
    ["cinema", ["影视剧院", false]],
    ["materials", ["课程资料", false]],
  ])
  for (const [, { data }] of content) {
    const slug = data.slug!
    if (slug === "stats" || slug.startsWith("stats/") || slug.startsWith("api/stats/"))
      throw new Error("Reserved statistics path: " + slug)
    if (!titles.has(slug) && !slug.endsWith("/index") && !slug.startsWith("tags/"))
      titles.set(slug, [data.frontmatter?.title || slug.split("/").pop()!, true])
  }
  const pages = new Map<string, [string, boolean]>()
  for (const file of await readdir(output, { recursive: true })) {
    if (!file.endsWith(".html")) continue
    const slug = file.slice(0, -5).replaceAll("\\", "/")
    const title = titles.get(slug)
    if (title) pages.set(slug, title)
    else if (slug.startsWith("tags/"))
      pages.set(slug, [slug === "tags/index" ? "全部标签" : "标签 · " + slug.slice(5), false])
    else if (slug.endsWith("/index"))
      pages.set(slug, ["目录 · " + slug.split("/").at(-2)!.replaceAll("-", " "), false])
  }
  await writeFile(join(output, "static", "pages.json"), JSON.stringify(Object.fromEntries(pages)))
  for (const file of ["stats.html", "_headers", "_routes.json"])
    await copyFile(join("quartz", "stats", file), join(output, file))
}
