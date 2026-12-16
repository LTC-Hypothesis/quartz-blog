const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/\s+/g, "")

export function browseFilms(root: HTMLElement, signal: AbortSignal) {
  const input = root.querySelector("input")!
  const [genre, order] = root.querySelectorAll("select")
  const grid = root.querySelector<HTMLElement>(".film-grid")!
  const count = root.querySelector<HTMLElement>('[role="status"]')!
  const empty = root.querySelector<HTMLElement>(".film-empty")!
  const params = new URLSearchParams(location.search)
  input.value = params.get("q") ?? ""
  genre.value = params.get("genre") ?? ""
  order.value = params.get("sort") ?? "score"
  if (!genre.value) genre.value = ""
  if (!order.value) order.value = "score"
  const items = Array.from(grid.querySelectorAll<HTMLElement>(".film-card"), (el, position) => ({
    el,
    position,
    text: normalize(el.dataset.search!),
    genres: JSON.parse(el.dataset.genre!) as string[],
    date: el.dataset.date!,
  }))
  let sorted = "score"

  function update() {
    if (sorted !== order.value) {
      sorted = order.value
      items.sort((a, b) => {
        if (sorted === "score" || a.date === b.date) return a.position - b.position
        if (!a.date || !b.date) return a.date ? -1 : 1
        return (sorted === "new" ? -1 : 1) * a.date.localeCompare(b.date)
      })
      grid.append(...items.map((item) => item.el))
    }
    const words = input.value.trim().split(/\s+/).map(normalize)
    let n = 0
    for (const { el, text, genres } of items) {
      el.hidden =
        (genre.value !== "" && !genres.includes(genre.value)) ||
        !words.every((word) => text.includes(word))
      if (!el.hidden) n++
    }
    count.textContent = input.value.trim() || genre.value ? n + " 部匹配" : ""
    empty.hidden = n !== 0

    // Keep the same filters across tabs and browser back/forward navigation.
    const filters = new URLSearchParams()
    if (input.value.trim()) filters.set("q", input.value.trim())
    if (genre.value) filters.set("genre", genre.value)
    if (sorted !== "score") filters.set("sort", sorted)
    for (const link of root.querySelectorAll<HTMLAnchorElement>(".film-bar a"))
      link.search = filters.toString()
    const url = new URL(location.href)
    for (const key of ["q", "genre", "sort"]) url.searchParams.delete(key)
    filters.forEach((value, key) => url.searchParams.set(key, value))
    if (url.href !== location.href) history.replaceState(history.state, "", url)
  }

  input.addEventListener("input", update, { signal })
  genre.addEventListener("change", update, { signal })
  order.addEventListener("change", update, { signal })
  empty.querySelector("button")!.addEventListener(
    "click",
    () => {
      input.value = ""
      genre.value = ""
      update()
      input.focus()
    },
    { signal },
  )
  update()
}
