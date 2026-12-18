// react-router build 뒤에 사이트맵, 404.html을 build/client에 만든다.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { SITE_URL } from '../app/consts.ts';

const out = new URL('../build/client/', import.meta.url);
const urls = [
  { loc: `${SITE_URL}/` },
  { loc: `${SITE_URL}/portfolio` },
  { loc: `${SITE_URL}/chat` },
  ...['fe', 'be', 'ai'].map((r) => ({ loc: `${SITE_URL}/resume/${r}` })),
];
writeFileSync(
  new URL('sitemap.xml', out),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u.loc}</loc></url>`).join('\n')}
</urlset>
`,
);
writeFileSync(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// 없는 주소는 GitHub Pages가 404.html을 HTTP 404로 보여 준다. SPA 대체 파일이 있으면 그것을 쓴다.
const fallback = new URL('__spa-fallback.html', out);
if (existsSync(fallback)) copyFileSync(fallback, new URL('404.html', out));
console.log(`postbuild: sitemap.xml, robots.txt${existsSync(fallback) ? ', 404.html' : ''}`);
