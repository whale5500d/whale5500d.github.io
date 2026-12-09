# whale5500d.github.io

임경락 (Whale)의 개인 기술 블로그. React Router 사전 렌더링(SPA 모드, 빌드 때 주소별 HTML 생성)으로 만들고 GitHub Pages에 올린다. 결정은 `docs/adr/adr-0003.md`.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # ./build/client (공개용 원본 검사 → 빌드 → RSS·사이트맵·404.html)
npm run typecheck
```

글은 `app/content/blog/*.md`에 추가한다(frontmatter: title, description, pubDate, updatedDate). 글을 추가하면 `react-router.config.ts`가 주소를 자동으로 사전 렌더링한다. `main`에 push하면 GitHub Pages에 배포된다.
