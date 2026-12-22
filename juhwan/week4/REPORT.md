# Week4 과제 2. 기능 추가와 체크포인트 복원 보고서

## 요약

| 항목 | 결과 |
|---|---|
| 환경 | Claude Code `2.1.353`, 모델 `claude-opus-5-5`, 작업 규칙 `juhwan/CLAUDE.md`(Week3) 적용 |
| 추가한 기능 | 라이트/다크 테마 전환 버튼 (선택을 localStorage에 저장) |
| 확인 기준 | C1 전환 동작, C2 새로고침 후 유지, C3 저장값이 없으면 원본 디자인과 동일 → 모두 통과 |
| 디자인 변경 | 배경 그라데이션을 초록 계열로 변경 (`--bg` 변수 2줄) |
| `/rewind` 복원 | 세 번째 시도에서 성공. 복원 후 파일이 기능 구현 직후 파일과 바이트 단위로 같음(SHA-1 `ae50e72…`). 기능 검증 재실행도 모두 통과 |

## 1. 탐색

구현 전에 관련 파일을 읽고 바꿀 지점을 정했다.

| 확인한 것 | 결과 |
|---|---|
| `juhwan/week2/profile.html` | 74줄 단일 파일. `<script>` 없음. 외부 리소스는 7번째 줄 Pretendard CSS 하나 |
| 고정 색상 | 15~42번째 줄에 9곳 (`body` 글자·배경, `.card` 테두리·배경, `.avatar`, `.hello`, `dt`, `hr`, `.why`) |
| 검증 도구 | 시스템 Chrome과 로컬 npx 캐시의 Playwright. 내장 브라우저(chromium-1248)가 없어서 `channel: 'chrome'`으로 실행 |

`cp juhwan/week2/profile.html juhwan/week4/profile.html`로 복사한 뒤 `cmp`로 원본과 같은지 확인했다.

## 2. 계획과 확인 기준

실제 진행 순서: 이슈는 구현 전에 탐색·계획을 요청하고 기준을 정하라고 하지만, 이번에는 그 요청을 따로 하지 않았다. "과제 2 진행해주세요" 한 번의 요청 안에서 탐색 → 복사 → Edit 6회 → 검증이 이어졌고, 아래 계획과 C1~C3는 구현과 검증이 끝난 뒤의 보고에서 처음 기록됐다(`prompt.md` Turn 2). 그 보고에는 "미리 정한 기준"이라고 적혀 있지만, 구현 전에 정했다는 기록은 없다.

- 계획: 고정 색 9곳을 CSS 변수 8개로 바꾼다. `:root`에는 원본 값을, `[data-theme="light"]`에는 라이트 값을 둔다. 오른쪽 위에 전환 버튼을 둔다. `<head>`에서 화면을 그리기 전에 저장된 테마를 적용해 깜빡임을 막는다.
- 확인 기준

| 기준 | 내용 | 검증 방법 |
|---|---|---|
| C1 | 클릭하면 `html[data-theme]`, 배경·글자색, 버튼 문구가 바뀐다 | Playwright로 클릭한 뒤 계산된 스타일과 속성 비교 |
| C2 | 새로고침해도 선택이 유지된다 | 라이트로 바꾸고 새로고침, 다크로 되돌리고 새로고침 |
| C3 | 저장값이 없으면 원본(Week2)과 똑같다 | 두 파일에서 요소 8개의 `color`·`background-image`·`border-top-color` 비교 |

## 3. 수정

메인 세션의 Edit 도구로 6번 수정했다(74줄 → 130줄). 주요 변경은 아래와 같다.

```diff
+<script>
+  if (localStorage.getItem('theme') === 'light') {
+    document.documentElement.dataset.theme = 'light';
+  }
+</script>
 <style>
+  :root {
+    --text: #fff;
+    --bg: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);
+    ...
+  }
+  [data-theme="light"] {
+    --text: #1e1b4b;
+    --bg: linear-gradient(160deg, #f5f3ff 0%, #ede9fe 45%, #e0e7ff 100%);
+    ...
+  }
-    color: #fff;
-    background: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);
+    color: var(--text);
+    background: var(--bg);
+  .theme-toggle { position: fixed; top: 24px; right: 24px; min-height: 44px; ... }
 ...
+  <button type="button" class="theme-toggle">라이트 모드</button>
+  <script> ... 클릭 시 data-theme 전환과 localStorage 저장, renderToggle() ... </script>
```

