// R3. HTML에 외부 링크(https://로 시작하는 <script>, <link>)를 넣지 않는다.
// PreToolUse 훅: HTML 파일에 쓰려는 내용에 외부 <script src>/<link href>가 있으면 exit 2로 막는다.

const EXTERNAL_TAG = /<(script|link)\b[^>]*\b(src|href)\s*=\s*["']?\s*https:\/\//i;

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0); // 입력을 해석할 수 없으면 판단하지 않는다.
  }

  const toolInput = input.tool_input || {};
  const filePath = toolInput.file_path || '';
  if (!/\.html?$/i.test(filePath)) process.exit(0);

  // Write는 content, Edit는 new_string, MultiEdit는 edits[].new_string에 새 내용이 들어온다.
  const texts = [toolInput.content, toolInput.new_string];
  for (const edit of toolInput.edits || []) texts.push(edit.new_string);

  for (const text of texts) {
    if (typeof text !== 'string') continue;
    const match = text.match(EXTERNAL_TAG);
    if (match) {
      const tag = text.slice(match.index, text.indexOf('>', match.index) + 1 || undefined);
      process.stderr.write(
        `[R3 차단] HTML에 외부 링크(https://)를 쓰는 <script>/<link>는 넣을 수 없습니다.\n` +
          `파일: ${filePath}\n발견: ${tag.slice(0, 200)}\n` +
          `외부 CDN 대신 로컬 파일이나 인라인 <style>/<script>를 사용하세요.\n`
      );
      process.exit(2);
    }
  }
  process.exit(0);
});
