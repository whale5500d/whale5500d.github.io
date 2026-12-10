import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('resume/:role', 'routes/resume.tsx'),
  route('chat', 'routes/chat.tsx'),
  route('blog', 'routes/blog-list.tsx'),
  route('blog/:slug', 'routes/blog-post.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
