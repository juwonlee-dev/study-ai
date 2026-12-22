#!/bin/bash
# R3. HTML에 https:// 외부 <script>, <link>를 넣는 Write/Edit/MultiEdit를 막는다.
# 새로 쓰는 내용만 검사한다. (exit 2 = 도구 실행 차단, stderr는 Claude에게 전달)

input=$(cat)
command -v jq >/dev/null 2>&1 || { echo "R3 훅: jq가 없어 검사할 수 없으므로 쓰기를 막습니다. jq를 설치해 주세요." >&2; exit 2; }
file_path=$(echo "$input" | jq -r '.tool_input.file_path // empty')

case "$file_path" in
  *.html|*.htm) ;;
  *) exit 0 ;;
esac

new_content=$(echo "$input" | jq -r '.tool_input.content // .tool_input.new_string // ([.tool_input.edits[]?.new_string] | join("\n"))')

if echo "$new_content" | grep -qiE '<(script|link)[^>]*https://'; then
  echo "R3 위반: HTML에 https:// 외부 <script>/<link>를 넣을 수 없습니다. ($file_path)" >&2
  exit 2
fi

exit 0
