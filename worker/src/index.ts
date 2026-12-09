// 채팅 API (ADR-0002, ADR-0004).
import source from '../../app/content/resume/source.yaml';
import { buildCatalog } from './catalog.ts';
import { hashIp } from './day.ts';
import { anthropicSelect } from './model.ts';
import { createPipeline } from './pipeline.ts';
import { limitReply } from './reply.ts';
import { parsePrevious } from './selection.ts';
import { parseSource } from './source.ts';
import type { Visitor } from './visitor.ts';

export { Visitor } from './visitor.ts';

interface Env {
  ANTHROPIC_API_KEY: string;
  IP_HASH_SECRET: string;
  VISITOR: DurableObjectNamespace<Visitor>;
  ANTHROPIC_BASE_URL?: string; // 로컬 테스트에서 가짜 서버를 가리킬 때만 쓴다
}

const ALLOWED_ORIGIN = 'https://whale5500d.github.io';
const MAX_INPUT_CHARS = 5000; // 채팅 횟수 제한과 비용 상한: 1회 5,000자
const MAX_INPUTS = 20;
const DAILY_LIMIT = 10; // IP당 하루 10회, 한국 시간 자정 초기화

const parsed = parseSource(source);
const catalog = buildCatalog(parsed);

const corsHeaders = (request: Request): Record<string, string> =>
  request.headers.get('Origin') === ALLOWED_ORIGIN
    ? { 'Access-Control-Allow-Origin': ALLOWED_ORIGIN, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin' }
    : {};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = corsHeaders(request);

    if (url.pathname === '/chat') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
      if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: cors });
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: 'invalid_json' }, { status: 400, headers: cors });
      }
      const { inputs, previous } = (body ?? {}) as { inputs?: unknown; previous?: unknown };
      if (
        !Array.isArray(inputs) ||
        inputs.length === 0 ||
        inputs.length > MAX_INPUTS ||
        !inputs.every((t) => typeof t === 'string' && t.trim().length > 0 && t.length <= MAX_INPUT_CHARS)
      ) {
        return Response.json({ error: 'invalid_inputs' }, { status: 400, headers: cors });
      }
      if (!env.IP_HASH_SECRET) return Response.json({ error: 'server_misconfigured' }, { status: 500, headers: cors });
      // 입력 검사를 통과한 요청만 횟수를 센다. 모델 호출 전에 센 뒤, 서버 쪽 실패는 되돌린다.
      const ipHash = await hashIp(request.headers.get('CF-Connecting-IP') ?? 'unknown', env.IP_HASH_SECRET);
      const visitor = env.VISITOR.get(env.VISITOR.idFromName(ipHash));
      const consumed = await visitor.consume(DAILY_LIMIT);
      if (!consumed.ok) return Response.json(limitReply(), { status: 429, headers: cors });
      const run = createPipeline(parsed, anthropicSelect(env.ANTHROPIC_API_KEY, { baseUrl: env.ANTHROPIC_BASE_URL }));
      const reply = await run({ inputs, previous: parsePrevious(previous, catalog) });
      if (reply.kind === 'error') await visitor.refund();
      return Response.json(reply, { headers: cors });
    }

    return new Response('Not Found', { status: 404 });
  },
};
