# whale5500d.github.io

임경락 (Whale)의 개인 포트폴리오·이력서 사이트. React Router 사전 렌더링(SPA 모드, 빌드 때 주소별 HTML 생성)으로 만들고 GitHub Pages에 올린다. 결정은 `docs/adr/adr-0003.md`.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # ./build/client (공개용 원본 검사 → 빌드 → 사이트맵·404.html)
npm run typecheck
```

`main`에 push하면 GitHub Pages에 배포된다.
