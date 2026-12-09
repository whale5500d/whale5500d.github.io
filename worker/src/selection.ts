import type { Catalog } from './catalog.ts';

export const ROLES = ['fe', 'be', 'ai'] as const;
export type RoleId = (typeof ROLES)[number];

// 모델이 반환하는 선택 JSON. 문장은 담지 않는다 (ADR-0002). phrase만 방문자 입력에서 뽑은 조건 문구다.
export interface ModelSelection {
  role: RoleId | 'unknown';
  off_topic: boolean;
  highlight_ids: string[];
  item_ids: string[];
  conditions: { phrase: string; evidence_ids: string[] }[];
}

export interface Condition {
  phrase: string;
  found: boolean;
  evidence: string[]; // 근거 항목 제목
}

export interface CheckedSelection {
  role: RoleId | 'unknown';
  off_topic: boolean;
  highlight_ids: string[];
  item_ids: string[];
  conditions: Condition[];
}

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

// 형식이 틀리면 null (호출한 쪽이 1번 다시 요청한다). 형식이 맞으면 내용 검사는 sanitize가 한다.
export function parseModelSelection(raw: unknown): ModelSelection | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (!(r.role === 'unknown' || ROLES.includes(r.role as RoleId))) return null;
  if (typeof r.off_topic !== 'boolean') return null;
  if (!isStringArray(r.highlight_ids) || !isStringArray(r.item_ids)) return null;
  if (!Array.isArray(r.conditions)) return null;
  const conditions: ModelSelection['conditions'] = [];
  for (const c of r.conditions) {
    if (typeof c !== 'object' || c === null) return null;
    const { phrase, evidence_ids } = c as Record<string, unknown>;
    if (typeof phrase !== 'string' || !isStringArray(evidence_ids)) return null;
    conditions.push({ phrase, evidence_ids });
  }
  return { role: r.role as ModelSelection['role'], off_topic: r.off_topic, highlight_ids: r.highlight_ids, item_ids: r.item_ids, conditions };
}

const normalize = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
const unique = (ids: string[]) => [...new Set(ids)];

// 틀린 ID와 방문자 입력에 없는 조건 문구는 그것만 버린다 (채팅 파이프라인과 사실성 보장).
export function sanitize(selection: ModelSelection, visitorInputs: string[], catalog: Catalog): CheckedSelection {
  const haystack = normalize(visitorInputs.join('\n'));
  // 근거는 경력·프로젝트 항목만 인정한다. 핵심 성과 문장은 근거로 보여 주지 않는다.
  const label = (id: string) => catalog.items.get(id)?.title;
  const conditions: Condition[] = [];
  const seen = new Set<string>();
  for (const { phrase, evidence_ids } of selection.conditions) {
    const p = normalize(phrase);
    if (p.length === 0 || p.length > 60 || !haystack.includes(p) || seen.has(p)) continue;
    seen.add(p);
    const evidence = unique(evidence_ids).flatMap((id) => label(id) ?? []);
    conditions.push({ phrase: phrase.trim(), found: evidence.length > 0, evidence });
  }
  return {
    role: selection.role,
    off_topic: selection.off_topic,
    highlight_ids: unique(selection.highlight_ids).filter((id) => catalog.highlights.has(id)),
    item_ids: unique(selection.item_ids).filter((id) => catalog.items.has(id)),
    conditions,
  };
}

// 클라이언트가 응답의 selection을 그대로 되돌려 보낸 직전 선택. 직무와 ID만 받고, 없는 ID는 버린다.
export interface PreviousSelection {
  role: RoleId | 'unknown';
  highlight_ids: string[];
  item_ids: string[];
}

export function parsePrevious(raw: unknown, catalog: Catalog): PreviousSelection | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  if (!(r.role === 'unknown' || ROLES.includes(r.role as RoleId))) return undefined;
  if (!isStringArray(r.highlight_ids) || !isStringArray(r.item_ids)) return undefined;
  return {
    role: r.role as PreviousSelection['role'],
    highlight_ids: unique(r.highlight_ids).filter((id) => catalog.highlights.has(id)),
    item_ids: unique(r.item_ids).filter((id) => catalog.items.has(id)),
  };
}
