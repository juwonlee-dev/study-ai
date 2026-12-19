#!/bin/bash
# R3: HTML 파일에 https:// 외부 <script>, <link>를 쓰려고 하면 막는다.
# PreToolUse 훅: stdin으로 도구 입력(JSON)을 받고, exit 2이면 해당 도구 호출이 차단된다.

input=$(cat)
file_path=$(jq -r '.tool_input.file_path // empty' <<<"$input")

case "$file_path" in
  *.html|*.htm) ;;
  *) exit 0 ;;
esac

# Write는 content, Edit는 new_string, MultiEdit는 edits[].new_string을 검사한다.
# 태그가 여러 줄에 걸쳐 있어도 잡도록 줄바꿈을 공백으로 바꾼다.
text=$(jq -r '[.tool_input.content, .tool_input.new_string, (.tool_input.edits // [] | .[].new_string)] | map(select(. != null)) | join("\n")' <<<"$input" | tr '\n' ' ')

if grep -qiE '<(script|link)[^>]*(src|href)[[:space:]]*=[[:space:]]*["'\'']?https://' <<<"$text"; then
  echo "R3 위반: $file_path 에 https:// 외부 <script>/<link>를 넣을 수 없습니다. CSS/JS는 파일 안에 직접 작성하세요." >&2
  exit 2
fi

exit 0
