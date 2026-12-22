import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"
import { bundledThemes } from "shiki/themes"

const {
  default: { tokenColors, ...tokyoNight },
} = await bundledThemes["tokyo-night"]()
const darkCodeTheme = {
  ...tokyoNight,
  name: "tokyo-night-notes",
  settings: (tokenColors ?? tokyoNight.settings ?? []).map((token) =>
    ["#51597d", "#5a638c", "#646e9c"].includes(token.settings.foreground ?? "")
      ? { ...token, settings: { ...token.settings, foreground: "#929fc7" } }
      : token,
  ),
}

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Stochastic.Liu",
    pageTitleSuffix: " · Stochastic.Liu",
    enableSPA: true,
    enablePopovers: true,
    // First-party page counts are recorded by the notebook's navigation listener.
    analytics: null,
    locale: "zh-CN",
    // @ts-ignore
    head: [
      `<meta name="google-site-verification" content="4LkbxApWl4BDq9evfwUoBuWS0osEJXv7EUgZE9QkLAI" />`,
    ],
    baseUrl: "quartz-blog-anv.pages.dev",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Schibsted Grotesk",
        body: "Source Sans Pro",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: "#f8f9fc",
          lightgray: "#dce2ec",
          gray: "#667288",
          darkgray: "#3c485d",
          dark: "#202d43",
          secondary: "#2b517a",
          tertiary: "#514083",
          highlight: "rgba(75, 104, 162, 0.13)",
          textHighlight: "#f9dd8188",
        },
        darkMode: {
          light: "#161b26",
          lightgray: "#354156",
          gray: "#a2adc1",
          darkgray: "#d1daeb",
          dark: "#edf2fb",
          secondary: "#aac5f8",
          tertiary: "#c7b6fa",
          highlight: "rgba(139, 167, 233, 0.16)",
          textHighlight: "#b28a4480",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: true }),
      // Plugin.GitHubFlavoredMarkdown(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light-high-contrast",
          dark: darkCodeTheme,
        },
        keepBackground: false,
      }),
      Plugin.TableOfContents({ minEntries: 0 }),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Static(),
      Plugin.Assets(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
