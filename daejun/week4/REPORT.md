# Week4 작업 보고서 – 자기소개 HTML 기능 추가와 체크포인트 복원

| 항목 | 내용 |
| --- | --- |
| 사용 AI 에이전트 | Claude Code 2.1.346 (CLI, Windows) |
| 모델 | Claude Opus 5.5 (`claude-opus-5-5`) |
| 작업 브랜치 | `week4/daejun` |
| 과제 이슈 | [#58 Week4](https://github.com/juwonlee-dev/study-ai/issues/58) |
| 작업 지침 | [`daejun/CLAUDE.md`](../CLAUDE.md) |
| 결과물 | `daejun/week4/profile.html`, `daejun/week4/images/`, `daejun/week4/report/`, `REPORT.md`, `prompt.md` |
| 추가 기능 | ① 다크 모드 토글 ② '나의 흥미(My Interests)' 아이콘 3개 위치 변경 버튼 |

---

## 1. 탐색 – Claude가 확인한 것

| 탐색 대상 | 방법 | 확인한 내용 |
| --- | --- | --- |
| 과제 안내 | `ASSIGNMENT.md` 읽기 | 작업 디렉토리 `daejun/week4/`, 브랜치 `week4/daejun`, 기능 1개 이상 추가 + 검증 기준 2개 이상 |
| 작업 지침 | `daejun/CLAUDE.md` 읽기 | 가정 명시, 최소 코드, 외과적 수정, 검증 기준 먼저 정하기 |
| Week2 원본 위치 | `git fetch` → `git ls-tree origin/main daejun` | Week2 PR(#36)이 `main`에 병합돼 있어 `daejun/week2/profile.html`과 `images/` 21개를 그대로 가져올 수 있음 |
| 원본 HTML 구조 | `profile.html` 414줄 전체 읽기 | 색상은 대부분 `:root`의 CSS 변수(`--bg`, `--card`, `--ink` 등 14개)로 관리 → 다크 모드는 **변수만 덮어쓰면** 됨. 단 `body` 배경(`#f3e6b4`)과 `.page` 그림자는 값이 직접 들어가 있어 따로 덮어써야 함 |
| 관심사 영역 | `.interests` 그리드 마크업 | 3개 `.interest` 형제 요소, 구분선은 `.interest + .interest`의 `border-left`로 그려짐 → DOM 순서만 바꿔도 구분선이 자동으로 맞음 |
| 이미지 | `hero.png` 확인 | 배경이 투명한 PNG라서 어두운 배경에도 그대로 쓸 수 있음 |
| 브라우저 환경 | Chrome/Edge 경로 확인 | 헤드리스 Chrome으로 자동 검증 가능 |

## 2. 계획과 검증 기준 (구현 전에 정함)

```
1. 다크 모드: 우측 상단 토글 버튼, body.dark에서 CSS 변수만 덮어씀
   → 기준 A: 클릭 시 배경·카드·글자가 어두운 색으로 바뀌고, 다시 클릭하면 원래 색으로 복귀
2. 아이콘 위치 변경: "My Interests" 제목 옆 버튼, 클릭할 때마다 첫 아이콘을 맨 뒤로 보냄
   → 기준 B: Movie·AI·Dev → AI·Dev·Movie → Dev·Movie·AI, 3번 누르면 처음 순서로 복귀. 구분선 유지
3. → 기준 C: 다크 모드에서도 위치 변경이 동작하고, 모바일 폭에서 레이아웃이 깨지지 않음
```

**세운 가정**: "위치 변경"은 무작위 섞기 대신 **한 칸씩 돌리기**로 구현했다. 결과가 예측 가능해서 검증하기 쉽기 때문이다(사용자에게 알리고 진행).

## 3. 수정 – 구현 내용

원본 대비 추가된 코드는 CSS 약 45줄, 버튼 2개, JS 10줄이다. 기존 코드는 수정하지 않았다.

```html
<!-- 버튼 2개 -->
<button type="button" class="toggle-btn theme-btn" id="theme-toggle">🌙 다크 모드</button>
<button type="button" class="toggle-btn" id="shuffle-interests">🔄 위치 변경</button>
```

```css
/* 다크 모드: :root 변수만 덮어쓰기 */
body.dark {
  --bg: #2b2416; --card: #352d1d; --line: #5a4a2a; --ink: #f5e9c8; /* … 14개 */
  background: #1c1810;
}
body.dark .page { box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); }
body.dark .cloud { filter: brightness(0.45); }
```

```js
const themeBtn = document.getElementById('theme-toggle');
themeBtn.addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark');
  themeBtn.textContent = dark ? '☀️ 라이트 모드' : '🌙 다크 모드';
});

document.getElementById('shuffle-interests').addEventListener('click', () => {
  const interests = document.querySelector('.interests');
  interests.appendChild(interests.firstElementChild);   // 첫 아이콘을 맨 뒤로
});
```

## 4. 검증 – 기준별 실제 결과

헤드리스 Chrome에 테스트 스크립트를 붙인 사본(스크래치 폴더, 제출 파일은 건드리지 않음)을 열어 버튼을 자동으로 클릭하고, 결과를 `document.title`로 출력했다.

```
start MAD rgb(251, 249, 237) | 1:ADM | 2:DMA | 3:MAD |
dark=true rgb(53, 45, 29) | dark+1:ADM | dark=false rgb(251, 249, 237)
```
(M=Movie, A=Artificial Intelligence, D=Development, rgb는 `.card` 배경색)

| 기준 | 결과 | 근거 |
| --- | --- | --- |
| A. 다크 모드 켜기/끄기 | ✅ 통과 | 카드 배경 `rgb(251,249,237)` → `rgb(53,45,29)` → `rgb(251,249,237)` |
| B. 위치 변경 3회 후 복귀 | ✅ 통과 | `MAD → ADM → DMA → MAD` |
| C. 다크 모드 중 위치 변경 / 모바일 레이아웃 | ✅ 통과 (1차 실패 후 수정) | 다크 상태에서 `ADM`으로 이동. 모바일은 아래 문제를 고친 뒤 통과 |

| 다크 모드 + 위치 1회 변경 (데스크톱) | 모바일 390px (라이트 / 다크) |
| --- | --- |
| ![다크 모드](report/feature-dark.png) | ![모바일](report/feature-mobile.png) |

### 검증 중 발견해 고친 문제

| 문제 | 원인 | 조치 |
| --- | --- | --- |
| 다크 모드에서 하단 구름이 너무 밝음 | 구름이 노란색 PNG 이미지라 CSS 변수가 적용되지 않음 | `body.dark .cloud { filter: brightness(0.45); }` |
| 처음 찍은 모바일 캡처가 오른쪽에서 잘림 | 헤드리스 Chrome 창 최소 폭이 500px(`innerWidth` 확인)이라 생긴 **캡처 도구 문제**이며 실제 레이아웃 문제가 아님 | 폭 390px iframe 안에 넣어 다시 캡처 |
| 모바일에서 테마 버튼이 "Hello, I'm"을 가림 | 모바일에서는 제목이 가운데 정렬이라 우측 상단 버튼과 겹침 | 모바일에서 버튼을 작게 하고 `.hero-text` 위쪽 여백 36px 추가 |
| 모바일에서 "My Interests"가 두 줄로 꺾이고 버튼이 카드 밖으로 나감 | 제목 + 장식선 + 버튼 폭이 카드 폭(약 310px)보다 큼 | 모바일에서 줄바꿈 금지, 장식선 숨김, 버튼 축소 후 오른쪽 정렬 |

## 5. 체크포인트 복원 (`/rewind`)

### 진행 순서
1. 기능 구현과 검증을 끝내고 사용자 검수를 받음
2. 별도 요청: **"배경색은 파랑색으로 바꿔주고 글꼴은 보기 편안한 걸로 알아서 변경해줘."**
3. Claude가 **메인 세션의 Edit 도구**로 수정함(Edit 5회, 그중 2회는 `replace_all`)
   - 배경: `body` `#f3e6b4` → `#b9d7f5`, `--bg` `#fdf3c8` → `#dcecfb`, `--bg-bottom` `#fdf1bd` → `#d3e6fa`
   - 글꼴: Jua·Gaegu·Gowun Dodum(손글씨체) → **Noto Sans KR**(고딕체)로 통일, Google Fonts 링크 교체
4. 사용자가 `/rewind`에서 디자인 변경 요청 **직전 시점**을 고르고 **코드만 복원**(대화는 유지)을 선택
5. Claude가 복원 결과를 검증

### 디자인 변경 전 · 후 · 복원 후 비교

| ① 변경 전 | ② 디자인 변경 후 | ③ `/rewind` 복원 후 |
| --- | --- | --- |
| ![변경 전](report/1-before.png) | ![변경 후](report/2-after-design.png) | ![복원 후](report/3-after-rewind.png) |
| 노란 배경, 손글씨체 | 파란 배경, Noto Sans KR | ①과 같음 |

### 코드 차이 (변경 전 → 변경 후, 전체는 [`report/design-change.diff`](report/design-change.diff))

```diff
-  <link href="https://fonts.googleapis.com/css2?family=Jua&family=Gaegu:wght@700&family=Gowun+Dodum&display=swap" rel="stylesheet">
+  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&display=swap" rel="stylesheet">
-      --bg: #fdf3c8;
-      --bg-bottom: #fdf1bd;
+      --bg: #dcecfb;
+      --bg-bottom: #d3e6fa;
-      background: #f3e6b4;
-      font-family: "Gowun Dodum", "Malgun Gothic", sans-serif;
+      background: #b9d7f5;
+      font-family: "Noto Sans KR", "Malgun Gothic", sans-serif;
-      font-family: "Jua", sans-serif;          (× 7곳)
+      font-family: "Noto Sans KR", sans-serif;
-      font-family: "Gaegu", cursive;           (× 2곳)
+      font-family: "Noto Sans KR", sans-serif;
```

### 복원 결과 검증

| 확인 항목 | 방법 | 결과 |
| --- | --- | --- |
| 디자인 변경만 취소됐는가 | 디자인 변경 직전에 떠 둔 `profile.html` 사본과 복원 후 파일을 `git diff --no-index`로 비교 | ✅ **차이 없음**(바이트 단위로 같음) |
| 추가한 기능은 남아 있는가 | `theme-toggle` / `shuffle-interests` 검색, 화면 확인 | ✅ 두 버튼과 스크립트 모두 남아 있음 (③ 캡처의 "다크 모드"·"위치 변경" 버튼) |
| 화면이 변경 전과 같은가 | ①과 ③ 캡처 비교 | ✅ 노란 배경과 손글씨체로 돌아옴 |

> 참고: 디자인 변경 후 캡처(②)에서 상단 "Developer | ABL생명" 사이 구분선이 보이지 않았다. 곧 되돌릴 변경이라 원인은 조사하지 않았고, 복원 후(③)에는 다시 보인다.

## 6. 기타

- `daejun/CLAUDE.md`는 Week3 브랜치에서만 커밋돼 있고 Week3 PR이 아직 병합되지 않았다. 그래서 `main` 기준으로 만든 `week4/daejun` 브랜치로 옮기자 작업 폴더에서 보이지 않았다. `git checkout week3/daejun -- daejun/CLAUDE.md`로 같은 내용을 복원해 이번 PR에 포함한다.
- 검증용 테스트 사본과 임시 파일은 스크래치 폴더에만 만들었고, 비교용으로 잠시 둔 HTML 사본은 검증 후 삭제했다.
