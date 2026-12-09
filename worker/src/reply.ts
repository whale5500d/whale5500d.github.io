import type { CheckedSelection } from './selection.ts';
import type { Source } from './source.ts';

export type Reply =
  | { kind: 'resume'; message: string; selection: CheckedSelection }
  | { kind: 'ask'; message: string }
  | { kind: 'off_topic'; message: string }
  | { kind: 'error'; reason: 'limit' | 'unavailable'; message: string };

// 채팅 문장은 모델이 쓰지 않고 이 틀로 만든다 (ADR-0002). 방문자 입력에서 뽑은 조건 문구만 그대로 들어간다.
export function compose(selection: CheckedSelection, source: Source): Reply {
  if (selection.off_topic) {
    return {
      kind: 'off_topic',
      message: `이력서 조건이나 채용 공고를 적어 주세요. 그 밖의 문의는 이메일(${source.profile.email})로 부탁드립니다.`,
    };
  }
  if (selection.role === 'unknown') {
    return { kind: 'ask', message: '어떤 직무의 이력서를 원하시나요? 프론트엔드, 백엔드, AI 중 하나로 알려 주세요.' };
  }
  const lines = [`${source.roles[selection.role].title} 이력서를 만들었습니다.`];
  for (const c of selection.conditions) {
    lines.push(c.found ? `"${c.phrase}": 있음. 근거: ${c.evidence.join(', ')}` : `"${c.phrase}": 공개한 이력에는 없습니다.`);
  }
  return { kind: 'resume', message: lines.join('\n'), selection };
}

export const unavailableReply = (): Reply => ({
  kind: 'error',
  reason: 'unavailable',
  message: '지금은 만들 수 없습니다. 아래 직무별 이력서를 이용해 주세요.',
});

export const limitReply = (): Reply => ({
  kind: 'error',
  reason: 'limit',
  message: '오늘 사용할 수 있는 횟수를 모두 썼습니다. 아래 직무별 이력서를 이용해 주세요.',
});
