const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../soundtrack.js'), 'utf8');
const html = readFileSync(join(__dirname, '../index.html'), 'utf8');
const audioTag = html.match(/<audio\b[^>]*>/)[0];
const greeting = audioTag.match(/\bsrc="([^"]+)"/)[1];
const song = audioTag.match(/data-song="([^"]+)"/)[1];
const settle = () => new Promise(resolve => setImmediate(resolve));

test('one hidden player serves both local files and starts on the greeting', () => {
  assert.equal((html.match(/<audio\b/g) || []).length, 1);
  assert.match(audioTag, /\bautoplay\b/);
  assert.match(audioTag, /\bhidden\b/);
  assert.doesNotMatch(audioTag, /\bcontrols\b/);
  assert.notEqual(greeting, song);
  assert.equal(song, 'assets/Meri_Laadli.mp3');
  for (const path of [greeting, song]) assert.ok(statSync(join(__dirname, '..', path)).size > 1024);
});

function visit(blocked = false) {
  const calls = [], events = {};
  const cover = {hidden:false};
  const audio = {
    src:greeting, getAttribute(key) { return this[key]; },
    dataset: { song }, currentTime: 0, paused: true, reject: blocked,
    play() {
      calls.push(this.currentTime);
      this.paused = this.reject;
      return this.reject ? Promise.reject(new Error('play prevented')) : Promise.resolve();
    },
    load() { this.error = null; this.currentTime = 0; this.ended = false; },
    pause() { this.paused = true; },
    addEventListener(name, fn) { events[name] = fn; }
  };
  const context = vm.createContext({ document: {
    getElementById: id => id === 'home' ? cover : audio,
    addEventListener(name, fn) { events[name] = fn; }
  } });
  vm.runInContext(source, context);
  const click = (id = 'cover') => events.click({button: 0, target: {closest: () => ({
    id, matches: () => id === 'cover', closest: () => id === 'chapterButton'
  })}});
  return { audio, cover, calls, click, fail: () => events.error(), replay: () => vm.runInContext('birthdaySoundtrack.restart()', context) };
}

test('blocked greeting: first cover press starts the dedication, other taps do not restart it', async () => {
  const { audio, click, calls } = visit(true);
  await settle();
  audio.reject = false;
  click();
  click();
  assert.equal(audio.src, song);
  assert.deepEqual(calls, [0, 0]);
});

test('audible opening: cover menu leaves the greeting alone; opening starts the separate MP3 from zero', () => {
  const { audio, click, calls } = visit();
  audio.currentTime = 3.125;
  click('menu');
  assert.equal(audio.src, greeting);
  click();
  assert.equal(audio.src, song);
  assert.deepEqual(calls, [0, 0]);
});

test('direct chapter entry: its first content button starts the song', () => {
  const { audio, click, cover } = visit();
  cover.hidden = true;
  click('chapterButton');
  assert.equal(audio.src, song);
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
  assert.equal(audio.src, greeting);
  assert.equal(audio.currentTime, 0);
  assert.deepEqual(calls, [0, 0, 0]);
  click();
  assert.equal(audio.src, song);
  assert.deepEqual(calls, [0, 0, 0, 0]);
});

test('opening after the greeting has ended starts the new track from zero', () => {
  const { audio, click } = visit();
  audio.currentTime = 9.612;
  audio.ended = audio.paused = true;
  click();
  assert.equal(audio.paused, false);
  assert.equal(audio.currentTime, 0);
  assert.equal(audio.src, song);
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
