import { visit, SKIP } from "unist-util-visit"
import type { Element, RootContent } from "hast"
import type { ProcessedContent } from "../plugins/vfile"
import { FullSlug, SimpleSlug, resolveRelative, simplifySlug } from "../util/path"
import type { BuildCtx } from "../util/ctx"
import { createHash } from "node:crypto"

export type Term = { kind: string; title: string; text: string; id: string }
declare module "vfile" {
  interface DataMap {
    terms?: Term[]
    cleanedCharacters?: number
  }
}

const kinds: Record<string, string> = {
  def: "定义",
  definition: "定义",
  lemma: "引理",
  lem: "引理",
  thm: "定理",
  theorem: "定理",
  prop: "命题",
  proposition: "命题",
  cor: "推论",
  corollary: "推论",
}
function plain(node: RootContent): string {
  if (node.type === "text") return node.value
  if (node.type !== "element") return ""
  if (node.properties.dataTex) return "\uE001" + node.properties.dataTex + "\uE002"
  return node.children.map(plain).join("")
}
function hasClass(node: Element, name: string) {
  return [node.properties.className].flat().includes(name)
}
function scan([tree, file]: ProcessedContent) {
  const ids = new Set<string>()
  const terms: Term[] = []
  visit(tree, "element", (node) => {
    if (node.properties.id) ids.add(String(node.properties.id))
    if (node.properties.dataTex) return SKIP
  })
  visit(tree, "element", (node) => {
    if (node.properties.dataTex) return SKIP
    if (node.tagName !== "blockquote") return
    const kind = kinds[String(node.properties["data-callout"] ?? node.properties.dataCallout)]
    if (typeof kind !== "string") return
    node.properties.dataTermKind = kind
    const titleNode = node.children.find(
      (ch) => ch.type === "element" && hasClass(ch, "callout-title"),
    )
    const title = (titleNode ? plain(titleNode) : "").trim() || kind
    const text = node.children
      .filter((ch) => ch !== titleNode)
      .map(plain)
      .join(" ")
      .trim()
    if (!node.properties.id) {
      let id =
        "term-" +
        createHash("sha256")
          .update(kind + title + text)
          .digest("hex")
          .slice(0, 12)
      while (ids.has(id)) id += "-"
      node.properties.id = id
      ids.add(id)
    }
    terms.push({ kind, title, text, id: String(node.properties.id) })
  })
  file.data.terms = terms
  // Stable targets for the reader's own bookmarks and errata. Never replace an
  // authored block, heading or display-equation ID. No visible numbering.
  const occurrences = new Map<string, number>()
  visit(tree, "element", (node) => {
    const tex = node.properties.dataTex
    if (node.properties.id) return tex ? SKIP : undefined
    if (!tex && !["p", "li", "tr", "pre", "blockquote"].includes(node.tagName)) return
    const value = (tex ? String(tex) : plain(node)).trim()
    if (!value) return
    const key =
      (tex ? "inline-" : "para-") +
      createHash("sha256")
        .update(node.tagName + "\n" + value)
        .digest("hex")
        .slice(0, 12)
    let count = occurrences.get(key) ?? 0
    let id: string
    do {
      count++
      id = count === 1 ? key : key + "-" + count
    } while (ids.has(id))
    occurrences.set(key, count)
    node.properties.id = id
    ids.add(id)
    if (tex) return SKIP
  })
  return ids
}

// Some copied prose contains U+0002 in the middle of words. Clean the output
// after scan() has derived stable term IDs from the original text.
function cleanCopiedText([tree, file]: ProcessedContent) {
  if (!file.data.text?.includes("\u0002")) return
  file.data.cleanedCharacters = file.data.text.split("\u0002").length - 1
  const clean = (value: string) => value.replaceAll("\u0002", "")
  file.data.text = clean(file.data.text)
  if (file.data.description) file.data.description = clean(file.data.description)
  for (const term of file.data.terms ?? []) {
    term.title = clean(term.title)
    term.text = clean(term.text)
  }
  visit(tree, (node) => {
    if (
      node.type === "element" &&
      (node.properties.dataTex || ["pre", "code", "script", "style"].includes(node.tagName))
    )
      return SKIP
    if (node.type === "text") node.value = clean(node.value)
  })
}

