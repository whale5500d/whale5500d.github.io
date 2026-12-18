import { Link, NavLink, useLocation } from 'react-router';
import { SITE_TITLE } from '../consts';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  // 이력서 탭은 직무(fe, be, ai)와 상관없이 켜져야 해서 NavLink의 경로 일치를 쓰지 않는다.
  const inResume = useLocation().pathname.startsWith('/resume/');

  return (
    <header className="site-header">
      <nav>
        <h2>
          <Link to="/">{SITE_TITLE}</Link>
        </h2>
        <div className="internal-links">
          <NavLink to="/" end>소개</NavLink>
          <Link to="/resume/fe" className={inResume ? 'active' : undefined} aria-current={inResume ? 'page' : undefined}>이력서</Link>
          <NavLink to="/chat">맞춤 이력서</NavLink>
          <NavLink to="/portfolio">포트폴리오</NavLink>
        </div>
        <ThemeToggle />
      </nav>
    </header>
  );
}
