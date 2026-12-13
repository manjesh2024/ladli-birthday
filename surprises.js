// Full-screen confetti cannons and heart-butterflies. Scroll never starts them.
const pageSurprises = (() => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#ff8eae", "#e45b86", "#f6d58a", "#fff6d8", "#fff", "#d45478", "#ffd0dc", "#e7b15a"];
  const butterfly = `<svg viewBox="0 0 64 48" aria-hidden="true"><path fill="#ff8eae" d="M32 26C20 8 6 6 4 18c8 1 12 10 14 16-10 3-16 11-11 17 8-4 14-12 15-18"/><path fill="#f6d58a" d="M32 26c12-18 26-20 28-8-8 1-12 10-14 16 10 3 16 11 11 17-8-4-14-12-15-18"/><path fill="#7a3048" d="M31 16c.7 8 .4 16 0 22 .8-6 .6-14 1-22z"/></svg>`;
  let layer, tidy = 0;

  function stage() {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "surprise-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.append(layer);
    }
    return layer;
  }
  function clear() {
    clearTimeout(tidy);
    if (layer) layer.replaceChildren();
  }
  function keep(ms) {
    clearTimeout(tidy);
    tidy = setTimeout(clear, ms);
  }
  function bit(kind) {
    const el = document.createElement("span");
    el.className = "bit" + (kind ? " " + kind : "");
    const ribbon = kind === "ribbon";
    el.style.setProperty("--w", (ribbon ? 7 : 6 + Math.random() * 9) + "px");
    el.style.setProperty("--h", (ribbon ? 18 + Math.random() * 22 : 7 + Math.random() * 9) + "px");
    el.style.setProperty("--c", colors[(Math.random() * colors.length) | 0]);
    el.style.setProperty("--radius", !ribbon && Math.random() < 0.28 ? "50%" : "2px");
    el.style.setProperty("--spin", (360 + Math.random() * 520) + "deg");
    el.style.setProperty("--delay", (Math.random() * 0.28) + "s");
    return el;
  }
  function rain(count) {
    for (let i = 0; i < count; i++) {
      const el = bit(i % 6 === 0 ? "ribbon" : "");
      el.style.setProperty("--x", Math.random() * 100 + "%");
      el.style.setProperty("--y", (-6 - Math.random() * 28) + "vh");
      el.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
      el.style.setProperty("--dur", (2.1 + Math.random() * 1.5) + "s");
      stage().append(el);
    }
  }
  function cannons(each) {
    [-1, 1].forEach(dir => {
      for (let i = 0; i < each; i++) {
        const el = bit(i % 5 === 0 ? "ribbon" : "cannon");
        if (!el.classList.contains("cannon")) el.classList.add("cannon");
        el.style.setProperty("--x", dir < 0 ? "4%" : "96%");
        el.style.setProperty("--y", "104%");
        el.style.setProperty("--drift", (dir * (30 + Math.random() * 220)) + "px");
        el.style.setProperty("--rise", (-32 - Math.random() * 52) + "vh");
        el.style.setProperty("--dur", (2.3 + Math.random() * 0.8) + "s");
        stage().append(el);
      }
    });
  }
  function heartFlies(count) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "heart-fly";
      el.innerHTML = butterfly;
      el.style.setProperty("--x", (4 + Math.random() * 88) + "%");
      el.style.setProperty("--y", (28 + Math.random() * 58) + "%");
      el.style.setProperty("--fly", ((Math.random() - 0.5) * 90) + "px");
      el.style.setProperty("--lift", (-110 - Math.random() * 170) + "px");
      el.style.setProperty("--face", Math.random() > 0.5 ? "1" : "-1");
      el.style.setProperty("--dur", (2.3 + Math.random() * 1.1) + "s");
      el.style.setProperty("--delay", (Math.random() * 0.45) + "s");
      stage().append(el);
    }
  }
  function story() {
    rain(22);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "story-trace");
    svg.setAttribute("viewBox", "0 0 90 460");
    svg.innerHTML = '<path d="M48 8C18 70 78 130 28 210C4 280 62 340 34 430"/><path class="heart" d="M34 430c-8-14-22-14-22 0 0 16 22 28 22 28s22-12 22-28c0-14-14-14-22 0z"/>';
    stage().append(svg);
    keep(3400);
  }
  function quiz() {
    const head = document.querySelector("#quiz h2");
    const top = head ? head.getBoundingClientRect().top : 80;
    for (let i = 0; i < 22; i++) {
      const el = bit(i % 5 === 0 ? "ribbon pop" : "pop");
      el.style.setProperty("--x", (8 + Math.random() * 84) + "%");
      el.style.setProperty("--y", (top - 10) + "px");
      el.style.setProperty("--drift", (Math.random() * 70 - 35) + "px");
      el.style.setProperty("--dur", (1.1 + Math.random() * 0.4) + "s");
      stage().append(el);
    }
    keep(1800);
  }
  function gift() {
    const box = document.querySelector("#giftBox");
    cannons(10);
    if (box) {
      const rect = box.getBoundingClientRect();
      for (let i = 0; i < 14; i++) {
        const el = document.createElement("span");
        el.className = "bit glint";
        el.style.left = (rect.left - 12 + Math.random() * (rect.width + 24)) + "px";
        el.style.top = (rect.top - 10 + Math.random() * (rect.height + 20)) + "px";
        el.style.setProperty("--w", "7px");
        el.style.setProperty("--h", "7px");
        stage().append(el);
      }
    }
    keep(2600);
  }
  function wishes() {
    rain(40);
    cannons(18);
    heartFlies(6);
    const heart = document.createElement("div");
    heart.className = "constellation";
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const bitHeart = document.createElement("i");
      bitHeart.textContent = "♥";
      bitHeart.style.setProperty("--x", (x * 5.2) + "px");
      bitHeart.style.setProperty("--y", (y * 5.2) + "px");
      bitHeart.style.setProperty("--sx", ((Math.random() - 0.5) * 240) + "px");
      bitHeart.style.setProperty("--sy", ((Math.random() - 0.5) * 160) + "px");
      heart.append(bitHeart);
    }
    stage().append(heart);
    keep(3600);
  }
  function home() {
    rain(52);
    cannons(26);
    heartFlies(5);
    keep(3600);
  }
  function memories() {
    rain(16);
    heartFlies(7);
    keep(3400);
  }
  function letter() {
    heartFlies(4);
    rain(12);
    keep(3000);
  }
  function burst() {
    clear();
    if (motion.matches) return;
    rain(28);
    cannons(16);
    heartFlies(3);
    keep(3200);
  }

  const scenes = { home, memories, story, quiz, gift, wishes, letter };
  return {
    play(id) {
      clear();
      if (motion.matches || !scenes[id]) return;
      scenes[id]();
    },
    burst
  };
})();
