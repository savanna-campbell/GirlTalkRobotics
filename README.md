# Girl Talk: Robotics

An independent technical publication on mathematics, robotics, control theory,
numerical methods, electronics, and engineering projects. Built with
[Astro](https://astro.build), published as static files on GitHub Pages.

## Commands

| Command             | Action                                   |
| :------------------ | :--------------------------------------- |
| `npm install`       | Install dependencies                     |
| `npm run dev`       | Start the dev server at `localhost:4321` |
| `npm run build`     | Build the site to `./dist/`              |
| `npm run preview`   | Preview the build locally                |

## Where things live

| To change…                                   | Edit                                                                  |
| :------------------------------------------- | :-------------------------------------------------------------------- |
| **Colours**                                  | `src/styles/global.css`: the four base colours at the top of `:root`; shades derive from them |
| **Font families**                            | `astro.config.mjs` → `fonts` (Google Fonts, self-hosted at build time) |
| **Type sizes, line height, reading width**   | `src/styles/global.css` → `--text-*`, `--leading-*`, `--measure`      |
| **Spacing, page width, borders**             | `src/styles/global.css` → `--space-*`, `--wide`, `--gutter`, `--rule*` |
| **Article typography** (math, code, tables)  | `src/styles/global.css` → the `.prose` section                        |
| **Site name, author, categories, social links** | `src/consts.ts`                                                    |
| **Homepage**                                 | `src/pages/index.astro`                                               |
| **Article page layout** (header, contents, pager) | `src/layouts/BlogPost.astro`                                     |
| **Header / footer**                          | `src/components/Header.astro`, `src/components/Footer.astro`          |
| **Illustrations**                            | `src/components/TechPlate.astro` (fallback thumbnails), `HeroArm.astro` (masthead arm), `Gear.astro` |
| **Frontmatter fields**                       | `src/content.config.ts`                                               |
| **Articles**                                 | `src/content/blog/*.md` or `*.mdx`                                    |
| **Projects**                                 | `src/content/projects/*.md`                                           |
| **About page**                               | `src/pages/about.astro`                                               |

## Writing an article

Add a Markdown file to `src/content/blog/`. The file name becomes the URL.

```md
---
title: 'State-space control, gently'
description: 'One or two sentences for cards, search engines, and RSS.'
pubDate: 'Dec 05 2026'
category: control-theory     # a slug from CATEGORIES in src/consts.ts
tags: ['state-space', 'lqr']
heroImage: '../../assets/my-image.jpg'   # optional; otherwise a drawn plate is used
featured: true               # optional; leads the homepage
draft: true                  # optional; visible in `npm run dev` only
---
```

Posts with three or more `##` sections get a table of contents automatically.

### Math

Math is rendered at build time by `remark-math` + `rehype-katex` (configured in
`astro.config.mjs`), using KaTeX's own fonts.

- Inline: `$\omega_n = \sqrt{k/m}$`
- Display: a `$$ … $$` block
- **Numbered**: wrap in `\begin{equation} … \end{equation}`, or use `align` for
  one number per line. Numbers count up through the whole page. Use `equation*`
  / `align*` (or `aligned`) for unnumbered versions, and `\tag{A}` for a custom label.
- Matrices: `bmatrix`, `pmatrix`, etc. Multi-line derivations: `align`.

Cross-references with `\eqref` don't work across separate `$$` blocks, so refer
to equations by number in the text ("from equation (4)").

### Code

Fenced code blocks with a language (` ```python `) are highlighted by Shiki at
build time. Change the theme in `astro.config.mjs` → `shikiConfig`.

### Figures, video, and interactive pieces (MDX)

Rename the post to `.mdx` and import components from `src/components/mdx/`:

```mdx
import { Figure, Video, Callout, StepResponse } from '../../components/mdx';

<Figure caption="Block diagram of the loop.">
  <img src="…" alt="…" />    {/* or an inline <svg> diagram */}
</Figure>

<Video youtube="VIDEO_ID" title="First power-on" />
<Callout type="warning" title="Separate the rails">…</Callout>
<StepResponse zeta={0.4} omega={2} />
```

Figures are numbered automatically. `StepResponse.astro` is a template for
interactive visualisations: plain TypeScript in a custom element, no framework.

### Placeholder content

The sample articles and projects carry `placeholder: true`, which shows a
"Placeholder" label everywhere they appear. Delete them, or replace their
content and remove the flag. `markdown-style-guide.md` is a draft typography
test page that only appears in `npm run dev`.

## Deploying to GitHub Pages

1. Push to a GitHub repository with a `main` branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`.

The workflow passes the correct site URL and base path to the build, so it
works for `username.github.io`, `username.github.io/repo-name/`, and custom
domains without editing the config.
