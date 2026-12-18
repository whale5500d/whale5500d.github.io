import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { EMAIL, GITHUB_URL, OLD_BLOG_URL, SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { entry } from '../entry';
import { pageMeta } from '../seo';

const experiences = [
  {
    area: 'AI',
    text: '규칙 기반 장소 선정을 Semantic ID 생성 모델로 교체했습니다. Recall@10 13.8% (규칙 2.5%, 인기순 5.9%, 여행로그 기반 평가)',
  },
  {
    area: '프런트엔드',
    text: '반복되던 오더북 렌더링 오류를 컨테이너 높이 연동(ResizeObserver) 구조로 재설계했습니다. 이후 추가 수정 커밋이 없었습니다.',
  },
  {
    area: '배포',
    text: '원인을 나눠 해결해 GitHub Actions를 9분 0초에서 4분 4초로 단축했습니다 (약 55%).',
  },
];

const skills = [
  'Python(FastAPI)', 'Vue', 'TypeScript', 'LangGraph', 'LangChain',
  'FAISS', 'PyTorch', 'Pydantic', 'ONNX Runtime', 'vLLM', 'RunPod', 'Docker',
  'GitHub Actions', 'AWS EC2', 'MySQL',
];

export const meta = () => pageMeta(`${SITE_TITLE} | Product Engineer`, SITE_DESCRIPTION, '/');

export default function Home() {
  // 사이트에 처음 들어온 화면에서만 프리로더가 끝나기를 기다린다. 탭을 옮겨 오면 기다리지 않는다.
  const { pathname } = useLocation();
  const [firstEntry] = useState(() => !entry.left && (entry.path === null || entry.path === pathname));

  return (
    <main className="intro">
      <section className="hero">
        <div>
          <p className="name">{SITE_TITLE}</p>
          <h1>Product Engineer</h1>
          <p className="lead">{SITE_DESCRIPTION}</p>
          <p className="actions">
            <Link className="button" to="/chat">맞춤 이력서 만들기</Link>
            <Link to="/resume/fe">이력서 보기</Link>
          </p>
        </div>
        <div className={firstEntry ? 'photos first' : 'photos'}>
          <img src="/profile.jpg" alt={`${SITE_TITLE} 증명사진`} width={154} height={198} />
          <img src="/profile-github.jpg" alt={`${SITE_TITLE} 부트캠프 행사 사진`} width={154} height={198} />
        </div>
      </section>

      <section className="experiences" aria-label="핵심 경험">
        {experiences.map(({ area, text }) => (
          <article key={area}>
            <h3>{area}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>

      <section className="row">
        <h2>주력 기술</h2>
        <ul className="skills">
          {skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      </section>

      <section className="row">
        <h2>직무별 이력서</h2>
        <ul>
          <li><Link to="/resume/fe">프론트엔드 개발자</Link></li>
          <li><Link to="/resume/be">백엔드 개발자</Link></li>
          <li><Link to="/resume/ai">AI 엔지니어</Link></li>
        </ul>
      </section>

      <section className="row">
        <h2>링크</h2>
        <ul className="links">
          <li><a href={GITHUB_URL}>GitHub</a></li>
          <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          <li><a href={OLD_BLOG_URL}>이전 기술 블로그</a></li>
        </ul>
      </section>
    </main>
  );
}
