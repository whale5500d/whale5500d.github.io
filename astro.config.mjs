// @ts-check

import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import remarkCjkFriendly from 'remark-cjk-friendly';

// https://astro.build/config
export default defineConfig({
	site: 'https://whale5500d.github.io',
	integrations: [mdx(), sitemap()],
	// `**함수(function)**는`처럼 조사가 붙은 강조가 깨지지 않게 한다.
	markdown: { processor: unified({ remarkPlugins: [remarkCjkFriendly] }) },
});
