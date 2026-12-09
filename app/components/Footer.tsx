import { GITHUB_URL, SITE_TITLE } from '../consts';

export function Footer() {
  return (
    <footer className="site-footer">
      &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE_TITLE}
      <div className="social-links">
        <a href={GITHUB_URL}>GitHub</a>
      </div>
    </footer>
  );
}
