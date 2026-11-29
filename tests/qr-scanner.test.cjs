const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { addQrScanner, toSafeHttpUrl } = require('../src/qr-scanner.js');

class Element {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.dataset = {};
    this.listeners = {};
    this.hidden = false;
    this.textContent = '';
    this.disabled = false;
    this.className = '';
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  addEventListener(name, handler) {
    this.listeners[name] = handler;
  }

  click() {
    if (this.disabled) return undefined;
    return this.listeners.click?.();
  }

  async play() {}

  focus() {
    this.focused = true;
  }

  setAttribute(name, value) {
    this[name] = value;
  }
}

function createEnvironment() {
  const document = {
    body: new Element('body'),
    head: new Element('head'),
    createElement: (tagName) => new Element(tagName),
  };
  return {
    document,
    location: { href: 'https://hunt.example/clue.html', assign: (url) => { document.destination = url; } },
    addEventListener: () => {},
  };
}

test('accepts only HTTP(S) destinations from scanned QR values', () => {
  assert.equal(toSafeHttpUrl('https://hunt.example/clue-2.html', 'https://hunt.example/clue-1.html'), 'https://hunt.example/clue-2.html');
  assert.equal(toSafeHttpUrl('/clue-2.html', 'https://hunt.example/clue-1.html'), null);
  assert.equal(toSafeHttpUrl('javascript:alert(1)', 'https://hunt.example/clue-1.html'), null);
  assert.equal(toSafeHttpUrl('not a URL', 'https://hunt.example/clue-1.html'), null);
});

test('adds a Scan QR button and a hidden camera overlay', () => {
  const environment = createEnvironment();
  const clue = new Element('section');

  addQrScanner(clue, environment);

  const button = clue.children.find((child) => child.dataset.scanQr === '');
  assert.equal(button.textContent, 'Scan QR');
  const overlay = environment.document.body.children.find((child) => child.className === 'camera-overlay');
  assert.equal(overlay.hidden, true);
  assert.equal(overlay.children[0].dataset.cameraClose, '');
});

test('does not navigate or leak a stream when an active scan is closed', async () => {
  let resolveStream;
  let resolveDetection;
  const streamReady = new Promise((resolve) => { resolveStream = resolve; });
  const detectionReady = new Promise((resolve) => { resolveDetection = resolve; });
  const stoppedTracks = [];
  const environment = createEnvironment();
  environment.navigator = { mediaDevices: { getUserMedia: () => streamReady } };
  environment.BarcodeDetector = class {
    detect() {
      return detectionReady;
    }
  };
  const clue = new Element('section');
  addQrScanner(clue, environment);
  const button = clue.children[0];
  const overlay = environment.document.body.children[0];
  const close = overlay.children[0];

  const opening = button.click();
  assert.equal(button.disabled, true);
  assert.equal(close.focused, true);
  resolveStream({ getTracks: () => [{ stop: () => stoppedTracks.push('stopped') }] });
  await opening;
  assert.equal(button.click(), undefined);
  close.click();
  resolveDetection([{ rawValue: 'https://hunt.example/clue-2.html' }]);
  await new Promise((resolve) => setImmediate(resolve));

  assert.deepEqual(stoppedTracks, ['stopped']);
  assert.equal(environment.document.destination, undefined);
  assert.equal(button.disabled, false);
  assert.equal(button.focused, true);
});

test('every clue page loads the shared scanner, with the homepage host initially hidden', () => {
  const source = resolve(__dirname, '..', 'src');
  for (const filename of ['index.html', 'chjsutrktx.html', 'pstjkbrolb.html']) {
    const html = readFileSync(resolve(source, filename), 'utf8');
    assert.match(html, /qr-scanner\.js/);
  }
  const home = readFileSync(resolve(source, 'index.html'), 'utf8');
  assert.match(home, /id="qr-scanner-host" hidden/);
});
