// 주요 페이지의 콘솔 오류와 이력서 파일 생성을 확인한다. 채팅 서버는 부르지 않는다.
// hydration 속성 불일치는 개발 빌드만 알려 주므로 개발 서버를 띄워 검사한다.
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import config from '../react-router.config.ts';
import { openBrowser, sleep } from './browser.mjs';

const PORT = 5199;
const BASE = `http://localhost:${PORT}`;
const paths = [...config.prerender, '/no-such-page'];

setTimeout(() => {
  console.error('smoke: 시간 초과');
  process.exit(2);
}, 180_000).unref();

const server = spawn('node_modules/.bin/react-router', ['dev', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const downloads = mkdtempSync(join(tmpdir(), 'smoke-'));
let browser;
const failures = [];
try {
  for (let i = 0; !(await fetch(BASE).then((r) => r.ok, () => false)); i++) {
    if (i > 100 || server.exitCode !== null) throw new Error(`개발 서버가 시작하지 않았습니다 (포트 ${PORT})`);
    await sleep(300);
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
  process.kill(-server.pid);
  rmSync(downloads, { recursive: true, force: true });
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`smoke: ${paths.length}개 페이지와 PDF·DOCX 정상`);
