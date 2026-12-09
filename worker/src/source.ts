import { parse } from 'yaml';
import { resumeSchema } from '../../app/content/resume-schema.ts';

// 공개용 원본. 맞춤 이력서의 유일한 근거다 (GLOSSARY.md).
export type Source = ReturnType<typeof resumeSchema.parse>;

export const parseSource = (text: string): Source => resumeSchema.parse(parse(text));
