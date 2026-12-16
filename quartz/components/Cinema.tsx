import type { ComponentChildren } from "preact"
import type { Root } from "hast"
import type { QuartzComponentProps as Props } from "./types"
import { cinemaSections, filmInfo, isFilm, posterPath } from "../util/cinema"
import { htmlToJsx } from "../util/jsx"

type Section = keyof typeof cinemaSections
type Film = ReturnType<typeof filmInfo>

function Rating({ score }: { score: string }) {
  if (!score) return null
  return (
    <span class="film-rating" aria-label={"豆瓣评分 " + score} title="豆瓣评分（笔记录入时）">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1.4 15.2 8l7.3 1-5.3 5.2 1.3 7.3-6.5-3.4-6.5 3.4 1.3-7.3L1.5 9l7.3-1z" />
      </svg>
      {score}
    </span>
  )
}

function FilmCard({ film, lazy }: { film: Film & { poster?: string }; lazy: boolean }) {
  const { title, slug, poster, score, countries, year, genres } = film
  return (
    <a
      class="film-card"
      href={"/" + slug}
      data-search={film.keywords}
      data-genre={JSON.stringify(genres)}
      data-date={film.release}
    >
      <span class="film-cover">
        {poster ? (
          <img loading={lazy ? "lazy" : "eager"} decoding="async" src={poster} alt="" />
        ) : (
          <b>{title}</b>
        )}
        <span>{cinemaSections[film.kind]}</span>
      </span>
      <span class="film-name">
        <strong>{title}</strong>
        <Rating score={score} />
      </span>
      <small>
        {[year, countries[0], genres.slice(0, 2).join(" / ")].filter(Boolean).join(" · ")}
      </small>
    </a>
  )
}

export function Cinema({ allFiles, fileData, tree }: Props) {
  const section = fileData.slug!.split("/")[0] as Section
  const collection = allFiles
    .filter((file) => file.slug && isFilm(file.slug))
    .map((file) => ({
      ...filmInfo(file),
      poster: posterPath(file.htmlAst, file.slug!),
    }))
  const entries = collection
    .filter((f) => section === "cinema" || f.kind === section)
    .sort(
      (a, b) =>
        Number(b.score) - Number(a.score) ||
        b.release.localeCompare(a.release) ||
        a.title.localeCompare(b.title, "zh-CN"),
    )
  const genres = [...new Set(collection.flatMap((f) => f.genres))].sort((a, b) =>
    a.localeCompare(b, "zh-CN"),
  )
  return (
    <main class="cinema" id="film-browser">
      <div class="film-head">
        <div>
          <div class="eyebrow">Film &amp; Television</div>
          <h1>影视剧院</h1>
        </div>
        <div class="film-filters">
          <label>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input type="search" aria-label="搜索影视剧院" placeholder="片名、别名、导演或演员" />
          </label>
          <select aria-label="影视类型" name="genre">
            <option value="">全部类型</option>
            {genres.map((genre) => (
              <option>{genre}</option>
            ))}
          </select>
          <select aria-label="排列顺序" name="sort">
            <option value="score">评分从高到低</option>
            <option value="new">上映从新到旧</option>
            <option value="old">上映从旧到新</option>
          </select>
        </div>
      </div>
      {fileData.filePath && (tree as Root).children.length > 0 && (
        <article>{htmlToJsx(fileData.filePath, tree) as ComponentChildren}</article>
      )}
      <div class="film-bar">
        <nav aria-label="影视分类">
          {(Object.keys(cinemaSections) as Section[]).map((key) => {
            const count =
              key === "cinema" ? collection.length : collection.filter((f) => f.kind === key).length
            if (!count && key !== section && key !== "cinema") return null
            return (
              <a
                href={key === "cinema" ? "/cinema" : "/" + key + "/"}
                aria-current={section === key ? "page" : undefined}
              >
                {cinemaSections[key]} <small>{count}</small>
              </a>
            )
          })}
        </nav>
        <span role="status" aria-live="polite" />
        <small>豆瓣评分为收录时数据</small>
      </div>
      <div class="film-grid">
        {entries.map((film, i) => (
          <FilmCard film={film} lazy={i >= 5} />
        ))}
      </div>
      <div class="film-empty" hidden={entries.length > 0}>
        <p>没有找到匹配的作品</p>
        <button type="button">清空筛选</button>
      </div>
    </main>
  )
}

