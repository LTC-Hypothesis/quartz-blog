import type { PhrasingContent, Root, Text } from "mdast"
import { SKIP, visit } from "unist-util-visit"

// Both forms use the same optional filename and heading/block fragment.
const target = String.raw`\[\[([^\[\]|#\\]+)?(#+[^\[\]|#\\]+)?`
export const wikilinkRegex = new RegExp("!?" + target + String.raw`(\\?\|[^\[\]#]*)?\]\]`, "g")
const aliasStart = new RegExp("(?<!!)" + target + String.raw`\\?\|([^\[\]\n]*)$`)

function text(value: string): Text[] {
  return value ? [{ type: "text", value }] : []
}

// remark-math and emphasis split a wiki alias across siblings. Keep the actual
// inline nodes so that later plugins still render, index and link their contents.
export function linkFormattedAliases(tree: Root, canLink: (file: string) => boolean) {
  visit(tree, (node) => {
    if (node.type === "link" || node.type === "linkReference") return SKIP
    if (
      node.type !== "paragraph" &&
      node.type !== "heading" &&
      node.type !== "tableCell" &&
      node.type !== "emphasis" &&
      node.type !== "strong" &&
      node.type !== "delete"
    )
      return
    const parts = node.children
    for (let i = 0; i + 2 < parts.length; i++) {
      const first = parts[i]
      if (first.type !== "text" || !first.value.includes("[[")) continue
      const open = aliasStart.exec(first.value)
      if (!open || open[0].includes("\n")) continue
      const file = open[1]?.trim() ?? ""
      const fragment = open[2]?.trim() ?? ""
      if ((!file && !fragment) || !canLink(file)) continue

      const label: PhrasingContent[] = text(open[3].trimStart())
      for (let j = i + 1; j < parts.length; j++) {
        const part = parts[j]
        if (part.type === "text") {
          const end = part.value.search(/[\[\]\n]/)
          if (end !== -1) {
            // Never cross a new link, a newline or an unmatched bracket.
            if (!part.value.startsWith("]]", end)) break
            label.push(...text(part.value.slice(0, end).trimEnd()))
            const prefix = text(first.value.slice(0, open.index))
            parts.splice(
              i,
              j - i + 1,
              ...prefix,
              { type: "link", url: file + fragment, children: label },
              ...text(part.value.slice(end + 2)),
            )
            i += prefix.length
            break
          }
        } else if (
          !["inlineMath", "emphasis", "strong", "delete", "inlineCode"].includes(part.type)
        ) {
          break
        }
        label.push(part)
      }
    }
  })
}
