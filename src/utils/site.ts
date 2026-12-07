import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from '../consts';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix an internal path with the configured base (needed for GitHub project pages). */
export function withBase(path: string) {
	return BASE + (path.startsWith('/') ? path : `/${path}`);
}

export function slugify(text: string) {
	return text
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export const postUrl = (post: CollectionEntry<'blog'>) => withBase(`/blog/${post.id}/`);
export const projectUrl = (project: CollectionEntry<'projects'>) => withBase(`/projects/${project.id}/`);
export const categoryUrl = (slug: string) => withBase(`/blog/category/${slug}/`);
export const tagUrl = (tag: string) => withBase(`/blog/tags/${slugify(tag)}/`);

export function categoryLabel(slug: string) {
	return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

/** Published posts, newest first. Drafts are included only during `astro dev`. */
export async function getPosts() {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Projects, newest first, with featured projects ahead of the rest. */
export async function getProjects() {
	const projects = await getCollection('projects');
	return projects.sort(
		(a, b) =>
			Number(b.data.featured) - Number(a.data.featured) ||
			b.data.startDate.valueOf() - a.data.startDate.valueOf(),
	);
}

/** Every tag in use, with its post count, most-used first. */
export function collectTags(posts: CollectionEntry<'blog'>[]) {
	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
