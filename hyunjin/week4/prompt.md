# Week4 과제 2 AI 대화 기록 — 관심사별 필터 + 체크포인트 복원

- 도구: Claude Code v2.1.353 / 모델: Opus 5.5
- 메인 세션은 Orca 앱 안의 Claude Code에서 진행했다. `/rewind` 실습은 이 환경에서 체크포인트가 저장되지 않아 터미널 CLI(`hyunjin/week4/`에서 실행)에서 진행했다.

---

## 메인 세션 — 탐색·계획·구현·검증

### 사용자 프롬프트 1

> 과제 2 시작 (추가할 기능: 관심사별 필터)

### AI 응답 요약

week2 `profile.html`을 `week4/profile.html`로 복사하고 구조를 탐색했다.

- 소개 카드 1개와 관심사 카드 4개(스터디 참여 목적, 취미, 좋아하는 것, 애착 캐릭터)가 있다.
- JS는 없고, 색상은 `:root` 변수로 관리한다.
- week2 금지 조건을 이어서 지켜야 하므로 JS는 인라인 `<script>`로만 넣는다.

구현 계획으로 필터 바(`전체 · 스터디 · 취미 · 좋아하는 것 · 캐릭터`), `data-topic` 분류, `hidden`과 `aria-pressed` 토글, URL 해시 반영, 540px 이하 반응형을 제안했다. 정상 동작 기준은 3개로 정했다.

1. 필터별로 해당 카드 1개만 보이고 `전체`는 4개 모두 보인다.
2. 선택된 버튼은 하나만 강조되고, 잘못된 해시는 `전체`로 처리한다.
3. 금지 항목 grep을 통과하고, 작은 화면에서 넘치지 않는다.

### 사용자 프롬프트 2

> 구현해

### AI 응답 요약

Edit 도구로 CSS(필터 버튼, 선택 강조, 포커스 외곽선, 540px 이하 조정), HTML(필터 `<nav>`, `data-topic`), 인라인 JS(`applyFilter`, 클릭과 `hashchange` 처리)를 추가했다.

headless Chrome `--dump-dom`으로 해시 7가지(없음, `all`, `study`, `hobby`, `food`, `character`, `abc`)를 열어 확인했다. 필터마다 카드 1개만 보였고, `전체`와 잘못된 해시는 4개 모두 보였다. 소개 카드와 footer는 항상 보였고, 선택된 버튼은 매번 1개였다. 금지 항목 grep은 출력이 없었다.

작은 화면 캡처는 처음에 400px로 찍었더니 오른쪽이 잘려 보였다. headless Chrome이 화면 폭을 500px보다 좁게 만들지 못해서 생긴 현상이라, 500px로 다시 찍었다. 브라우저로 파일을 열어 사용자가 직접 클릭해 확인하도록 했다.

### 사용자 프롬프트 3

> 배경색을 민트 계열로 바꾸고 글꼴을 세리프체로 바꿔줘

### AI 응답 요약

Edit 도구로 `body` 글꼴을 명조체(`AppleMyungjo`, `Nanum Myeongjo`, `Noto Serif KR`, Georgia), `body` 배경을 `#effaf6`, `.page` 그라데이션을 민트로 바꾸고, 변경 후 화면을 캡처했다.

### 사용자 프롬프트 4

> 복원 끝 (`/rewind` → Restore code 실행 후)

### AI 응답 요약

파일 수정 시각과 내용을 확인했더니 디자인 변경 이후 한 번도 바뀌지 않았다. 이 세션의 체크포인트 폴더(`file-history/<세션 ID>`)가 비어 있었고, 세션이 Orca 앱 안에서 실행 중(`CLAUDE_CODE_ENTRYPOINT=orca`)이라 스냅샷이 저장되지 않는 것으로 판단했다. 3~4단계는 터미널 CLI에서 다시 하자고 제안했다.

### 사용자 프롬프트 5~6

> CLI 복원 끝

### AI 응답 요약

두 번 모두 `week4/profile.html`은 복원되지 않았다. 처음에는 export 기록 맨 위의 경로를 보고 CLI를 `harness`에서 실행했다고 판단했다. 사용자가 "week4 경로로 했다"고 바로잡아 CLI 세션 원본(`~/.claude/projects/…-week4/*.jsonl`)의 `cwd`와 도구 호출을 확인했고, 실제 원인을 찾았다.

- 2회차: 1회차 디자인 변경을 되돌리지 않은 채 시작해서, CLI의 Claude가 `harness/profile.html`을 대신 고쳤다. 이 파일은 `/rewind`로 복원됐지만, Bash `cat >>`로 덧붙인 `harness/prompt.md`는 남았다.
- 3회차: CLI의 Claude가 Edit 대신 Bash `sed -i`로 고쳐서 `/rewind`가 되돌리지 못했다. 대화만 되감긴 뒤 같은 요청을 다시 보내자 Claude가 또 `harness/`를 고쳤다.

매번 `week4/profile.html`의 디자인 변경을 Edit로 되돌렸다. `harness/`는 `git checkout`으로 커밋된 상태로 되돌렸다.

### 사용자 프롬프트 7

> CLI 복원 끝

### AI 응답 요약

`week4/profile.html`이 디자인 변경 전 사본과 완전히 같아졌다. 필터 기능도 그대로였고, `harness/`에는 바뀐 파일이 없었다. CLI 세션 원본에서 Edit 2번(20:48)과 파일 재작성(20:49:07)을 확인했다. Edit 입력을 다시 적용한 사본으로 변경 후 캡처를 찍고, 복원 후 캡처를 찍어 변경 전과 MD5가 같음을 확인했다. 이 내용을 `REPORT.md`에 정리했다.

---

## CLI 세션 (`hyunjin/week4/`) — 디자인 변경과 `/rewind`

### 사용자 프롬프트 (4회차, 성공)

> 이 폴더의 profile.html만 배경색을 민트 계열로, 글꼴을 세리프체로 바꿔줘. Bash(sed 등) 말고 Edit 도구로만 수정하고, 다른 파일(harness/, prompt.md)은 건드리지 마.

### AI 응답 요약

Edit 도구(`Update(profile.html)`) 2번으로 바꿨다.

- `body` 배경: `#f8f3ff` → `#effbf6`
- `.page` 그라데이션: 연보라·분홍 → 민트(`#e3f8ef` → `#f0fbf5` → `#d6f3e6`)
- `body` 글꼴: `"AppleMyungjo", "Nanum Myeongjo", "Noto Serif KR", Georgia, serif`

보라색 포인트 색과 `harness/`, `prompt.md`는 건드리지 않았다고 알렸다.

### `/rewind`

변경 요청 메시지를 골라 **Restore code**를 실행했다. `profile.html`이 변경 전 상태로 되돌아갔고, 대화는 그대로 남았다.

이전 시도(2·3회차) 기록은 `session-rewind1.txt`, `session-rewind2.txt`에 있다.
