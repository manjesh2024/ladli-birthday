const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../soundtrack.js'), 'utf8');
const html = readFileSync(join(__dirname, '../index.html'), 'utf8');
const audioTag = html.match(/<audio\b[^>]*>/)[0];
const introEnd = Number(audioTag.match(/data-intro-end="([^"]+)"/)[1]);
const settle = () => new Promise(resolve => setImmediate(resolve));

test('one local recording is embedded without a visible player', () => {
  assert.equal((html.match(/<audio\b/g) || []).length, 1);
  assert.match(audioTag, /\bautoplay\b/);
  assert.match(audioTag, /\bhidden\b/);
  assert.doesNotMatch(audioTag, /\bcontrols\b/);
  const path = audioTag.match(/src="(assets\/[^"]+\.mp3)"/)[1];
  assert.ok(statSync(join(__dirname, '..', path)).size > 1024);
  assert.ok(introEnd > 0);
});

function visit(blocked = false) {
  const calls = [], events = {};
  const audio = {
    dataset: { introEnd }, currentTime: 0, paused: true, reject: blocked,
    play() {
      calls.push(this.currentTime);
      this.paused = this.reject;
      return this.reject ? Promise.reject(new Error('play prevented')) : Promise.resolve();
    },
    load() { this.error = null; this.currentTime = 0; },
    pause() { this.paused = true; },
    addEventListener(name, fn) { events[name] = fn; }
  };
  const context = vm.createContext({ document: {
    getElementById: () => audio,
    addEventListener(name, fn) { events[name] = fn; }
  } });
  vm.runInContext(source, context);
  const click = (id = 'cover') => events.click({button: 0, target: {closest: () => ({id})}});
  return { audio, calls, click, tick: () => events.timeupdate(), fail: () => events.error(), replay: () => vm.runInContext('birthdaySoundtrack.restart()', context) };
}

test('blocked autoplay: first control starts at the greeting, other taps do not restart it', async () => {
  const { audio, click, calls } = visit(true);
  await settle();
  audio.reject = false;
  click();
  click();
  assert.deepEqual(calls, [0, 0]);
});

test('audible opening: first control carries the heard position into the full song', () => {
  const { audio, click, calls } = visit();
  audio.currentTime = 3.125;
  click();
  assert.deepEqual(calls, [0, 3.125]);
});

test('after an interruption the next control resumes from the same position, once', () => {
  const { audio, click, calls } = visit();
  click();
  audio.currentTime = 17.625;
  audio.pause();
  click();
  click();
  assert.equal(audio.paused, false);
  assert.deepEqual(calls, [0, 0, 17.625]);
});

test('a naturally completed song stays silent until the book is replayed', () => {
  const { audio, click, calls, replay } = visit();
  click();
  audio.ended = audio.paused = true;
  click();
  assert.deepEqual(calls, [0, 0]);
  replay();
  assert.deepEqual(calls, [0, 0, 0]);
});

test('the cover holds at the end of the greeting; the first control releases the rest', () => {
  const { audio, click, tick } = visit();
  audio.currentTime = introEnd + .05;
  tick();
  assert.equal(audio.paused, true);
  click();
  tick();
  assert.equal(audio.paused, false);
  assert.equal(audio.currentTime, introEnd + .05);
});

test('a failed source can recover on the next control; replay restores the cover recording', async () => {
  const { audio, click, calls, replay, fail } = visit();
  audio.reject = true;
  click();
  await settle();
  audio.error = { code: 2 };
  fail();
  audio.reject = false;
  click();
  click('replayBook');
  replay();
  assert.equal(audio.error, null);
  assert.deepEqual(calls, [0, 0, 0, 0]);
});
