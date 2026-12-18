import { z } from 'zod';

// 공개용 원본 (src/content/resume/source.yaml). 모르는 키, 중복 ID, 없는 ID 참조는 빌드 실패.
const id = z.string().regex(/^[a-z0-9-]+$/);
const text = z.string().min(1);

const entry = z.strictObject({
  id,
  name: text,
  period: text,
  role: text,
  // 회사 양식의 직위·부서 칸에 쓴다. role 문장에 있는 말만 나눠 적는다.
  position: text.optional(),
  department: text.optional(),
  stack: z.array(text).optional(),
  url: z.url().optional(),
  items: z.array(
    z.strictObject({
      id,
      title: text.optional(),
      bullets: z.array(z.strictObject({ id, label: text.optional(), text })).min(1),
    }),
  ),
});

// 회사 양식의 칸을 고르는 데 쓴다. 학교·전공·졸업 여부·발행처는 name에 있는 말만 나눠 적는다.
const education = z.strictObject({
  id,
  kind: z.enum(['학력', '교육', '자격증', '봉사', '기타']),
  name: text,
  period: text.optional(),
  school: text.optional(),
  major: text.optional(),
  doubleMajor: text.optional(),
  status: text.optional(),
  certificate: text.optional(),
  issuer: text.optional(),
});

const selection = z.array(z.strictObject({ entry: id, items: z.array(id) }));

const role = z.strictObject({
  title: text,
  summary: text,
  highlights: z.array(z.strictObject({ id, text })),
  skills: z.strictObject({ primary: z.array(text), used: z.array(text) }),
  experience: selection,
  projects: selection,
  education: z.array(id),
});

export const resumeSchema = z
    .strictObject({
      profile: z.strictObject({
        name: text,
        nickname: text,
        email: z.email(),
        github: z.url(),
        blog: z.url(),
      }),
      roles: z.strictObject({ fe: role, be: role, ai: role }),
      experience: z.array(entry),
      projects: z.array(entry),
      education: z.array(education),
    })
    .superRefine((data, ctx) => {
      const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
      const seen = new Set<string>();
      const entries = [...data.experience, ...data.projects];
      const items = entries.flatMap((e) => e.items);
      for (const { id } of [
        ...Object.values(data.roles).flatMap((r) => r.highlights),
        ...entries,
        ...items,
        ...items.flatMap((i) => i.bullets),
        ...data.education,
      ]) {
        if (seen.has(id)) fail(`중복 ID: ${id}`);
        seen.add(id);
      }
      // 나눠 적은 값이 원래 문장에 없으면 새 사실이 끼어든 것이므로 실패시킨다.
      const mustContain = (id: string, sentence: string, parts: (string | undefined)[]) => {
        for (const part of parts) if (part && !sentence.includes(part)) fail(`${id}: 원래 문장에 없는 값 ${part}`);
      };
      for (const e of entries) mustContain(e.id, e.role, [e.position, e.department]);
      for (const e of data.education) {
        mustContain(e.id, e.name, [e.school, e.major, e.doubleMajor, e.status, e.certificate, e.issuer]);
      }
      for (const [name, r] of Object.entries(data.roles)) {
        for (const kind of ['experience', 'projects'] as const) {
          for (const picked of r[kind]) {
            const found = data[kind].find((e) => e.id === picked.entry);
            if (!found) fail(`roles.${name}.${kind}: 없는 항목 ${picked.entry}`);
            for (const item of picked.items) {
              if (!found?.items.some((i) => i.id === item))
                fail(`roles.${name}.${kind}: ${picked.entry}에 없는 항목 ${item}`);
            }
          }
        }
        for (const picked of r.education) {
          if (!data.education.some((e) => e.id === picked))
            fail(`roles.${name}.education: 없는 항목 ${picked}`);
        }
      }
    });
