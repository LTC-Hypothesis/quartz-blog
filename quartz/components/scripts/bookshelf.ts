import { connectErrata } from "./errata"

type Kind = "recent" | "note" | "later" | "term" | "formula"
export interface Saved {
  kind: Kind
  slug: string
  title: string
  anchor: string
  label: string
  detail: string
  time: number
  progress?: number
}
const labels = {
  recent: "最近阅读",
  note: "笔记收藏",
  later: "稍后再读",
  term: "定理与定义",
  formula: "公式",
}
const storageKey = (kind: Kind) => (kind === "recent" ? "notes:reading:v1" : "notes:saved:v1")
export function validEntry(item: Saved) {
  return (
    item &&
    Object.hasOwn(labels, item.kind) &&
    ["slug", "title", "anchor", "label", "detail"].every(
      (k) => typeof item[k as keyof Saved] === "string",
    ) &&
    Number.isFinite(item.time) &&
    item.time > 0 &&
    item.time < 8.64e15 &&
    item.slug.split("/").every((s) => s.length > 0 && s !== ".." && s !== ".") &&
    (item.progress === undefined ||
      (Number.isFinite(item.progress) && item.progress >= 0 && item.progress <= 100))
  )
}
export function entryUrl(item: Saved) {
  return (
    "/" +
    item.slug.split("/").map(encodeURIComponent).join("/") +
    (item.anchor ? "#" + encodeURIComponent(item.anchor) : "")
  )
}
function entries(kind: Kind): Saved[] {
  const parsed = JSON.parse(localStorage.getItem(storageKey(kind)) ?? "[]")
  if (!Array.isArray(parsed)) throw Error("Invalid reading data")
  return parsed.filter(validEntry)
}
function write(kind: Kind, items: Saved[]) {
  localStorage.setItem(storageKey(kind), JSON.stringify(items))
}
export function sameItem(a: Saved, b: Saved) {
  return a.kind === b.kind && a.slug === b.slug && a.anchor === b.anchor
}
export function withItem(items: Saved[], item: Saved, keep: boolean) {
  const others = items.filter((b) => !sameItem(item, b))
  if (keep) others.unshift(item)
  return others
}
function clearPosition(slug: string) {
  localStorage.removeItem("notes:position:" + slug)
  localStorage.removeItem("notes:position:" + slug + ":marker")
}
const storageError = "浏览器无法保存或读取书架，请检查网站存储权限及可用空间。"

const plainText = (text: string) => text.replace(/[\uE001\uE002]/g, "")
export function previewText(text: string) {
  if (text.length <= 220) return text
  let prefix = text.slice(0, 220)
  const open = prefix.lastIndexOf("\uE001")
  if (open > prefix.lastIndexOf("\uE002")) {
    const end = text.indexOf("\uE002", open)
    prefix = text.slice(0, end > 0 && end < 450 ? end + 1 : open)
  }
  return prefix + (prefix.length < text.length ? "…" : "")
}
function extractText(el: Element, markMath = false): string {
  const copy = el.cloneNode(true) as HTMLElement
  for (const button of copy.querySelectorAll("button,.callout-icon,.fold-callout-icon"))
    button.remove()
  for (const eq of copy.querySelectorAll<HTMLElement>("[data-tex]")) {
    const tex = eq.dataset.tex ?? ""
    eq.replaceWith(markMath ? "\uE001" + tex + "\uE002" : tex)
  }
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim()
}

