import { test } from "node:test"
import assert from "node:assert/strict"
import { rankChanges, subjects } from "../../static/dashboard.js"

const sample = () => [
  { slug: "专业笔记/A/one", label: "A", period: 10, previous: 5 },
  { slug: "专业笔记/B/two", label: "B", period: 10, previous: 10 },
  { slug: "专业笔记/A/three", label: "A", period: 4, previous: 8 },
  { slug: "杂记/four", label: "A", period: 2, previous: 0 },
  { slug: "专业笔记/B/five", label: "B", period: 0, previous: 1 },
]
test("rank ties, movement, new entries and unranked articles", () => {
  const rows = sample()
  rankChanges(rows, true)
  assert.deepEqual(
    rows.map((r) => r.rankLabel),
    [
      "第 1 名 · ↑ 2",
      "第 1 名 · 持平",
      "第 3 名 · ↓ 1",
      "第 4 名 · 新上榜",
      "本期未上榜 · 上期第 4 名",
    ],
  )
})

test("do not infer a trend when history is shorter than the comparison period", () => {
  const rows = sample()
  rankChanges(rows, false)
  assert.deepEqual(
    rows.map((r) => r.rankLabel),
    ["第 1 名", "第 1 名", "第 3 名", "第 4 名", ""],
  )
  assert.ok(rows.every((r) => r.rankTone === ""))
})

test("subject totals include zero-read notes but exclude unrelated sections", () => {
  assert.deepEqual(subjects(sample()), [
    { label: "A", period: 14, previous: 13, read: 2, total: 2 },
    { label: "B", period: 10, previous: 11, read: 1, total: 2 },
  ])
})
