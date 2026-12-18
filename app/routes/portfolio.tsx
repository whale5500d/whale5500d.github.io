import { Whale } from '../components/Whale';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { pageMeta } from '../seo';

export const meta = () => pageMeta(`포트폴리오 | ${SITE_TITLE}`, SITE_DESCRIPTION, '/portfolio');

export default function Portfolio() {
  return (
    <main className="portfolio">
      <Whale className="mascot" />
      <p>아직 공개한 포트폴리오가 없습니다.</p>
    </main>
  );
}