// Only resolve published targets. Do not expose draft text, invent files, or rewrite Markdown.
export function prepareNotebook(ctx: BuildCtx, content: ProcessedContent[]) {
  const anchors = new Map<string, Set<string>>()
  const assets = new Set<string>(ctx.allSlugs.filter((slug) => /\.[a-z0-9]{2,6}$/i.test(slug)))
  const aliases = new Set<string>()
  const unavailable = new Set<string>()
  for (const pair of content) {
    anchors.set(pair[1].data.slug!, scan(pair))
    cleanCopiedText(pair)
    for (const alias of pair[1].data.aliases ?? []) aliases.add(alias)
  }
  const published = [...anchors.keys()]
  for (const [tree, file] of content) {
    const current = file.data.slug!
    const outgoing = new Set<SimpleSlug>()
    visit(tree, "element", (node) => {
      if (node.properties.dataTex) return SKIP
      if (node.tagName !== "a" || typeof node.properties.href !== "string") return
      const href = node.properties.href
      if (/^(?:[a-z]+:|\/\/)/i.test(href)) return
      const url = new URL(href, "https://local.invalid/" + current)
      let dest = decodeURIComponent(url.pathname.slice(1)) || "index"
      if (dest.startsWith("tags/") || aliases.has(dest) || (assets.has(dest) && !anchors.has(dest)))
        return
      let anchor = decodeURIComponent(url.hash.slice(1)).replace(/^\^/, "")
      if (!anchors.has(dest) && dest === "L2-theory-of-elliptic-equations") {
        dest =
          published.find((p) => p.endsWith("/L2-theory-for-Second-order-Elliptic-Equations")) ??
          dest
      }
      if (!anchors.has(dest)) {
        if (published.some((p) => p.startsWith(dest.replace(/\/$/, "") + "/"))) return
        // Retired lecture materials and missing note targets stay as plain authored text.
        if (!/^(?:PDE-|剩下的几次课\.pdf|SUST-PDE-2026-Spring)/.test(dest)) unavailable.add(dest)
        node.tagName = "span"
        node.properties = {}
        return
      }
      if (anchor && !anchors.get(dest)?.has(anchor)) {
        if (anchor === "2589e2" && anchors.get(dest)?.has(anchor + "p")) anchor += "p"
        if (anchor.endsWith("-") && anchors.get(dest)?.has(anchor.slice(0, -1)))
          anchor = anchor.slice(0, -1)
        if (["q62701", "banach空间与范数等价"].includes(anchor) && dest.endsWith("/商空间")) {
          const match = published.filter(
            (p) => p.endsWith("/有限维赋范线性空间") && anchors.get(p)?.has(anchor),
          )
          if (match.length === 1) dest = match[0]
        }
        if (!anchors.get(dest)?.has(anchor)) {
          const normalize = (str: string) => str.toLowerCase().replace(/[\s—_-]+/g, "")
          const matches = [...anchors.get(dest)!].filter(
            (id) => normalize(id) === normalize(anchor),
          )
          if (matches.length === 1) anchor = matches[0]
          else {
            console.warn("[notes] Unresolved fragment", current, href)
            node.properties.title = "原段落暂未定位，打开所属笔记"
            node.properties.dataUnresolved = anchor
            anchor = ""
          }
        }
      }
      const slug = dest as FullSlug
      node.properties.href =
        (slug === current && anchor ? "" : resolveRelative(current, slug)) +
        url.search +
        (anchor ? "#" + anchor : "")
      node.properties["data-slug"] = slug
      if (slug !== current) outgoing.add(simplifySlug(slug))
    })
    file.data.links = [...outgoing]
  }
  if (unavailable.size)
    console.warn("[notes] Unpublished references", [...unavailable].sort().join(", "))
}
