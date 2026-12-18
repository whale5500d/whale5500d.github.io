// 화면 캡처와 콘솔 오류 확인. 개발 서버를 먼저 띄운다.
//   node scripts/shot.mjs <주소> <저장할.png> [--width=1200] [--height=800] [--theme=light|dark] [--wait=4000] [--js=<캡처 전에 실행할 식>]
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { openBrowser, sleep } from './browser.mjs';

const { values, positionals: [url, out] } = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: 'string', default: '1200' },
    height: { type: 'string', default: '800' },
    theme: { type: 'string' },
    wait: { type: 'string', default: '4000' }, // 프리로더와 소개 사진 애니메이션이 끝나려면 7000
    js: { type: 'string' },
  },
});
if (!url || !out) throw new Error('사용법: node scripts/shot.mjs <주소> <저장할.png>');

setTimeout(() => process.exit(2), 60_000).unref();
const browser = await openBrowser();
try {
  await browser.send('Emulation.setDeviceMetricsOverride', { width: +values.width, height: +values.height, deviceScaleFactor: 1, mobile: false });
  if (values.theme) await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: values.theme }] });
  await browser.goto(url, +values.wait);
  if (values.js) {
    console.log(await browser.run(values.js));
    await sleep(500);
  }
  writeFileSync(out, Buffer.from((await browser.send('Page.captureScreenshot')).data, 'base64'));
  console.log(out, 'errors:', browser.errors);
} finally {
  await browser.close();
}
