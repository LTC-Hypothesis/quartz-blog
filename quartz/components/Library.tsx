import { ComponentChildren } from "preact"
import type { Root } from "hast"
import { toString } from "hast-util-to-string"
import { htmlToJsx } from "../util/jsx"
import type { QuartzPluginData as Note } from "../plugins/vfile"
import type { QuartzComponentProps as Props } from "./types"
import { simplifySlug } from "../util/path"

export const isNote = (file: Note) =>
  file.slug &&
  file.slug !== "index" &&
  !file.slug.endsWith("/index") &&
  !file.slug.startsWith("tags/")
export const subjectOf = (file: Note) => {
  const [root, dir] = file.slug!.split("/")
  return root === "专业笔记" ? dir : root
}
export const byTitle = (a: Note, b: Note) =>
  a.slug!.localeCompare(b.slug!, "zh-CN", { numeric: true })
const link = (file: Note) => "/" + simplifySlug(file.slug!)
const types = [
  {
    key: "专业笔记",
    name: "数学笔记",
    href: "/专业笔记/",
    path: "M4 18h16M5 6l6 6-6 6M5 6h14v3M19 15v3",
  },
  {
    key: "读论文",
    name: "论文阅读",
    href: "/读论文/",
    path: "M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4",
  },
  {
    key: "cinema",
    name: "影视剧院",
    href: "/cinema",
    path: "M3 6h18v13H3zM3 10h18M7 6l-3 4M13 6l-3 4M19 6l-3 4M10 13l4 1.5-4 1.5z",
  },
  {
    key: "杂记",
    name: "随笔杂记",
    href: "/杂记/",
    path: "M5 15L17 3l4 4-12 12-6 2zM14 6l4 4M5 15l4 4M14 20h7",
  },
]
const category = (file: Note) =>
  /^(movie|teleplay)\//.test(file.slug!) ? "cinema" : file.slug!.split("/")[0]
const display = (name: string) =>
  (
    ({ movie: "电影", teleplay: "电视剧", 读论文: "论文阅读", 杂记: "随笔杂记" }) as Record<
      string,
      string
    >
  )[name] ?? name.replace(/（SUST-by-Linlin-Su）/, "").replaceAll("-", " ")
const date = (file: Note) => file.dates?.modified?.getTime() ?? 0
const ordered = (all: Note[]) =>
  all.filter(isNote).sort((a, b) => date(b) - date(a) || byTitle(a, b))

function Rows({ files }: { files: Note[] }) {
  return (
    <div class="note-rows">
      {files.map((f) => (
        <a class="note-row" href={link(f)}>
          <time dateTime={new Date(date(f)).toISOString()}>
            {new Date(date(f)).toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" })}
          </time>
          <span>{f.frontmatter!.title}</span>
          <small>{display(subjectOf(f))}</small>
        </a>
      ))}
    </div>
  )
}

// Deterministic sample paths share a single origin. The illustration is generated locally.
function Paths() {
  const paths = [18, 37, 62, 117, 215, 434, 550].map((seed, i) => {
    const rand = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      return seed / 4294967296
    }
    let value = 0
    const points = Array.from({ length: 221 }, () => {
      value += rand() + rand() + rand() - 1.5
      return value
    })
    const end = points.at(-1)!
    return points
      .map(
        (v, j) =>
          (j ? "L" : "M") +
          j * 2 +
          " " +
          (107 + (v - (end * j) / 220) * 5.8 + ((i - 3) * 26 * j) / 220).toFixed(1),
      )
      .join(" ")
  })
  return (
    <svg class="paths" viewBox="-12 -5 475 230" fill="none" aria-hidden="true">
      <defs>
        <pattern id="sheet" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" stroke="currentColor" stroke-width=".65" opacity=".32" />
        </pattern>
      </defs>
      <rect width="440" height="220" fill="url(#sheet)" />
      <path d="M0 4V216M0 107H450" stroke="currentColor" opacity=".38" stroke-dasharray="3 4" />
      {paths.map((d, i) => (
        <g
          stroke={["#368487", "#628dc9", "#806caf", "#4172ab", "#609f9f", "#647abb", "#4574a0"][i]}
        >
          <path
            d={d}
            opacity={i % 3 === 0 ? ".94" : ".6"}
            stroke-width={i % 3 === 0 ? "1.85" : "1.35"}
            stroke-linejoin="round"
          />
          <circle cx="440" cy={107 + (i - 3) * 26} r="2.8" fill="currentColor" />
        </g>
      ))}
      <circle cx="0" cy="107" r="4" fill="currentColor" />
    </svg>
  )
}

