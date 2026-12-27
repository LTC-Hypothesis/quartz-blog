import { CourseMaterials } from "../CourseMaterials"
import { Bookshelf } from "../Bookshelf"
import { Cinema, FilmPage } from "../Cinema"
import { isFilm } from "../../util/cinema"
import { Library, Home } from "../Library"
import { ComponentChildren } from "preact"
import { htmlToJsx } from "../../util/jsx"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const Content: QuartzComponent = (props: QuartzComponentProps) => {
  const { fileData, tree } = props
  if (fileData.slug === "bookshelf") return <Bookshelf />
  if (fileData.slug === "materials") return <CourseMaterials />
  if (fileData.slug === "cinema") return <Cinema {...props} />
  if (isFilm(fileData.slug!)) return <FilmPage {...props} />
  if (["archive", "math-index"].includes(fileData.slug!)) return <Library {...props} />
  if (fileData.slug === "index") return <Home {...props} />
  const content = htmlToJsx(fileData.filePath!, tree) as ComponentChildren
  const classes: string[] = fileData.frontmatter?.cssclasses ?? []
  const classString = ["popover-hint", ...classes].join(" ")
  return <article class={classString}>{content}</article>
}

export default (() => Content) satisfies QuartzComponentConstructor
