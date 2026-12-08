const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'media', 'smoothScroll.js'), 'utf8');

function fakeWindow() {
  let now = 0;
  let frames = [];
  const listeners = {};
  const win = {
    scrollX: 0,
    scrollY: 0,
    nativeCalls: [],
    performance: { now: () => now },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame(cb) {
      frames.push(cb);
      return frames.length;
    },
    cancelAnimationFrame() {
      frames = [];
    },
    addEventListener(type, fn) {
      (listeners[type] ||= []).push(fn);
    },
    scroll(x, y) {
      win.nativeCalls.push(y);
      win.scrollY = y;
    },
    advance(ms) {
      now += ms;
    },
    runFrames(count, ms = 16) {
      for (let i = 0; i < count && frames.length; i++) {
        now += ms;
        const pending = frames;
        frames = [];
        pending.forEach((cb) => cb(now));
      }
    },
    dispatch(type) {
      let stopped = false;
      const event = { stopImmediatePropagation: () => (stopped = true) };
      (listeners[type] || []).forEach((fn) => fn(event));
      return stopped;
    },
  };
  vm.runInNewContext(SOURCE, { window: win, Math });
  return win;
}

test('jumps directly right after load', () => {
  const win = fakeWindow();
  win.scroll(0, 500);
  assert.strictEqual(win.scrollY, 500);
});

test('animates toward the target and lands on it', () => {
  const win = fakeWindow();
  win.advance(1000);
  win.scroll(0, 1000);
  assert.strictEqual(win.scrollY, 0);

  win.runFrames(1);
  assert.ok(win.scrollY > 0 && win.scrollY < 1000);
  const positions = [];
  for (let i = 0; i < 100 && win.scrollY !== 1000; i++) {
    win.runFrames(1);
    positions.push(win.scrollY);
  }
  assert.strictEqual(win.scrollY, 1000);
  positions.reduce((prev, cur) => (assert.ok(cur >= prev), cur));
});

test('retargets mid animation without restarting from the old position', () => {
  const win = fakeWindow();
  win.advance(1000);
  win.scroll(0, 1000);
  win.runFrames(3);
  const mid = win.scrollY;
  win.scroll(0, 2000);
  win.runFrames(1);
  assert.ok(win.scrollY > mid);
  win.runFrames(200);
  assert.strictEqual(win.scrollY, 2000);
});

test('swallows scroll events during and just after the animation', () => {
  const win = fakeWindow();
  win.advance(1000);
  win.scroll(0, 1000);
  win.runFrames(2);
  assert.strictEqual(win.dispatch('scroll'), true);
  win.runFrames(200);
  assert.strictEqual(win.dispatch('scroll'), true);
  win.advance(500);
  assert.strictEqual(win.dispatch('scroll'), false);
});

test('user input cancels the animation and stops swallowing', () => {
  const win = fakeWindow();
  win.advance(1000);
  win.scroll(0, 1000);
  win.runFrames(2);
  const stoppedAt = win.scrollY;
  win.dispatch('wheel');
  win.runFrames(10);
  assert.strictEqual(win.scrollY, stoppedAt);
  assert.strictEqual(win.dispatch('scroll'), false);
});

test('reduced motion jumps directly', () => {
  const win = fakeWindow();
  win.matchMedia = () => ({ matches: true });
  win.advance(1000);
  win.scroll(0, 700);
  assert.strictEqual(win.scrollY, 700);
});
