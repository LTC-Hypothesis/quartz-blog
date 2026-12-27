"use strict"
import { createDashboard, rankChanges, showSubjects } from "./dashboard.js"

const el = (id) => document.getElementById(id)
const fmt = (v) => Number(v).toLocaleString("zh-CN")
const dateAt = (day, delta) =>
  new Date(Date.parse(day + "T00:00:00Z") + delta * 86400000).toISOString().slice(0, 10)
const shortDate = (day) => day.slice(5).replace("-", "/")
const size = 10
let rows = [],
  series = [],
  days = 7,
  page = 0,
  kind = "notes",
  order = "period",
  desc = true
let current = 0
const xhr = (action, body) =>
  fetch("/api/stats/" + action, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "origin",
  })
try {
  document.documentElement.dataset.theme =
    localStorage.getItem("theme") ||
    (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light")
} catch {
  /* Browser storage is optional. */
}

function lock(message = "") {
  current++
  dashboard.reset()
  rows = []
  series = []
  for (const id of [
    "today",
    "period-sum",
    "reads",
    "all",
    "covered",
    "ranking",
    "chosen",
    "chart",
    "range",
    "count",
    "position",
    "notice",
  ])
    el(id).replaceChildren()
  el("query").value = ""
  el("board").hidden = true
  el("logout").hidden = true
  el("gate").hidden = false
  el("error").textContent = message
  el("code").value = ""
  el("code").type = "password"
  el("reveal").textContent = "显示"
  page = 0
}
function errorMessage() {
  return "暂时无法读取统计，请稍后重试。"
}

async function load(n = days) {
  const id = ++current
  el("refresh").disabled = true
  try {
    const res = await xhr("data?days=" + n)
    if (id !== current) return
    if (res.status === 401) return lock()
    if (!res.ok) throw Error()
    const data = await res.json()
    if (id !== current) return
    const { today, totals, pages } = data
    const bySlug = new Map(totals.map((t) => [t.slug, t]))
    const graph = new Map(data.series.map((s) => [s.day, s.views]))
    const slugs = new Set([...Object.keys(pages), ...bySlug.keys()])
    rows = Array.from(slugs, (slug) => {
      const record = bySlug.get(slug)
      const info = Object.hasOwn(pages, slug) ? pages[slug] : null
      const [title, note] = info ?? [slug.split("/").pop(), false]
      const [root, subject] = slug.split("/")
      const label = !info
        ? "历史页面"
        : !note
          ? "站点页面"
          : root === "专业笔记"
            ? (subject || root).replace(/（SUST-by-Linlin-Su）/, "")
            : root === "movie"
              ? "电影"
              : root === "teleplay"
                ? "电视剧"
                : root
      return {
        slug,
        title,
        note,
        label,
        online: !!info,
        total: record?.total ?? 0,
        today: record?.today ?? 0,
        period: record?.period ?? 0,
        previous: record?.previous ?? 0,
      }
    })
    if (days !== n) page = 0
    days = n
    series = Array.from({ length: n }, (_, i) => {
      const date = dateAt(today, i + 1 - n)
      return { date, views: graph.get(date) ?? 0 }
    })
    const sum = (field, items = rows) => items.reduce((a, b) => a + b[field], 0)
    const notes = rows.filter((row) => row.note)
    const comparable = !!data.firstDay && data.firstDay <= data.previousStart
    showSubjects(notes, comparable, data.previousStart, dateAt(today, -n))
    rankChanges(notes, comparable)
    dashboard.refresh(pages, data.pending)
    el("range").textContent =
      series[0].date.replaceAll("-", ".") + " – " + today.replaceAll("-", ".") + " · 北京时间"
    el("today").textContent = fmt(sum("today"))
    el("period-label").textContent = "近 " + n + " 天浏览量"
    el("period-sum").textContent = fmt(sum("period"))
    el("reads").textContent = fmt(sum("period", notes))
    el("covered").textContent =
      fmt(notes.filter((r) => r.period > 0).length) + " / " + fmt(notes.length) + " 篇有阅读"
    el("all").textContent = fmt(sum("total"))
    for (const button of document.querySelectorAll("[data-days]"))
      button.setAttribute("aria-pressed", String(Number(button.dataset.days) === n))
    el("gate").hidden = true
    el("notice").textContent = ""
    el("board").hidden = false
    el("logout").hidden = false
    render()
    draw()
  } catch {
    if (id === current) lock(errorMessage())
  } finally {
    el("refresh").disabled = false
  }
}

el("reveal").onclick = () => {
  const show = el("code").type === "password"
  el("code").type = show ? "text" : "password"
  el("reveal").textContent = show ? "隐藏" : "显示"
}
el("login").onsubmit = async (e) => {
  e.preventDefault()
  const btn = e.currentTarget.querySelector("[type=submit]")
  if (btn.disabled) return
  btn.disabled = true
  el("error").textContent = ""
  try {
    const req = xhr("login", { code: el("code").value.trim() })
    el("code").value = ""
    const res = await req
    if (res.status === 401) {
      lock("访问码不正确，请核对后重试。")
      el("code").focus()
      return
    }
    if (!res.ok) throw Error()
    await load()
  } catch {
    lock(errorMessage())
  } finally {
    btn.disabled = false
  }
}
const channel =
  typeof BroadcastChannel === "function" ? new BroadcastChannel("notebook-logout") : null
if (channel) channel.onmessage = () => lock()
el("logout").onclick = async () => {
  el("logout").disabled = true
  try {
    const res = await xhr("logout", {})
    if (!res.ok) throw Error()
    lock()
    channel?.postMessage("logout")
  } catch {
    el("notice").textContent = "退出未完成，请检查网络并重试。"
  } finally {
    el("logout").disabled = false
  }
}
el("refresh").onclick = () => load()
for (const b of document.querySelectorAll("[data-days]"))
  b.onclick = () => load(Number(b.dataset.days))
for (const b of document.querySelectorAll("[data-kind]"))
  b.onclick = () => {
    kind = b.dataset.kind
    for (const item of document.querySelectorAll("[data-kind]"))
      item.setAttribute("aria-pressed", String(item === b))
    page = 0
    render()
  }
for (const b of document.querySelectorAll("[data-sort]"))
  b.onclick = () => {
    desc = b.dataset.sort === order ? !desc : true
    order = b.dataset.sort
    page = 0
    render()
  }
el("query").oninput = () => {
  page = 0
  render()
}
function turnPage(by) {
  page += by
  render()
  el("rank-heading").focus({ preventScroll: true })
  el("rank-heading").scrollIntoView({ block: "start" })
}
el("prev").onclick = () => turnPage(-1)
el("next").onclick = () => turnPage(1)

function render() {
  const key = el("query").value.trim().toLowerCase()
  const list = rows
    .filter(
      (r) =>
        (kind === "all" || r.note) &&
        (r.label + " " + r.title + " " + r.slug).toLowerCase().includes(key),
    )
    .sort(
      (a, b) =>
        (desc ? b[order] - a[order] : a[order] - b[order]) ||
        b.total - a.total ||
        a.title.localeCompare(b.title, "zh-CN"),
    )
  const labels = { today: "今日", period: "时段", total: "累计" }
  for (const b of document.querySelectorAll("[data-sort]")) {
    const active = b.dataset.sort === order
    b.textContent = labels[b.dataset.sort] + (active ? (desc ? " ↓" : " ↑") : "")
    b.parentElement.setAttribute("aria-sort", active ? (desc ? "descending" : "ascending") : "none")
  }
  const last = Math.max(0, Math.ceil(list.length / size) - 1)
  page = Math.min(last, Math.max(0, page))
  const tbody = el("ranking")
  tbody.replaceChildren()
  for (const row of list.slice(page * size, (page + 1) * size)) {
    const tr = tbody.insertRow(),
      cell = tr.insertCell()
    const a = document.createElement(row.online ? "a" : "span")
    a.className = "title"
    a.textContent = row.title
    if (row.online) {
      a.href =
        "/" +
        row.slug
          .replace(/(^|\/)index$/, "$1")
          .split("/")
          .map(encodeURIComponent)
          .join("/")
      a.target = "_blank"
      a.rel = "noopener noreferrer"
    }
    const sub = document.createElement("small")
    sub.textContent = row.label
    if (row.rankLabel) {
      const change = document.createElement("span")
      change.className = "rank-label " + row.rankTone
      change.textContent = row.rankLabel
      sub.append(change)
    }
    cell.append(a, sub)
    for (const f of Object.keys(labels)) {
      const td = tr.insertCell()
      td.textContent = fmt(row[f])
      if (f === order) td.classList.add("active")
    }
  }
  if (!list.length) {
    const cell = tbody.insertRow().insertCell()
    cell.colSpan = 4
    cell.className = "empty"
    cell.textContent = "没有匹配的页面"
  }
  el("count").textContent = "共 " + fmt(list.length) + (kind === "notes" ? " 篇" : " 页")
  el("position").textContent = page + 1 + " / " + (last + 1)
  el("prev").disabled = page === 0
  el("next").disabled = page === last
}

const chart = el("chart")
function draw() {
  if (!series.length || !chart.clientWidth) return
  const w = chart.clientWidth,
    h = w > 500 ? 218 : 186,
    max = Math.max(1, ...series.map((p) => p.views))
  const ticks = 4,
    top = 15,
    bottom = h - 29,
    ceil = Math.ceil(max / ticks) * ticks
  const left = Math.max(31, fmt(ceil).length * 8 + 10),
    right = w - 20,
    step = (right - left) / (series.length - 1)
  const x = (i) => left + i * step,
    y = (n) => bottom - ((bottom - top) * n) / ceil
  function drawEl(name, attrs = {}, parent) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name)
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
    parent?.appendChild(node)
    return node
  }
  const svg = drawEl("svg", {
    width: w,
    height: h,
    viewBox: "0 0 " + w + " " + h,
    "aria-hidden": "true",
  })
  const grad = drawEl(
    "linearGradient",
    { id: "fade", x1: 0, y1: 0, x2: 0, y2: 1 },
    drawEl("defs", {}, svg),
  )
  for (const [offset, opacity] of [
    [0, 0.23],
    [1, 0.02],
  ])
    drawEl("stop", { offset, "stop-color": "#538de1", "stop-opacity": opacity }, grad)
  for (let i = 0; i <= ticks; i++) {
    const n = (ceil * i) / ticks
    drawEl("line", { x1: left, x2: right, y1: y(n), y2: y(n), class: "grid" }, svg)
    drawEl("text", { x: left - 10, y: y(n) + 4, "text-anchor": "end" }, svg).textContent = fmt(n)
  }
  const labels = Math.max(2, Math.min(7, Math.floor((right - left) / 62)))
  for (let i = 0; i < labels; i++) {
    const j = Math.round(((series.length - 1) * i) / (labels - 1))
    drawEl("text", { x: x(j), y: h - 4, "text-anchor": "middle" }, svg).textContent = shortDate(
      series[j].date,
    )
  }
  const points = series.map((p, i) => x(i) + "," + y(p.views)).join(" ")
  drawEl(
    "polygon",
    { points: left + "," + bottom + " " + points + " " + right + "," + bottom, fill: "url(#fade)" },
    svg,
  )
  drawEl("polyline", { points, class: "line" }, svg)
  if (series.length === 7)
    series.forEach((p, i) =>
      drawEl("circle", { cx: x(i), cy: y(p.views), r: 3, class: "marker" }, svg),
    )
  const guide = drawEl(
    "line",
    { y1: top, y2: bottom, stroke: "currentColor", opacity: 0.4, "stroke-dasharray": "3 4" },
    svg,
  )
  const pin = drawEl("circle", { r: 5, class: "marker" }, svg)
  chart.replaceChildren(svg)
  let index = series.length - 1
  function select(i) {
    if (!series.length) return
    index = Math.min(Math.max(i, 0), series.length - 1)
    const chosen = series[index]
    guide.setAttribute("x1", x(index))
    guide.setAttribute("x2", x(index))
    pin.setAttribute("cx", x(index))
    pin.setAttribute("cy", y(chosen.views))
    el("chosen").textContent = shortDate(chosen.date) + " · " + fmt(chosen.views) + " 次"
    chart.setAttribute("aria-valuenow", index + 1)
    chart.setAttribute("aria-valuetext", chosen.date + "，浏览 " + chosen.views + " 次")
  }
  chart.setAttribute("aria-valuemax", series.length)
  chart.onpointerdown = chart.onpointermove = (e) =>
    select(Math.round((e.clientX - chart.getBoundingClientRect().left - left) / step))
  chart.onkeydown = (e) => {
    const pos = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: series.length - 1,
    }
    if (Object.hasOwn(pos, e.key)) {
      e.preventDefault()
      select(pos[e.key])
    }
  }
  select(index)
}
new ResizeObserver(draw).observe(chart)
const dashboard = createDashboard({ el, xhr, lock, draw })
window.addEventListener("pagehide", () => lock())
window.addEventListener("pageshow", (e) => {
  if (e.persisted) void load()
})
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !el("board").hidden) void load()
})
void load()
