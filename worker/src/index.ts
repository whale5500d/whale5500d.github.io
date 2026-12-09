// 채팅 API (ADR-0002, ADR-0004). /probe는 Anthropic 호출 확인용이며 채팅 배포 전에 지운다.
import source from '../../app/content/resume/source.yaml';
import { buildCatalog } from './catalog.ts';
import { anthropicSelect } from './model.ts';
import { createPipeline } from './pipeline.ts';
import { parsePrevious } from './selection.ts';
import { parseSource } from './source.ts';

interface Env {
  ANTHROPIC_API_KEY: string;
}

const ALLOWED_ORIGIN = 'https://whale5500d.github.io';
const MAX_INPUT_CHARS = 5000; // 채팅 횟수 제한과 비용 상한: 1회 5,000자
const MAX_INPUTS = 20;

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
      // TODO(횟수 제한): Durable Objects로 IP 해시별 하루 10회를 세기 전에는 배포하지 않는다.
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
      const run = createPipeline(parsed, anthropicSelect(env.ANTHROPIC_API_KEY));
      const reply = await run({ inputs, previous: parsePrevious(previous, catalog) });
      return Response.json(reply, { headers: cors });
    }

    if (url.pathname === '/probe') {
      if (request.method !== 'GET') return new Response('Method Not Allowed', { status: 405, headers: cors });
      const started = Date.now();
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 8, messages: [{ role: 'user', content: '숫자 1만 답하세요.' }] }),
      });
      const text = await res.text();
      return Response.json({ anthropicStatus: res.status, ms: Date.now() - started, body: text.slice(0, 300) }, { headers: cors });
    }

    return new Response('Not Found', { status: 404 });
  },
};
