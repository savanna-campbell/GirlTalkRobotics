import type { APIRoute } from 'astro';

// Built to /robots.txt. Everything is crawlable; the sitemap line tells search
// engines where the full page list lives (built by @astrojs/sitemap).
export const GET: APIRoute = ({ site }) => {
	const sitemap = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sitemap-index.xml`, site);
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
