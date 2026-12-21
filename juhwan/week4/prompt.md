# Week4 과제 2 프롬프트 로그

이 문서는 study-ai Week4 과제 2(이슈 #58: 기능 추가와 `/rewind` 체크포인트 복원)의 사용자 프롬프트와 Claude 응답을 기록한다.
과제 1 기록은 `harness/prompt.md`에 있다. 같은 Claude Code 세션(2.1.353, `claude-opus-5-5`)에서 과제 1에 이어 진행했다.

- 도구 호출은 `> 도구 호출: 도구 (설명)` 줄로 표시했다.
- 이 세션에서 과제 2를 한 번 시작했다가 대화째 되돌린 시도가 있었다. 그 시도는 현재 대화 흐름에 없으므로 기록하지 않았다. 그때 만들어진 캡처 3개는 과제와 무관해서 지웠다(Turn 11).
- `/rewind`(코드만 복원)는 사용자가 직접 실행했다. 대화는 되돌리지 않았으므로 아래 기록은 끊기지 않는다.

---

## Turn 1 — User

과제 2 진행해주세요

## Turn 2 — Assistant

과제 2를 시작합니다. 먼저 관련 파일과 검증에 쓸 도구가 있는지 확인하겠습니다.

> 도구 호출: Bash (Read profile head and check browser tooling)

> 도구 호출: Bash (Look for an installed Playwright package)

관련 파일을 확인했고, 브라우저 검증에는 로컬에 캐시된 Playwright를 쓸 수 있습니다. 먼저 Week2 HTML을 복사합니다.

> 도구 호출: Bash (Copy week2 profile and list hard-coded colors)

> 도구 호출: Edit (juhwan/week4/profile.html) — `<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { height: 100%; }
  body {
    display: flex; align-items: center; justify-content: center;
    min-height: 100vh; padding: 78px 80px;
    font-family: Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif;
    color: #fff;
    background: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);
  }
  .card {
    display: flex; align-items: center; gap: 56px;
    width: 100%; max-width: 1040px; min-height: 520px;
    padding: 40px 64px;
    border: 1px solid rgba(255, 255, 255, .18);
    border-radius: 32px;
    background: linear-gradient(135deg, rgba(255,255,255,.10), rgba(255,255,255,.08));
  }` → `<script>
  if (localStorage.getItem('theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
  }
</script>
<style>
  :root {
    --text: #fff;
    --bg: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);
    --card-border: rgba(255, 255, 255, .18);
    --card-bg: linear-gradient(135deg, rgba(255,255,255,.10), rgba(255,255,255,.08));
    --hello: #c4b8ff;
    --label: #b8acff;
    --line: rgba(255, 255, 255, .22);
    --accent: #5ee6f5;
  }
  [data-theme="light"] {
    --text: #1e1b4b;
    --bg: linear-gradient(160deg, #f5f3ff 0%, #ede9fe 45%, #e0e7ff 100%);
    --card-border: rgba(30, 27, 75, .12);
    --card-bg: linear-gradient(135deg, rgba(255,255,255,.85), rgba(255,255,255,.65));
    --hello: #6d28d9;
    --label: #5b21b6;
    --line: rgba(30, 27, 75, .15);
    --accent: #0e7490;
  }
  * { box-sizing: border-box; margin: 0; }
  html, body { height: 100%; }
  body {
    display: flex; align-items: center; justify-content: center;
    min-height: 100vh; padding: 78px 80px;
    font-family: Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif;
    color: var(--text);
    background: var(--bg);
  }
  .theme-toggle {
    position: fixed; top: 24px; right: 24px;
    min-height: 44px; padding: 0 18px;
    border: 1px solid var(--card-border); border-radius: 999px;
    background: var(--card-bg); color: var(--text);
    font: inherit; font-size: 15px; font-weight: 600; cursor: pointer;
  }
  .theme-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .card {
    display: flex; align-items: center; gap: 56px;
    width: 100%; max-width: 1040px; min-height: 520px;
    padding: 40px 64px;
    border: 1px solid var(--card-border);
    border-radius: 32px;
    background: var(--card-bg);
  }`

> 도구 호출: Edit (juhwan/week4/profile.html) — `  .hello { color: #c4b8ff;` → `  .hello { color: var(--hello);`

> 도구 호출: Edit (juhwan/week4/profile.html) — `  dt { color: #b8acff; }` → `  dt { color: var(--label); }`

> 도구 호출: Edit (juhwan/week4/profile.html) — `  hr { border: 0; border-top: 1px solid rgba(255, 255, 255, .22); margin: 30px 0 24px; }
  .why { color: #5ee6f5;` → `  hr { border: 0; border-top: 1px solid var(--line); margin: 30px 0 24px; }
  .why { color: var(--accent);`

> 도구 호출: Edit (juhwan/week4/profile.html) — `<body>
  <main class="card">` → `<body>
  <button type="button" class="theme-toggle" aria-pressed="false">라이트 모드</button>
  <main class="card">`

> 도구 호출: Edit (juhwan/week4/profile.html) — `  </main>
</body>` → `  </main>
  <script>
    const toggle = document.querySelector('.theme-toggle');

    function renderToggle() {
      const isLight = document.documentElement.dataset.theme === 'light';
      toggle.textContent = isLight ? '다크 모드' : '라이트 모드';
      toggle.setAttribute('aria-pressed', String(isLight));
    }

    toggle.addEventListener('click', () => {
      if (document.documentElement.dataset.theme === 'light') {
        delete document.documentElement.dataset.theme;
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.dataset.theme = 'light';
        localStorage.setItem('theme', 'light');
      }
      renderToggle();
    });

    renderToggle();
  </script>
</body>`

기능을 넣었습니다. 이제 Playwright로 원본과 비교해 기준을 검증합니다.

> 도구 호출: Bash (Verify theme toggle criteria in headless Chromium)

Use installed Google Chrome instead of the missing bundled browser.

> 도구 호출: Bash (Rerun verification with system Chrome)

> 도구 호출: Read (<scratchpad>/shots/2-light.png)

> 도구 호출: Read (<scratchpad>/shots/1-dark-default.png)

> 도구 호출: Bash (Save feature screenshots and snapshot for rewind check)

과제 2의 라이트/다크 테마 전환 기능을 구현했고, 미리 정한 기준 3개가 Chrome 헤드리스 검증에서 모두 통과했습니다. 아직 커밋하지 않았습니다.

**1. 탐색**
- `juhwan/week2/profile.html`은 74줄짜리 단일 파일이고 스크립트가 없습니다. 외부 리소스는 Pretendard CSS 링크 하나뿐입니다.
- 색상 9곳이 값으로 고정돼 있습니다(15~42번째 줄: body 배경·글자색, 카드 테두리·배경, `.hello`, `dt`, `hr`, `.why`, 아바타).
- 복사한 `juhwan/week4/profile.html`은 원본과 같습니다(`cmp` 확인). 과제 2는 R3 하네스 적용 대상이 아니라서 외부 링크를 그대로 두었습니다.

**2. 계획과 확인 기준**
테마 전환을 고른 이유는 고정된 색을 CSS 변수로 바꾸면 기능이 자연스럽게 들어가기 때문입니다. 미리 정한 기준은 3개입니다.

| 기준 | 내용 |
|---|---|
| C1 | 버튼을 누르면 `html[data-theme]`가 바뀌고, 배경·글자색·버튼 문구·`aria-pressed`가 함께 바뀐다 |
| C2 | 새로고침해도 마지막 선택이 유지된다(localStorage) |
| C3 | 저장된 선택이 없으면 원본 다크 디자인과 똑같이 보인다(회귀 확인) |

**3. 구현 (메인 세션 Edit 도구 6회, 74줄 → 130줄)**
- 고정 색 9곳을 CSS 변수 8개로 바꿨습니다. `:root`에는 원본 값을, `[data-theme="light"]`에는 라이트 값을 넣었습니다.
- 오른쪽 위에 `<button class="theme-toggle" aria-pressed>`를 추가했습니다. 누르기 쉽게 높이를 최소 44px로 했고, 키보드 포커스 표시도 넣었습니다.
- `<head>`에서 화면을 그리기 전에 저장된 테마를 먼저 적용합니다. 그래서 새로고침할 때 다크 화면이 잠깐 보이는 깜빡임이 없습니다.
- 클릭하면 테마를 바꾸고 localStorage에 저장합니다.

**4. 검증 결과**
검증은 Playwright와 시스템 Chrome으로 했습니다.

| 기준 | 결과 |
|---|---|
| C1 | 통과. 클릭 후 상태가 `light`, 버튼 문구 `다크 모드`, `aria-pressed=true`, 저장값 `light`가 되고 body 배경과 글자색이 라이트 값으로 바뀝니다. |
| C2 | 통과. 새로고침 후에도 `light`가 유지됩니다. 다크로 되돌린 뒤 새로고침해도 다크가 유지됩니다. |
| C3 | 통과. 원본과 계산된 스타일이 요소 8개 모두 같습니다(색·배경·테두리 비교). |
| 추가 | Tab으로 버튼에 포커스가 가고 Enter로 전환됩니다. 모바일 390px에서 버튼(아래 끝 68px)과 카드(위 끝 99px)가 겹치지 않습니다. 페이지 오류는 없습니다. |

스크린샷 두 장을 `juhwan/week4/screenshots/`에 저장했습니다(`1-feature-dark.png`, `2-feature-light.png`). 지금 파일 상태도 따로 저장해 두었습니다(SHA-1 `ae50e72…`). 복원이 제대로 됐는지 이 값과 비교해 확인하겠습니다.

**다음: 디자인 변경과 `/rewind`**
이슈에서 디자인 변경을 별도 요청으로 하라고 했으니 다음 순서로 진행해 주세요.
1. 디자인 변경을 따로 요청해 주세요. 예: "배경색을 초록 계열로 바꿔줘" 또는 "글꼴을 명조체로 바꿔줘". 제가 Edit 도구로 바꾸고 변경 후 화면을 캡처하겠습니다.
2. `/rewind`(또는 Esc 두 번)를 실행해 그 요청 직전 지점을 고른 뒤, "코드만 복원"을 선택해 주세요.
3. 복원 후 알려주시면, 저장해 둔 파일과 같은지 확인하고 테마 기능이 남아 있는지 다시 검증하겠습니다. 그 뒤에 `REPORT.md`를 쓰겠습니다.

## Turn 3 — User

배경색을 초록 계열로 바꿔줘

## Turn 4 — Assistant

> 도구 호출: Edit (juhwan/week4/profile.html) — `    --bg: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);` → `    --bg: linear-gradient(160deg, #0f3d2e 0%, #14593f 45%, #1f7a4f 100%);`

> 도구 호출: Edit (juhwan/week4/profile.html) — `    --bg: linear-gradient(160deg, #f5f3ff 0%, #ede9fe 45%, #e0e7ff 100%);` → `    --bg: linear-gradient(160deg, #f0fdf4 0%, #dcfce7 45%, #d1fae5 100%);`

> 도구 호출: Bash (Capture green design screenshots and diff)

> 도구 호출: Read (juhwan/week4/screenshots/3-design-changed-dark.png)

배경색을 초록 계열로 바꿨습니다. 메인 세션의 Edit 도구로 2번 수정했고, 바뀐 것은 `--bg` 변수 두 줄뿐이라 테마 전환 기능은 그대로입니다.

```diff
16c16 (다크 기본)
<     --bg: linear-gradient(160deg, #1f1d4f 0%, #2d2a78 45%, #4a1f95 100%);
>     --bg: linear-gradient(160deg, #0f3d2e 0%, #14593f 45%, #1f7a4f 100%);
26c26 (라이트)
<     --bg: linear-gradient(160deg, #f5f3ff 0%, #ede9fe 45%, #e0e7ff 100%);
>     --bg: linear-gradient(160deg, #f0fdf4 0%, #dcfce7 45%, #d1fae5 100%);
```

- **캡처:** 변경 후 화면을 `juhwan/week4/screenshots/3-design-changed-dark.png`, `3-design-changed-light.png`로 저장했습니다. 다크 화면은 위 캡처처럼 짙은 초록 배경이고, 라이트 화면에서도 배경이 연한 초록으로 바뀐 것을 확인했습니다.
- **파일 상태:** 변경 후 SHA-1은 `e86625c…`이고, 복원 기준값은 `ae50e72…`입니다.

**이제 직접 하실 차례입니다**
1. `/rewind`를 실행하거나 Esc를 두 번 누릅니다.
2. "배경색을 초록 계열로 바꿔줘" 요청 직전 지점을 고릅니다.
3. **코드만 복원**을 선택합니다. 대화까지 되돌리면 이 대화 기록이 사라집니다.
4. 복원을 마치면 "복원했습니다"라고 알려주세요.

그러면 SHA-1이 `ae50e72…`와 같은지, 초록 변경만 사라지고 테마 기능은 남았는지 다시 검증하고 복원 후 화면을 캡처하겠습니다. 그 결과로 `REPORT.md`를 쓰겠습니다.

## Turn 5 — User

복원했습니다

## Turn 6 — Assistant

> 도구 호출: Bash (Verify restored file and rerun feature checks)

> 도구 호출: Bash (Inspect what the restored file contains)

복원 결과가 예상과 다릅니다. 테마 기능까지 사라졌고, 저는 파일을 다시 고치지 않았습니다.

**확인한 내용**
- `profile.html`이 74줄로, `juhwan/week2/profile.html` 원본과 완전히 같습니다(`cmp`로 확인). 기대한 상태는 기능 구현 직후(130줄, SHA-1 `ae50e72…`)였는데, 지금 SHA-1은 `15aa4ab…`입니다.
- 테마 버튼, CSS 변수, 스크립트가 모두 없습니다. 기능 검증 스크립트도 `.theme-toggle`을 찾지 못해 중간에 멈췄습니다.
- **원인 추정:** "배경색을 초록 계열로 바꿔줘" 직전이 아니라, 그보다 앞의 "과제 2 진행해주세요" 직전 지점을 고르신 것으로 보입니다. 파일을 처음 복사할 때는 Edit 도구가 아니라 `cp`를 썼기 때문에, 그 지점으로 복원하면 복사 직후 상태(원본과 동일)가 남습니다.

**다시 복원하는 방법**
1. `/rewind`를 다시 엽니다.
2. 목록에서 **"배경색을 초록 계열로 바꿔줘"** 메시지를 고릅니다. 이번에는 코드만 복원했으므로 대화 목록에 그 메시지가 아직 남아 있을 것입니다.
3. **코드만 복원**을 선택합니다.

그 지점의 코드는 초록 변경 직전, 곧 테마 기능이 들어간 상태입니다. 복원한 뒤 알려주시면 SHA-1 비교와 기능 검증을 다시 하겠습니다. 이번 잘못된 복원도 체크포인트를 고를 때의 주의점으로 REPORT.md에 적어 두겠습니다.

**확인이 필요한 파일**
`screenshots/`에 제가 만들지 않은 캡처 세 개가 있습니다. 둘은 이름이 `3-design-green-dark.png`·`3-design-green-light.png`(01:15)이고, 하나는 `1-feature-dark-mobile.png`(01:13)입니다. 다른 세션에서 만든 것인지 알려주세요. 그대로 둘지 정리할지도 정해 주세요. 정하실 때까지 손대지 않겠습니다.

## Turn 7 — User

다시 복원했습니다

## Turn 8 — Assistant

> 도구 호출: Bash (Check restored file against feature snapshot)

> 도구 호출: Bash (Check when profile.html was last modified)

두 번째 복원은 파일에 적용되지 않았습니다. `profile.html`은 여전히 Week2 원본과 같은 74줄입니다(SHA-1 `15aa4ab…`).

**확인한 내용**
- 파일을 마지막으로 바꾼 시각이 **01:20:48**로, 첫 번째 복원 시각 그대로입니다. 지금은 16:35이니, 두 번째 `/rewind`는 파일에 아무것도 쓰지 않았습니다.
- 그래서 저장해 둔 기능 구현 시점 파일(`ae50e72…`)과 여전히 다릅니다.

**가능한 원인**
- 첫 번째 복원과 같은 지점(Week2 원본 상태)을 다시 골랐을 수 있습니다. 그러면 이미 같은 상태라 바뀌는 것이 없습니다.
- 목록에서 고른 메시지의 미리보기에 "코드 변경 없음"이 나왔거나, 복원 확인 단계에서 취소됐을 수 있습니다.

**어떻게 할까요?**
1. **`/rewind`를 한 번 더 해 보기 (권장).** 목록에서 **"배경색을 초록 계열로 바꿔줘"** 메시지를 고르고, 미리보기에 `profile.html`이 변경 대상으로 나오는지 확인한 뒤 **코드만 복원**을 선택해 주세요. 미리보기에 변경 사항이 보이지 않으면, 화면에 나온 문구를 알려주세요.
2. **제가 저장해 둔 파일로 되살리기.** 기능 구현 시점 파일로 덮어쓰면 바로 맞출 수 있습니다. 다만 그러면 `/rewind`로 복원한 것이 아니므로, REPORT.md에는 "`/rewind` 복원 실패 → 저장본으로 수동 복구"라고 사실대로 적어야 합니다. 과제의 "코드만 복원 확인" 요구는 충족하지 못한 것으로 기록됩니다.

마감이 오늘 23:59라서 시간은 아직 있습니다. 1번을 한 번 더 해 보시는 걸 권합니다. 앞서 말씀드린 `screenshots/`의 출처 모를 캡처 세 개(`1-feature-dark-mobile.png`, `3-design-green-*.png`)도 그대로 두었습니다.

## Turn 9 — User

복원했습니다

## Turn 10 — Assistant

> 도구 호출: Bash (Check third restore result)

Restored correctly. Re-verifying the feature and capturing the restored screen.

> 도구 호출: Bash (Re-run feature checks and capture restored screenshots)

세 번째 복원은 성공했습니다. 이제 REPORT.md를 작성하겠습니다.

> 도구 호출: Write (juhwan/week4/REPORT.md)

> 도구 호출: Bash (Verify REPORT image links exist)

세 번째 `/rewind`로 복원이 성공했고, 결과를 정리해 `juhwan/week4/REPORT.md`를 썼습니다. 초록 배경만 취소되고 테마 기능은 남아 있습니다.

**복원 확인**
- `profile.html`이 기능 구현 직후 저장해 둔 파일과 같습니다. `cmp`로 비교했고, 130줄에 SHA-1 `ae50e72…`이며 `--bg`는 원래 보라 값입니다.
- 기능 검증을 다시 실행했고 C1·C2·C3와 키보드·모바일 확인이 모두 통과했습니다. 원본과의 스타일 비교도 8/8 일치합니다.
- 복원 후 캡처가 기능 구현 직후 캡처와 바이트 단위로 같습니다(다크·라이트 모두).

**REPORT.md 구성**
1. 요약 표
2. 탐색
3. 계획과 확인 기준 C1~C3
4. 수정 내용(diff 발췌)
5. 검증 결과(Playwright 출력 근거)
6. 디자인 변경 diff
7. `/rewind` 세 번 시도 기록
8. 화면 비교 표(기능 구현 후 → 디자인 변경 후 → 복원 후, 다크·라이트 각 3장)

`/rewind` 기록에는 실패한 두 번도 그대로 적었습니다. 1차는 기능까지 사라졌고 2차는 파일에 변화가 없었습니다. 1차 원인(파일 복사를 Bash `cp`로 했기 때문)과 체크포인트를 고를 때의 주의점도 함께 적었습니다. 본문의 이미지 6장은 모두 경로가 맞습니다.

**정하실 점**
1. **출처 모를 캡처 3개:** `screenshots/`에 `1-feature-dark-mobile.png`, `3-design-green-dark.png`, `3-design-green-light.png`가 있습니다. 제가 만든 파일이 아니고 REPORT에서도 쓰지 않았습니다. 지울지, 커밋에서만 뺄지 알려주세요.
2. **과제 2의 `prompt.md`:** `juhwan/week4/prompt.md`가 아직 없습니다. 과제 1처럼 이 대화에서 과제 2 부분을 뽑아 만들까요?

이 두 가지가 끝나면 과제 2 커밋을 나눠 진행하고 PR을 열 수 있습니다.

## Turn 11 — User

1. 과제와 상관 없는 이미지는 제거해주세요.
2. 네

수행해주세요


## Turn 12 — Assistant

> 이 응답(이미지 정리와 prompt.md 작성 보고)은 이 파일을 만든 뒤에 출력되어 기록에 포함하지 못했다.
