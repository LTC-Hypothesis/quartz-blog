type SourceKind = "formula" | "proof" | "paragraph"
const names = { formula: "公式", proof: "证明", paragraph: "段落" }

export function connectErrata(
  article: HTMLElement,
  tools: HTMLElement,
  slug: string,
  title: string,
  signal: AbortSignal,
  tell: (text: string) => void,
  extract: (node: Element) => string,
) {
  const dialog = tools.querySelector<HTMLDialogElement>("#report-sheet")!
  const form = dialog.querySelector("form")!
  const text = form.querySelector("textarea")!
  const send = form.querySelector<HTMLButtonElement>('[type="submit"]')!
  const status = form.querySelector<HTMLElement>('[role="status"]')!
  const pick = tools.querySelector<HTMLButtonElement>(".report-pick")!
  const formula = tools.querySelector<HTMLButtonElement>('[data-report="formula"]')!
  let selection: { slug: string; kind: SourceKind; anchor: string; excerpt: string } | undefined
  let target: HTMLElement | undefined
  let picking = false
  function mode(start: boolean) {
    picking = start
    article.classList.toggle("choose-erratum", start)
    pick.setAttribute("aria-pressed", String(start))
    pick.textContent = start ? "取消选择" : "勘误"
    if (start) tell("点击有疑问的段落、证明标题或公式")
    else tools.querySelector<HTMLElement>(".reading-notice")!.hidden = true
  }
  function open(node: HTMLElement, kind: SourceKind) {
    mode(false)
    const excerpt = kind === "formula" ? node.dataset.tex! : extract(node)
    let anchor = node.id
    if (kind === "proof" && !anchor) {
      const parts = Array.from(
        node.querySelectorAll<HTMLElement>("p[id],.katex-display[id],li[id]"),
      )
      anchor = (parts.find((p) => p.textContent?.trim()) ?? parts[0])?.id ?? ""
    }
    if (!anchor || !excerpt) return tell("请选择具体的段落或公式。")
    const shown = excerpt.length > 2400 ? excerpt.slice(0, 2399) + "…" : excerpt
    if (selection?.anchor !== anchor || selection?.kind !== kind) form.reset()
    selection = { slug, kind, anchor, excerpt: shown }
    form.querySelector(".report-place")!.textContent = title + " · " + names[kind]
    form.querySelector(".report-excerpt")!.textContent = shown
    status.textContent = ""
    dialog.showModal()
    text.focus()
  }
  formula.addEventListener(
    "click",
    () => {
      if (!target) return
      tools.querySelector<HTMLDialogElement>("#formula-sheet")!.close()
      open(target, "formula")
    },
    { signal },
  )
  pick.addEventListener("click", () => mode(!picking), { signal })
  document.addEventListener(
    "keydown",
    (event) => {
      if (picking && event.key === "Escape") mode(false)
    },
    { signal },
  )
  article.addEventListener(
    "click",
    (event) => {
      if (!picking || !(event.target instanceof Element)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      const found = event.target.closest<HTMLElement>(
        "[data-tex],summary,p[id],tr[id],li[id],pre[id],blockquote[id],:is(h1,h2,h3,h4,h5,h6)[id]",
      )
      if (!found || !article.contains(found)) return tell("请选择正文中的段落或公式。")
      if (found.matches("summary") && found.closest("details.note-proof"))
        open(found.parentElement!, "proof")
      else open(found, found.hasAttribute("data-tex") ? "formula" : "paragraph")
    },
    { signal, capture: true },
  )
  for (const summary of article.querySelectorAll<HTMLElement>("details.note-proof > summary")) {
    const b = document.createElement("button")
    b.type = "button"
    b.className = "proof-report"
    b.textContent = "勘误"
    b.setAttribute("aria-label", "反馈此处证明")
    b.addEventListener(
      "click",
      (e) => {
        e.preventDefault()
        e.stopPropagation()
        open(summary.parentElement!, "proof")
      },
      { signal },
    )
    summary.append(b)
  }
  form.addEventListener(
    "submit",
    async (e) => {
      e.preventDefault()
      if (send.disabled || !selection) return
      const message = text.value.trim()
      if (!message) {
        status.textContent = "请先填写问题说明。"
        text.focus()
        return
      }
      send.disabled = true
      text.readOnly = true
      status.textContent = "正在提交…"
      const submitted = selection
      try {
        const res = await fetch("/api/stats/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          redirect: "error",
          referrerPolicy: "origin",
          body: JSON.stringify({ ...submitted, message }),
          signal,
        })
        if (signal.aborted) return
        if (res.status === 429) {
          status.textContent = "提交较频繁，请稍后再试。"
          return
        }
        if (res.status === 400) {
          status.textContent = "请刷新页面确认原文位置后重试。"
          return
        }
        if (res.status !== 204) throw Error()
        if (selection === submitted) {
          dialog.close()
          form.reset()
          selection = undefined
          tell("勘误已发送，感谢你的反馈。")
        }
      } catch {
        if (!signal.aborted) status.textContent = "未能确认提交，请检查网络后重试。"
      } finally {
        send.disabled = false
        text.readOnly = false
      }
    },
    { signal },
  )
  return {
    setFormula(el: HTMLElement) {
      target = el
    },
  }
}
