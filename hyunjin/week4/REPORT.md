# Week4 과제 2 결과 보고서 — 관심사별 필터 + 체크포인트 복원

- 도구: Claude Code v2.1.353 / 모델: Opus 5.5
- 적용한 CLAUDE.md: `hyunjin/CLAUDE.md` (Week3 작성)
- 결과물: `week4/profile.html` (week2 자기소개 HTML에 관심사별 필터 추가)

## 1. 탐색

구현 전에 Claude에게 파일 탐색과 계획 수립을 요청했다. Claude는 week2 `profile.html`을 `week4/`로 복사한 뒤 구조를 읽고 다음을 정리했다.

- `.profile` 안에 소개 카드(`header.intro`) 1개와 관심사 카드(`section.card`) 4개(스터디 참여 목적, 취미, 좋아하는 것, 애착 캐릭터)가 있고, 각 카드 제목은 `h2.label`이다.
- JS는 없다. CSS는 `<style>` 하나에 있고, 색상은 `:root` 변수 4개로 관리한다. 반응형은 540px 미디어 쿼리로 처리한다.
- CLAUDE.md의 week2 조건(`<img>`, `data:`, `url()`, `src=` 금지)을 이어서 지켜야 하므로, JS는 인라인 `<script>`로만 넣는다.

## 2. 계획과 검증 기준

| 단계 | 내용 |
| --- | --- |
| 필터 바 | 소개 카드 아래에 `<nav class="filters">`를 두고 버튼 5개(`전체 · 스터디 · 취미 · 좋아하는 것 · 캐릭터`)를 넣는다. 선택된 버튼은 `--lavender`로 채운다. |
| 카드 분류 | 관심사 카드 4개에 `data-topic="study / hobby / food / character"`를 붙인다. 소개 카드와 footer는 항상 보인다. |
| 동작 | 버튼을 누르면 해당 카드만 남기고 나머지에 `hidden`을 건다. 선택 상태는 `aria-pressed`로 표시하고, URL 해시(`#hobby`)에 반영해 해시가 붙은 주소로 열면 그 필터가 적용된다. |
| 반응형 | 540px 이하에서 버튼 간격과 여백을 줄인다. |

구현 전에 정한 정상 동작 기준은 다음 3개다.

1. 각 필터를 고르면 해당 카드 1개만 보이고, `전체`를 고르면 4개 모두 보인다. 소개 카드와 footer는 항상 보인다.
2. 선택된 버튼 하나만 `aria-pressed="true"`이고 색으로 강조된다. 잘못된 해시로 열면 `전체`가 선택된다.
3. week2 금지 항목 점검을 통과하고, 540px 이하 화면에서 버튼이 넘치지 않는다.

## 3. 수정

Claude가 Edit 도구로 `profile.html`을 고쳤다.

- CSS: `.filters`, `.filters button`, `[aria-pressed="true"]` 강조, `:focus-visible` 외곽선, `.card[hidden] { display: none; }`, 540px 이하 버튼 크기 조정을 추가했다.
- HTML: 필터 `<nav>`와 버튼 5개를 추가하고, 관심사 카드 4개에 `data-topic`을 붙였다.
- JS: `applyFilter(topic)` 함수를 만들었다. 버튼 클릭과 `hashchange`, 페이지 로드 시점에 호출된다. 알 수 없는 값은 `all`로 처리한다.

## 4. 검증

headless Chrome으로 해시를 바꿔 가며 페이지를 열고 DOM을 확인했다(`--dump-dom`).

| 해시 | 보이는 카드 | 선택된 버튼 | 소개/footer |
| --- | --- | --- | --- |
| (없음) | study hobby food character | all | 1/1 |
| `#all` | study hobby food character | all | 1/1 |
| `#study` | study | study | 1/1 |
| `#hobby` | hobby | hobby | 1/1 |
| `#food` | food | food | 1/1 |
| `#character` | character | character | 1/1 |
| `#abc` (잘못된 값) | study hobby food character | all | 1/1 |

| 기준 | 결과 | 근거 |
| --- | --- | --- |
| 1. 필터별 카드 표시 | 통과 | 위 표. 필터마다 카드 1개, `전체`는 4개, 소개와 footer는 항상 표시 |
| 2. 선택 버튼 1개, 잘못된 해시 처리 | 통과 | 매번 `aria-pressed="true"` 버튼이 1개. `#abc`는 `전체`로 처리 |
| 3. 금지 항목, 작은 화면 | 통과 | `grep -nE '<img\|<canvas\|data:\|url\(\|src=' week4/profile.html` 출력 없음. 500px 폭에서 버튼 5개가 한 줄에 들어감 |

| 전체 | 취미 필터 | 작은 화면(500px, 좋아하는 것) |
| --- | --- | --- |
| ![전체](screenshots/1-feature-all.png) | ![취미](screenshots/1-feature-hobby.png) | ![모바일](screenshots/1-feature-mobile.png) |

처음에는 400px 폭으로 찍었는데 오른쪽이 잘려 보였다. 확인해 보니 headless Chrome은 화면 폭을 500px보다 좁게 만들지 못해서 생긴 현상이었다. 그래서 540px 이하 스타일이 적용되는 500px로 다시 찍었다. 클릭 동작은 사용자가 브라우저에서 직접 눌러 확인했다.

