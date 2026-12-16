import test from "node:test"
import assert from "node:assert/strict"
import type { Root } from "hast"
import type { FullSlug } from "./path"
import { filmInfo, isCinemaFolder, isFilm, posterPath } from "./cinema"

test("scope film pages to cinema notes, excluding folder indexes", () => {
  assert(isCinemaFolder("movie/index"))
  assert(!isFilm("movie/index"))
  assert(!isFilm("teleplay/sub/index"))
  assert(!isFilm("杂记/movie/片名"))
  assert(isFilm("movie/片名"))
  assert(isFilm("teleplay/剧名"))
})

test("use public note properties and keep full search credits", () => {
  const film = filmInfo({
    slug: "teleplay/剧名" as FullSlug,
    frontmatter: {
      title: "剧名",
      aliases: ["别名"],
      genre: "剧情",
      actor: ["甲", "", "乙", "甲"],
      author: "丙",
      director: ["丁"],
      episode: 10,
      score: 9,
      datePublished: "2017-01-17",
      doubanId: 123456,
      IMDb: "tt00123",
      privateNote: "不公开",
      createTime: "不公开",
    },
  })
  assert.equal(film.score, "9.0")
  assert.equal(film.episodes, "10 集")
  assert.equal(film.year, "2017")
  assert.deepEqual(film.cast, ["甲", "乙"])
  for (const key of ["别名", "剧情", "甲", "乙", "丙", "丁"]) assert(film.keywords.includes(key))
  assert.equal(film.douban, "https://movie.douban.com/subject/123456/")
  assert.equal(film.imdb, "https://www.imdb.com/title/tt00123/")
  assert(!JSON.stringify(film).includes("不公开"))
})

test("omit missing or invalid fields without inventing values", () => {
  const film = filmInfo({
    slug: "movie/片名" as FullSlug,
    frontmatter: { title: "片名", episode: 10, score: 21, IMDb: "tt0/other", doubanId: "123?x" },
  })
  assert.deepEqual(
    [film.episodes, film.score, film.year, film.imdb, film.douban, film.synopsis],
    ["", "", "", "", "", ""],
  )
  assert.equal(filmInfo({ slug: "teleplay/剧名" as FullSlug }).episodes, "")
})

test("resolve only a standalone local poster and keep the note tree intact", () => {
  const image = {
    type: "element",
    tagName: "img",
    properties: { src: "../assets/情书.webp" },
    children: [],
  } as const
  const tree: Root = {
    type: "root",
    children: [
      { type: "element", tagName: "p", properties: {}, children: [{ ...image, children: [] }] },
    ],
  }
  const original = JSON.stringify(tree)
  assert.equal(decodeURI(posterPath(tree, "movie/情书")!), "/assets/情书.webp")
  assert.equal(JSON.stringify(tree), original)
  const para = tree.children[0]
  assert(para.type === "element")
  para.children.push({ type: "text", value: "保留说明" })
  assert.equal(posterPath(tree, "movie/情书"), undefined)
  para.children = [{ ...image, children: [], properties: { src: "https://example.com/cover.png" } }]
  assert.equal(posterPath(tree, "movie/情书"), undefined)
})
