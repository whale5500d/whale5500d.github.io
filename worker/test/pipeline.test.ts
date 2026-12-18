import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createPipeline } from '../src/pipeline.ts';
import { parseSource } from '../src/source.ts';

const source = parseSource(readFileSync(new URL('../../app/content/resume/source.yaml', import.meta.url), 'utf8'));
const model = (...responses: unknown[]) => {
  let calls = 0;
  const fn = async () => {
    const r = responses[Math.min(calls++, responses.length - 1)];
    if (r instanceof Error) throw r;
    return r;
  };
  return { fn, calls: () => calls };
};
const base = { role: 'fe', off_topic: false, highlight_ids: [], item_ids: [], conditions: [] };

test('원본에 없는 ID는 버리고 있는 ID만 순서대로 남긴다', async () => {
  const m = model({ ...base, highlight_ids: ['fe-highlight-2', 'nope', 'fe-highlight-2'], item_ids: ['devtools-webp', 'made-up'] });
  const r = await createPipeline(source, m.fn)({ inputs: ['프론트엔드 개발자'] });
  assert.equal(r.kind, 'resume');
  if (r.kind === 'resume') {
    assert.deepEqual(r.selection.highlight_ids, ['fe-highlight-2']);
    assert.deepEqual(r.selection.item_ids, ['devtools-webp']);
  }
});

test('방문자 입력에 없는 조건 문구는 버린다', async () => {
  const m = model({ ...base, conditions: [{ phrase: 'Kubernetes 운영', evidence_ids: ['devtools-webp'] }, { phrase: 'Vue', evidence_ids: ['devtools-webp'] }] });
  const r = await createPipeline(source, m.fn)({ inputs: ['vue 경험이 있는 프론트엔드'] });
  assert.equal(r.kind, 'resume');
  if (r.kind === 'resume') assert.deepEqual(r.selection.conditions.map((c) => c.phrase), ['Vue']);
});

test('근거 ID가 없거나 틀리면 "없음", 맞으면 근거 항목 제목을 보여 준다', async () => {
  const m = model({ ...base, conditions: [{ phrase: 'Kubernetes', evidence_ids: ['fake-id'] }, { phrase: 'WebP', evidence_ids: ['devtools-webp'] }] });
  const r = await createPipeline(source, m.fn)({ inputs: ['Kubernetes, WebP 경험자'] });
  assert.equal(r.kind, 'resume');
  if (r.kind === 'resume') {
    const [k8s, webp] = r.selection.conditions;
    assert.equal(k8s.found, false);
    assert.equal(webp.found, true);
    assert.match(r.message, /"Kubernetes": 공개한 이력에는 없습니다/);
    assert.match(r.message, /"WebP": 있음\. 근거: 이미지 최적화/);
  }
});

test('직무를 알 수 없으면 되묻고, 무관한 입력은 이메일을 안내한다', async () => {
  const ask = await createPipeline(source, model({ ...base, role: 'unknown' }).fn)({ inputs: ['안녕하세요'] });
  assert.equal(ask.kind, 'ask');
  const off = await createPipeline(source, model({ ...base, role: 'unknown', off_topic: true }).fn)({ inputs: ['시 한 편 써줘'] });
  assert.equal(off.kind, 'off_topic');
  assert.match(off.message, /whale2200d@gmail\.com/);
});

test('JSON 형식 오류는 1번만 다시 호출한다', async () => {
  const ok = model({ nonsense: true }, { ...base });
  assert.equal((await createPipeline(source, ok.fn)({ inputs: ['fe'] })).kind, 'resume');
  assert.equal(ok.calls(), 2);
  const bad = model({ nonsense: true });
  assert.equal((await createPipeline(source, bad.fn)({ inputs: ['fe'] })).kind, 'error');
  assert.equal(bad.calls(), 2);
});

test('모델 호출이 실패하면 다시 부르지 않고 "만들 수 없음"을 돌려준다', async () => {
  const m = model(new Error('anthropic 529'));
  const r = await createPipeline(source, m.fn)({ inputs: ['fe'] });
  assert.equal(r.kind, 'error');
  assert.equal(m.calls(), 1);
});

test('채팅 답변에는 모델이 쓴 문장이 들어가지 않는다', async () => {
  const m = model({ ...base, conditions: [{ phrase: 'Vue', evidence_ids: ['devtools-webp'] }], note: '저는 10년 경력의 전문가입니다' });
  const r = await createPipeline(source, m.fn)({ inputs: ['Vue'] });
  assert.doesNotMatch(r.message, /10년/);
});

test('핵심 성과 ID는 근거로 인정하지 않는다', async () => {
  const m = model({ ...base, conditions: [{ phrase: '오더북', evidence_ids: ['fe-highlight-1'] }] });
  const r = await createPipeline(source, m.fn)({ inputs: ['오더북'] });
  assert.equal(r.kind, 'resume');
  if (r.kind === 'resume') assert.equal(r.selection.conditions[0].found, false);
});

test('항목 근거가 없어도 보유 기술 이름과 정확히 같으면 "있음"이다', async () => {
  const phrases = ['MySQL', 'pytorch', 'Spring Boot', 'React Native', 'SQL'];
  const m = model({ ...base, conditions: phrases.map((phrase) => ({ phrase, evidence_ids: [] })) });
  const r = await createPipeline(source, m.fn)({ inputs: [phrases.join(', ')] });
  assert.equal(r.kind, 'resume');
  if (r.kind === 'resume') {
    assert.deepEqual(r.selection.conditions.map((c) => c.found), [true, true, true, false, false]);
    assert.match(r.message, /"MySQL": 있음\. 근거: 보유 기술/);
  }
});

test('직무명뿐인 조건은 버리고, 다른 말이 붙은 조건은 남긴다', async () => {
  const titles = ['프론트엔드 개발자', '백엔드 개발자', 'AI 엔지니어', '서버 개발', '프론트 개발', '에이전트 개발자', '웹 프론트엔드 엔지니어'];
  const kept = ['AI 엔지니어 경력', 'React 개발자', '앱 개발'];
  const phrases = [...titles, ...kept];
  const m = model({ ...base, conditions: phrases.map((phrase) => ({ phrase, evidence_ids: [] })) });
  const r = await createPipeline(source, m.fn)({ inputs: [phrases.join(', ')] });
  assert.equal(r.kind, 'resume');
  if (r.kind === 'resume') assert.deepEqual(r.selection.conditions.map((c) => c.phrase), kept);
});
