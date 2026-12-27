import { test } from "node:test"
import assert from "node:assert/strict"
import { type Saved, entryUrl, validEntry, withItem, previewText } from "./bookshelf"

const note: Saved = {
  kind: "note",
  slug: "专业笔记/高等概率论/Doob",
  title: "Doob 不等式",
  anchor: "",
  detail: "",
  label: "",
  time: 1000,
}

test("term previews never cut through a LaTeX expression", () => {
  const intro = "式".repeat(215)
  const math = "\uE001\\frac{1}{x}\uE002"
  assert.equal(previewText(intro + math + "得证"), intro + math + "…")
  assert.equal(previewText(intro + "\uE001" + "x".repeat(500) + "\uE002"), intro + "…")
})

test("saving a note and queuing it are independent, including after removal", () => {
  const later: Saved = { ...note, kind: "later" }
  const both = withItem([later], note, true)
  assert.deepEqual(both, [note, later])
  assert.deepEqual(withItem(both, later, false), [note])
  assert.deepEqual(withItem(both, note, false), [later])
})

test("same formula at different anchors is distinct and links to the original", () => {
  const first: Saved = { ...note, kind: "formula", detail: "x^2", anchor: "inline-123" }
  const second = { ...first, anchor: "eq-123" }
  assert.deepEqual(withItem([first], second, true), [second, first])
  assert.equal(decodeURIComponent(entryUrl(first)), "/" + note.slug + "#inline-123")
  assert.equal(decodeURIComponent(entryUrl(second)), "/" + note.slug + "#eq-123")
  assert.ok(entryUrl({ ...first, anchor: "a#b?" }).endsWith("#a%23b%3F"))
})

test("a repeat visit replaces the previous progress without duplicating the article", () => {
  const prior: Saved = { ...note, kind: "recent", progress: 21 }
  const current = { ...prior, progress: 67, time: 2000 }
  const other = { ...prior, slug: "another" }
  assert.deepEqual(withItem([other, prior], current, true), [current, other])
})

test("reject invalid paths, types, times and progress in browser records", () => {
  assert.ok(validEntry(note))
  for (const slug of ["", "/other", "//elsewhere.test", "../note", "a/./b", "a/../b"])
    assert.ok(!validEntry({ ...note, slug }))
  for (const progress of [NaN, 101, -1]) assert.ok(!validEntry({ ...note, progress }))
  assert.ok(!validEntry({ ...note, time: Infinity }))
  assert.ok(!validEntry({ ...note, kind: "constructor" } as unknown as Saved))
})
