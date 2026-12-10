import { Link } from 'react-router';
import { EMAIL, GITHUB_URL, OLD_BLOG_URL, SITE_DESCRIPTION, SITE_TITLE } from '../consts';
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
  return (
    <main className="intro">
      <p className="name">{SITE_TITLE}</p>
      <h1>Product Engineer</h1>
      <p>{SITE_DESCRIPTION}</p>

      <h2>핵심 경험</h2>
      <ul>
        {experiences.map(({ area, text }) => (
          <li key={area}><strong>{area}</strong>: {text}</li>
        ))}
      </ul>

      <h2>주력 기술</h2>
      <ul className="skills">
        {skills.map((skill) => <li key={skill}>{skill}</li>)}
      </ul>

      <h2>직무별 이력서</h2>
      <p>채용 조건에 맞춘 이력서가 필요하면 <Link to="/chat">맞춤 이력서</Link>를 이용해 주세요.</p>
      <ul>
        <li><Link to="/resume/fe">프론트엔드 개발자</Link></li>
        <li><Link to="/resume/be">백엔드 개발자</Link></li>
        <li><Link to="/resume/ai">AI 엔지니어</Link></li>
      </ul>

      <h2>링크</h2>
      <ul>
        <li><a href={GITHUB_URL}>GitHub</a></li>
        <li>이메일: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
        <li><a href={OLD_BLOG_URL}>이전 기술 블로그</a></li>
      </ul>
    </main>
  );
}
