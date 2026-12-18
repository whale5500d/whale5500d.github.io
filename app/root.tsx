import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './styles/global.css';
import './styles/site.css';
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';
import { useEffect } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Preloader } from './components/Preloader';
import { entry } from './entry';
import { Whale } from './components/Whale';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <meta name="google-site-verification" content="n28q97D1JWL_143vNnoJkGnueUDusdiSIiZfqBLAbRA" />
        {/* 화면이 그려지기 전에 저장한 화면 모드를 적용해 깜빡임을 막는다. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}",
          }}
        />
        {/* 프리로더는 한 방문에 한 번만 보인다. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(sessionStorage.getItem('intro'))document.documentElement.dataset.intro='seen';else sessionStorage.setItem('intro','1')}catch(e){}",
          }}
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="sitemap" href="/sitemap.xml" />
        <Meta />
        <Links />
      </head>
      <body>
        <Preloader />
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (entry.path === null) entry.path = pathname;
    else if (pathname !== entry.path) entry.left = true;
  }, [pathname]);

  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : '문제가 생겼습니다.';
  return (
    <>
      <Header />
      <main className="not-found">
        <Whale className="mascot" />
        <h1>{message}</h1>
        <p><a href="/">소개로 돌아가기</a></p>
      </main>
      <Footer />
    </>
  );
}
