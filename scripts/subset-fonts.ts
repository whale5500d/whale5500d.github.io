// 이력서 PDF에 넣을 글꼴을 KS X 1001 한글 2,350자 + ASCII + 기호로 줄여 public/fonts에 쓴다.
// pdf-lib의 부분 집합 옵션은 한글이 깨져(.scratch 확인), 미리 줄인 글꼴을 통째로 임베딩한다 (ADR-0001).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

const decoder = new TextDecoder('euc-kr');
let chars = '';
for (let hi = 0xb0; hi <= 0xc8; hi++) {
  for (let lo = 0xa1; lo <= 0xfe; lo++) {
    const s = decoder.decode(new Uint8Array([hi, lo]));
    if (s.length === 1 && s !== '�') chars += s;
  }
}
for (let c = 0x20; c < 0x7f; c++) chars += String.fromCharCode(c);
chars += '·•–—…‘’“”→×≥≤~★☆○●◎△▲▽▼◇◆□■※§°±′″℃Å';

const from = new URL('../node_modules/pretendard/dist/public/static/alternative/', import.meta.url);
const to = new URL('../public/fonts/', import.meta.url);
mkdirSync(to, { recursive: true });
for (const weight of ['Regular', 'Bold']) {
  const out = await subsetFont(readFileSync(new URL(`Pretendard-${weight}.ttf`, from)), chars, { targetFormat: 'truetype' });
  writeFileSync(new URL(`Pretendard-${weight}-ks.ttf`, to), out);
  console.log(`Pretendard-${weight}-ks.ttf ${out.length}B`);
}
