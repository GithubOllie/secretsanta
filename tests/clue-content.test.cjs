const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const script = fs.readFileSync(path.join(__dirname, '../src/clue-content.js'), 'utf8');
async function render(clue) {
  const window = {};
  const container = { children: ['fallback'], replaceChildren(element) { this.children = [element]; } };
  const document = { baseURI: 'https://example.org/hunt/', createElement: (tag) => ({ tag }) };
  vm.runInNewContext(script, { window, document, URL, console, fetch: async () => ({ ok: true, json: async () => ({ clue1: clue }) }) });
  await window.showClue(container, 'clue1');
  return container.children[0];
}

test('renders text as text and preserves line breaks', async () => {
  const result = await render({ type: 'text', content: 'First\nSecond' });
  assert.equal(result.tag, 'p');
  assert.equal(result.textContent, 'First\nSecond');
});

test('renders audio with controls without autoplay', async () => {
  const result = await render({ type: 'sound', content: 'clue.mp3' });
  assert.equal(result.tag, 'audio');
  assert.equal(result.src, 'https://example.org/hunt/clue.mp3');
  assert.equal(result.controls, true);
  assert.equal(result.autoplay, undefined);
});

test('renders images with the supplied description', async () => {
  const result = await render({ type: 'image', content: 'https://example.org/clue.png', alt: 'A clue' });
  assert.equal(result.tag, 'img');
  assert.equal(result.alt, 'A clue');
});
