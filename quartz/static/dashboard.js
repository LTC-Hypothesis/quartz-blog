const fmt = (value) => Number(value).toLocaleString("zh-CN")
function node(tag, text = "", cls = "") {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = cls
  return el
}
function time(value) {
  return new Date(value).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false })
}
function ranks(rows, field) {
  const map = new Map()
  const order = rows.filter((r) => r[field] > 0).sort((a, b) => b[field] - a[field])
  let rank = 0
  for (const [i, row] of order.entries()) {
    if (i === 0 || row[field] !== order[i - 1][field]) rank = i + 1
    map.set(row.slug, rank)
  }
  return map
}
export function rankChanges(rows, comparable) {
  const now = ranks(rows, "period"),
    prev = ranks(rows, "previous")
  for (const row of rows) {
    const rank = now.get(row.slug),
      prior = prev.get(row.slug)
    let label = "",
      tone = ""
    if (rank) {
      label = "第 " + rank + " 名"
      if (comparable) {
        if (!prior) label += " · 新上榜"
        else if (prior === rank) label += " · 持平"
        else {
          tone = prior > rank ? "up" : "down"
          label += (prior > rank ? " · ↑ " : " · ↓ ") + Math.abs(prior - rank)
        }
      }
    } else if (prior && comparable) label = "本期未上榜 · 上期第 " + prior + " 名"
    row.rankLabel = label
    row.rankTone = tone
  }
}
export function subjects(notes) {
  const groups = new Map()
  for (const r of notes) {
    if (!r.slug.startsWith("专业笔记/")) continue
    const value = groups.get(r.label) ?? {
      label: r.label,
      period: 0,
      previous: 0,
      read: 0,
      total: 0,
    }
    value.total++
    value.read += Number(r.period > 0)
    value.period += r.period
    value.previous += r.previous
    groups.set(r.label, value)
  }
  return [...groups.values()].sort(
    (a, b) => b.period - a.period || a.label.localeCompare(b.label, "zh-CN"),
  )
}
export function showSubjects(notes, comparable, from, to) {
  const area = document.getElementById("subject-list")
  const list = subjects(notes)
  area.replaceChildren()
  for (const item of list) {
    const row = node("div", "", "subject")
    const name = node("strong", item.label)
    const meter = node("progress")
    meter.max = Math.max(1, list[0].period)
    meter.value = item.period
    meter.setAttribute("aria-label", item.label + "阅读量")
    const diff = item.period - item.previous
    const hint =
      "已读 " +
      item.read +
      "/" +
      item.total +
      " 篇" +
      (comparable ? " · 较上期 " + (diff > 0 ? "+" : "") + fmt(diff) + " 次" : "")
    row.append(name, node("span", fmt(item.period) + " 次"), meter, node("small", hint))
    area.append(row)
  }
  if (!list.length) area.textContent = "暂无专业笔记。"
  document.getElementById("comparison").textContent =
    (comparable
      ? "上期为 " + from + " 至 " + to + "。本期含今天截至当前的记录。"
      : "统计历史不足，暂不显示与上一时段的变化。") +
    " 排名按本期有阅读的在站文章计算，阅读量相同则并列。"
}
const statuses = { pending: "待确认", seen: "已查看", resolved: "已处理", dismissed: "已忽略" }
const kinds = { formula: "公式", proof: "证明", paragraph: "段落" }
export function createDashboard({ el, xhr, lock, draw }) {
  const tabs = Array.from(document.querySelectorAll("[data-panel]"))
  const filter = el("feedback-filter")
  let active = "overview",
    catalog = {},
    seq = 0,
    page = 0
  function clearRows() {
    for (const key of [
      "feedback-list",
      "feedback-state",
      "feedback-page",
      "health-metrics",
      "health-list",
      "health-heading",
      "checked",
    ])
      el(key).replaceChildren()
    el("feedback-pager").hidden = true
  }
  function reset() {
    seq++
    catalog = {}
    clearRows()
    for (const key of ["subject-list", "pending-count", "comparison"]) el(key).replaceChildren()
    filter.value = "pending"
    for (const opt of filter.options) opt.textContent = statuses[opt.value] ?? "全部"
    page = 0
    select("overview")
  }
  function select(name) {
    active = name
    for (const tab of tabs) {
      const visible = tab.dataset.panel === name
      tab.setAttribute("aria-pressed", String(visible))
      el(tab.dataset.panel).hidden = !visible
    }
    el("range").hidden = el("period").hidden = name !== "overview"
  }
  function article(slug, anchor) {
    if (!Object.hasOwn(catalog, slug)) return node("strong", "原文章已下线")
    const title = node("a", catalog[slug][0])
    title.href =
      "/" +
      slug.split("/").map(encodeURIComponent).join("/") +
      (anchor ? "#" + encodeURIComponent(anchor) : "")
    title.target = "_blank"
    title.rel = "noopener noreferrer"
    return title
  }
  async function review(item, status, control) {
    const ticket = seq
    control.disabled = true
    try {
      const res = await xhr("review", { id: item.id, status })
      if (ticket !== seq) return
      if (res.status === 401) return lock()
      if (res.status !== 204) throw Error()
      await update("处理状态已保存。")
    } catch {
      if (ticket !== seq) return
      control.value = item.status
      control.disabled = false
      el("feedback-state").textContent = "无法保存处理状态，请刷新后重试。"
    }
  }
  function pending(n) {
    el("pending-count").textContent = n ? String(n) : ""
  }
  function renderInbox(data, message) {
    const total = Object.values(data.counts).reduce((a, b) => a + b, 0)
    const count = filter.value === "all" ? total : (data.counts[filter.value] ?? 0)
    pending(data.counts.pending)
    for (const option of filter.options) {
      const key = option.value
      option.textContent =
        (statuses[key] ?? "全部") + " · " + (key === "all" ? total : (data.counts[key] ?? 0))
    }
    if (page > 0 && data.items.length === 0) {
      page = Math.max(0, Math.ceil(count / data.size) - 1)
      void update(message)
      return
    }
    el("feedback-state").textContent =
      message + (count ? "共 " + count + " 条" : "当前分类没有勘误。")
    for (const item of data.items) {
      const card = node("article", "", "feedback-entry")
      const top = node("div", "", "row")
      const place = node("div", "", "origin")
      place.append(node("span", kinds[item.kind]), article(item.slug, item.anchor))
      const control = node("select")
      control.setAttribute("aria-label", "设置勘误处理状态")
      for (const [key, name] of Object.entries(statuses)) control.add(new Option(name, key))
      control.value = item.status
      control.onchange = () => void review(item, control.value, control)
      top.append(place, control)
      card.append(
        top,
        node("small", time(item.created) + " · 北京时间"),
        node("p", item.message),
        node("pre", item.excerpt),
      )
      el("feedback-list").append(card)
    }
    el("feedback-pager").hidden = count <= data.size
    el("feedback-page").textContent = page + 1 + " / " + Math.ceil(count / data.size)
    el("feedback-prev").disabled = page === 0
    el("feedback-next").disabled = (page + 1) * data.size >= count
  }
  function renderHealth(data) {
    el("checked").textContent = time(data.checkedAt) + " · 北京时间"
    const labels = {
      pages: "已检查页面",
      notes: "内容条目",
      terms: "数学索引",
      equations: "数学公式",
      tables: "表格",
      links: "链接及资源",
      anchors: "带定位的链接",
    }
    for (const [key, label] of Object.entries(labels)) {
      const card = node("div")
      card.append(node("small", label), node("strong", fmt(data[key])))
      el("health-metrics").append(card)
    }
    el("health-heading").textContent = data.warnings.length
      ? "建议复核 · " + data.warnings.length + " 项"
      : "构建检查通过，无待复核项"
    for (const hint of data.warnings) {
      const line = node("div", "", "review-line")
      line.append(article(hint.slug), node("span", hint.message))
      el("health-list").append(line)
    }
  }
  async function update(message = "") {
    const ticket = ++seq
    clearRows()
    if (active === "overview") {
      if (!el("board").hidden) draw()
      return
    }
    const isInbox = active === "errata"
    const out = el(isInbox ? "feedback-state" : "checked")
    out.textContent = "正在读取…"
    try {
      const res = await xhr(isInbox ? "inbox?status=" + filter.value + "&page=" + page : "health")
      if (ticket !== seq) return
      if (res.status === 401) return lock()
      if (!res.ok) throw Error()
      const data = await res.json()
      if (ticket !== seq) return
      if (isInbox) renderInbox(data, message)
      else renderHealth(data)
    } catch {
      if (ticket === seq) out.textContent = "暂时无法读取，请点击上方刷新。"
    }
  }
  for (const tab of tabs)
    tab.onclick = () => {
      select(tab.dataset.panel)
      void update()
    }
  filter.onchange = () => {
    page = 0
    void update()
  }
  el("feedback-prev").onclick = () => {
    page = Math.max(0, page - 1)
    void update()
  }
  el("feedback-next").onclick = () => {
    page++
    void update()
  }
  return {
    reset,
    refresh(pages, count) {
      catalog = pages
      pending(count)
      void update()
    },
  }
}
