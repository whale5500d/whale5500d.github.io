import { useParams } from 'react-router';
import { FormattedDate } from '../components/FormattedDate';
import { SITE_TITLE } from '../consts';
import { posts } from '../posts';
import { pageMeta } from '../seo';
import type { Route } from './+types/blog-post';
import NotFound from './not-found';

export function meta({ params }: Route.MetaArgs) {
  const post = posts.find((p) => p.slug === params.slug);
  return post ? pageMeta(`${post.title} | ${SITE_TITLE}`, post.description, `/blog/${post.slug}`) : [];
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return <NotFound />;
  const { Content } = post;
  return (
    <main className="post">
      <article>
        <div className="prose">
          <div className="title">
            <div className="date">
              <FormattedDate date={post.pubDate} />
              {post.updatedDate && (
                <div className="last-updated-on">
                  수정: <FormattedDate date={post.updatedDate} />
                </div>
              )}
            </div>
            <h1>{post.title}</h1>
            <hr />
          </div>
          <Content />
        </div>
      </article>
    </main>
  );
}