function Subjects({ notes, limit }: { notes: Note[]; limit?: number }) {
  const groups = new Map<string, Note[]>()
  for (const f of notes.filter((f) => category(f) === "专业笔记")) {
    const k = subjectOf(f)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(f)
  }
  return (
    <div class="subject-list">
      {[...groups]
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, limit)
        .map(([key, files]) => (
          <a
            href={files[0].slug!.split("/").length > 2 ? "/专业笔记/" + key + "/" : link(files[0])}
          >
            <span>{display(key)}</span>
            <small>{files.length}</small>
          </a>
        ))}
    </div>
  )
}

export function Home({ allFiles, tree, fileData }: Props) {
  const notes = ordered(allFiles)
  const root = tree as Root
  const first = root.children[0]
  const title =
    first?.type === "element" && first.tagName === "h1" ? toString(first) : "Stochastic.Liu"
  // Keep all introductory text and links from the vault, including future additions.
  if (first?.type === "element" && first.tagName === "h1") root.children.shift()
  const links = new Map([
    ["数学笔记", "/专业笔记/"],
    ["影视剧院", "/cinema"],
    ["读书与杂记", "/杂记/"],
  ])
  for (const node of root.children) {
    if (node.type !== "element") continue
    if (node.tagName === "ul")
      for (const li of node.children) {
        if (li.type !== "element") continue
        const href = links.get(toString(li).trim())
        if (href && !li.children.some((ch) => ch.type === "element" && ch.tagName === "a"))
          li.children = [
            { type: "element", tagName: "a", properties: { href }, children: li.children },
          ]
      }
    if (
      node.tagName === "p" &&
      node.children[0]?.type === "text" &&
      node.children[0].value === "[运营的资源站](" &&
      node.children[1]?.type === "element" &&
      node.children[1].tagName === "a" &&
      node.children[2]?.type === "text" &&
      node.children[2].value === ")"
    ) {
      node.children[0].value = "运营的资源站　"
      node.children[2].value = ""
    }
  }
  return (
    <main class="home">
      <section class="intro">
        <div>
          <div class="eyebrow">Mathematics &amp; Beyond</div>
          <h1>{title}</h1>
          <p>随机分析　·　随机控制　·　偏微分方程</p>
          <a class="atlas-link" href="/math-index">
            查阅数学索引 <span>↗</span>
          </a>
        </div>
        <Paths />
      </section>
      <nav class="shelves" aria-label="笔记分类">
        {types.map(({ key, name, href, path }) => {
          const count = notes.filter((f) => category(f) === key).length
          const card = (
            <>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-linejoin="round"
                stroke-linecap="round"
                stroke-width="1.55"
                aria-hidden="true"
              >
                <path d={path} />
              </svg>
              <span>{name}</span>
              <small>{count} 篇</small>
            </>
          )
          return count ? <a href={href}>{card}</a> : <div>{card}</div>
        })}
      </nav>
      <div class="home-columns">
        <section>
          <div class="section-name">
            <h2>最近更新</h2>
            <a href="/archive">查看全部 ↗</a>
          </div>
          <Rows files={notes.slice(0, 7)} />
        </section>
        <section>
          <div class="section-name">
            <h2>数学专题</h2>
            <a href="/专业笔记/">全部专题 ↗</a>
          </div>
          <Subjects notes={notes} limit={7} />
        </section>
      </div>
      <details class="about-site">
        <summary>网站简介与资源</summary>
        <article class="popover-hint">
          {htmlToJsx(fileData.filePath!, root) as ComponentChildren}
        </article>
      </details>
    </main>
  )
}

