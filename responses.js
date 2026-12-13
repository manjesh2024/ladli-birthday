// Quiz answers and the birthday wish share one private BirthdayResponse row.
// The Apps Script editor file is Code.gs. This is its deployed web app.
const birthdayResponses = (() => {
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbwgREkjNV8KakOI9rKNNMo3S-9ozWGJeyXysdoPJENoDIF1AMnXFYn11dUsdAC0a0WkUg/exec";
  const ENTRY_KEY = "ladli-birthday-entry";
  const QUIZ_KEY = "ladli-birthday-quiz";
  const memory = {};

  function read(key) {
    try { return localStorage.getItem(key); } catch { return memory[key] ?? null; }
  }
  function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, value); } catch { /* private mode keeps the in-memory copy */ }
  }
  function entryId() {
    let id = read(ENTRY_KEY);
    if (!id) {
      id = (globalThis.crypto && crypto.randomUUID && crypto.randomUUID())
        || (Date.now().toString(36) + Math.random().toString(36).slice(2));
      write(ENTRY_KEY, id);
    }
    return id;
  }
  function rememberedQuiz() {
    try { return JSON.parse(read(QUIZ_KEY) || "null"); } catch { return null; }
  }
  function rememberQuiz(picks, score) {
    write(QUIZ_KEY, JSON.stringify({ picks: picks.slice(0, 3), score }));
  }
  function forgetQuiz() {
    memory[QUIZ_KEY] = null;
    try { localStorage.removeItem(QUIZ_KEY); } catch { /* already forgotten in memory */ }
  }
  function draft(kind, wish) {
    const quiz = rememberedQuiz();
    const picks = Array.isArray(quiz?.picks) ? quiz.picks : [];
    return {
      id: entryId(),
      kind,
      a1: picks[0] || "",
      a2: picks[1] || "",
      a3: picks[2] || "",
      score: Number.isInteger(quiz?.score) ? quiz.score : "",
      wish: wish || ""
    };
  }
  async function post(kind, wish) {
    if (!ENDPOINT) throw new Error("missing-endpoint");
    const body = draft(kind, wish);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!data || data.ok !== true) throw new Error("rejected");
    return data;
  }
  function sendQuiz() {
    return post("quiz", "");
  }
  function sendWish(wish) {
    const text = String(wish || "").trim();
    if (!text) return Promise.reject(new Error("empty"));
    return post("wish", text);
  }
  return { endpoint: ENDPOINT, entryId, rememberQuiz, forgetQuiz, rememberedQuiz, draft, sendQuiz, sendWish };
})();
