import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('resume/:role', 'routes/resume.tsx'),
  route('chat', 'routes/chat.tsx'),
  route('portfolio', 'routes/portfolio.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
