import { type Catalog, buildCatalog, catalogText } from './catalog.ts';
import type { SelectFn } from './model.ts';
import { compose, type Reply, unavailableReply } from './reply.ts';
import { parseModelSelection, type PreviousSelection, sanitize } from './selection.ts';
import type { Source } from './source.ts';

export interface ChatRequest {
  inputs: string[]; // 방문자의 입력 전부(오래된 순). 코드가 만든 채팅 답변은 보내지 않는다.
  previous?: PreviousSelection; // 직전 선택 JSON
}

export function createPipeline(source: Source, select: SelectFn) {
  const catalog: Catalog = buildCatalog(source);
  const text = catalogText(source, catalog);

  return async function run(request: ChatRequest): Promise<Reply> {
    // 모델 호출 1번. JSON 형식이 틀리면 1번 다시 호출하고, 그래도 틀리거나 호출이 실패하면 직전 이력서를 유지한다.
    for (let attempt = 0; attempt < 2; attempt++) {
      let raw: unknown;
      try {
        raw = await select({ catalog: text, inputs: request.inputs, previous: request.previous });
      } catch (error) {
        console.error('모델 호출 실패', String(error));
        return unavailableReply();
      }
      const parsed = parseModelSelection(raw);
      if (parsed) return compose(sanitize(parsed, request.inputs, catalog), source);
    }
    return unavailableReply();
  };
}