function People({ label, names, limit = 5 }: { label: string; names: string[]; limit?: number }) {
  if (!names.length) return null
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {names.slice(0, limit).join(" / ")}
        {names.length > limit && (
          <details>
            <summary>
              <span>展开其余 {names.length - limit} 位</span>
              <span>收起</span>
            </summary>
            {names.slice(limit).join(" / ")}
          </details>
        )}
      </dd>
    </div>
  )
}

export function FilmPage({ fileData, tree }: Props) {
  const root = tree as Root
  const film = filmInfo(fileData)
  const poster = posterPath(root, film.slug)
  const movie = film.kind === "movie"
  const duration = film.duration && (movie ? "" : "单集 ") + film.duration
  const extra = [
    film.countries.join(" / "),
    film.languages.join(" / "),
    film.episodes,
    duration,
  ].filter(Boolean)
  // Reuse the poster once and render the rest of the note verbatim, including its anchor IDs.
  const body = poster ? { ...root, children: root.children.slice(1) } : root
  return (
    <main class="cinema film-page">
      <nav aria-label="影视导航">
        <a href="/cinema">← 影视剧院</a>
        <span>/</span>
        <a href={"/" + film.kind + "/"}>{cinemaSections[film.kind]}</a>
      </nav>
      <div class={"film-profile" + (poster ? "" : " no-poster")}>
        {poster && <img class="film-poster" src={poster} alt={film.title + "海报"} />}
        <div class="film-heading popover-hint">
          <div>
            <h1>{film.title}</h1>
            {film.original && film.original !== film.title && <p>{film.original}</p>}
          </div>
          {film.score && (
            <div class="film-score">
              <Rating score={film.score} />
              <small>豆瓣评分 · 录入时</small>
            </div>
          )}
        </div>
        <div class="film-facts popover-hint">
          <div class="film-specs">
            {film.release && (
              <time dateTime={film.release}>
                {film.release} {movie ? "上映" : "首播"}
              </time>
            )}
            {extra.map((value) => (
              <span>{value}</span>
            ))}
          </div>
          {film.genres.length > 0 && (
            <div class="film-genres">
              {film.genres.map((genre) => (
                <a href={"/cinema?genre=" + encodeURIComponent(genre)}>{genre}</a>
              ))}
            </div>
          )}
          <dl>
            <People label="导演" names={film.directors} />
            <People label="编剧" names={film.writers} />
            <People label="主演" names={film.cast} />
            {film.aliases.length > 0 && (
              <div>
                <dt>又名</dt>
                <dd>{film.aliases.join(" / ")}</dd>
              </div>
            )}
          </dl>
          {(film.douban || film.imdb) && (
            <div class="film-links">
              {film.douban && (
                <a href={film.douban} target="_blank" rel="noopener noreferrer">
                  豆瓣 ↗
                </a>
              )}
              {film.imdb && (
                <a href={film.imdb} target="_blank" rel="noopener noreferrer">
                  IMDb ↗
                </a>
              )}
            </div>
          )}
        </div>
        {film.synopsis && (
          <section class="film-synopsis popover-hint">
            <h2>剧情简介</h2>
            <p>{film.synopsis}</p>
          </section>
        )}
      </div>
      <article
        class={["film-notes", "popover-hint", ...(fileData.frontmatter?.cssclasses ?? [])].join(
          " ",
        )}
      >
        {htmlToJsx(fileData.filePath!, body) as ComponentChildren}
      </article>
    </main>
  )
}
