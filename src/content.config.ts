import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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
		}),
});

// 공개용 원본 (src/content/resume/source.yaml). 모르는 키, 중복 ID, 없는 ID 참조는 빌드 실패.
const id = z.string().regex(/^[a-z0-9-]+$/);
const text = z.string().min(1);

const entry = z.strictObject({
	id,
	name: text,
	period: text,
	role: text,
	stack: z.array(text).optional(),
	url: z.url().optional(),
	items: z.array(
		z.strictObject({
			id,
			title: text.optional(),
			bullets: z.array(z.strictObject({ id, label: text.optional(), text })).min(1),
		}),
	),
});

const selection = z.array(z.strictObject({ entry: id, items: z.array(id) }));

const role = z.strictObject({
	title: text,
	summary: text,
	highlights: z.array(z.strictObject({ id, text })),
	skills: z.strictObject({ primary: z.array(text), used: z.array(text) }),
	experience: selection,
	projects: selection,
	education: z.array(id),
});

const resume = defineCollection({
	loader: glob({ base: './src/content/resume', pattern: '*.yaml' }),
	schema: z
		.strictObject({
			profile: z.strictObject({
				name: text,
				nickname: text,
				email: z.email(),
				github: z.url(),
				blog: z.url(),
			}),
			roles: z.strictObject({ fe: role, be: role, ai: role }),
			experience: z.array(entry),
			projects: z.array(entry),
			education: z.array(z.strictObject({ id, name: text, period: text.optional() })),
		})
		.superRefine((data, ctx) => {
			const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
			const seen = new Set<string>();
			const entries = [...data.experience, ...data.projects];
			const items = entries.flatMap((e) => e.items);
			for (const { id } of [
				...Object.values(data.roles).flatMap((r) => r.highlights),
				...entries,
				...items,
				...items.flatMap((i) => i.bullets),
				...data.education,
			]) {
				if (seen.has(id)) fail(`중복 ID: ${id}`);
				seen.add(id);
			}
			for (const [name, r] of Object.entries(data.roles)) {
				for (const kind of ['experience', 'projects'] as const) {
					for (const picked of r[kind]) {
						const found = data[kind].find((e) => e.id === picked.entry);
						if (!found) fail(`roles.${name}.${kind}: 없는 항목 ${picked.entry}`);
						for (const item of picked.items) {
							if (!found?.items.some((i) => i.id === item))
								fail(`roles.${name}.${kind}: ${picked.entry}에 없는 항목 ${item}`);
						}
					}
				}
				for (const picked of r.education) {
					if (!data.education.some((e) => e.id === picked))
						fail(`roles.${name}.education: 없는 항목 ${picked}`);
				}
			}
		}),
});

export const collections = { blog, resume };
