import mdx from '@mdx-js/rollup';
import { reactRouter } from '@react-router/dev/vite';
import rehypeShiki from '@shikijs/rehype';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        // `**함수(function)**는`처럼 조사가 붙은 강조가 깨지지 않게 한다.
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkCjkFriendly],
        rehypePlugins: [[rehypeShiki, { theme: 'github-light' }]],
      }),
    },
    reactRouter(),
  ],
});
