import { DurableObject } from 'cloudflare:workers';
import { kstDay, nextKstMidnight } from './day.ts';

export interface Consumed {
  ok: boolean;
  used: number;
  limit: number;
}

// IP 해시 하나당 Durable Object 하나. 하루 횟수만 저장하고 한국 시간 자정에 전부 지운다 (ADR-0004).
// 메서드는 await 없이 동기 SQL로만 처리하므로 동시에 들어온 요청 사이에서도 횟수가 어긋나지 않는다.
export class Visitor extends DurableObject<object> {
  constructor(ctx: DurableObjectState, env: object) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS usage (day TEXT PRIMARY KEY, n INTEGER NOT NULL)');
  }

  consume(limit: number): Consumed {
    const now = Date.now();
    const day = kstDay(now);
    const row = this.ctx.storage.sql.exec<{ n: number }>('SELECT n FROM usage WHERE day = ?', day).toArray()[0];
    const used = row?.n ?? 0;
    if (used >= limit) return { ok: false, used, limit };
    this.ctx.storage.sql.exec(
      'INSERT INTO usage (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1',
      day,
    );
    // 오늘 첫 사용이면 다음 자정에 저장 내용을 지우도록 예약한다.
    void this.ctx.storage.setAlarm(nextKstMidnight(now));
    return { ok: true, used: used + 1, limit };
  }

  // 서버 쪽 실패는 횟수에 세지 않는다.
  refund(): void {
    this.ctx.storage.sql.exec('UPDATE usage SET n = MAX(n - 1, 0) WHERE day = ?', kstDay(Date.now()));
  }

  async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}
