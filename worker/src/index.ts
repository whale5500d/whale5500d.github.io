// 1단계: 배포한 Workers에서 Anthropic API 호출이 지역 차단 없이 되는지만 확인하는 최소 Worker.
// 채팅 로직, 횟수 제한(Durable Objects)은 호출 확인 뒤에 추가한다 (ADR-0004).
interface Env {
  ANTHROPIC_API_KEY: string;
}

const ALLOWED_ORIGIN = 'https://whale5500d.github.io';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/probe') return new Response('Not Found', { status: 404 });

    const cors = request.headers.get('Origin') === ALLOWED_ORIGIN ? { 'Access-Control-Allow-Origin': ALLOWED_ORIGIN } : {};
    if (request.method !== 'GET') return new Response('Method Not Allowed', { status: 405, headers: cors });

    const started = Date.now();
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: 8,
        messages: [{ role: 'user', content: '숫자 1만 답하세요.' }],
      }),
    });
    const body = await res.text();
    // 본문은 상태 판별에만 쓰므로 앞부분만 돌려준다. 키는 응답에 포함되지 않는다.
    return Response.json(
      { anthropicStatus: res.status, ms: Date.now() - started, colo: (request as Request & { cf?: { colo?: string } }).cf?.colo, body: body.slice(0, 300) },
      { headers: cors },
    );
  },
};
