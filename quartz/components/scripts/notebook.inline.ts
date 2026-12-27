import { browseFilms } from "./cinema"
import { browseShelf, connectShelf } from "./bookshelf"
import { queries } from "./vocabulary"

function browseIndex(root: HTMLElement, signal: AbortSignal) {
  const input = root.querySelector("input")!
  const [subject, kind] = root.querySelectorAll("select")
  const params = new URLSearchParams(location.search)
  input.value = params.get("q") ?? ""
  subject.value = params.get("subject") ?? ""
  kind.value = params.get("kind") ?? ""
  const modulePath = "/static/katex/katex.js"
  const renderer: Promise<typeof import("katex")> = import(modulePath)
  const rows = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-kind]"), (el) => ({
    el,
    text: (
      el.textContent +
      " " +
      Array.from(el.querySelectorAll<HTMLElement>("[data-formula]"), (n) => n.dataset.formula).join(
        " ",
      )
    ).toLowerCase(),
  }))
  const pager = root.querySelector<HTMLElement>(".paging")!
  const [prev, next] = pager.querySelectorAll("button")
  let page = Math.max(1, parseInt(params.get("page") ?? "1", 10) || 1)
  function run(reset: boolean) {
    if (reset) page = 1
    const terms = queries(input.value)
    const filtered = rows.filter(
      ({ el, text }) =>
        (!kind.value || kind.value === el.dataset.kind) &&
        (!subject.value || subject.value === el.dataset.subject) &&
        terms.some((t) => text.includes(t)),
    )
    const pages = Math.ceil(filtered.length / 30)
    page = Math.min(Math.max(1, pages), page)
    const visible = new Set(filtered.slice((page - 1) * 30, page * 30))
    for (const row of rows) row.el.hidden = !visible.has(row)
    root.querySelector('[role="status"]')!.textContent = filtered.length
      ? "共 " + filtered.length + " 条"
      : "没有匹配的条目，请更换关键词或筛选条件。"
    void renderer
      .then((katex) => {
        if (signal.aborted) return
        for (const { el } of visible)
          for (const item of el.querySelectorAll<HTMLElement>("i[data-formula]:not(.rendered)")) {
            try {
              katex.render(item.dataset.formula!, item, { output: "html", strict: "ignore" })
            } catch {
              item.textContent = "⋯"
            }
            item.classList.add("rendered")
          }
      })
      .catch(() => {})
    pager.hidden = pages < 2
    prev.disabled = page === 1
    next.disabled = page >= pages
    pager.querySelector("span")!.textContent = page + " / " + pages
    const url = new URL(location.href)
    for (const [key, value] of Object.entries({
      q: input.value,
      subject: subject.value,
      kind: kind.value,
      page: page > 1 ? String(page) : "",
    })) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    if (url.href !== location.href) history.replaceState(history.state, "", url)
  }
  for (const el of [input, kind, subject]) el.addEventListener("input", () => run(true), { signal })
  for (const b of [prev, next])
    b.addEventListener(
      "click",
      () => {
        page += b === prev ? -1 : 1
        run(false)
        root.scrollIntoView()
      },
      { signal },
    )
  run(false)
}

function remember(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem("notes:" + key, value)
    return localStorage.getItem("notes:" + key)
  } catch {
    return null
  }
}

