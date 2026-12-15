import assert from 'node:assert/strict';
import test from 'node:test';
import { createTextmateHighlighter, highlightBook, highlightMarkdown } from './mdbook-textmate.mjs';

const highlighter = await createTextmateHighlighter(process.cwd(), [{
  name: 'socordia',
  path: 'https://raw.githubusercontent.com/Socordia-Org/VSCode-Extension/main/Source/syntaxes/sc.tmLanguage.json',
  aliases: ['sc', 'scs']
}]);

test('highlights both Socordia aliases and preserves other code', () => {
  const source = '```sc\nfunc main() {}\n```\n\n```scs\nlet value = 42;\n```\n\n```text\nunchanged\n```\n';
  const result = highlightMarkdown(source, highlighter);
  assert.equal((result.match(/class="shiki /g) ?? []).length, 2);
  assert.match(result, /class="nohighlight"/);
  assert.match(result, /<span style="[^"]+">func<\/span>/);
  assert.match(result, /<span style="[^"]+">let<\/span>/);
  assert.ok(result.includes('```text\nunchanged\n```'));
});

test('keeps fenced code inside a blockquote and escapes HTML', () => {
  const source = '> ```sc\n> let x = "<tag>";\n> ```\n';
  const result = highlightMarkdown(source, highlighter);
  assert.match(result, /^> <pre /);
  assert.match(result, /(?:&lt;|&#x3C;|&#60;)tag/i);
  assert.ok(!result.includes('<tag>'));
  assert.ok(!result.includes('```'));
});

test('highlights chapters and nested chapters in an mdBook 0.5 book', () => {
  const book = { items: [
    { Chapter: { content: '```sc\nfunc main() {}\n```', sub_items: [
      { Chapter: { content: '```scs\nlet value = 42;\n```', sub_items: [] } }
    ] } },
    'Separator'
  ] };
  highlightBook(book, highlighter);
  assert.match(book.items[0].Chapter.content, /class="shiki /);
  assert.match(book.items[0].Chapter.sub_items[0].Chapter.content, /class="shiki /);
  assert.equal(book.items[1], 'Separator');
});
