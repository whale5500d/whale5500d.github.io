// 처음에는 기기 설정을 따르고, 누르면 고른 화면을 저장한다. 저장한 값은 root.tsx의 스크립트가 먼저 적용한다.
export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const current = root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
    };
    // 지원하는 브라우저에서는 이전 화면에서 새 화면으로 겹쳐 사라지듯 바꾼다.
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
    try {
      localStorage.setItem('theme', next);
    } catch {
      // 저장소가 막혀 있으면 이번 방문에만 적용한다.
    }
  };

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="밝은 화면과 어두운 화면 전환" title="화면 모드 전환">
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
