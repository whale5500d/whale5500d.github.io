import { useState } from 'react';
import type { ResumeContent } from '../resume/content';
import { downloadResume, type ResumeFormat } from '../resume/download';

// 이력서 본문과 PDF·DOCX 버튼. 직무별 이력서와 맞춤 이력서가 같이 쓴다.
export function ResumeView({ resume, photo }: { resume: ResumeContent; photo?: string }) {
  const [busy, setBusy] = useState<ResumeFormat | null>(null);
  const [failed, setFailed] = useState(false);

  const download = async (format: ResumeFormat) => {
    setBusy(format);
    setFailed(false);
    try {
      await downloadResume(resume, format);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <header className="resume-head">
        {photo && <img className="photo" src={photo} alt={`${resume.name} 증명사진`} width={154} height={198} />}
        <div>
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
        </div>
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
    </>
  );
}
