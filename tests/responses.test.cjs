const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../responses.js'), 'utf8');

function visit() {
  const store = new Map();
  const posts = [];
  const context = vm.createContext({
    localStorage: {
      getItem: key => store.has(key) ? store.get(key) : null,
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: key => store.delete(key)
    },
    crypto: { randomUUID: () => 'entry-1' },
    fetch: async (_url, init) => {
      posts.push(JSON.parse(init.body));
      return { json: async () => ({ ok: true }) };
    },
    Date, Math, JSON, globalThis: {}
  });
  context.globalThis = context;
  vm.runInContext(source, context);
  return {
    posts,
    api: () => vm.runInContext('birthdayResponses', context),
    run: code => vm.runInContext(code, context)
  };
}

test('one entry id joins the quiz and the later wish', () => {
  const { api } = visit();
  const book = api();
  book.rememberQuiz(['Tumhari khushi', 'Tumhare har sapne poore hote hue', 'Tumhari har smile ki wajah'], 3);
  const quiz = book.draft('quiz', '');
  const wish = book.draft('wish', 'Bas tum saath raho');
  assert.equal(quiz.id, 'entry-1');
  assert.equal(wish.id, quiz.id);
  assert.deepEqual([quiz.a1, quiz.a2, quiz.a3, quiz.score], [wish.a1, wish.a2, wish.a3, wish.score]);
  assert.equal(wish.wish, 'Bas tum saath raho');
  assert.equal(quiz.wish, '');
});

test('a wish sent before the quiz keeps an empty score instead of zero', () => {
  const { api } = visit();
  const draft = api().draft('wish', 'Health');
  assert.equal(draft.score, '');
  assert.equal(draft.a1, '');
  assert.equal(draft.wish, 'Health');
});

test('a blank wish is refused and a finished quiz posts that same entry', async () => {
  const { api, posts } = visit();
  const book = api();
  await assert.rejects(book.sendWish('   '), { message: 'empty' });
  book.rememberQuiz(['Tumhari khushi', 'Tumhare har sapne poore hote hue', 'Tumhari har smile ki wajah'], 3);
  await book.sendQuiz();
  assert.equal(posts.length, 1);
  assert.equal(posts[0].kind, 'quiz');
  assert.equal(posts[0].id, 'entry-1');
  assert.equal(posts[0].score, 3);
  assert.equal(posts[0].a1, 'Tumhari khushi');
});
