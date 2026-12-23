import test from "node:test"
import assert from "node:assert/strict"
import type { Table } from "mdast"
import { toString } from "mdast-util-to-string"
import { remark } from "remark"
import remarkMath from "remark-math"
import remarkRehype from "remark-rehype"
import rehypeRaw from "rehype-raw"
import { toString as searchText } from "hast-util-to-string"
import { visit } from "unist-util-visit"
import { linkFormattedAliases } from "../../util/wikilinks"
import { remarkTables, tableSpacing } from "./tables"

function parse(source: string) {
  const parser = remark().use(remarkTables).use(remarkMath)
  const tree = parser.runSync(parser.parse(source), source)
  const tables: Table[] = []
  const formulas: string[] = []
  visit(tree, "table", (node) => {
    tables.push(node)
  })
  visit(tree, "inlineMath", (node) => {
    formulas.push(node.value)
  })
  return { tree, tables, formulas }
}

test("preserve column alignment and formulas in an Obsidian warning", () => {
  const { tree, tables, formulas } = parse(String.raw`> [!warning] 首达时间
>
> | 情形 | $\mathbb{E}T_x$ | $\mathbb{E}T_y$ |
> | :--- | :---: | :---: |
> | $p>q$，向右漂移 | $+\infty$ | $\dfrac{y}{p-q}$ |
> | $p=q$，对称游走 | $+\infty$ | $+\infty$ |
> | $p<q$，向左漂移 | $\dfrac{x}{p-q}$ | $+\infty$ |`)
  assert.equal(tree.children[0].type, "blockquote")
  assert.equal(tables.length, 1)
  assert.deepEqual(tables[0].align, ["left", "center", "center"])
  assert.deepEqual(
    tables[0].children.map((row) => row.children.length),
    [3, 3, 3, 3],
  )
  assert.equal(formulas.length, 11)
  assert.equal(formulas[4], "\\dfrac{y}{p-q}")
  assert.equal(formulas[9], "\\dfrac{x}{p-q}")
})

test("compact separators, blank header and prose immediately after the last row", () => {
  const { tree, tables } = parse(
    "| | $dt$ | $dW_t$ |\n|-|-|-|\n|$dt$|0|0|\nThen apply $f$.\nNext line.\n$$\ndf(X_t)\n$$",
  )
  assert.deepEqual(
    tree.children.map((n) => n.type),
    ["table", "paragraph", "math"],
  )
  assert.equal(tables[0].children.length, 2)
  assert.equal(toString(tables[0].children[0].children[0]), "")
  assert.equal(toString(tree.children[1]), "Then apply f.\nNext line.")
})

test("escaped pipes, wiki aliases with math and explicit short rows survive", () => {
  const { tree, tables, formulas } = parse(String.raw`A | B
--- | ---:
$\|x\|$ | [[#^bound\|$L^p$ 估计]]
| value |`)
  linkFormattedAliases(tree, () => true)
  const cell = tables[0].children[1].children[1]
  assert.equal(cell.children[0].type, "link")
  assert.equal(toString(cell), "L^p 估计")
  assert.deepEqual(formulas, ["\\|x\\|", "L^p"])
  assert.equal(tables[0].children.length, 3)
})

test("leave fenced examples, display math and ordinary text alone", () => {
  const { tree, tables } = parse(
    "~~~md\n| A | B |\n|---|---|\n~~~\n\n$$\n|X| + |Y|\n$$\n\n~approx~ | ordinary",
  )
  assert.equal(tables.length, 0)
  assert.equal(toString(tree.children[2]), "~approx~ | ordinary")
})

test("search keeps the header and cell values distinct after HTML processing", () => {
  const source = "情形 | 结果\n--- | ---\n向右漂移 | $T_y$\n对称游走 | $T_x$"
  const parser = remark()
    .use(remarkTables)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeRaw)
    .use(tableSpacing)
  const html = parser.runSync(parser.parse(source), source)
  assert.equal(searchText(html).trim(), "情形 结果\n向右漂移 T_y\n对称游走 T_x")
})
