// 공개용 원본(app/content/resume/source.yaml)의 스키마·ID 검사. 실패하면 종료 코드 1.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { resumeSchema } from '../app/content/resume-schema.ts';

const file = new URL('../app/content/resume/source.yaml', import.meta.url);
const result = resumeSchema.safeParse(parse(readFileSync(file, 'utf8')));
if (!result.success) {
  console.error('공개용 원본 검사 실패:');
  for (const issue of result.error.issues) console.error(`- ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}
console.log('공개용 원본 검사 통과');
