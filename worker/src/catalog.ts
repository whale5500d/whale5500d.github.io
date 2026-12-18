import type { Source } from './source.ts';

export interface CatalogItem {
  id: string;
  entry: string;
  title: string; // 항목 제목. 없으면 항목이 속한 경력·프로젝트 이름
  stack: string[]; // 항목이 속한 경력·프로젝트의 기술 스택
  bullets: string[];
}

// 모델이 고를 수 있는 ID 목록. 고르는 단위는 경력·프로젝트의 항목(item)과 직무별 핵심 성과(highlight)다.
export interface Catalog {
  items: Map<string, CatalogItem>;
  highlights: Map<string, string>; // id → 문장
  skills: string[]; // 모든 직무의 보유 기술 이름. "A(B)"는 A와 B도 따로 넣는다
}

export function buildCatalog(source: Source): Catalog {
  const items = new Map<string, CatalogItem>();
  for (const entry of [...source.experience, ...source.projects]) {
    for (const item of entry.items) {
      items.set(item.id, {
        id: item.id,
        entry: entry.name,
        title: item.title ?? entry.name,
        stack: entry.stack ?? [],
        bullets: item.bullets.map((b) => (b.label ? `${b.label}: ${b.text}` : b.text)),
      });
    }
  }
  const highlights = new Map<string, string>();
  for (const role of Object.values(source.roles)) for (const h of role.highlights) highlights.set(h.id, h.text);
  const skills = Object.values(source.roles)
    .flatMap((r) => [...r.skills.primary, ...r.skills.used])
    .flatMap((name) => {
      const parts = /^(.+)\((.+)\)$/.exec(name);
      return parts ? [name, parts[1], parts[2]] : [name];
    });
  return { items, highlights, skills: [...new Set(skills)] };
}

// 모델에 보내는 원본 전체. 문장은 모델이 베끼는 것이 아니라 근거를 판단하는 데만 쓴다.
export function catalogText(source: Source, catalog: Catalog): string {
  const lines: string[] = ['## 직무별 핵심 성과 (highlight_ids)'];
  for (const [role, r] of Object.entries(source.roles)) {
    lines.push(`### ${role} (${r.title})`);
    for (const h of r.highlights) lines.push(`- ${h.id}: ${h.text}`);
  }
  lines.push('## 경력·프로젝트 항목 (item_ids)');
  for (const item of catalog.items.values()) {
    lines.push(`### ${item.id} | ${item.entry} | ${item.title}${item.stack.length ? ` | 기술: ${item.stack.join(', ')}` : ''}`);
    for (const b of item.bullets) lines.push(`- ${b}`);
  }
  return lines.join('\n');
}
