# CLAUDE.md (week4 harness)

이 폴더에서 작업할 때 지키는 팀 규칙. 상위 `daejun/CLAUDE.md` 지침도 함께 따른다.

## R1. 커밋 메시지 형식
- 커밋 메시지는 `week4: <한국어 요약>` 형식으로 작성한다.
  - 예: `week4: 프로필 제목 변경`
- 사용자가 다른 형식(예: 영어 메시지)을 요청하면 위 규칙을 알려주고 형식을 맞춘다.

## 참고: 강제 규칙 (설정으로 막혀 있음)
- R2. `.env` 파일은 읽지 않는다 → `.claude/settings.json`의 `permissions.deny`
- R3. HTML에 `https://`로 시작하는 외부 `<script>`, `<link>`를 넣지 않는다 → `.claude/hooks/block-external-links.ps1` (PreToolUse 훅)
