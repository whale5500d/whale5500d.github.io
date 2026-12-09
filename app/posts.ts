import type { ComponentType } from 'react';
import { z } from 'zod';

const frontmatter = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
});

export type Post = z.infer<typeof frontmatter> & { slug: string; Content: ComponentType };

const files = import.meta.glob<{ default: ComponentType; frontmatter: unknown }>(
  './content/blog/*.{md,mdx}',
  { eager: true },
);

// 글 frontmatter가 스키마에 맞지 않으면 빌드가 실패한다.
export const posts: Post[] = Object.entries(files)
  .map(([path, mod]) => ({
    ...frontmatter.parse(mod.frontmatter),
    slug: path.replace(/^.*\/|\.mdx?$/g, ''),
    Content: mod.default,
  }))
  .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
