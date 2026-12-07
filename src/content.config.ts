import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES } from './consts';

const categorySlugs = CATEGORIES.map((c) => c.slug) as [string, ...string[]];

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			category: z.enum(categorySlugs),
			tags: z.array(z.string()).default([]),
			// Drafts render in `astro dev` but are left out of production builds.
			draft: z.boolean().default(false),
			// The newest featured post leads the homepage (otherwise the newest post).
			featured: z.boolean().default(false),
			// Marks temporary sample content; shown with a visible "Placeholder" label.
			placeholder: z.boolean().default(false),
		}),
});

const projects = defineCollection({
	// Load Markdown and MDX files in the `src/content/projects/` directory.
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			summary: z.string(),
			startDate: z.coerce.date(),
			status: z.enum(['active', 'complete', 'shelved']),
			cover: z.optional(image()),
			coverAlt: z.string().default(''),
			stack: z.array(z.string()).default([]),
			repo: z.url().optional(),
			// Blog posts that document this project, by file name without extension.
			posts: z.array(reference('blog')).default([]),
			featured: z.boolean().default(false),
			placeholder: z.boolean().default(false),
		}),
});

export const collections = { blog, projects };