## 4. 검증

| 기준 | 결과 | 근거 (Playwright 출력) |
|---|---|---|
| C1 | 통과 | 클릭 후 `[ 'light', '다크 모드', 'light' ]` (상태, 버튼 문구, 저장값). body가 `rgb(255,255,255)` + 보라 그라데이션에서 `rgb(30,27,75)` + 연보라 그라데이션으로 바뀜 |
| C2 | 통과 | 새로고침 후 `[ 'light', '다크 모드' ]`, 다크로 되돌리고 새로고침 후 `[ '(없음)', '라이트 모드', 'dark' ]` |
| C3 | 통과 | `원본과 계산된 스타일 일치: 8/8` |
| 추가 | 통과 | Tab으로 버튼에 포커스, Enter로 전환. 모바일 390px에서 버튼 아래 끝 68px, 카드 위 끝 99px라 겹치지 않음. 페이지 오류 없음 |

PR 리뷰 반영: 처음에는 버튼에 `aria-pressed`를 함께 붙였다. 그런데 버튼 문구는 "누르면 바뀔 테마"(라이트 상태에서 `다크 모드`)를 가리키고 `aria-pressed="true"`는 그 문구가 켜져 있다는 뜻이어서, 스크린 리더에는 반대 상태가 전달됐다. 문구를 바꾸는 방식은 유지하고 `aria-pressed`를 뺐다. 이후 C1~C3와 키보드 확인을 다시 실행해 모두 통과했다(C3 `8/8`, 페이지 오류 0).

## 5. 디자인 변경과 체크포인트 복원

### 5-1. 디자인 변경 (별도 요청: "배경색을 초록 계열로 바꿔줘")

메인 세션의 Edit 도구로 2번 수정했다. 기능 코드는 건드리지 않았다.

```diff
16c16 (다크 기본)
<     --bg: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);
>     --bg: linear-gradient(160deg, #0f3d2e 0%, #14593f 45%, #1f7a4f 100%);
26c26 (라이트)
<     --bg: linear-gradient(160deg, #f5f3ff 0%, #ede9fe 45%, #e0e7ff 100%);
>     --bg: linear-gradient(160deg, #f0fdf4 0%, #dcfce7 45%, #d1fae5 100%);
```

### 5-2. `/rewind` 시도 기록

| 시도 | 선택한 지점 / 결과 | 파일 상태 |
|---|---|---|
| 1 | "과제 2 진행해주세요" 직전으로 추정. 디자인 변경과 함께 기능까지 사라짐 | 74줄, Week2 원본과 같음(`cmp`), SHA-1 `15aa4ab…` |
| 2 | 파일이 바뀌지 않음 (수정 시각이 1차 복원 시각 01:20:48 그대로) | 1차와 같음 |
| 3 | "배경색을 초록 계열로 바꿔줘" 직전, 코드만 복원 → 성공 | 130줄, 기능 구현 직후 저장본과 같음(`cmp`), SHA-1 `ae50e72…`, `--bg`가 원래 보라 값 |

1차 실패의 원인: 파일 복사는 Edit 도구가 아니라 Bash `cp`로 했다. 그래서 기능 요청 직전 지점으로 복원하면 복사 직후 상태(Week2 원본)가 남는다. 체크포인트는 복원할 변경의 **바로 직전 요청**을 골라야 하고, 미리보기에서 바뀔 파일을 확인한 뒤 복원해야 한다.

복원 후 4장의 검증을 다시 실행했고 C1~C3와 추가 항목이 모두 통과했다. 복원 후 캡처는 기능 구현 직후 캡처와 바이트 단위로 같다(`cmp`, 다크·라이트 모두).

### 5-3. 화면 비교 (1280×760, Chrome 헤드리스)

| 단계 | 다크(기본) | 라이트 |
|---|---|---|
| 기능 구현 후 | ![](screenshots/1-feature-dark.png) | ![](screenshots/2-feature-light.png) |
| 디자인 변경 후 | ![](screenshots/3-design-changed-dark.png) | ![](screenshots/3-design-changed-light.png) |
| 복원 후 | ![](screenshots/4-restored-dark.png) | ![](screenshots/4-restored-light.png) |