export function Subject({ allFiles, fileData }: Props) {
  const prefix = fileData.slug!.slice(0, -"index".length)
  const notes = allFiles.filter((f) => isNote(f) && f.slug!.startsWith(prefix)).sort(byTitle)
  const groups = new Map<string, Note[]>()
  for (const f of notes) {
    const key = f.slug!.slice(prefix.length).split("/").slice(0, -1).join("/")
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(f)
  }
  const count = notes.reduce((n, f) => n + (f.terms?.length ?? 0), 0)
  return (
    <section class="subject">
      <div class="subject-meta">
        {notes.length} 篇笔记
        {count > 0 && (
          <a
            href={
              "/math-index" +
              (prefix === "专业笔记/" ? "" : "?subject=" + encodeURIComponent(subjectOf(fileData)))
            }
          >
            {count} 条数学索引 ↗
          </a>
        )}
      </div>
      {prefix === "专业笔记/" ? (
        <Subjects notes={notes} />
      ) : (
        [...groups].map(([name, files]) => (
          <section>
            {name && (
              <h2>
                <a href={"/" + prefix + name + "/"}>{display(name)} ↗</a>
              </h2>
            )}
            <Rows files={files} />
          </section>
        ))
      )}
    </section>
  )
}

function snippet(text: string, limit: number) {
  let left = limit
  const parts: ComponentChildren[] = []
  for (const part of text.split(/(\uE001[^\uE002]*\uE002)/g)) {
    if (!part) continue
    if (left <= 0) {
      parts.push("…")
      break
    }
    if (part.startsWith("\uE001")) {
      const tex = part.slice(1, -1)
      if (tex.length > 115 && limit < 220) {
        parts.push("…")
        break
      }
      parts.push(<i data-formula={tex}>⋯</i>)
      left -= Math.min(40, tex.length)
    } else {
      const prose = part.replace(/\s+/g, " ")
      if (prose.length > left) {
        parts.push(prose.slice(0, left) + "…")
        break
      }
      parts.push(prose)
      left -= prose.length
    }
  }
  return parts
}

export function Library({ allFiles, fileData }: Props) {
  const slug = fileData.slug!
  let notes = ordered(allFiles)
  if (slug === "cinema") notes = notes.filter((n) => category(n) === "cinema")
  const math = slug === "math-index"
  const subjects = [...new Set(notes.filter((n) => n.terms?.length).map(subjectOf))].sort()
  const terms = notes.flatMap((note) => (note.terms ?? []).map((term) => ({ ...term, note })))
  return (
    <main class="library">
      <div class="eyebrow">
        {math ? "Mathematical index" : slug === "cinema" ? "Film & Television" : "Archive"}
      </div>
      <h1>{fileData.frontmatter!.title}</h1>
      {math ? (
        <section id="term-browser">
          <div class="filters">
            <input
              type="search"
              aria-label="检索数学索引"
              placeholder="输入名称、关键词或符号，如 鞅、Martingale"
            />
            <select aria-label="学科">
              <option value="">全部学科</option>
              {subjects.map((key) => (
                <option value={key}>{display(key)}</option>
              ))}
            </select>
            <select aria-label="条目类型">
              <option value="">全部类型</option>
              {[...new Set(terms.map((t) => t.kind))].map((k) => (
                <option>{k}</option>
              ))}
            </select>
          </div>
          <p role="status">{terms.length} 条</p>
          <div class="term-list">
            {terms.map((term) => (
              <a
                href={link(term.note) + "#" + term.id}
                data-kind={term.kind}
                data-subject={subjectOf(term.note)}
              >
                <b>{term.kind}</b>
                <div>
                  <strong>{snippet(term.title, 300)}</strong>
                  <span class="excerpt">{snippet(term.text, 155)}</span>
                  <small>
                    {display(subjectOf(term.note))}　/　{term.note.frontmatter!.title}
                  </small>
                </div>
              </a>
            ))}
          </div>
          <div class="paging" hidden>
            <button type="button">上一页</button>
            <span />
            <button type="button">下一页</button>
          </div>
        </section>
      ) : (
        <>
          <p>
            {notes.length} 篇
            {slug === "cinema" && (
              <span>
                　<a href="/movie/">电影</a>　<a href="/teleplay/">电视剧</a>
              </span>
            )}
          </p>
          <Rows files={notes} />
        </>
      )}
    </main>
  )
}
