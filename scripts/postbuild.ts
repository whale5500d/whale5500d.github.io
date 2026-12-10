// react-router build 뒤에 RSS, 사이트맵, 404.html을 build/client에 만든다.
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../app/consts.ts';

const out = new URL('../build/client/', import.meta.url);
const blogDir = new URL('../app/content/blog/', import.meta.url);
const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const posts = readdirSync(blogDir)
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => {
    const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(new URL(f, blogDir), 'utf8'));
    if (!fm) throw new Error(`${f}: frontmatter 없음`);
    const data = parse(fm[1]);
    return {
      url: `${SITE_URL}/blog/${f.replace(/\.mdx?$/, '')}`,
      title: String(data.title),
      description: String(data.description),
      pubDate: new Date(data.pubDate),
      updatedDate: data.updatedDate ? new Date(data.updatedDate) : undefined,
    };
  })
  .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${escape(SITE_TITLE)}</title>
<link>${SITE_URL}/</link>
<description>${escape(SITE_DESCRIPTION)}</description>
${posts
  .map(
    (p) => `<item><title>${escape(p.title)}</title><link>${p.url}</link><guid>${p.url}</guid><description>${escape(p.description)}</description><pubDate>${p.pubDate.toUTCString()}</pubDate></item>`,
  )
  .join('\n')}
</channel></rss>
`;
writeFileSync(new URL('rss.xml', out), rss);

const urls = [
  { loc: `${SITE_URL}/` },
  { loc: `${SITE_URL}/blog` },
  { loc: `${SITE_URL}/chat` },
  ...['fe', 'be', 'ai'].map((r) => ({ loc: `${SITE_URL}/resume/${r}` })),
  ...posts.map((p) => ({ loc: p.url, lastmod: (p.updatedDate ?? p.pubDate).toISOString() })),
];
writeFileSync(
  new URL('sitemap.xml', out),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u.loc}</loc>${'lastmod' in u ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`,
);
writeFileSync(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// 없는 주소는 GitHub Pages가 404.html을 HTTP 404로 보여 준다. SPA 대체 파일이 있으면 그것을 쓴다.
const fallback = new URL('__spa-fallback.html', out);
if (existsSync(fallback)) copyFileSync(fallback, new URL('404.html', out));
console.log(`postbuild: 글 ${posts.length}개, rss.xml, sitemap.xml, robots.txt${existsSync(fallback) ? ', 404.html' : ''}`);