function connectReading(article: HTMLElement, tools: HTMLElement, signal: AbortSignal) {
  const action = (name: string) =>
    tools.querySelector<HTMLButtonElement>('[data-action="' + name + '"]')!
  const math = tools.querySelector<HTMLDialogElement>("#formula-sheet")!
  const contents = tools.querySelector<HTMLDialogElement>("#toc-sheet")

  const zoom = math.querySelector<HTMLElement>("#zoom-math")!
  const source = math.querySelector("textarea")!
  const settings = tools.querySelector<HTMLElement>("#type-panel")!
  const size = tools.querySelector<HTMLInputElement>("#note-size")!
  const width = tools.querySelector<HTMLInputElement>("#note-width")!
  const bar = tools.querySelector<HTMLElement>("#reading-progress")!
  const root = document.documentElement
  const key = "position:" + document.body.dataset.slug
  const previous = Number(remember(key))
  const markerKey = key + ":marker"
  const previousMarker = remember(markerKey)
  const markers = Array.from(
    article.querySelectorAll<HTMLElement>(
      "h1[id], h2[id], h3[id], .callout[id], .katex-display[id]",
    ),
  )
  let correction = 0
  let frame = 0,
    timer = 0,
    ready = false
  function applyType() {
    for (const el of [size, width]) {
      root.style.setProperty("--" + el.id, el.value + "px")
      el.nextElementSibling!.textContent = el.value + " px"
      remember(el.id, el.value)
    }
  }
  size.value = remember(size.id) ?? "18"
  width.value = remember(width.id) ?? "840"
  applyType()
  settings.addEventListener("input", applyType, { signal })
  function progress() {
    const rect = article.getBoundingClientRect()
    if (rect.bottom <= innerHeight + 1) return 1
    return Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight))
  }
  function update() {
    frame = 0
    const ratio = progress()
    bar.style.transform = "scaleX(" + ratio + ")"
  }
  function save() {
    if (!ready) return
    const ratio = progress()
    shelf?.record(ratio === 1 ? 100 : Math.floor(ratio * 100))
    const top = -article.getBoundingClientRect().top
    // Record the nearest authored block as well as progress for resized or edited notes.
    let nearest: HTMLElement | undefined
    let offset = Infinity
    for (const element of markers) {
      const rect = element.getBoundingClientRect()
      if (rect.height && Math.abs(rect.top) < Math.abs(offset)) {
        nearest = element
        offset = rect.top
      }
    }
    remember(markerKey, nearest ? JSON.stringify([nearest.id, offset, article.clientWidth]) : "")
    remember(key, String(top > 0 && ratio < 1 ? top / article.offsetHeight : 0))
  }
  function onScroll() {
    if (!frame) frame = requestAnimationFrame(update)
    clearTimeout(timer)
    timer = window.setTimeout(save, 450)
  }
  window.addEventListener("scroll", onScroll, { passive: true, signal })
  window.addEventListener("resize", onScroll, { signal })
  window.addEventListener("pagehide", save, { signal })
  // Only wide, unbreakable math atoms need a separate scroller. Keep short scripts on their baseline.
  const atoms = Array.from(
    article.querySelectorAll<HTMLElement>(".katex[data-tex]>.katex-html>.base"),
    (atom) => ({
      atom,
      parent: atom.closest<HTMLElement>("p,li,td,.callout-title-inner,div") ?? article,
    }),
  )
  let fitting = 0
  function fitMath() {
    if (signal.aborted) return
    cancelAnimationFrame(fitting)
    fitting = requestAnimationFrame(() => {
      const changes = atoms.map(
        ({ atom, parent }) => parent.clientWidth > 0 && atom.scrollWidth > parent.clientWidth - 3,
      )
      atoms.forEach(({ atom }, i) => atom.classList.toggle("wide-base", changes[i]))
    })
  }
  const measure = new ResizeObserver(fitMath)
  measure.observe(article)
  document.fonts.ready.then(fitMath)
  article.addEventListener("toggle", fitMath, { signal, capture: true })
  fitMath()
  const proofs: HTMLDetailsElement[] = []
  // Fold only ranges with both an explicit opening and an unambiguous ending.
  for (const p of article.querySelectorAll<HTMLParagraphElement>("p:has(>strong:first-child)")) {
    const start = p.firstElementChild!
    if (
      !/^(?:Proof|证明)[.。:：]?$/i.test(start.textContent!.trim()) ||
      p.firstChild !== start ||
      p.closest("details,.callout-title")
    )
      continue
    let end: Element | null = p
    while (end) {
      if (/(?:Q\.?E\.?D\.?|证毕[。.]?|∎|□)\s*$/i.test(end.textContent!)) break
      end = end.nextElementSibling
      if (
        end?.matches("h1,h2,h3,h4,h5,h6,blockquote") ||
        /^Proof\b|^证明/.test(end?.textContent?.trim() ?? "")
      ) {
        end = null
        break
      }
    }
    if (!end) continue
    const fold = document.createElement("details")
    fold.open = true
    fold.className = "note-proof"
    const summary = document.createElement("summary")
    p.before(fold)
    summary.append(start)
    fold.append(summary)
    let item: ChildNode | null = p
    while (item) {
      const next: ChildNode | null = item.nextSibling
      fold.append(item)
      if (item === end) break
      item = next
    }
    proofs.push(fold)
  }
  const proof = action("proof")
  proof.hidden = proofs.length === 0
  function updateProof() {
    proof.textContent = proofs.some((p) => p.open) ? "折叠证明" : "展开证明"
    onScroll()
  }
  for (const p of proofs) p.addEventListener("toggle", updateProof, { signal })
  const shelf = connectShelf(article, tools, signal)
  function reveal(el: Element) {
    for (let ancestor: Element | null = el; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor instanceof HTMLDetailsElement) ancestor.open = true
      if (ancestor.classList.contains("is-collapsed")) {
        ancestor.classList.remove("is-collapsed")
        const content = ancestor.querySelector<HTMLElement>(".callout-content")
        if (content) content.style.gridTemplateRows = "1fr"
      }
    }
  }
  document.addEventListener(
    "reveal-note",
    (e) => {
      if (e.target instanceof Element) reveal(e.target)
    },
    { signal },
  )
  let interacted = false
  for (const event of ["wheel", "pointerdown", "keydown", "touchstart"])
    window.addEventListener(
      event,
      () => {
        interacted = true
      },
      { signal, once: true, passive: true },
    )
  function restore() {
    if (signal.aborted) return
    if (!interacted && location.hash) {
      let el: HTMLElement | null = null
      try {
        el = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      } catch {}
      if (el) {
        reveal(el)
        el.scrollIntoView({ behavior: "instant" })
      }
    } else if (!interacted && previous > 0 && previous < 1) {
      let marker: HTMLElement | undefined
      let offset = 0
      if (previousMarker) {
        try {
          const [id, dy, width] = JSON.parse(previousMarker)
          if (Number.isFinite(dy) && width === article.clientWidth) {
            marker = markers.find((el) => el.id === id)
            offset = dy
          }
        } catch {
          /* Ignore outdated position data. */
        }
      }
      const align = () => {
        if (signal.aborted || interacted || location.hash) return
        const rect = marker?.getBoundingClientRect()
        const delta = rect?.height
          ? rect.top - offset
          : article.getBoundingClientRect().top + previous * article.offsetHeight
        window.scrollTo({ top: scrollY + delta, behavior: "instant" })
      }
      align()
      correction = window.setTimeout(align, 350)
    }
    ready = true
    onScroll()
  }
  requestAnimationFrame(() => {
    if (!signal.aborted)
      void Promise.race([
        Promise.all([
          document.fonts.ready,
          ...Array.from(article.querySelectorAll("img:not([loading=lazy])"), (img) =>
            (img as HTMLImageElement).decode().catch(() => {}),
          ),
        ]),
        new Promise((r) => setTimeout(r, 1500)),
      ]).then(restore)
  })
  update()
  let scale = 150
  function setScale(value: number) {
    scale = Math.min(400, Math.max(50, value))
    zoom.style.fontSize = scale + "%"
    action("scale").textContent = scale + "%"
  }
  const hover = document.createElement("button")
  hover.className = "math-hover"
  hover.textContent = "复制 LaTeX"
  hover.hidden = true
  document.body.append(hover)
  let target: HTMLElement | undefined
  let leave = 0
  async function copy(text: string, button: HTMLElement) {
    try {
      await navigator.clipboard.writeText(text)
      if (signal.aborted) return
      const original = button.dataset.label ?? button.textContent!
      button.dataset.label = original
      button.textContent = "已复制"
      window.setTimeout(() => (button.textContent = original), 1300)
    } catch {
      if (!math.open) window.prompt("请复制以下内容", text)
      else {
        source.value = text
        source.select()
      }
    }
  }
  function showFormula(el: HTMLElement) {
    target = el
    shelf?.showFormula(el)
    hover.hidden = true
    const copy = el.cloneNode(true) as HTMLElement
    copy.removeAttribute("id")
    copy.removeAttribute("tabindex")
    copy.removeAttribute("role")
    copy.removeAttribute("title")
    zoom.replaceChildren(copy)
    source.value = el.dataset.tex!
    action("link").hidden = !el.id
    setScale(150)
    math.showModal()
    zoom.scrollLeft = 0
  }
  hover.addEventListener(
    "click",
    () => {
      if (target) void copy(target.dataset.tex!, hover)
    },
    { signal },
  )
  hover.addEventListener("pointerenter", () => clearTimeout(leave), { signal })
  hover.addEventListener("pointerleave", () => (hover.hidden = true), { signal })
  for (const el of article.querySelectorAll<HTMLElement>("[data-tex]")) {
    if (el.closest("a")) continue
    if (el.classList.contains("katex-display")) {
      el.tabIndex = 0
      el.setAttribute("role", "button")
    }
    el.title = "查看公式与 LaTeX"
  }
  article.addEventListener(
    "pointerover",
    (e) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return
      const el = e.target.closest<HTMLElement>("[data-tex]")
      if (!el || el.closest("a") || (el === target && !hover.hidden)) return
      clearTimeout(leave)
      target = el
      const rect = el.getBoundingClientRect()
      hover.hidden = false
      hover.style.left =
        Math.max(
          4,
          Math.min(
            innerWidth - hover.offsetWidth - 12,
            el.classList.contains("katex-display") ? rect.right - hover.offsetWidth : rect.left,
          ),
        ) + "px"
      hover.style.top =
        scrollY + (rect.top < 38 ? rect.bottom : rect.top - hover.offsetHeight + 2) + "px"
    },
    { signal },
  )
  article.addEventListener(
    "pointerout",
    (e) => {
      if (!target || target.contains(e.relatedTarget as Node | null)) return
      leave = window.setTimeout(() => (hover.hidden = true), 220)
    },
    { signal },
  )
  function openMath(e: Event) {
    const el = (e.target as Element)?.closest<HTMLElement>("[data-tex]")
    if (!el || el.closest("a") || window.getSelection()?.toString()) return
    e.preventDefault()
    e.stopPropagation()
    showFormula(el)
  }
  article.addEventListener("click", openMath, { signal, capture: true })
  article.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " ") openMath(e)
    },
    { signal },
  )
  for (const heading of article.querySelectorAll<HTMLElement>(
    "blockquote.callout[id] > .callout-title, :is(h1,h2,h3,h4,h5,h6)[id]",
  )) {
    const container = heading.matches(".callout-title") ? heading.parentElement! : heading
    const button = document.createElement("button")
    button.type = "button"
    button.title = "复制此处链接"
    button.setAttribute("aria-label", button.title)
    button.className = "permalink"
    button.textContent = "#"
    button.addEventListener(
      "click",
      (event) => {
        event.stopPropagation()
        void copy(
          location.origin + location.pathname + "#" + encodeURIComponent(container.id),
          button,
        )
      },
      { signal },
    )
    heading.append(button)
  }
  tools.addEventListener(
    "click",
    (e) => {
      const el = e.target as Element
      if (el.closest("a[data-for]")) contents?.close()
      if (el instanceof HTMLDialogElement && el === e.target) {
        const rect = el.getBoundingClientRect()
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          el.close()
      }
      const b = el.closest<HTMLButtonElement>("button[data-action]")
      if (!b) return
      switch (b.dataset.action) {
        case "settings":
          settings.hidden = !settings.hidden
          b.setAttribute("aria-expanded", String(!settings.hidden))
          break
        case "reset":
          size.value = "18"
          width.value = "840"
          applyType()
          break
        case "toc":
          contents?.showModal()
          break
        case "close":
          b.closest("dialog")?.close()
          break
        case "proof": {
          const open = !proofs.some((p) => p.open)
          proofs.forEach((p) => (p.open = open))
          updateProof()
          break
        }
        case "print":
          window.print()
          break
        case "smaller":
          setScale(scale - 25)
          break
        case "larger":
          setScale(scale + 25)
          break
        case "scale":
          setScale(150)
          break
        case "copy":
          if (target) void copy(target.dataset.tex!, b)
          break
        case "link":
          if (target)
            void copy(location.origin + location.pathname + "#" + encodeURIComponent(target.id), b)
          break
      }
    },
    { signal },
  )
  const collapsed = new Set<HTMLDetailsElement>()
  function beforePrint() {
    for (const p of article.querySelectorAll<HTMLDetailsElement>("details:not([open])")) {
      collapsed.add(p)
      p.open = true
    }
    for (const eq of article.querySelectorAll<HTMLElement>(".katex-display")) {
      if (eq.scrollWidth > eq.clientWidth && eq.clientWidth)
        eq.style.fontSize = (eq.clientWidth / eq.scrollWidth) * 0.96 + "em"
    }
  }
  function afterPrint() {
    for (const p of collapsed) p.open = false
    collapsed.clear()
    for (const el of article.querySelectorAll<HTMLElement>(".katex-display"))
      el.style.removeProperty("font-size")
  }
  window.addEventListener("beforeprint", beforePrint, { signal })
  window.addEventListener("afterprint", afterPrint, { signal })
  signal.addEventListener(
    "abort",
    () => {
      save()
      clearTimeout(correction)
      clearTimeout(leave)
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      measure.disconnect()
      cancelAnimationFrame(fitting)
      hover.remove()
    },
    { once: true },
  )
}

