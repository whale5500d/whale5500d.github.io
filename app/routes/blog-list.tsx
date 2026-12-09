import { Link } from 'react-router';
import { FormattedDate } from '../components/FormattedDate';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { posts } from '../posts';
import { pageMeta } from '../seo';

export const meta = () => pageMeta(`글 | ${SITE_TITLE}`, SITE_DESCRIPTION, '/blog');

export default function BlogList() {
  return (
    <main className="post-list">
      <section>
        {posts.length === 0 && <p>아직 공개한 글이 없습니다.</p>}
        <ul>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link to={`/blog/${post.slug}`}>
                <h4 className="title">{post.title}</h4>
                <p className="date"><FormattedDate date={post.pubDate} /></p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
