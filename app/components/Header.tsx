import { Link, NavLink } from 'react-router';
import { GITHUB_URL, SITE_TITLE } from '../consts';

export function Header() {
  return (
    <header className="site-header">
      <nav>
        <h2>
          <Link to="/">{SITE_TITLE}</Link>
        </h2>
        <div className="internal-links">
          <NavLink to="/" end>소개</NavLink>
          <NavLink to="/resume/fe">이력서</NavLink>
          <NavLink to="/chat">맞춤 이력서</NavLink>
          <NavLink to="/blog">글</NavLink>
        </div>
        <div className="social-links">
          <a href={GITHUB_URL}>GitHub</a>
        </div>
      </nav>
    </header>
  );
}
