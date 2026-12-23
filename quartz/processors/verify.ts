import { readFile, readdir } from "node:fs/promises"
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
  let equations = 0
  const read = (name: string) => readFile(join(output, name), "utf8")
  for (const [tree, file] of content ?? []) {
    const slug = file.data.slug!
    if (!names.has(slug + ".html") && !names.has(slug + "/index.html"))
      issues.add(slug + " missing output")
    visit(tree, (node, _index, parent) => {
      if (
        node.type === "element" &&
        (node.properties.dataTex || ["pre", "code", "script", "style"].includes(node.tagName))
      )
        return SKIP
      if (node.type !== "text") return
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
      if (/\[\[.+?\]\]|\[!\w+\]|^~~~|^\x60{3}/m.test(node.value))
        warnings.add(slug + " review Markdown syntax")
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
