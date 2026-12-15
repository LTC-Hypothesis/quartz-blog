document.addEventListener("nav", () => {
  const ctrl = new AbortController()
  const { signal } = ctrl
  for (const toc of document.querySelectorAll(".toc")) {
    const button = toc.querySelector<HTMLButtonElement>(".toc-header")
    const list = toc.querySelector(".toc-content")
    if (!button || !list) continue
    button.addEventListener(
      "click",
      () => {
        const collapsed = button.classList.toggle("collapsed")
        button.setAttribute("aria-expanded", String(!collapsed))
        list.classList.toggle("collapsed", collapsed)
      },
      { signal },
    )
  }
  const items = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-for]"))
    .map((a) => ({ a, h: document.getElementById(a.dataset.for!) }))
    .filter((i) => i.h)
  if (!items.length) {
    window.addCleanup(() => ctrl.abort())
    return
  }
  let scheduled = 0
  let previous = ""
  function update() {
    scheduled = 0
    let active = items[0].h!
    for (const { h } of items) {
      const rect = h!.getBoundingClientRect()
      if (
        h!.getClientRects().length &&
        rect.top <= Math.max(128, Math.min(160, innerHeight * 0.22))
      )
        active = h!
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
      active = items.at(-1)!.h!
    if (active.id === previous) return
    previous = active.id
    for (const { a, h } of items) {
      const selected = h === active
      a.classList.toggle("in-view", selected)
      if (!selected) {
        a.removeAttribute("aria-current")
        continue
      }
      a.setAttribute("aria-current", "location")
      const ul = a.closest<HTMLElement>(".toc-content")
      if (ul && ul.clientHeight > 0) {
        const delta = a.getBoundingClientRect().top - ul.getBoundingClientRect().top
        if (delta < 0 || delta + a.clientHeight > ul.clientHeight)
          ul.scrollTop += delta - ul.clientHeight / 3
      }
    }
  }
  function schedule() {
    if (!scheduled) scheduled = requestAnimationFrame(update)
  }
  window.addEventListener("scroll", schedule, { passive: true, signal })
  window.addEventListener("resize", schedule, { signal })
  schedule()
  window.addCleanup(() => {
    ctrl.abort()
    cancelAnimationFrame(scheduled)
  })
})
