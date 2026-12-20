import { renderToString } from "katex"

// Public display copy only. These short, self-contained examples illustrate the layout.
const materials = [
  {
    id: "statistics",
    course: "数理统计",
    edition: "习题解答",
    english: "Mathematical Statistics",
    description: "按题目梳理解题思路与关键推导。",
    example: "样本均值的方差",
    prompt: "设 X₁，…，Xₙ 相互独立，方差均为 σ²。求样本均值的方差。",
    label: "解题思路",
    explanation: "样本均值是样本之和的 1/n 倍。由于各项相互独立，求和时方差可以直接相加。",
    formula:
      "\\operatorname{Var}(\\bar X) = \\frac{1}{n^2}\\sum_{i=1}^{n}\\operatorname{Var}(X_i) = \\frac{\\sigma^2}{n}",
    note: "随机变量乘以常数时，方差要乘以该常数的平方。",
  },
  {
    id: "numerics",
    course: "数值分析",
    edition: "复习大纲",
    english: "Numerical Analysis",
    description: "对照常用算法的适用条件和误差界。",
    example: "二分法的误差界",
    prompt: "设函数 f 在 [a, b] 上连续，且 f(a) 与 f(b) 异号。",
    label: "方法要点",
    explanation:
      "若中点为根则停止，否则保留两端函数值异号的半个区间。经过 k 次对分后，取当前区间中点 mₖ 近似其中的根 x*。",
    formula: "|m_k-x^*| \\leq \\frac{b-a}{2^{k+1}}",
    note: "每对分一次，区间长度减半。中点的误差上界是当前区间长度的一半。",
  },
]

type Material = (typeof materials)[number]

function Diagram({ statistics }: { statistics: boolean }) {
  return (
    <svg class="book-plot" viewBox="0 0 200 112" fill="none" stroke="currentColor">
      {statistics ? (
        Array.from({ length: 10 }, (_, i) => {
          const width = 19 + i * 3.1
          const height = 89 - i * 6.4
          const d = Array.from({ length: 51 }, (_, j) => {
            const x = j * 4
            const y = 103 - height * Math.exp(-0.5 * ((x - 100) / width) ** 2)
            return (j ? "L" : "M") + x + " " + y.toFixed(1)
          }).join("")
          return <path d={d} stroke-width={i ? 0.95 : 1.7} opacity={1 - i * 0.051} />
        })
      ) : (
        <>
          <path d="M0 94L28 81L68 26L128 76L170 53L200 6" stroke-dasharray="3 3" />
          <path
            d="M0 94C17 94 20 89 28 81S49 26 68 26S105 76 128 76S160 65 170 53S189 20 200 6"
            stroke-width="1.8"
          />
          {[
            [28, 81],
            [68, 26],
            [128, 76],
            [170, 53],
          ].map(([x, y]) => (
            <g>
              <path d={"M" + x + " " + y + "V105"} opacity=".6" />
              <circle cx={x} cy={y} r="3" fill="currentColor" />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

function Sample({ item }: { item: Material }) {
  const math = renderToString(item.formula, { output: "mathml", displayMode: true })
  return (
    <dialog class="material-sample" aria-labelledby={item.id + "-title"}>
      <div class="sample-page">
        <form method="dialog">
          <span>
            {item.course} · {item.edition}
          </span>
          <button type="submit" aria-label="关闭预览" autoFocus>
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              aria-hidden="true"
            >
              <path d="M6 6L18 18M6 18L18 6" />
            </svg>
          </button>
        </form>
        <div class="sample-caption">排版示例 · 非资料原文</div>
        <h2 id={item.id + "-title"}>{item.example}</h2>
        <p>{item.prompt}</p>
        <h3>{item.label}</h3>
        <p>{item.explanation}</p>
        <div class="sample-equation" dangerouslySetInnerHTML={{ __html: math }} />
        <p class="sample-note">
          <strong>提示</strong>
          {item.note}
        </p>
      </div>
    </dialog>
  )
}

export function CourseMaterials() {
  return (
    <main class="course-materials">
      <div class="eyebrow">Course Materials</div>
      <h1>课程资料</h1>
      <p>选自我的资源站，正在按课程重新编排。</p>
      <div class="material-list">
        {materials.map((item) => (
          <section class={"material-item " + item.id} id={item.id}>
            <div class="book-stage" aria-hidden="true">
              <div class="course-book">
                <span>{item.english}</span>
                <b>{item.course}</b>
                <i>{item.edition}</i>
                <Diagram statistics={item.id === "statistics"} />
                <small>Stochastic.Liu</small>
              </div>
            </div>
            <div class="material-info">
              <div class="material-heading">
                <h2>
                  {item.course}
                  {item.edition}
                </h2>
                <span class="material-state">整理中</span>
              </div>
              <p>{item.description}</p>
              <button
                class="show-sample"
                type="button"
                aria-haspopup="dialog"
                aria-label={"查看" + item.course + item.edition + "排版示例"}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linejoin="round"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20" />
                </svg>
                查看排版示例
              </button>
            </div>
            <Sample item={item} />
          </section>
        ))}
      </div>
    </main>
  )
}
