// 주요 페이지의 콘솔 오류, 빌드본의 스타일, 이력서 파일 생성을 확인한다. 채팅 서버는 부르지 않는다.
// hydration 속성 불일치는 개발 빌드만 알려 주므로 개발 서버를 띄워 검사한다.
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import config from '../react-router.config.ts';
import { openBrowser, sleep } from './browser.mjs';

const PORT = 5199;
const BASE = `http://localhost:${PORT}`;
const PREVIEW = `http://localhost:${PORT + 1}`;
const paths = [...config.prerender, '/no-such-page'];

// 요소마다 비교할 값. 위치와 크기는 transform 애니메이션에 흔들리지 않는 offset 값을 쓴다.
const SNAPSHOT = `document.fonts.ready.then(() => {
  const props = ['display', 'position', 'animation-name', 'animation-duration', 'animation-delay', 'animation-timing-function',
    'animation-fill-mode', 'animation-iteration-count', 'transition-property', 'transition-duration'];
  const result = {};
  const walk = (element, key) => {
    const style = getComputedStyle(element);
    const box = ['offsetLeft', 'offsetTop', 'offsetWidth', 'offsetHeight'].map((p) => element[p] ?? '-').join(',');
    result[key] = props.map((p) => style.getPropertyValue(p)).join(' | ') + ' | ' + box;
    [...element.children].filter((c) => !['SCRIPT', 'STYLE', 'LINK', 'NOSCRIPT'].includes(c.tagName))
      .forEach((child, i) => walk(child, key + ' > ' + child.tagName.toLowerCase() + '[' + i + ']'));
  };
  walk(document.body, 'body');
  return result;
})`;

setTimeout(() => {
  console.error('smoke: 시간 초과');
  process.exit(2);
}, 180_000).unref();

// 앞서 남은 서버가 있으면 그 서버를 검사하게 되므로 시작하지 않는다.
for (const url of [BASE, PREVIEW]) {
  if (await fetch(url).then(() => true, () => false)) {
    console.error(`smoke: ${url} 를 이미 쓰고 있습니다. 그 서버를 끄고 다시 실행하세요.`);
    process.exit(1);
  }
}

const server = spawn('node_modules/.bin/react-router', ['dev', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const preview = spawn('node_modules/.bin/vite', ['preview', '--outDir', 'build/client', '--port', String(PORT + 1), '--strictPort'], { stdio: 'ignore', detached: true });
// 시간 초과나 중단으로 finally를 건너뛰어도 서버는 끈다.
const stopServers = () => {
  for (const child of [server, preview]) {
    try {
      process.kill(-child.pid);
    } catch {
      // 이미 끝났다.
    }
  }
};
process.on('exit', stopServers);
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1));

const downloads = mkdtempSync(join(tmpdir(), 'smoke-'));
let browser;
const failures = [];
try {
  for (const [url, child] of [[BASE, server], [PREVIEW, preview]]) {
    for (let i = 0; !(await fetch(url).then((r) => r.ok, () => false)); i++) {
      if (i > 100 || child.exitCode !== null) throw new Error(`서버가 시작하지 않았습니다: ${url}`);
      await sleep(300);
    }
  }
  browser = await openBrowser();
  // 첫 방문은 Vite가 의존성을 준비하며 새로고침할 수 있어 검사에서 뺀다.
  for (const path of paths) await browser.goto(BASE + path, 2000);
  browser.errors.length = 0;

  for (const path of paths) {
    await browser.goto(BASE + path);
    if (!(await browser.run("!!document.querySelector('main')"))) failures.push(`${path}: 본문이 없습니다`);
    for (const error of browser.errors.splice(0)) failures.push(`${path}: ${error.slice(0, 1500)}`);
  }

  // 빌드 압축은 CSS의 뜻을 바꿀 수 있다. 같은 페이지의 계산된 스타일이 개발 서버와 빌드본에서 같은지 본다.
  // 두 서버 모두 첫 방문(프리로더 표시) 상태로 맞춘다.
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.removeItem('intro')" });
  for (const [width, height] of [[1200, 800], [390, 800]]) {
    await browser.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    for (const path of config.prerender) {
      const styles = [];
      // GitHub Pages처럼 빌드본은 끝에 /를 붙여 그 주소의 HTML을 받는다.
      for (const url of [BASE + path, PREVIEW + path.replace(/\/?$/, '/')]) {
        await browser.goto(url);
        styles.push(await browser.run(SNAPSHOT));
      }
      for (const error of browser.errors.splice(0)) failures.push(`${path} (폭 ${width}): ${error.slice(0, 1500)}`);
      const [dev, built] = styles;
      const diffs = [...new Set([...Object.keys(dev), ...Object.keys(built)])].filter((key) => dev[key] !== built[key]);
      for (const key of diffs.slice(0, 5)) failures.push(`${path} (폭 ${width}) ${key}\n  개발: ${dev[key]}\n  빌드: ${built[key]}`);
      if (diffs.length > 5) failures.push(`${path} (폭 ${width}): 다른 요소가 ${diffs.length - 5}개 더 있습니다`);
    }
  }
  await browser.send('Emulation.clearDeviceMetricsOverride');

  await browser.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  await browser.goto(`${BASE}/resume/fe`);
  // 파일 안에 사진이 들어갔는지까지 본다.
  for (const [index, ext, marker] of [[0, 'pdf', '/DCTDecode'], [1, 'docx', 'word/media/']]) {
    await browser.run(`document.querySelectorAll('.downloads button')[${index}].click()`);
    let file;
    for (let i = 0; i < 100 && !(file = readdirSync(downloads).find((f) => f.endsWith(`.${ext}`))); i++) await sleep(200);
    if (!file) failures.push(`${ext}: 파일이 만들어지지 않았습니다`);
    else if (!readFileSync(join(downloads, file)).includes(marker)) failures.push(`${ext}: 증명사진이 없습니다`);
  }
  failures.push(...browser.errors);
} finally {
  await browser?.close();
  stopServers();
  rmSync(downloads, { recursive: true, force: true });
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`smoke: ${paths.length}개 페이지와 PDF·DOCX 정상`);
