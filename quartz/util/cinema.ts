import type { Root } from "hast"
import type { QuartzPluginData as Note } from "../plugins/vfile"

export const cinemaSections = {
  cinema: "全部",
  movie: "电影",
  teleplay: "剧集",
} as const

export const isCinemaFolder = (slug: string) => slug === "movie/index" || slug === "teleplay/index"
export const isFilm = (slug: string) => /^(movie|teleplay)\//.test(slug) && !slug.endsWith("/index")

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : ""
}

function list(value: unknown) {
  return [...new Set((Array.isArray(value) ? value : [value]).map(text).filter(Boolean))]
}

// Only lift a standalone, local opening image. Never consume a caption, link or gallery.
export function posterPath(tree: Root | undefined, slug: string) {
  const first = tree?.children[0]
  if (first?.type !== "element" || first.tagName !== "p" || first.children.length !== 1) return
  const image = first.children[0]
  if (image.type !== "element" || image.tagName !== "img") return
  const src = image.properties.src
  if (typeof src !== "string" || !src || /^(?:[a-z]+:|\/\/)/i.test(src)) return
  const base = "https://quartz.local"
  const url = new URL(src, base + "/" + slug)
  if (url.origin === base && !url.pathname.startsWith("//"))
    return url.pathname + url.search + url.hash
}

// Whitelist public catalogue fields. Import timestamps and arbitrary vault properties stay out.
export function filmInfo(file: Note) {
  const slug = file.slug!
  const f = file.frontmatter
  const kind = slug.startsWith("movie/") ? "movie" : "teleplay"
  const title = f?.title ?? slug.split("/").at(-1)!
  const original = text(f?.originalTitle)
  const aliases = list(f?.aliases).filter((a) => a !== title && a !== original)
  const genres = list(f?.genre)
  const countries = list(f?.country)
  const languages = list(f?.language)
  const directors = list(f?.director)
  const writers = list(f?.author)
  const cast = list(f?.actor)
  const release = text(f?.datePublished).match(/^\d{4}(?:-\d{2}-\d{2})?$/)?.[0] ?? ""
  const score = Number(text(f?.score))
  const episodes = text(f?.episode)
  const douban = text(f?.doubanId)
  const imdb = text(f?.IMDb)
  return {
    slug,
    kind,
    title,
    original,
    aliases,
    genres,
    countries,
    languages,
    directors,
    writers,
    cast,
    release,
    year: release.slice(0, 4),
    score: score > 0 && score <= 10 ? score.toFixed(1) : "",
    duration: text(f?.time),
    episodes: kind === "teleplay" && /^[1-9]\d*$/.test(episodes) ? episodes + " 集" : "",
    synopsis: text(f?.desc),
    douban: /^\d+$/.test(douban) ? "https://movie.douban.com/subject/" + douban + "/" : "",
    imdb: /^tt\d+$/.test(imdb) ? "https://www.imdb.com/title/" + imdb + "/" : "",
    keywords: [
      title,
      original,
      ...aliases,
      release,
      ...genres,
      ...countries,
      ...languages,
      ...directors,
      ...writers,
      ...cast,
    ]
      .filter(Boolean)
      .join(" "),
  } as const
}
