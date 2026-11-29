const test = require('node:test');
const assert = require('node:assert/strict');
const { frame } = require('../src/sequence.js');

test('folder search and result precede counting exactly 891 photos and starting upload', () => {
  assert.deepEqual(frame(0), { phase: 'folders', photos: 0, upload: 0 });
  assert.equal(frame(1099).phase, 'folders');
  assert.equal(frame(1100).phase, 'folder-found');
  assert.equal(frame(1899).phase, 'folder-found');
  assert.deepEqual(frame(1900), { phase: 'scan', photos: 0, upload: 0 });
  assert.ok(frame(2800).photos > 0 && frame(2800).photos < 891);
  assert.equal(frame(3899).phase, 'scan');
  assert.deepEqual(frame(3900), { phase: 'scan-complete', photos: 891, upload: 0 });
  assert.equal(frame(4399).phase, 'scan-complete');
  assert.equal(frame(4400).phase, 'upload-start');
  assert.equal(frame(5099).phase, 'upload-start');
  assert.deepEqual(frame(5100), { phase: 'upload', photos: 891, upload: 0 });
});

test('upload progresses to 100 before the reveal at eight seconds', () => {
  assert.ok(frame(6000).upload > 0 && frame(6000).upload < 100);
  assert.equal(frame(7600).upload, 100);
  assert.equal(frame(7600).phase, 'finish');
  assert.equal(frame(7999).phase, 'finish');
  assert.deepEqual(frame(8000), { phase: 'reveal', photos: 891, upload: 100 });
});

test('counters never decrease or exceed their totals', () => {
  let previous = frame(0);
  for (let time = 16; time <= 10000; time += 16) {
    const next = frame(time);
    assert.ok(next.photos >= previous.photos && next.photos <= 891);
    assert.ok(next.upload >= previous.upload && next.upload <= 100);
    previous = next;
  }
});

test('a delayed browser frame still reveals, and a fresh run starts from zero', () => {
  assert.equal(frame(60000).phase, 'reveal');
  assert.deepEqual(frame(0), { phase: 'folders', photos: 0, upload: 0 });
  assert.deepEqual(frame(-100), { phase: 'folders', photos: 0, upload: 0 });
});
