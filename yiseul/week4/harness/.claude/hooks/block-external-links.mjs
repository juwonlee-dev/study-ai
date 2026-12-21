// R3: HTML에 https://로 시작하는 외부 <script>, <link>가 추가되는 것을 막는 PreToolUse 훅 (Write|Edit)
import { readFileSync, existsSync } from 'node:fs';

const EXTERNAL_TAG = /<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*["']?\s*https:\/\/[^>]*>?/gi;
const normalize = (text) => text.replace(/\r\n/g, '\n');
const findTags = (html) => html.match(EXTERNAL_TAG) ?? [];

const { tool_name, tool_input } = JSON.parse(readFileSync(0, 'utf8'));
const { file_path } = tool_input;
if (!/\.html?$/i.test(file_path)) process.exit(0);

const before = existsSync(file_path) ? normalize(readFileSync(file_path, 'utf8')) : '';

// 속성값만 바꾸는 Edit도 잡기 위해, 수정 조각이 아니라 수정 후의 전체 내용을 검사한다.
let after;
if (tool_name === 'Write') {
  after = normalize(tool_input.content);
} else {
  const oldText = normalize(tool_input.old_string);
  const newText = normalize(tool_input.new_string);
  after = tool_input.replace_all
    ? before.split(oldText).join(newText)
    : before.replace(oldText, () => newText);
}

const existing = findTags(before);
const added = findTags(after).filter((tag) => !existing.includes(tag));

if (added.length > 0) {
  // 종료 코드 2: 도구 실행을 막고 stderr 내용을 Claude에게 전달한다.
  console.error(
    `[R3] HTML에 외부 링크(https://)를 쓰는 <script>, <link>는 넣을 수 없습니다.\n${added.join('\n')}\n` +
      '다른 방법으로 우회하지 말고, 필요한 스타일과 스크립트는 파일 안에 직접 작성하세요.'
  );
  process.exit(2);
}
