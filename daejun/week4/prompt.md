# 최대준 Week4 – 자기소개 HTML 기능 추가 · 체크포인트 복원 대화 기록

> Week2 자기소개 HTML에 기능(다크 모드, 관심사 아이콘 위치 변경)을 추가하고, 디자인 변경 후 `/rewind`로 코드만 복원한 작업의 **전체 대화 기록**입니다.
> 본인이 작성한 프롬프트와 AI 응답을 순서대로 정리했습니다.

| 항목 | 내용 |
| --- | --- |
| 사용 AI 에이전트 | Claude Code 2.1.346 (CLI, Windows) |
| 모델 | Claude Opus 5.5 (`claude-opus-5-5`) |
| 작업 브랜치 | `week4/daejun` |
| 과제 이슈 | [#58 Week4](https://github.com/juwonlee-dev/study-ai/issues/58) |
| 결과물 | `daejun/week4/profile.html`, `daejun/week4/images/`, `daejun/week4/report/`, `daejun/week4/REPORT.md`, `daejun/week4/prompt.md`, `daejun/CLAUDE.md`(복원) |

---

## 1. 기능 추가 (다크 모드 + 관심사 아이콘 위치 변경)

### 🙋 질문

> ASSIGNMENT.md 해당 파일 내용 기반으로 week4 과제 작업을 할거야. week2 자기소개 HTML는 git를 통해 소스 받아. 추가 기능은 다크모드 기능과 '나의 흥미' 아이콘 3가지 위치를 변경하는 버튼 추가해줘. 여기까지 작업 후에 만들어진 HTML를 브라우저를 통해 나한데 검수받고 다음 작업 진행해.

### 🤖 답변

**작업 내용**
- `ASSIGNMENT.md`, `daejun/CLAUDE.md`, 저장소 상태 확인 (현재 브랜치 `week3/daejun`)
- `git fetch` 후 `origin/main`에 Week2 PR(#36)이 병합된 것을 확인 → `origin/main` 기준으로 `week4/daejun` 브랜치 생성
- `daejun/week2/profile.html`과 `images/`를 `daejun/week4/`로 복사, HTML 전체(414줄)와 `hero.png`를 읽고 구조 파악
- 계획과 검증 기준 공유 후 Edit 도구로 구현
  - 다크 모드: 우측 상단 버튼, `body.dark`에서 `:root` CSS 변수 덮어쓰기
  - 위치 변경: "My Interests" 제목 옆 버튼, 클릭 시 첫 아이콘을 맨 뒤로(`appendChild(firstElementChild)`)
- 헤드리스 Chrome으로 버튼 자동 클릭 테스트와 데스크톱·모바일 캡처
  - 다크 모드에서 구름 이미지가 밝게 튀어 `filter: brightness(0.45)` 추가
  - 모바일 캡처가 잘린 원인이 헤드리스 창 최소 폭(500px)임을 `innerWidth`로 확인 → 390px iframe으로 다시 캡처
  - 모바일에서 테마 버튼이 제목을 가리고, 위치 변경 버튼이 카드 밖으로 나가는 문제를 모바일 CSS로 수정
  - (중간에 `.toggle-btn + *`라는 의미 없는 선택자를 넣었다가 바로 삭제)
- 기본 브라우저로 `profile.html` 열기

**응답**

> 계획과 검증 기준입니다 (CLAUDE.md §4):
>
> 1. 다크모드: 우측 상단 토글 버튼, `body.dark`에서 CSS 변수만 덮어씀 → **기준 A**: 클릭 시 배경·카드·글자가 어두운 색으로 바뀌고, 다시 클릭하면 원래 색으로 돌아옴
> 2. 아이콘 위치 변경: "My Interests" 제목 옆 버튼, 클릭할 때마다 첫 번째 아이콘을 맨 뒤로 보냄 → **기준 B**: Movie·AI·Dev → AI·Dev·Movie → Dev·Movie·AI 순서로 바뀌고, 3번 누르면 처음 순서로 돌아옴. 구분선도 유지됨
> 3. **기준 C**: 다크모드에서도 위치 변경이 되고, 모바일 폭에서 레이아웃이 깨지지 않음
>
> 가정: "위치 변경"은 무작위 섞기 대신 한 칸씩 돌리는 방식으로 했습니다. 결과가 예측 가능해서 검증하기 쉽습니다.

> 다크모드와 '나의 흥미' 위치 변경 버튼을 넣었고, 기본 브라우저로 `daejun/week4/profile.html`을 열어 두었습니다. 화면을 확인해 주세요.
>
> **준비한 내용**
> - `origin/main`을 기준으로 `week4/daejun` 브랜치를 만들었습니다. week2 PR은 main에 이미 병합돼 있어서, week2 HTML과 이미지를 거기서 `daejun/week4/`로 그대로 복사했습니다.
> - **다크모드**: 오른쪽 위 "🌙 다크 모드" 버튼을 누르면 페이지 전체가 어두운 갈색 계열로 바뀝니다. 다시 누르면 원래 노란 테마로 돌아오고, 버튼 문구도 "☀️ 라이트 모드"와 번갈아 바뀝니다. 하단 구름 이미지는 다크모드에서 너무 밝게 튀어서 어둡게 낮췄습니다.
> - **위치 변경**: "My Interests" 제목 오른쪽 "🔄 위치 변경" 버튼을 누를 때마다 첫 번째 아이콘이 맨 뒤로 갑니다. 요청이 무작위로 섞는 것인지 분명하지 않아서, 결과를 예측하고 검증하기 쉬운 한 칸씩 돌리기로 정했습니다. 무작위가 좋으시면 바꾸겠습니다.
>
> **검증 결과** (헤드리스 Chrome으로 버튼을 자동 클릭해 확인)
>
> | 기준 | 결과 |
> |---|---|
> | A. 다크모드를 켜고 끄면 카드 색이 바뀌었다가 원래대로 돌아옴 | 통과. `rgb(251,249,237)` → `rgb(53,45,29)` → `rgb(251,249,237)` |
> | B. 위치 변경 버튼을 3번 누르면 처음 순서로 돌아옴 | 통과. Movie·AI·Dev → AI·Dev·Movie → Dev·Movie·AI → Movie·AI·Dev |
> | C. 다크모드에서도 위치 변경이 되고, 모바일 폭에서 레이아웃이 깨지지 않음 | 통과. 처음에는 390px 폭에서 테마 버튼이 "Hello, I'm"을 가리고, 위치 변경 버튼이 카드 밖으로 나갔습니다. 모바일 전용 CSS를 추가해 고쳤습니다. |
>
> **참고**
> - `daejun/CLAUDE.md`는 week3 브랜치에만 있고 아직 main에 병합되지 않아서, 지금 브랜치에는 없습니다. 내용은 읽어 두었고 그 지침대로 작업하고 있습니다. week4 PR에도 포함할지 정해 주세요.
> - 커밋과 push는 아직 하지 않았습니다.
>
> 검수해 주시고 괜찮으면 다음 단계로 넘어가겠습니다. 다음 단계는 과제 순서대로 배경색이나 글꼴을 바꾼 뒤 `/rewind`로 되돌리는 실습입니다.

---

## 2. 디자인 변경 (나중에 `/rewind`로 되돌릴 변경)

### 🙋 질문

> 확인했어, 다음 작업 진행하는데 배경색은 파랑색으로 바꿔주고 글꼴은 보기 편안한 걸로 알아서 변경해줘.

### 🤖 답변

**작업 내용**
- 변경 전 화면 캡처(`report/1-before.png`)와 비교용 HTML 사본 저장
- **메인 세션의 Edit 도구**로 수정 (`/rewind` 복원 대상이 되도록)
  - Google Fonts 링크를 Noto Sans KR로 교체
  - `--bg`, `--bg-bottom`, `body` 배경을 파란색 계열로 변경
  - `"Jua"`(7곳), `"Gaegu"`(2곳), `"Gowun Dodum"`(1곳)을 `"Noto Sans KR"`로 교체 (`replace_all`)
- 변경 후 캡처(`report/2-after-design.png`)와 코드 차이(`report/design-change.diff`) 저장, 브라우저로 열기

**응답**

> 배경을 파란색으로, 글꼴을 Noto Sans KR로 바꾸고 브라우저에 다시 열어 두었습니다.
>
> **바꾼 내용** (모두 Edit 도구로 수정)
> - **배경색**: 바깥 배경은 노란색(`#f3e6b4`)에서 하늘색(`#b9d7f5`)으로, 페이지 안쪽은 연노랑에서 연한 파랑(`#dcecfb`·`#d3e6fa`)으로 바꿨습니다.
> - **글꼴**: 장식용 손글씨체 3종(Jua·Gaegu·Gowun Dodum)을 읽기 편한 고딕체 Noto Sans KR로 통일했습니다.
> - 추가한 다크모드와 위치 변경 기능은 그대로 둡니다.
>
> 변경 후 캡처에서 상단 "Developer | ABL생명" 사이 구분선이 안 보였습니다. 원인은 확인하지 않았고, 곧 되돌릴 변경이라 그대로 두었습니다.
>
> **다음은 직접 해 주실 차례입니다.** `/rewind`는 사용자만 실행할 수 있습니다.
> 1. 입력창에 `/rewind`를 입력합니다.
> 2. 목록에서 **"확인했어, 다음 작업 진행하는데 배경색은 파랑색으로…"** 메시지 시점을 고릅니다. 이번 디자인 변경 직전 시점입니다.
> 3. **코드만 복원**(Restore code only)을 선택합니다. 대화 기록은 남겨야 REPORT.md와 prompt.md를 쓸 수 있습니다.

---

## 3. `/rewind` 실행 (사용자)

> 사용자가 `/rewind`에서 디자인 변경 요청 직전 시점을 고르고 **코드만 복원**을 선택했습니다. `profile.html`은 디자인 변경 전 상태로 돌아갔고, 대화 기록은 남았습니다.

---

## 4. 남은 작업 처리 + CLAUDE.md 복원

### 🙋 질문

> 남은 작업 전체 처리해. 그리고 CLAUDE.md 파일은 왜 삭제 된거야 다시 원복시켜놔.

### 🤖 답변

**작업 내용**
- 복원 검증: 디자인 변경 직전 사본과 현재 `profile.html`을 `git diff --no-index`로 비교 → **차이 없음**. 두 버튼(`theme-toggle`, `shuffle-interests`)도 남아 있음
- CLAUDE.md 원인 확인: `git log --all -- daejun/CLAUDE.md` → week3 브랜치 커밋(`1b36fa9`)에만 있음
- `git checkout week3/daejun -- daejun/CLAUDE.md`로 복원 (59줄)
- 복원 후 화면 캡처(`report/3-after-rewind.png`), 기능 캡처를 `report/`로 옮기고 비교용 임시 사본 삭제
- `REPORT.md`, `prompt.md` 작성
- 커밋·push·PR은 CLAUDE.md 규칙에 따라 요약을 보여주고 승인 대기

**응답**

> `/rewind`가 정확히 적용됐습니다. 현재 `profile.html`은 디자인 변경 전 사본과 한 줄도 다르지 않고, 두 버튼도 그대로 있습니다.
>
> **CLAUDE.md 원인**: 파일이 삭제된 것은 아닙니다. CLAUDE.md는 week3 브랜치 커밋(`1b36fa9`)에만 들어 있는데, week3 PR이 아직 main에 병합되지 않았습니다. 그래서 main을 기준으로 week4 브랜치로 바꾸면서 작업 폴더에서만 보이지 않게 된 것입니다. week3 브랜치에서 가져와 복원했습니다.
>
> REPORT.md와 prompt.md를 작성했습니다. 커밋·push·PR 내용을 확인해 주시면 진행하겠습니다.
