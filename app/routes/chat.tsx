import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ResumeView } from '../components/ResumeView';
import { Whale } from '../components/Whale';
import { SITE_TITLE } from '../consts';
import { buildCustomResume, type ResumeSelection, type RoleId } from '../resume/content';
import { pageMeta } from '../seo';

// 로컬 테스트에서는 VITE_CHAT_API_URL로 가짜 서버를 가리킨다.
const API_URL = import.meta.env.VITE_CHAT_API_URL ?? 'https://resume-chat.whale5500d.workers.dev/chat';
const MAX_INPUT_CHARS = 5000; // 서버(worker/src/index.ts)의 제한과 같다
const MAX_INPUTS = 20;

type Reply =
  | { kind: 'resume'; message: string; selection: ResumeSelection }
  | { kind: 'ask' | 'off_topic' | 'error'; message: string };

interface Message {
  from: 'visitor' | 'server';
  text: string;
  showResumeLinks?: boolean;
}

const ROLE_LINKS: [RoleId, string][] = [['fe', '프론트엔드'], ['be', '백엔드'], ['ai', 'AI']];

export const meta = () =>
  pageMeta(`맞춤 이력서 | ${SITE_TITLE}`, '채용 조건을 적으면 공개한 이력에서 맞는 항목을 골라 이력서를 만듭니다.', '/chat');

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputs, setInputs] = useState<string[]>([]);
  const [selection, setSelection] = useState<ResumeSelection | null>(null);
  const [revision, setRevision] = useState(0); // 이력서를 새로 받을 때마다 등장 효과를 다시 재생한다
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const preview = useRef<HTMLElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, busy]);

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...inputs, text].slice(-MAX_INPUTS);
    setMessages((m) => [...m, { from: 'visitor', text }]);
    setDraft('');
    setBusy(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ inputs: next, previous: selection ?? undefined }),
      });
      // 429(횟수 초과)도 같은 모양의 답변을 돌려준다.
      if (!res.ok && res.status !== 429) throw new Error(`chat ${res.status}`);
      const reply = (await res.json()) as Reply;
      if (reply.kind === 'resume') {
        setSelection(reply.selection);
        setRevision((n) => n + 1);
        preview.current?.scrollTo({ top: 0 });
      }
      if (reply.kind === 'resume' || reply.kind === 'ask') setInputs(next);
      else setDraft(reply.kind === 'error' ? text : '');
      setMessages((m) => [...m, { from: 'server', text: reply.message, showResumeLinks: reply.kind === 'error' }]);
    } catch (error) {
      console.error(error);
      setDraft(text);
      setMessages((m) => [...m, { from: 'server', text: '지금은 만들 수 없습니다. 아래 직무별 이력서를 이용해 주세요.', showResumeLinks: true }]);
    } finally {
      setBusy(false);
    }
  };

  const resume = selection && buildCustomResume(selection);

  return (
    <main className="chat">
      <section className="conversation">
        <h1>맞춤 이력서</h1>
        <p className="notice">하루 10번까지 쓸 수 있습니다. 입력한 내용은 AI 모델(Anthropic)에 전달되니 개인정보는 적지 마세요.</p>
        <ul className="messages" ref={list} aria-live="polite">
          <li>원하는 조건이나 채용 공고를 적어 주세요. 예: "Vue 경험이 있는 프론트엔드 개발자"</li>
          {messages.map((m, i) => (
            <li key={i} className={m.from}>
              {m.text}
              {m.showResumeLinks && (
                <div>
                  {ROLE_LINKS.map(([id, label]) => <Link key={id} to={`/resume/${id}`}>{label} 이력서</Link>)}
                </div>
              )}
            </li>
          ))}
          {busy && (
            <li className="loading">
              <Whale className="mascot" />
              만드는 중…
            </li>
          )}
        </ul>
        <form onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea
            aria-label="조건이나 채용 공고"
            rows={3}
            maxLength={MAX_INPUT_CHARS}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // 한글 조합 중의 Enter는 보내지 않는다.
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button type="submit" disabled={busy || !draft.trim()}>보내기</button>
        </form>
      </section>
      <section className="preview resume" aria-label="맞춤 이력서 미리보기" ref={preview}>
        {resume ? (
          <div className="reveal" key={revision}>
            <ResumeView resume={resume} />
          </div>
        ) : (
          <p className="empty">조건을 보내면 여기에 이력서가 나타납니다.</p>
        )}
      </section>
    </main>
  );
}
