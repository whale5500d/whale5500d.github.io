import type { Config } from '@react-router/dev/config';

// SPA 모드(ssr: false) + 빌드 때 주소별 HTML 생성(prerender). 서버 없이 GitHub Pages에 올린다.
export default {
  ssr: false,
  prerender: ['/', '/resume/fe', '/resume/be', '/resume/ai', '/chat', '/portfolio'],
} satisfies Config;
