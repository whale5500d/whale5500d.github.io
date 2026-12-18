# 개인 기술 블로그

- 용어: [GLOSSARY.md](GLOSSARY.md). 결정과 이유: [docs/adr/index.md](docs/adr/index.md).
- 이력서와 채팅의 유일한 근거: `app/content/resume/source.yaml`.
- 작업 지도와 티켓: `.scratch/v1/map.md` (로컬 전용, 커밋하지 않는다).

## 배포
- 사이트: main에 push하면 GitHub Actions가 배포한다.
- 채팅 서버: push로는 배포되지 않는다. `cd worker && npx wrangler deploy`.
- 비밀값: `npx wrangler secret put <이름>`은 사용자가 터미널 앱에서 입력한다. Claude Code의 `!`로 실행하면 빈 값이 저장된다.

## 채팅 판정을 바꿨을 때
`worker/`의 `npm test`는 모델을 부르지 않는다. 프롬프트나 판정 코드를 바꾸면 사용자에게 `npm run eval` 실행을 요청한다(API 비용 발생).
