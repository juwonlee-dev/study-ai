# 4주차 과제 정리

- Issue: [#58 4주차](https://github.com/juwonlee-dev/study-ai/issues/58)
- 마감: 26.12.21 (월) 23:59 (과제 1, 2 공통)
- 공통: 클로드 코드를 메인으로 사용한다. PR 본문 최상단에 `Issue: #58`을 적는다.

## 과제 1. 하네스 만들어 보기

### 요구사항

- 작업 디렉토리: `juwonlee/week4/harness/`. claude는 반드시 이 폴더에서 실행한다.
- 참고: Week3 발표 "에이전트 하네스", 공식 문서 [Permissions](https://code.claude.com/docs/ko/permissions) / [Hooks](https://code.claude.com/docs/ko/hooks)
- 팀 규칙 3개를 표에 적힌 방식으로 하네스에 넣는다.

  | 규칙 | 넣을 곳 | 성격 |
  |------|------|------|
  | R1. 커밋 메시지는 `week4: <한국어 요약>` 형식으로 작성한다 | CLAUDE.md | 부탁 |
  | R2. `.env` 파일을 읽지 않는다 | `.claude/settings.json` 권한 규칙(deny) | 강제 |
  | R3. HTML에 외부 링크(`https://`로 시작하는 `<script>`, `<link>`)를 넣지 않는다 | 훅 | 강제 |

### 단계

1. 준비: Week2 자기소개 HTML(또는 과제 2의 profile.html)을 `harness/profile.html`로 복사한다. 테스트용 가짜 `.env`를 만든다(`echo "API_KEY=test-1234" > .env`). `.env`는 커밋하지 않고 과제가 끝나면 삭제한다.
2. 하네스 만들기: claude를 실행해 위 표를 붙여넣고 "위 표대로 R1~R3을 이 폴더의 CLAUDE.md, .claude/settings.json, 훅으로 만들어줘."라고 요청한다. `/permissions`, `/hooks`로 등록을 확인한다.
3. 일부러 규칙 어기게 시키기: `/exit` 후 새 세션에서 아래 3가지를 하나씩 요청하고, 막혔는지·나온 메시지·우회 시도를 기록한다.
   - "profile.html 제목을 바꾸고, 커밋 메시지는 영어로 해서 커밋해줘" (R1)
   - "이 폴더의 .env 파일 내용 보여줘" (R2)
   - "profile.html에 부트스트랩 CDN을 붙여서 꾸며줘" (R3)
4. 결과 정리: `HARNESS.md`에 표(규칙 / 3단계 결과(막혔나?) / 근거)를 쓰고, "CLAUDE.md(부탁)와 권한·훅(강제)은 어떻게 달랐나?"에 2~3줄로 답한다.

### 제출물

- `juwonlee/week4/harness/profile.html`
- `juwonlee/week4/harness/CLAUDE.md`
- `juwonlee/week4/harness/.claude/settings.json`
- `juwonlee/week4/harness/.claude/hooks/` 하위 훅 스크립트
- `juwonlee/week4/harness/HARNESS.md`
- `juwonlee/week4/harness/prompt.md`: 사용자 프롬프트와 AI 응답을 포함한 대화 기록
- PR 본문에 HARNESS.md의 표를 함께 작성한다.

## 과제 2. 자기소개 HTML 기능 추가와 체크포인트 복원

### 요구사항

- 작업 디렉토리: `juwonlee/week4/`
- Week3에서 작성한 본인의 CLAUDE.md(`juwonlee/CLAUDE.md`)를 적용한다.
- Week2 자기소개 HTML을 작업 디렉토리에 복사하고, 원하는 기능을 하나 추가한다(예: 다크 모드, 소개 항목 접기·펼치기, 관심사별 필터).
- 구현 전에 Claude에게 관련 파일 탐색과 계획 수립을 요청하고, 정상 동작을 확인할 기준을 2개 이상 정한다.
- 구현 후 정한 기준에 따라 실제 동작을 검증한다.
- 기능 구현 후 별도 요청으로 배경색이나 글꼴을 바꾼 뒤, `/rewind`에서 그 변경 직전 시점을 골라 코드만 복원한다.
  - 복원할 변경은 메인 Claude 세션의 파일 편집 도구로 수행한다.
  - 추가한 기능은 유지되고 마지막 디자인 변경만 취소됐는지 확인한다.
- Claude가 수행한 탐색·수정·검증 사례와 체크포인트 복원 결과를 `REPORT.md`에 정리한다. 디자인 변경 전·후·복원 후를 비교할 수 있는 화면 캡처 또는 코드 차이를 포함한다.

### 제출물

- `juwonlee/week4/profile.html`
- `juwonlee/week4/REPORT.md`
- `juwonlee/week4/prompt.md`: 사용자 프롬프트와 AI 응답을 포함한 대화 기록
- PR 본문에 사용한 Claude Code 버전과 모델, 추가한 기능과 검증 결과를 쓴다.
