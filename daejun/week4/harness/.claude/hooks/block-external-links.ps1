# R3: HTML 파일에 https:// 외부 <script>/<link>를 넣는 Write/Edit/MultiEdit를 막는다.
# PreToolUse 훅: stdin으로 도구 입력(JSON)을 받고, 위반이면 exit 2 + stderr 메시지로 차단한다.
[Console]::InputEncoding = [Text.Encoding]::UTF8
[Console]::OutputEncoding = [Text.Encoding]::UTF8

$data = [Console]::In.ReadToEnd() | ConvertFrom-Json
$in = $data.tool_input
if ($in.file_path -notmatch '\.html?$') { exit 0 }

# 새로 쓰려는 내용만 검사: Write=content, Edit=new_string, MultiEdit=edits[].new_string
$texts = @($in.content, $in.new_string) + @($in.edits | ForEach-Object { $_.new_string })
$pattern = '<(script|link)\b[^>]*\b(src|href)\s*=\s*["'']?\s*https://'

foreach ($t in $texts) {
  if ($t -and $t -match $pattern) {
    [Console]::Error.WriteLine("R3 위반: HTML에 https:// 외부 <script>/<link>를 넣을 수 없습니다. 감지: $($Matches[0]) / 필요한 코드는 파일 안에 직접 작성하세요.")
    exit 2
  }
}
exit 0
