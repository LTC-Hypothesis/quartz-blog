import { QuartzTransformerPlugin } from "../types"
import { Root } from "hast"
import { visit } from "unist-util-visit"
import { toString } from "hast-util-to-string"
import Slugger from "github-slugger"

export interface Options {
  maxDepth: 1 | 2 | 3 | 4 | 5 | 6
  minEntries: number
  showByDefault: boolean
  collapseByDefault: boolean
}

const defaultOptions: Options = {
  maxDepth: 3,
  minEntries: 1,
  showByDefault: true,
  collapseByDefault: false,
}

interface TocEntry {
  depth: number
  text: string
  slug: string // this is just the anchor (#some-slug), not the canonical slug
}

export const TableOfContents: QuartzTransformerPlugin<Partial<Options>> = (userOpts) => {
  const opts = { ...defaultOptions, ...userOpts }
  return {
    name: "TableOfContents",
    htmlPlugins() {
      return [
        () => {
          return async (tree: Root, file) => {
            const display = file.data.frontmatter?.enableToc ?? opts.showByDefault
            {
              const slugAnchor = new Slugger()
              const used = new Set<string>()
              visit(tree, "element", (node) => {
                if (node.properties.id) used.add(String(node.properties.id))
              })
              const toc: TocEntry[] = []
              let highestDepth: number = opts.maxDepth
              visit(tree, "element", (node) => {
                if (!/^h[1-6]$/.test(node.tagName)) return
                const depth = Number(node.tagName[1])
                const text = toString(node).trim()
                if (!text) return
                let slug = slugAnchor.slug(text) || slugAnchor.slug("section")
                while (used.has(slug) && node.properties.id !== slug)
                  slug = slugAnchor.slug(text || "section")
                used.add(slug)
                // Keep author-defined block references and the human-readable heading URL.
                if (node.properties.id && node.properties.id !== slug) {
                  node.children.unshift({
                    type: "element",
                    tagName: "span",
                    properties: { id: slug, className: ["heading-alias"] },
                    children: [],
                  })
                } else node.properties.id = slug
                if (display && depth <= opts.maxDepth) {
                  highestDepth = Math.min(highestDepth, depth)
                  toc.push({ depth, text, slug })
                }
              })

              if (toc.length > 0 && toc.length > opts.minEntries) {
                file.data.toc = toc.map((entry) => ({
                  ...entry,
                  depth: entry.depth - highestDepth,
                }))
                file.data.collapseToc = opts.collapseByDefault
              }
            }
          }
        },
      ]
    },
  }
}

declare module "vfile" {
  interface DataMap {
    toc: TocEntry[]
    collapseToc: boolean
  }
}