## 5. 체크포인트 복원 (`/rewind`)

기능 구현을 마친 뒤 별도 요청으로 배경색과 글꼴을 바꾸고, `/rewind`로 그 변경 직전 시점의 코드만 복원했다. 성공하기까지 네 번 시도했고, 실패한 시도에서 `/rewind`가 무엇을 되돌리고 무엇을 되돌리지 못하는지 확인할 수 있었다.

| 시도 | 환경 | 결과 | 원인 |
| --- | --- | --- | --- |
| 1 | Orca 앱 세션 | 실패. 파일이 그대로 | 이 세션은 Orca 앱 안에서 실행돼(`CLAUDE_CODE_ENTRYPOINT=orca`) 체크포인트 폴더(`file-history/<세션>`)가 비어 있었다. 저장된 스냅샷이 없어 되돌릴 것이 없었다. |
| 2 | CLI (`week4`) | 엉뚱한 파일만 복원 | 1회차 디자인 변경을 되돌리지 않은 채 시작해서, Claude가 `week4/profile.html`이 이미 민트라고 판단했다. 그래서 `harness/profile.html`을 Edit로 고치고, Bash로 `cd harness`한 뒤 `harness/prompt.md`에 `cat >>`로 기록을 덧붙였다. `/rewind`로 `harness/profile.html`은 복원됐지만 `prompt.md`에 덧붙인 기록은 남았다(`session-rewind1.txt`). |
| 3 | CLI (`week4`) | 실패 | Claude가 Edit 대신 Bash `sed -i`로 `week4/profile.html`을 고쳤다. `/rewind`는 Bash로 바꾼 파일을 추적하지 않아 코드가 그대로였다. 대화만 되감겨 같은 요청을 다시 보냈고, Claude가 또 `harness/`를 고쳤다(`session-rewind2.txt`). |
| 4 | CLI (`week4`) | **성공** | 요청에 "Bash(sed 등) 말고 Edit 도구로만 수정하고, 다른 파일은 건드리지 마"를 명시했다. Claude가 Edit 2번으로 고쳤고, `/rewind` → Restore code로 복원됐다(`session-rewind3.txt`). |

### 4회차 흐름

1. 20:48: CLI에서 디자인 변경을 요청했다. Claude가 `Update(profile.html)`(Edit) 2번으로 배경과 글꼴을 바꿨다.
2. 20:49:07: `/rewind`에서 변경 요청 메시지를 고르고 Restore code를 선택했다. `profile.html`이 다시 쓰였다.
3. 대화는 남기고 코드만 되돌렸다. 복원 뒤 `/export`로 대화를 저장했다.

### 코드 차이

디자인 변경 전 → 변경 후 (복원 후는 변경 전과 같음):

```diff
@@ body @@
-        font-family: "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif;
-        background: #f8f3ff;
+        font-family: "AppleMyungjo", "Nanum Myeongjo", "Noto Serif KR", Georgia, serif;
+        background: #effbf6;
@@ .page @@
-          linear-gradient(135deg, #f2e6ff 4%, #fce9f4 55%, #e9ddff);
+          linear-gradient(135deg, #e3f8ef 4%, #f0fbf5 55%, #d6f3e6);
```

복원 확인:

- 디자인 변경 전에 저장한 사본과 복원 후 `profile.html`을 `diff`로 비교했다. 차이가 없다.
- 필터 기능은 남아 있다. 버튼 5개와 `data-topic` 카드 4개가 그대로 있고, `#hobby`로 열면 hobby 카드만 보인다.
- 디자인 변경 전과 복원 후 캡처의 MD5가 같다(`b10b2147…`).

| 변경 전 | 변경 후 (민트 + 명조체) | 복원 후 |
| --- | --- | --- |
| ![변경 전](screenshots/0-design-before.png) | ![변경 후](screenshots/2-design-after.png) | ![복원 후](screenshots/3-restored.png) |

변경 후 캡처는 4회차 CLI 세션 기록에 남은 Edit 입력 2개를 복원 후 파일에 다시 적용한 사본으로 찍었다.

### 배운 점

- `/rewind`는 Claude의 **Edit·Write 도구로 바꾼 파일만** 되돌린다. Bash(`sed`, `cat >>`, `python3`)로 바꾼 파일은 되돌리지 않는다. 그래서 되돌릴 가능성이 있는 작업은 Edit로만 하도록 요청에 명시하는 게 안전하다.
- 체크포인트가 저장되는 환경인지도 확인해야 한다. Orca 앱 세션에서는 스냅샷이 저장되지 않았다.
- 복원한 뒤 입력창에 다시 채워진 요청을 그대로 보내면 같은 변경이 반복된다. 2·3회차에서는 이미 바뀐 파일을 보고 Claude가 다른 파일(`harness/`)을 고쳤다.
- export 기록 맨 위의 경로는 시작 폴더가 아니라 Bash `cd` 이후의 현재 폴더다. 그래서 처음에 CLI를 `harness`에서 실행했다고 잘못 판단했고, 세션 원본(`~/.claude/projects/…`)의 `cwd`를 보고서야 바로잡았다.
