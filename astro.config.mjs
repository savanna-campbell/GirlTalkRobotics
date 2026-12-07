// @ts-check

import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

// On GitHub Pages, the deploy workflow passes the site origin and base path
// (e.g. "/my-repo") from `actions/configure-pages`. Locally these fall back to
// a root deployment. Set them by hand if you deploy somewhere else.
// The Pages origin comes back as http:// while "Enforce HTTPS" is off; the site is served
// over https either way, and http:// URLs break the giscus theme (mixed content), so
// upgrade it. Localhost is left alone.
const site = (process.env.SITE_URL ?? 'https://girltalkrobotics.blog').replace(
	/^http:\/\/(?!localhost|127\.0\.0\.1)/,
	'https://',
);
const base = process.env.BASE_PATH || '/';

// https://astro.build/config
export default defineConfig({
	site,
	base,
	trailingSlash: 'always',
	integrations: [
    mdx({
        processor: unified({
            remarkPlugins: [remarkMath],
            rehypePlugins: [
                [rehypeKatex, { strict: 'ignore', trust: false }]
            ],
        }),
    }),
    sitemap(),
	],
	markdown: {
		// Markdown and MDX share this pipeline: `$…$` and `$$…$$` are parsed by
		// remark-math and typeset by KaTeX at build time (no math JS in the browser).
		processor: unified({
			remarkPlugins: [remarkMath],
			rehypePlugins: [[rehypeKatex, { strict: 'ignore', trust: false }]],
		}),
		shikiConfig: {
			theme: 'rose-pine',
		},
	},
	// Fonts are downloaded at build time and self-hosted with the site.
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Bodoni Moda',
			cssVariable: '--font-display',
			weights: ['400 900'],
			styles: ['normal', 'italic'],
			fallbacks: ['Didot', 'Georgia', 'serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'Source Serif 4',
			cssVariable: '--font-body',
			weights: ['400 700'],
			styles: ['normal', 'italic'],
			fallbacks: ['Georgia', 'serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'IBM Plex Mono',
			cssVariable: '--font-mono',
			weights: ['400', '500', '600'],
			styles: ['normal'],
			fallbacks: ['ui-monospace', 'monospace'],
		},
	],
});
