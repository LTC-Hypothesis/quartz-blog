import type { QuartzComponent, QuartzComponentProps as Props } from "./types"
import { isFilm } from "../util/cinema"
import { byTitle, isNote, subjectOf } from "./Library"
// @ts-ignore
import script from "./scripts/notebook.inline"

export const ShelfNav: QuartzComponent = ({ fileData }: Props) => {
  const slug = fileData.slug!
  const home = slug === "index"
  return (
    <nav class="shelf-nav" aria-label="知识库">
      <a href="/专业笔记/">数学专题</a>
      <a href="/math-index" aria-current={slug === "math-index" ? "page" : undefined}>
        数学索引
      </a>
      <a href="/archive" aria-current={slug === "archive" ? "page" : undefined}>
        全部笔记
      </a>
      {(home || slug === "materials") && (
        <a href="/materials" aria-current={slug === "materials" ? "page" : undefined}>
          课程资料
        </a>
      )}
      {home && (
        <a class="profile" href="https://github.com/LTC-Hypothesis">
          GitHub ↗
        </a>
      )}
    </nav>
  )
}
ShelfNav.afterDOMLoaded = script

export const Neighbours: QuartzComponent = ({ allFiles, fileData }: Props) => {
  if (!isNote(fileData) || !fileData.filePath) return null
  const notes = allFiles
    .filter((f) => isNote(f) && subjectOf(f) === subjectOf(fileData))
    .sort(byTitle)
  const i = notes.findIndex((f) => f.slug === fileData.slug)
  if (i < 0) return null
  const unit = isFilm(fileData.slug!) ? "部" : "篇"
  const related = allFiles
    .filter((f) => isNote(f) && fileData.links?.some((slug) => String(slug) === f.slug))
    .slice(0, 5)
  return (
    <nav class="neighbours" aria-label="相关笔记">
      {related.length > 0 && (
        <div class="related">
          <strong>文中引用</strong>
          {related.map((f) => (
            <a href={"/" + f.slug}>{f.frontmatter!.title}</a>
          ))}
        </div>
      )}
      <div>
        {[notes[i - 1], notes[i + 1]].map((f, j) =>
          f ? (
            <a href={"/" + f.slug}>
              <small>{j ? "下一" + unit + " →" : "← 上一" + unit}</small>
              {f.frontmatter!.title}
            </a>
          ) : (
            <span />
          ),
        )}
      </div>
    </nav>
  )
}

export const ReadingTools: QuartzComponent = ({ fileData }: Props) => {
  if (!isNote(fileData) || !fileData.filePath) return null
  return (
    <div class="reading-tools">
      <div id="reading-progress" aria-hidden="true" />
      <div class="reading-bar">
        <button
          type="button"
          data-action="settings"
          aria-expanded="false"
          aria-controls="type-panel"
        >
          Aa　排版
        </button>
        <button type="button" class="readermode focus-toggle">
          <span>专注阅读</span>
          <span>退出专注</span>
        </button>
        <button type="button" data-action="proof" hidden>
          折叠证明
        </button>
        <button type="button" data-action="print" title="打印或另存为 PDF">
          导出 PDF
        </button>
        {fileData.terms?.length ? (
          <a href={"/math-index?subject=" + encodeURIComponent(subjectOf(fileData))}>数学索引 ↗</a>
        ) : null}
      </div>
      <div id="type-panel" hidden>
        <label>
          字号
          <input type="range" min="15" max="24" defaultValue="18" id="note-size" />
          <output />
        </label>
        <label>
          版心宽度
          <input type="range" min="520" max="1120" step="20" defaultValue="840" id="note-width" />
          <output />
        </label>
        <button type="button" data-action="reset">
          恢复默认
        </button>
      </div>
      <div class="reader-dock">
        <button class="readermode focus-exit" type="button">
          退出专注
        </button>
        {fileData.toc && (
          <button type="button" data-action="toc" aria-controls="toc-sheet">
            目录
          </button>
        )}
      </div>
      {fileData.toc && (
        <dialog id="toc-sheet" aria-label="章节目录">
          <div class="sheet-head">
            <strong>目录</strong>
            <button type="button" data-action="close">
              关闭
            </button>
          </div>
          <nav>
            {fileData.toc.map((t) => (
              <a
                style={{ paddingLeft: (t.depth + 1) * 0.8 + "rem" }}
                data-for={t.slug}
                href={"#" + t.slug}
              >
                {t.text}
              </a>
            ))}
          </nav>
        </dialog>
      )}
      <dialog id="formula-sheet" aria-label="公式查看器">
        <div class="sheet-head">
          <strong>公式</strong>
          <button type="button" data-action="close">
            关闭
          </button>
        </div>
        <div id="zoom-math" tabIndex={0} />
        <div class="math-actions">
          <button type="button" data-action="smaller" aria-label="缩小">
            −
          </button>
          <button type="button" data-action="scale" title="恢复大小">
            150%
          </button>
          <button type="button" data-action="larger" aria-label="放大">
            +
          </button>
          <button type="button" data-action="copy">
            复制 LaTeX
          </button>
          <button type="button" data-action="link">
            复制链接
          </button>
        </div>
        <textarea aria-label="LaTeX 源码" readOnly rows={3} />
      </dialog>
    </div>
  )
}