// Only count a visible page after Quartz has finished navigating. Link previews,
// fragment changes and repeated nav events on the same page are not new views.
let lastViewed: string | undefined
function countPage() {
  const slug = document.body.dataset.slug
  if (
    !slug ||
    slug === "404" ||
    slug === "bookshelf" ||
    document.visibilityState !== "visible" ||
    slug === lastViewed ||
    navigator.webdriver ||
    !["quartz-blog-anv.pages.dev", "localhost", "127.0.0.1"].includes(location.hostname)
  )
    return
  lastViewed = slug
  void fetch("/api/stats/view", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
    keepalive: true,
    referrerPolicy: "origin",
  }).catch(() => {})
}
document.addEventListener("visibilitychange", countPage)
document.addEventListener("nav", () => {
  countPage()
  const controller = new AbortController()
  const root = document.getElementById("term-browser")
  const shelf = document.getElementById("bookshelf")
  if (shelf) browseShelf(shelf, controller.signal)
  if (root) browseIndex(root, controller.signal)
  const cinema = document.getElementById("film-browser")
  if (cinema) browseFilms(cinema, controller.signal)
  const materials = document.querySelector(".course-materials")
  if (materials) {
    for (const item of materials.querySelectorAll(".material-item")) {
      const preview = item.querySelector("dialog")!
      const trigger = item.querySelector<HTMLButtonElement>("[aria-haspopup=dialog]")!
      trigger.addEventListener("click", () => preview.showModal(), { signal: controller.signal })
      preview.addEventListener(
        "click",
        (e) => {
          if (e.target === preview) preview.close()
        },
        { signal: controller.signal },
      )
    }
  }
  const article = document.querySelector<HTMLElement>(".center > article")
  const tools = document.querySelector<HTMLElement>(".reading-tools")
  if (article && tools) connectReading(article, tools, controller.signal)
  window.addCleanup(() => controller.abort())
})
