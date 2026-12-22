import type { APIRoute, GetStaticPaths } from 'astro';
import type { CollectionEntry } from 'astro:content';
import sharp from 'sharp';
import { categoryLabel, getPosts } from '../../utils/site';

// One 1200×630 social preview card per article, drawn at build time in the
// site palette (same look as src/assets/og-default.png). Built to
// /og/<post-id>.png and used as og:image / twitter:image on the article page.
// A post with a `heroImage` uses that image instead (see BlogPost.astro).

const CREAM = '#FFF8EE';
const CHERRY = '#C1121F';
const BLUSH = '#F4A7B9';
const INK = '#241818';
const SERIF = "'DejaVu Serif', Georgia, 'Times New Roman', serif";
const MONO = "'DejaVu Sans Mono', 'IBM Plex Mono', monospace";

export const getStaticPaths = (async () => {
	const posts = await getPosts();
	return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

const escape = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Greedy word wrap by character count, capped at `maxLines` (last line gets an ellipsis). */
function wrap(text: string, maxChars: number, maxLines: number) {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(/\s+/)) {
		const next = line ? `${line} ${word}` : word;
		if (next.length > maxChars && line) {
			lines.push(line);
			line = word;
		} else {
			line = next;
		}
	}
	if (line) lines.push(line);
	if (lines.length > maxLines) {
		const kept = lines.slice(0, maxLines);
		kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, '') + '…';
		return kept;
	}
	return lines;
}

function card(post: CollectionEntry<'blog'>) {
	const { title, pubDate, category } = post.data;
	// Bigger type for short titles; DejaVu Serif Bold averages ~0.6em per character.
	const size = title.length <= 32 ? 88 : title.length <= 60 ? 72 : 60;
	const lines = wrap(title, Math.floor(1000 / (size * 0.6)), 3);
	const lineHeight = size * 1.12;
	const blockTop = 300 - ((lines.length - 1) * lineHeight) / 2;
	const date = pubDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
	const footer = `${categoryLabel(category)} · ${date}`.toUpperCase();

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
	<defs>
		<pattern id="minor" width="12" height="12" patternUnits="userSpaceOnUse">
			<path d="M12 0H0V12" fill="none" stroke="${CHERRY}" stroke-opacity="0.07" stroke-width="1"/>
		</pattern>
		<pattern id="major" width="60" height="60" patternUnits="userSpaceOnUse">
			<path d="M60 0H0V60" fill="none" stroke="${CHERRY}" stroke-opacity="0.14" stroke-width="1"/>
		</pattern>
	</defs>
	<rect width="1200" height="630" fill="${CREAM}"/>
	<rect width="1200" height="560" fill="url(#minor)"/>
	<rect width="1200" height="560" fill="url(#major)"/>
	<text x="80" y="104" font-family="${SERIF}" font-size="40" font-weight="700" font-style="italic" fill="${CHERRY}">Girl Talk: <tspan fill="${INK}" font-style="normal">Robotics</tspan></text>
	<g transform="translate(1010 46) scale(3.4)" fill="none">
		<path d="M20 34 L6.5 20.5 A7.6 7.6 0 0 1 20 10 A7.6 7.6 0 0 1 33.5 20.5 Z" fill="${CHERRY}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
		<circle cx="20" cy="20" r="4.2" fill="${CREAM}" stroke="${INK}" stroke-width="2"/>
	</g>
	<text font-family="${SERIF}" font-size="${size}" font-weight="700" fill="${INK}">
		${lines.map((l, i) => `<tspan x="80" y="${(blockTop + i * lineHeight + size * 0.35).toFixed(1)}">${escape(l)}</tspan>`).join('\n\t\t')}
	</text>
	<rect y="560" width="1200" height="70" fill="${INK}"/>
	<text x="80" y="604" font-family="${MONO}" font-size="24" letter-spacing="3" fill="${BLUSH}">${escape(footer)}</text>
</svg>`;
}

export const GET: APIRoute = async ({ props }) => {
	const png = await sharp(Buffer.from(card(props.post as CollectionEntry<'blog'>))).png().toBuffer();
	return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
