import { useState } from 'react';
import { NavLink } from 'react-router';
import { SITE_TITLE } from '../consts';
import { buildResume, isRoleId, ROLES, type RoleId } from '../resume/content';
import { downloadResume, type ResumeFormat } from '../resume/download';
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
  const [busy, setBusy] = useState<ResumeFormat | null>(null);
  const [failed, setFailed] = useState(false);

  const download = async (format: ResumeFormat) => {
    setBusy(format);
    setFailed(false);
    try {
      await downloadResume(role, format);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="resume">
      <nav className="resume-tabs" aria-label="직무별 이력서">
        {ROLES.map((id) => (
          <NavLink key={id} to={`/resume/${id}`}>{TAB_LABEL[id]}</NavLink>
        ))}
      </nav>

      <header>
        <p className="name">{resume.name}</p>
        <h1>{resume.title}</h1>
        <p>{resume.summary}</p>
        <ul className="contacts">
          {resume.contacts.map((c) => (
            <li key={c.label}>{c.label} <a href={c.href}>{c.value}</a></li>
          ))}
        </ul>
        <div className="downloads">
          {(['pdf', 'docx'] as const).map((format) => (
            <button key={format} type="button" disabled={busy !== null} onClick={() => download(format)}>
              {busy === format ? '만드는 중…' : `${format.toUpperCase()} 다운로드`}
            </button>
          ))}
        </div>
        {failed && <p role="alert" className="error">파일을 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>}
      </header>

      <section>
        <h2>핵심 성과</h2>
        <ul>
          {resume.highlights.map((text) => <li key={text}>{text}</li>)}
        </ul>
      </section>

      <section>
        <h2>기술</h2>
        <p><strong>주력</strong></p>
        <ul className="skills">
          {resume.skills.primary.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <p><strong>사용 경험</strong></p>
        <ul className="skills used">
          {resume.skills.used.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </section>

      {resume.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.entries.map((entry) => (
            <article key={entry.title}>
              <h3>
                {entry.title}
                {entry.period && <span className="period">{entry.period}</span>}
              </h3>
              {entry.role && <p className="role">{entry.role}</p>}
              {entry.stack && <p className="role">기술: {entry.stack.join(', ')}</p>}
              {entry.url && <p className="role"><a href={entry.url}>{entry.url}</a></p>}
              {entry.items.map((item, i) => (
                <div key={item.title ?? i}>
                  {item.title && <h4>{item.title}</h4>}
                  <ul>
                    {item.bullets.map((b) => (
                      <li key={b.text}>{b.label && <strong>{b.label}: </strong>}{b.text}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </article>
          ))}
        </section>
      ))}
    </main>
  );
}
