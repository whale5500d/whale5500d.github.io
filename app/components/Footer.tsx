import { GITHUB_URL, SITE_TITLE } from '../consts';

export function Footer() {
  return (
    <footer className="site-footer">
      <span>&copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE_TITLE}</span>
      <a href={GITHUB_URL}>GitHub</a>
    </footer>
  );
}
