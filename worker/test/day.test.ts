import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashIp, kstDay, nextKstMidnight } from '../src/day.ts';

test('한국 시간 날짜는 UTC 15:00에 바뀐다', () => {
  assert.equal(kstDay(Date.parse('2026-12-09T14:59:59Z')), '2026-12-09');
  assert.equal(kstDay(Date.parse('2026-12-09T15:00:00Z')), '2026-12-10');
});

test('다음 자정은 항상 한국 시간 00:00이고 지금보다 뒤다', () => {
  for (const iso of ['2026-12-09T00:00:00Z', '2026-12-09T14:59:59Z', '2026-12-09T15:00:00Z', '2026-12-31T20:00:00Z']) {
    const now = Date.parse(iso);
    const next = nextKstMidnight(now);
    assert.ok(next > now && next - now <= 24 * 3600 * 1000);
    assert.equal(new Date(next + 9 * 3600 * 1000).toISOString().slice(11), '00:00:00.000Z');
  }
  assert.equal(new Date(nextKstMidnight(Date.parse('2026-12-09T14:59:59Z'))).toISOString(), '2026-12-09T15:00:00.000Z');
});

test('IP 해시는 같은 입력에 같고, 비밀값이나 IP가 다르면 달라지며 원문을 담지 않는다', async () => {
  const a = await hashIp('203.0.113.7', 's1');
  assert.equal(a, await hashIp('203.0.113.7', 's1'));
  assert.notEqual(a, await hashIp('203.0.113.7', 's2'));
  assert.notEqual(a, await hashIp('203.0.113.8', 's1'));
  assert.match(a, /^[0-9a-f]{64}$/);
});
