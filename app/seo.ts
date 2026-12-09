import { SITE_URL } from './consts';

// <head> 메타. canonical과 Open Graph 주소는 사이트 주소 + 경로.
export function pageMeta(title: string, description: string, path: string) {
  const url = new URL(path, SITE_URL).href;
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: url },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { name: 'twitter:card', content: 'summary' },
  ];
}
