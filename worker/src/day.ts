// 방문자 한도는 한국 시간(UTC+9) 자정에 초기화된다 (채팅 횟수 제한과 비용 상한).
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const kstDay = (now: number) => new Date(now + KST_OFFSET_MS).toISOString().slice(0, 10);

// 다음 한국 시간 자정의 epoch(ms)
export const nextKstMidnight = (now: number) => Math.floor((now + KST_OFFSET_MS) / DAY_MS) * DAY_MS + DAY_MS - KST_OFFSET_MS;

// IP 원문은 저장하지 않고 비밀값을 섞은 해시만 쓴다 (ADR-0004).
export async function hashIp(ip: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
