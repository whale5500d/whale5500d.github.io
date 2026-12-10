import { readdirSync } from 'node:fs';
import type { Config } from '@react-router/dev/config';

const slugs = readdirSync('app/content/blog')
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => f.replace(/\.mdx?$/, ''));

// SPA 모드(ssr: false) + 빌드 때 주소별 HTML 생성(prerender). 서버 없이 GitHub Pages에 올린다.
export default {
  ssr: false,
  prerender: ['/', '/blog', '/resume/fe', '/resume/be', '/resume/ai', '/chat', ...slugs.map((s) => `/blog/${s}`)],
} satisfies Config;
