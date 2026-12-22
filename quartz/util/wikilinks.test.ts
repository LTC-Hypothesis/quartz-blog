import test from "node:test"
import assert from "node:assert/strict"
import type { Link } from "mdast"
import { remark } from "remark"
import remarkMath from "remark-math"
import { visit } from "unist-util-visit"
import { toString } from "mdast-util-to-string"
import { linkFormattedAliases, wikilinkRegex } from "./wikilinks"

function parse(source: string, canLink = (_file: string) => true) {
  const tree = remark().use(remarkMath).parse(source)
  linkFormattedAliases(tree, canLink)
  const links: Link[] = []
  visit(tree, "link", (node) => {
    links.push(node)
  })
  return { links, tree }
}

test("keep math and punctuation when linking to an Obsidian block", () => {
  const { tree, links } = parse("再由[[#^martingale-lp-maximal|鞅的 $L^p$ 极大不等式]]，")
  assert.equal(toString(tree), "再由鞅的 L^p 极大不等式，")
  assert.equal(links.length, 1)
  assert.equal(links[0].url, "#^martingale-lp-maximal")
  assert.deepEqual(
    links[0].children.map((n) => n.type),
    ["text", "inlineMath", "text"],
  )
})

test("handle consecutive aliases, multiple formulas and a cross-note heading", () => {
  const { links, tree } = parse(
    "> [[测度论基础#^2245d8|$\\pi$-$\\lambda$ 定理]][[Other note#density|**local** $L^1$]][[#wmp|$c\\equiv0$]]。",
  )
  assert.deepEqual(
    links.map((n) => n.url),
    ["测度论基础#^2245d8", "Other note#density", "#wmp"],
  )
  assert.equal(toString(tree), "\\pi-\\lambda 定理local L^1c\\equiv0。")
  assert.deepEqual(
    links[1].children.map((n) => n.type),
    ["strong", "text", "inlineMath"],
  )
})

test("do not consume examples, embeds, incomplete links, or links inside links", () => {
  const literal = "[[Other|$x$]]"
  for (const source of [
    "`" + literal + "`",
    "~~~\n" + literal + "\n~~~",
    "!" + literal,
    "[[Other|$x$\nnext line]]",
    "[[Other|$x$\n\nnext paragraph]]",
    "[[Other|$x$",
  ]) {
    assert.equal(parse(source).links.length, 0, source)
  }
  assert.equal(parse(literal, () => false).links.length, 0)
  assert.deepEqual(
    parse("[see " + literal + "](existing)").links.map((n) => n.url),
    ["existing"],
  )
  assert.deepEqual(
    parse("[[missing|$x$ [[good|$y$]]").links.map((n) => n.url),
    ["good"],
  )
})

test("ordinary wiki links and embeds retain their original captures", () => {
  assert.deepEqual(
    Array.from("[[#^id|标题]] ![[chart.png|200]] [[A#B\\|C]]".matchAll(wikilinkRegex), (match) =>
      match.slice(1),
    ),
    [
      [undefined, "#^id", "|标题"],
      ["chart.png", undefined, "|200"],
      ["A", "#B", "\\|C"],
    ],
  )
})
