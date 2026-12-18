import { Link } from 'react-router';
import { Whale } from '../components/Whale';

export default function NotFound() {
  return (
    <main className="not-found">
      <Whale className="mascot" />
      <h1>페이지를 찾을 수 없습니다</h1>
      <p><Link to="/">소개로 돌아가기</Link></p>
    </main>
  );
}
