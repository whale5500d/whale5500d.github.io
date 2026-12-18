import { Link, NavLink } from 'react-router';
import { SITE_TITLE } from '../consts';
import { ThemeToggle } from './ThemeToggle';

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
          <NavLink to="/portfolio">포트폴리오</NavLink>
        </div>
        <ThemeToggle />
      </nav>
    </header>
  );
}
