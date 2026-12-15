import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { createTextmateHighlighter, highlightBook, highlightMarkdown } from './mdbook-textmate.mjs';

const highlighter = await createTextmateHighlighter(process.cwd(), [
  {
    name: 'socordia',
    path: 'https://raw.githubusercontent.com/Socordia-Org/VSCode-Extension/main/Source/syntaxes/sc.tmLanguage.json',
    aliases: ['sc', 'scs']
  },
  { name: 'ebnf', path: 'grammars/ebnf.tmLanguage.json', aliases: ['bnf'] }
]);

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

for (const page of ['macros', 'system-macros']) {
  test(`highlights every code example on ${page}`, async () => {
    const source = await readFile(`src/extended/${page}.md`, 'utf8');
    const codeBlocks = fromMarkdown(source).children.filter(node => node.type === 'code');
    assert.ok(codeBlocks.length > 0);
    assert.ok(codeBlocks.every(node => node.lang === 'sc'));
    const result = highlightMarkdown(source, highlighter);
    assert.equal((result.match(/class="shiki /g) ?? []).length, codeBlocks.length);
    assert.match(result, /<span style="[^"]+">func<\/span>/);
  });
}

test('highlights BNF and EBNF nonterminals, operators and quoted terminals', () => {
  const grammar = '<do-while> ::= "while" <condition>?';
  const source = `\`\`\`ebnf\n${grammar}\n\`\`\`\n\n\`\`\`bnf\n${grammar}\n\`\`\``;
  const result = highlightMarkdown(source, highlighter);
  assert.equal((result.match(/class="shiki /g) ?? []).length, 2);
  const tokens = highlighter.highlighter.codeToTokens(grammar, {
    lang: 'ebnf', theme: 'github-light', includeExplanation: true
  }).tokens.flat();
  for (const [content, scope] of [
    ['<do-while>', 'entity.name.type.ebnf'],
    ['::=', 'keyword.operator.ebnf'],
    ['"while"', 'string.quoted.double.ebnf'],
    ['?', 'keyword.operator.ebnf']
  ]) {
    const token = tokens.find(token => token.content === content);
    assert.ok(token?.explanation?.some(part => part.scopes.some(item => item.scopeName === scope)),
      `${content} should have scope ${scope}`);
  }
  assert.ok(!result.includes('<do-while>'));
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
