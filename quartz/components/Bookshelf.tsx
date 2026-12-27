export const Bookshelf = () => (
  <main class="bookshelf" id="bookshelf">
    <section class="shelf-intro">
      <div>
        <h1>我的书架</h1>
        <p>阅读记录和收藏只保存在当前浏览器中。清除网站数据后，这些记录也会清除。</p>
      </div>
      <svg
        viewBox="0 0 172 84"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M5 75H167" opacity=".45" />
        <rect x="20" y="20" width="18" height="54" rx="3" />
        <path d="M20 30H38M20 34H38M20 64H38" />
        <rect x="41" y="8" width="25" height="66" rx="3" fill="currentColor" fill-opacity=".09" />
        <path d="M48 8v22l5-5 6 5V8M41 64h25" />
        <rect x="69" y="15" width="13" height="59" rx="2" />
        <path d="M69 22h13M69 62h13" />
        <g transform="rotate(-16 111 74)">
          <rect x="101" y="18" width="20" height="56" rx="3" />
          <path d="M101 25h20M101 60h20M101 66h20" />
        </g>
        <path d="M122 74h32V60h-32a7 7 0 0 0 0 14ZM120 67h27" />
      </svg>
    </section>
    <div class="shelf-resume" hidden />
    <div class="shelf-toolbar">
      <div role="group" aria-label="书架分类" class="shelf-tabs">
        {Object.entries({
          recent: "最近阅读",
          later: "稍后再读",
          note: "笔记收藏",
          term: "定理与定义",
          formula: "公式",
        }).map(([id, label]) => (
          <button type="button" data-scope={id} aria-pressed={id === "recent" ? "true" : "false"}>
            {label} <small>0</small>
          </button>
        ))}
      </div>
      <input type="search" aria-label="搜索书架" placeholder="搜索标题、内容或 LaTeX" />
    </div>
    <div class="shelf-meta">
      <span role="status" aria-live="polite" />
      <button type="button" id="forget-recent" hidden>
        清空阅读记录
      </button>
    </div>
    <div class="saved-list" />
    <button class="more-saved" type="button" hidden>
      显示更多
    </button>
    <noscript>请启用 JavaScript 查看保存在本机的书架。</noscript>
  </main>
)
