import { FilePath, QUARTZ, joinSegments } from "../../util/path"
import { QuartzEmitterPlugin } from "../types"
import fs from "fs"
import { glob } from "../../util/glob"
import { dirname } from "path"

export const Static: QuartzEmitterPlugin = () => ({
  name: "Static",
  async *emit({ argv, cfg }) {
    const staticPath = joinSegments(QUARTZ, "static")
    const fps = await glob("**", staticPath, cfg.configuration.ignorePatterns)
    const outputStaticPath = joinSegments(argv.output, "static")
    await fs.promises.mkdir(outputStaticPath, { recursive: true })
    // Ship the same KaTeX CSS and fonts as the server renderer, including its license.
    const math = joinSegments(outputStaticPath, "katex")
    const dist = "node_modules/katex/dist"
    await fs.promises.mkdir(math, { recursive: true })
    for (const [from, to] of [
      ["katex.min.css", "katex.min.css"],
      ["katex.mjs", "katex.js"],
      ["contrib/copy-tex.min.js", "copy-tex.min.js"],
      ["../LICENSE", "LICENSE"],
    ]) {
      const dest = joinSegments(math, to) as FilePath
      await fs.promises.copyFile(joinSegments(dist, from), dest)
      yield dest
    }
    await fs.promises.cp(joinSegments(dist, "fonts"), joinSegments(math, "fonts"), {
      recursive: true,
    })
    for (const fp of fps) {
      const src = joinSegments(staticPath, fp) as FilePath
      const dest = joinSegments(outputStaticPath, fp) as FilePath
      await fs.promises.mkdir(dirname(dest), { recursive: true })
      await fs.promises.copyFile(src, dest)
      yield dest
    }
  },
  async *partialEmit() {},
})
