import { mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import type { ProcessedContent } from "../plugins/vfile"
import { visit, SKIP } from "unist-util-visit"

// Examine the actual output, after transclusion and page rendering. No network needed.
export async function verifySite(output: string, base: string, content?: ProcessedContent[]) {
  const names = new Set(
    (await readdir(output, { recursive: true })).map((p) => p.replaceAll("\\", "/")),
  )
  const targets = new Map<string, Set<string>>()
  const refs: { file: string; href: string; section: boolean }[] = []
  const origin = "https://" + base
  const issues = new Set<string>()
  const warnings = new Set<string>()
  const titles = new Map<string, string[]>()
  const checks = new Map<string, { slug: string; message: string }>()
  const flag = (slug: string, message: string) =>
    checks.set(slug + "\n" + message, { slug, message })
  let tables = 0,
    notes = 0,
    terms = 0
  let equations = 0
  const read = (name: string) => readFile(join(output, name), "utf8")
  for (const [tree, file] of content ?? []) {
    const slug = file.data.slug!
    if (slug !== "index" && !slug.endsWith("/index") && !slug.startsWith("tags/")) {
      notes++
      const title = file.data.frontmatter?.title?.trim()
      if (title) titles.set(title, [...(titles.get(title) ?? []), slug])
    }
    terms += file.data.terms?.length ?? 0
    if (file.data.cleanedCharacters)
      flag(slug, "已在网页中清理 " + file.data.cleanedCharacters + " 个隐藏字符，原笔记保持不变")
    if (!names.has(slug + ".html") && !names.has(slug + "/index.html"))
      issues.add(slug + " missing output")
    visit(tree, (node, _index, parent) => {
      if (node.type === "element" && node.properties.dataUnresolved)
        flag(slug, "有引用只能定位到文章，未定位到原段落")
      if (
        node.type === "element" &&
        (node.properties.dataTex || ["pre", "code", "script", "style"].includes(node.tagName))
      )
        return SKIP
      if (node.type !== "text") return
      if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(node.value))
        flag(slug, "正文中仍有不可见控制字符")
      if (/^[ \t]*\|(?:[ \t]*:?-+:?[ \t]*\|){2,}[ \t]*$/m.test(node.value))
        issues.add(slug + " unrendered Markdown table")
      // A rendered formula can separate the opening and closing wiki brackets.
      // Only join siblings, never the contents of code, math or other blocks.
      if (parent && node.value.includes("[[")) {
        const line = parent.children
          .map((child) => (child.type === "text" ? child.value : " "))
          .join("")
        if (/\[\[[^\[\]\n|]+\|[^\[\]\n]*\]\]/.test(line))
          issues.add(slug + " unrendered wiki alias")
      }
      if (
        /\$\$|\\(?:begin|end|frac|dfrac|tfrac|sqrt|left|right|text|mbox|mathbb|mathbf|mathrm|operatorname|sum|int|lim|implies|quad|leq?|geq?|omega|lambda|alpha|beta|infty)\b/.test(
          node.value,
        )
      )
        issues.add(slug + " unrendered formula")
      if (/\[\[.+?\]\]|\[!\w+\]|^~~~|^\x60{3}/m.test(node.value)) {
        warnings.add(slug + " review Markdown syntax")
        flag(slug, "请复查可能未解析的 Markdown 标记")
      }
    })
  }
  for (const file of names) {
    if (!file.endsWith(".html")) continue
    const html = await read(file)
    if (!html.includes("<body")) continue
    const ids = new Set<string>()
    targets.set(file, ids)
    for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) ids.add(id)
    if (/class="katex-error"|color:\s*#cc0000[^>]*>\\[A-Za-z]|�/.test(html))
      issues.add(file + " formula or encoding error")
    equations += (html.match(/ data-tex="/g) ?? []).length
    tables += (html.match(/<table(?:\s|>)/g) ?? []).length
    if (html.includes("https://https")) issues.add(file + " malformed URL")
    for (const [tag, href] of html.matchAll(
      /<(?:a|img|video|audio|iframe|source)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/g,
    )) {
      if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue
      refs.push({ file, href: href.replaceAll("&amp;", "&"), section: tag.includes("data-for=") })
    }
  }
  function resolve(url: URL) {
    const key = decodeURIComponent(url.pathname.slice(1))
    return [key, key + ".html", key.replace(/\/?$/, "/") + "index.html", key + "index.html"].find(
      (k) => names.has(k),
    )
  }
  for (const { file, href, section } of refs) {
    const url = new URL(href, origin + "/" + file.replace(/(?:index)?\.html$/, ""))
    const target = resolve(url)
    const hash = decodeURIComponent(url.hash.slice(1))
    if (!target) issues.add(file + " broken target " + href)
    else if (hash && target.endsWith(".html") && !targets.get(target)?.has(hash))
      issues.add(file + (section ? " missing TOC " : " missing anchor ") + href)
  }
  for (const name of ["sitemap.xml", "index.xml"]) {
    const xml = await read(name)
    const entries = Array.from(xml.matchAll(/<(?:loc|link|guid)>(.*?)<\//g))
    if (!entries.length || (name === "sitemap.xml" && content && entries.length !== content.length))
      issues.add(name + " invalid item count")
    for (const [, address] of entries) {
      const u = new URL(address.replaceAll("&amp;", "&"))
      if (u.origin !== origin || !resolve(u)) issues.add(name + " invalid URL " + address)
    }
  }
  if (warnings.size) console.warn("[verify]", [...warnings].join("\n"))
  if (issues.size)
    throw new Error(
      "Publication checks failed (" + issues.size + ")\n" + [...issues].slice(0, 24).join("\n"),
    )
  for (const slugs of titles.values())
    if (slugs.length > 1) {
      for (const slug of slugs)
        flag(slug, "存在 " + slugs.length + " 篇同名笔记，请确认检索时能区分")
    }
  // The functions route denies direct requests for this file. Only include
  // aggregate build checks and links to already-published notes.
  const dest = join(output, "api", "stats")
  await mkdir(dest, { recursive: true })
  await writeFile(
    join(dest, "_report.json"),
    JSON.stringify({
      schema: 1,
      checkedAt: new Date().toISOString(),
      pages: targets.size,
      notes,
      terms,
      equations,
      tables,
      links: refs.length,
      anchors: refs.filter((r) => r.href.includes("#")).length,
      warnings: Array.from(checks.values()),
    }),
  )
  console.log(
    "[verify] " +
      targets.size +
      " pages, " +
      equations +
      " equations, " +
      refs.length +
      " links and assets. Sitemap and RSS passed.",
  )
}
