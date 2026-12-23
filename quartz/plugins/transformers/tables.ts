import type { Paragraph, Root } from "mdast"
import type { Root as HtmlRoot, Text } from "hast"
import { gfmTableFromMarkdown } from "mdast-util-gfm-table"
import { gfmTable } from "micromark-extension-gfm-table"
import type { Plugin } from "unified"
import { visit } from "unist-util-visit"
import type { QuartzTransformerPlugin } from "../types"

// Enable only pipe tables. Leave link, punctuation and math parsing to the
// existing notebook plugins.
export const remarkTables: Plugin<[], Root> = function () {
  const data = this.data()
  ;(data.micromarkExtensions ??= []).push(gfmTable())
  ;(data.fromMarkdownExtensions ??= []).push(gfmTableFromMarkdown())

  return (tree, file) => {
    const source = String(file)
    visit(tree, "table", (table, index, parent) => {
      if (!parent || index === undefined || table.children[0].children.length < 2) return
      // GFM accepts a following paragraph as a series of one-cell rows.
      // Restore only trailing lines without a pipe, keeping inline nodes intact.
      let end = table.children.length
      while (end > 1) {
        const row = table.children[end - 1]
        const pos = row.position
        if (
          !pos ||
          row.children.length !== 1 ||
          source.slice(pos.start.offset, pos.end.offset).includes("|")
        )
          break
        end--
      }
      if (end === table.children.length) return
      const prose: Paragraph = { type: "paragraph", children: [] }
      for (const row of table.children.splice(end)) {
        if (prose.children.length) prose.children.push({ type: "text", value: "\n" })
        prose.children.push(...row.children[0].children)
      }
      parent.children.splice(index + 1, 0, prose)
    })
  }
}

// rehype-raw moves formatting whitespace out of tables. Restore separators
// between cells for the notebook search index and plain-text previews.
export const tableSpacing: Plugin<[], HtmlRoot> = function () {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "table" && parent && index) {
        const before = parent.children[index - 1]
        if (before.type === "text") before.value = before.value.replace(/\n{3,}$/, "\n")
      }
      if (node.tagName !== "tr" || !node.children.every((cell) => cell.type === "element")) return
      node.children = node.children.flatMap((cell, i) => {
        const separator: Text = { type: "text", value: i ? " " : "\n" }
        return [separator, cell]
      })
    })
  }
}

export const MarkdownTables: QuartzTransformerPlugin = () => ({
  name: "MarkdownTables",
  markdownPlugins: () => [remarkTables],
  htmlPlugins: () => [tableSpacing],
})
