import { parse } from 'yaml';
import source from '../content/resume/source.yaml?raw';
import { resumeSchema } from '../content/resume-schema';

export const ROLES = ['fe', 'be', 'ai'] as const;
export type RoleId = (typeof ROLES)[number];
export const isRoleId = (value: string | undefined): value is RoleId => ROLES.includes(value as RoleId);

export interface ResumeBullet { label?: string; text: string }
export interface ResumeItem { title?: string; bullets: ResumeBullet[] }
export interface ResumeEntry {
  title: string;
  period?: string;
  role?: string;
  stack?: string[];
  url?: string;
  items: ResumeItem[];
}
export interface ResumeSection { heading: string; entries: ResumeEntry[] }

// 양식에 넘기는 구조화 내용. 항목 선택과 순서는 여기서 정하고, 렌더러는 배치만 한다 (ADR-0001, 이력서 출력 형식의 확장 구조).
export interface ResumeContent {
  name: string;
  title: string;
  summary: string;
  contacts: { label: string; value: string; href: string }[];
  highlights: string[];
  skills: { primary: string[]; used: string[] };
  sections: ResumeSection[];
}

const data = resumeSchema.parse(parse(source));

export function buildResume(id: RoleId): ResumeContent {
  const role = data.roles[id];
  const pick = (kind: 'experience' | 'projects'): ResumeEntry[] =>
    role[kind].map((picked) => {
      const entry = data[kind].find((e) => e.id === picked.entry)!;
      return {
        title: entry.name,
        period: entry.period,
        role: entry.role,
        stack: entry.stack,
        url: entry.url,
        items: picked.items.map((itemId) => {
          const item = entry.items.find((i) => i.id === itemId)!;
          return { title: item.title, bullets: item.bullets.map(({ label, text }) => ({ label, text })) };
        }),
      };
    });
  const education: ResumeEntry[] = role.education.map((eduId) => {
    const edu = data.education.find((e) => e.id === eduId)!;
    return { title: edu.name, period: edu.period, items: [] };
  });
  const { profile } = data;
  return {
    name: profile.name,
    title: role.title,
    summary: role.summary,
    contacts: [
      { label: '이메일', value: profile.email, href: `mailto:${profile.email}` },
      { label: 'GitHub', value: profile.github.replace(/^https:\/\//, ''), href: profile.github },
      { label: '블로그', value: profile.blog.replace(/^https:\/\//, '').replace(/\/$/, ''), href: profile.blog },
    ],
    highlights: role.highlights.map((h) => h.text),
    skills: role.skills,
    sections: [
      { heading: '경력', entries: pick('experience') },
      { heading: '프로젝트', entries: pick('projects') },
      { heading: '교육·활동', entries: education },
    ].filter((s) => s.entries.length > 0),
  };
}

export interface ResumeSelection {
  role: RoleId;
  highlight_ids: string[];
  item_ids: string[];
}

// 채팅이 고른 ID로 이력서를 만든다. 문장은 모두 원본에서 가져온다 (ADR-0002).
// 항목은 고른 순서를 따르고, 아무것도 고르지 않은 부분은 직무별 이력서의 것을 쓴다.
export function buildCustomResume(selection: ResumeSelection): ResumeContent {
  const base = buildResume(selection.role);
  const allHighlights = new Map(Object.values(data.roles).flatMap((r) => r.highlights.map((h) => [h.id, h.text] as const)));
  const highlights = selection.highlight_ids.flatMap((id) => allHighlights.get(id) ?? []);

  const pick = (kind: 'experience' | 'projects'): ResumeEntry[] => {
    const entries = new Map<string, ResumeEntry>();
    for (const id of selection.item_ids) {
      const entry = data[kind].find((e) => e.items.some((i) => i.id === id));
      if (!entry) continue;
      const item = entry.items.find((i) => i.id === id)!;
      if (!entries.has(entry.id)) {
        const { name, period, role, stack, url } = entry;
        entries.set(entry.id, { title: name, period, role, stack, url, items: [] });
      }
      entries.get(entry.id)!.items.push({ title: item.title, bullets: item.bullets.map(({ label, text }) => ({ label, text })) });
    }
    return [...entries.values()];
  };
  const picked = [
    { heading: '경력', entries: pick('experience') },
    { heading: '프로젝트', entries: pick('projects') },
  ].filter((s) => s.entries.length > 0);

  return {
    ...base,
    highlights: highlights.length > 0 ? highlights : base.highlights,
    sections: picked.length > 0 ? [...picked, ...base.sections.filter((s) => s.heading === '교육·활동')] : base.sections,
  };
}

export const fileBaseName = (resume: ResumeContent) => `${resume.name}_${resume.title}_이력서`;