export function connectShelf(article: HTMLElement, tools: HTMLElement, signal: AbortSignal) {
  const title = tools.dataset.noteTitle
  if (!title) return
  const slug = document.body.dataset.slug!
  const item = (kind: Kind, anchor = "", label = "", detail = ""): Saved => ({
    slug,
    title,
    kind,
    anchor,
    label,
    detail,
    time: Date.now(),
  })
  const notice = tools.querySelector<HTMLElement>(".reading-notice")!
  let timer = 0
  function tell(text: string) {
    notice.textContent = text
    notice.hidden = false
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      notice.hidden = true
    }, 2800)
  }
  const report = connectErrata(article, tools, slug, title, signal, tell, extractText)
  const actions = new Map<HTMLButtonElement, Saved>()
  let saved: Saved[] = []
  function paint(button: HTMLButtonElement, entry: Saved) {
    const active = saved.some((i) => sameItem(i, entry))
    const label =
      entry.kind === "later"
        ? active
          ? "已加入稍后再读"
          : "稍后再读"
        : active
          ? "已收藏"
          : entry.kind === "formula"
            ? "收藏公式"
            : entry.kind === "term"
              ? "收藏"
              : "收藏笔记"
    button.textContent = label
    button.setAttribute("aria-pressed", String(active))
    button.title = active ? (entry.kind === "later" ? "移出稍后再读" : "取消收藏") : label
    if (entry.kind === "term")
      button.setAttribute("aria-label", button.title + " · " + plainText(entry.label))
  }
  function sync() {
    try {
      saved = entries("note")
    } catch {
      saved = []
    }
    for (const [button, entry] of actions) paint(button, entry)
  }
  function register(button: HTMLButtonElement, entry: Saved) {
    if (!actions.has(button))
      button.addEventListener(
        "click",
        (e) => {
          e.preventDefault()
          e.stopPropagation()
          const current = actions.get(button)!
          try {
            const fresh = entries(current.kind)
            const add = !fresh.some((i) => sameItem(i, current))
            saved = withItem(fresh, { ...current, time: Date.now() }, add)
            write(current.kind, saved)
            paint(button, current)
            if (!button.closest("dialog")) tell(add ? "已加入我的书架" : "已从书架移除")
          } catch {
            sync()
            if (button.closest("dialog")) window.alert(storageError)
            else tell(storageError)
          }
        },
        { signal },
      )
    actions.set(button, entry)
    paint(button, entry)
  }
  sync()
  for (const key of ["note", "later"] as const)
    register(tools.querySelector<HTMLButtonElement>('[data-save="' + key + '"]')!, item(key))
  for (const block of article.querySelectorAll<HTMLElement>("blockquote[data-term-kind][id]")) {
    const header = block.querySelector<HTMLElement>(":scope > .callout-title")
    if (!header) continue
    const label = extractText(header, true) || block.dataset.termKind!
    const content = block.querySelector(".callout-content")
    const preview = content ? previewText(extractText(content, true)) : ""
    const button = document.createElement("button")
    button.className = "save-term"
    button.type = "button"
    register(button, item("term", block.id, label, preview))
    header.append(button)
  }
  window.addEventListener("storage", sync, { signal })
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true })
  const formula = tools.querySelector<HTMLButtonElement>('[data-save="formula"]')!
  let latest = -1
  const record = (progress?: number) => {
    if (typeof progress === "number" && progress === latest) return
    try {
      const list = entries("recent")
      const current = item("recent")
      current.progress = progress ?? list.find((i) => i.slug === slug)?.progress ?? 0
      write("recent", withItem(list, current, true).slice(0, 100))
      latest = current.progress
    } catch {
      /* Private browsing can disable storage. */
    }
  }
  record()
  return {
    record,
    showFormula(el: HTMLElement) {
      register(formula, item("formula", el.id, "公式", el.dataset.tex!))
      report.setFormula(el)
    },
  }
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = "") {
  const el = document.createElement(tag)
  el.className = cls
  el.textContent = text
  return el
}
const format = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "short", day: "numeric" })
function describe(item: Saved) {
  const [category, subject] = item.slug.split("/")
  return (
    (category === "专业笔记" && subject
      ? subject.replace(/（SUST-by-Linlin-Su）/, "").replaceAll("-", " ")
      : category) +
    " · " +
    format.format(item.time)
  )
}
function link(item: Saved, cls: string, title: string) {
  const a = make("a", cls, title)
  a.href = entryUrl(item)
  a.dataset.noPopover = "true"
  return a
}
export function browseShelf(root: HTMLElement, signal: AbortSignal) {
  let scope: Kind = "recent",
    limit = 20
  const input = root.querySelector("input")!
  const list = root.querySelector<HTMLElement>(".saved-list")!
  const resume = root.querySelector<HTMLElement>(".shelf-resume")!
  const status = root.querySelector<HTMLElement>('[role="status"]')!
  const clear = root.querySelector<HTMLButtonElement>("#forget-recent")!
  const more = root.querySelector<HTMLButtonElement>(".more-saved")!
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-scope]"))
  const empty = {
    recent: "打开一篇笔记后，就能在这里继续阅读。",
    note: "点击笔记上方的「收藏笔记」，即可保存到这里。",
    later: "点击笔记上方的「稍后再读」，把它放到阅读清单。",
    term: "在原文的定理、定义或引理标题旁点击「收藏」。",
    formula: "点击笔记中的公式，再选择「收藏公式」。",
  }
  const modulePath = "/static/katex/katex.js"
  function typeset(math: HTMLElement, tex: string) {
    math.textContent = tex
    math.setAttribute("aria-label", tex)
    void import(modulePath)
      .then((katex) => {
        if (signal.aborted || !math.isConnected) return
        katex.render(tex, math, {
          strict: "ignore",
          trust: false,
          output: "html",
          maxSize: 20,
        })
      })
      .catch(() => {
        math.textContent = tex
      })
  }
  function richText(tag: "strong" | "p", text: string) {
    const el = make(tag, "")
    text.split(/\uE001([^\uE002]*)\uE002/g).forEach((part, i) => {
      if (i % 2 === 0) el.append(part)
      else {
        const math = make("span", "")
        el.append(math)
        typeset(math, part)
      }
    })
    return el
  }
  function show() {
    const active = tabs.find((b) => b.dataset.scope === scope)!
    const query = input.value.trim().toLowerCase()
    let recent: Saved[], saved: Saved[]
    list.replaceChildren()
    resume.replaceChildren()
    resume.hidden = clear.hidden = more.hidden = true
    try {
      recent = entries("recent")
      saved = entries("note")
    } catch {
      status.textContent = storageError
      return
    }
    for (const tab of tabs) {
      tab.setAttribute("aria-pressed", String(active === tab))
      tab.querySelector("small")!.textContent = String(
        tab.dataset.scope === "recent"
          ? recent.length
          : saved.filter((i) => i.kind === tab.dataset.scope).length,
      )
    }
    const results = (scope === "recent" ? recent : saved).filter(
      (item) =>
        item.kind === scope &&
        plainText([item.label, item.title, item.detail, item.slug].join(" "))
          .toLowerCase()
          .includes(query),
    )
    if (!query && scope === "recent" && recent.length) {
      const current = recent.find((i) => i.progress && i.progress < 100)
      if (current) {
        resume.hidden = false
        const content = make("div", "")
        const meter = make("progress", "")
        meter.max = 100
        meter.value = current.progress!
        meter.setAttribute("aria-label", "阅读进度")
        content.append(
          make("small", "", "上次读到 " + current.progress + "%"),
          link(current, "", current.title),
          meter,
        )
        resume.append(content, link(current, "resume-link", "继续阅读 →"))
      }
      clear.hidden = false
    }
    status.textContent = results.length ? labels[scope] + " · " + results.length + " 条" : ""
    if (!results.length) {
      const box = make("section", "shelf-empty")
      box.append(
        make("h2", "", query ? "没有匹配的结果" : "这里还没有记录"),
        make("p", "", query ? "试试其他关键词，或切换分类。" : empty[scope]),
      )
      if (!query) {
        const a = make("a", "", "浏览全部笔记 →")
        a.href = "/archive"
        box.append(a)
      }
      list.append(box)
    }
    for (const item of results.slice(0, limit)) {
      const block = make("div", "saved-item")
      const content = link(item, "saved-target", "")
      const headline = item.kind === "term" ? item.label : item.title
      const meta = describe(item) + (item.kind === "term" ? " · " + item.title : "")
      content.append(make("small", "", meta), richText("strong", headline))
      if (item.kind === "formula") {
        const math = make("div", "saved-equation")
        content.append(math)
        typeset(math, item.detail)
      } else if (item.detail) content.append(richText("p", item.detail))
      const side = make("div", "saved-side")
      const position = recent.find((i) => i.slug === item.slug)?.progress
      if (position !== undefined && item.kind !== "formula" && item.kind !== "term")
        side.append(make("span", "", position === 100 ? "已读完" : "已读 " + position + "%"))
      const remove = make("button", "remove-saved", "移除")
      remove.type = "button"
      remove.setAttribute("aria-label", "移除 " + plainText(headline))
      remove.onclick = () => {
        try {
          write(item.kind, withItem(entries(item.kind), item, false))
          if (item.kind === "recent") clearPosition(item.slug)
          show()
        } catch {
          status.textContent = storageError
        }
      }
      side.append(remove)
      block.append(content, side)
      list.append(block)
    }
    more.hidden = results.length <= limit
  }
  for (const tab of tabs)
    tab.addEventListener(
      "click",
      () => {
        scope = tab.dataset.scope as Kind
        limit = 20
        input.value = ""
        show()
      },
      { signal },
    )
  more.addEventListener(
    "click",
    () => {
      limit += 20
      show()
    },
    { signal },
  )
  input.addEventListener(
    "input",
    () => {
      limit = 20
      show()
    },
    { signal },
  )
  clear.addEventListener(
    "click",
    () => {
      if (!window.confirm("清除本浏览器的阅读记录和阅读进度？收藏和稍后再读会保留。")) return
      try {
        for (const k of Object.keys(localStorage))
          if (k.startsWith("notes:position:")) localStorage.removeItem(k)
        localStorage.removeItem(storageKey("recent"))
        show()
      } catch {
        status.textContent = storageError
      }
    },
    { signal },
  )
  window.addEventListener(
    "storage",
    (e) => {
      if (!e.key || [storageKey("recent"), storageKey("note")].includes(e.key)) show()
    },
    { signal },
  )
  show()
}
