// 처음 들어온 화면인지 기록한다. 프리로더를 기다려야 하는 애니메이션이 쓴다.
// 서버(prerender)에서는 effect가 돌지 않아 항상 처음이고, 브라우저의 첫 렌더링과 같다.
export const entry = { path: null as string | null, left: false };
