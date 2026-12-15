import { visit, SKIP } from "unist-util-visit"
import { toString } from "hast-util-to-string"
import type { Root, Element } from "hast"
import { createHash } from "node:crypto"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import rehypeMathjax from "rehype-mathjax/svg"
//@ts-ignore
import rehypeTypst from "@myriaddreamin/rehype-typst"
import { QuartzTransformerPlugin } from "../types"
import { KatexOptions } from "katex"
import { Options as MathjaxOptions } from "rehype-mathjax/svg"
//@ts-ignore
import { Options as TypstOptions } from "@myriaddreamin/rehype-typst"

interface Options {
  renderEngine: "katex" | "mathjax" | "typst"
  customMacros: MacroType
  katexOptions: Omit<KatexOptions, "macros" | "output">
  mathJaxOptions: Omit<MathjaxOptions, "macros">
  typstOptions: TypstOptions
}

// mathjax macros
export type Args = boolean | number | string | null
interface MacroType {
  [key: string]: string | Args[]
}

export const Latex: QuartzTransformerPlugin<Partial<Options>> = (opts) => {
  const engine = opts?.renderEngine ?? "katex"
  const macros = opts?.customMacros ?? {}
  return {
    name: "Latex",
    markdownPlugins() {
      return [remarkMath]
    },
    htmlPlugins() {
      switch (engine) {
        case "katex": {
          return [
            () => {
              const render = rehypeKatex({ output: "html", macros, ...(opts?.katexOptions ?? {}) })
              return (tree: Root, file) => {
                // rehype-katex replaces the code/pre node. Retain its original source and block ID.
                const formulas: {
                  parent: Root | Element
                  index: number
                  tex: string
                  id?: string
                }[] = []
                const used = new Set<string>()
                visit(tree, "element", (node, index, parent) => {
                  if (node.properties.id) used.add(String(node.properties.id))
                  const code = node.tagName === "pre" ? node.children[0] : node
                  if (
                    code?.type !== "element" ||
                    !/(?:^| )(?:language-math|math-display|math-inline)(?: |$)/.test(
                      [code.properties.className].flat().join(" "),
                    )
                  )
                    return
                  if (
                    parent &&
                    (parent.type === "element" || parent.type === "root") &&
                    index !== undefined
                  )
                    formulas.push({
                      parent,
                      index,
                      tex: toString(code),
                      id: node.properties.id as string | undefined,
                    })
                  return SKIP
                })
                render(tree, file)
                for (const { parent, index, tex, id } of formulas) {
                  const el = parent.children[index]
                  if (el.type !== "element")
                    throw new Error("Missing math output in " + file.data.slug)
                  const display = String(el.properties.className).includes("katex-display")
                  el.properties.dataTex = tex
                  el.properties.ariaLabel = tex
                  if (id) el.properties.id = id
                  else if (display) {
                    let anchor = "eq-" + createHash("sha256").update(tex).digest("hex").slice(0, 12)
                    while (used.has(anchor)) anchor += "-"
                    used.add(anchor)
                    el.properties.id = anchor
                  }
                }
              }
            },
          ]
        }
        case "typst": {
          return [[rehypeTypst, opts?.typstOptions ?? {}]]
        }
        default:
        case "mathjax": {
          return [
            [
              rehypeMathjax,
              {
                ...(opts?.mathJaxOptions ?? {}),
                tex: {
                  ...(opts?.mathJaxOptions?.tex ?? {}),
                  macros,
                },
              },
            ],
          ]
        }
      }
    },
    externalResources() {
      switch (engine) {
        case "katex":
          return {
            css: [{ content: "/static/katex/katex.min.css" }],
            js: [
              {
                // fix copy behaviour: https://github.com/KaTeX/KaTeX/blob/main/contrib/copy-tex/README.md
                src: "/static/katex/copy-tex.min.js",
                loadTime: "afterDOMReady",
                contentType: "external",
              },
            ],
          }
      }
    },
  }
}
