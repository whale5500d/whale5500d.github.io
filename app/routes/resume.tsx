import { NavLink } from 'react-router';
import { ResumeView } from '../components/ResumeView';
import { SITE_TITLE } from '../consts';
import { buildResume, isRoleId, ROLES, type RoleId } from '../resume/content';
import { pageMeta } from '../seo';
import type { Route } from './+types/resume';

const TAB_LABEL: Record<RoleId, string> = { fe: '프론트엔드', be: '백엔드', ai: 'AI' };

export function loader({ params }: Route.LoaderArgs) {
  if (!isRoleId(params.role)) throw new Response('Not Found', { status: 404 });
  return null;
}

export function meta({ params }: Route.MetaArgs) {
  if (!isRoleId(params.role)) return [];
  const resume = buildResume(params.role);
  return pageMeta(`${resume.title} 이력서 | ${SITE_TITLE}`, resume.summary, `/resume/${params.role}`);
}

export default function Resume({ params }: Route.ComponentProps) {
  const role = params.role as RoleId;
  const resume = buildResume(role);
  return (
    <main className="resume">
      <nav className="resume-tabs" aria-label="직무별 이력서">
        {ROLES.map((id) => (
          <NavLink key={id} to={`/resume/${id}`}>{TAB_LABEL[id]}</NavLink>
        ))}
      </nav>

      <ResumeView key={role} resume={resume} photo="/profile.jpg" />
    </main>
  );
}
