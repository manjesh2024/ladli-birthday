// Only the selected page is in the layout. Scroll is for reading that page.
const journey = (() => {
  const chapters = [...document.querySelectorAll('main > [data-chapter]')];
  const footer = document.querySelector('.footer');
  // Hash navigation positions the selected chapter after revealing it.
  // WebKit's later scroll restoration can otherwise put #letter back at the cover.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const hints = {
    memories: 'Album yahin rahega. Jab mann kare, agla panna kholo.',
    story: 'Take your time with these little chapters.',
    quiz: 'Play all three questions, or save the game for later.',
    birthday: 'No need to wait for midnight to open your letter.',
    letter: 'Open the envelope and read at your own pace.',
    gift: 'Unwrap your surprise, or go straight to your wish.'
  };
  let active = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.querySelector('.topbar');
  let turn = null;
  chapters.forEach((chapter, i) => {
    chapter.querySelector('h1,h2').tabIndex = -1;
    if (hints[chapter.id]) {
      const turn = document.createElement('div');
      turn.className = 'page-turn';
      const hint = document.createElement('p');
      hint.textContent = hints[chapter.id];
      const next = chapters[i + 1];
      const onward = document.createElement('button');
      onward.type = 'button';
      onward.dataset.page = next.id;
      onward.className = 'cta';
      onward.textContent = 'Agla panna →';
      onward.setAttribute('aria-label', 'Agla panna: ' + next.dataset.chapter);
      turn.append(hint, onward);
      chapter.querySelector('.container').append(turn);
    }
  });

  function showPage(i, departing) {
    active = i;
    chapters.forEach((chapter, j) => {
      chapter.hidden = j !== i && chapter !== departing;
    });
    footer.hidden = i !== chapters.length - 1;
  }

  function clearTurn() {
    if (!turn) return;
    const {from, to, sheet, shade, back, animations} = turn;
    turn = null;
    from.hidden = true;
    from.inert = false;
    from.removeAttribute('aria-hidden');
    from.classList.remove('departing');
    to.classList.remove('arriving');
    for (const prop of ['top', 'left', 'width', 'height']) from.style.removeProperty('--turn-' + prop);
    sheet.style.removeProperty('--hinge-point');
    shade.remove();
    back.remove();
    animations.forEach(a => a.cancel());
  }

  function go(i, focus = true, animate = false) {
    clearTurn();
    const from = chapters[active];
    const chapter = chapters[i];
    const sheet = from.querySelector('.hero-panel, :scope > .container');
    const flipping = animate && active !== i && !motion.matches && typeof sheet.animate === 'function';
    const direction = i > active ? -1 : 1;
    if (flipping) {
      // Pin the exact bit of paper being read BEFORE scrolling the destination
      // to the top. In particular, don't jump back to the top of a long letter.
      const rect = from.getBoundingClientRect();
      const paper = sheet.getBoundingClientRect();
      const visibleMid = (Math.max(bar.getBoundingClientRect().bottom, paper.top) +
        Math.min(innerHeight, paper.bottom)) / 2;
      for (const prop of ['top', 'left', 'width', 'height']) from.style.setProperty('--turn-' + prop, rect[prop] + 'px');
      sheet.style.setProperty('--hinge-point', `${direction < 0 ? '0%' : '100%'} ${Math.max(0, visibleMid - paper.top)}px`);
      from.inert = true;
      from.setAttribute('aria-hidden', 'true');
      from.classList.add('departing');
      chapter.classList.add('arriving');
    }
    showPage(i, flipping ? from : null);
    if (focus) chapter.querySelector('h1,h2').focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
    if (!flipping) {
      pageSurprises.play(chapter.id);
      return;
    }

    const shade = document.createElement('span');
    shade.className = 'binding-shadow';
    shade.setAttribute('aria-hidden', 'true');
    shade.style.setProperty('--light-angle', direction < 0 ? '92deg' : '268deg');
    const back = document.createElement('span');
    back.className = 'paper-reverse';
    back.setAttribute('aria-hidden', 'true');
    sheet.append(shade, back);
    const depth = Math.max(1000, sheet.offsetWidth * 2.4);
    const pose = angle => `perspective(${depth}px) rotateY(${direction * angle}deg)`;
    const timing = {duration: 680, fill: 'both', easing: 'cubic-bezier(.36,.04,.22,1)'};
    const animations = [
      sheet.animate([{transform: pose(0)}, {transform: pose(46), offset: .43},
        {transform: pose(90), offset: .68}, {transform: pose(153)}], timing),
      shade.animate([{opacity: 0}, {opacity: .68, offset: .52}, {opacity: .2}], timing),
      // The reverse becomes opaque exactly edge-on: two sets of text must
      // never bleed through one another or read backwards during the turn.
      back.animate([{opacity: 0}, {opacity: 0, offset: .679}, {opacity: 1, offset: .68}, {opacity: 1}], timing),
      from.animate([{opacity: 1}, {opacity: 1, offset: .84}, {opacity: 0}], timing),
      chapter.animate([{opacity: 0}, {opacity: .86, offset: .43}, {opacity: 1}], timing)
    ];
    const thisTurn = turn = {from, to: chapter, sheet, shade, back, animations};
    const landed = () => {
      if (turn !== thisTurn) return;
      const id = thisTurn.to.id;
      clearTurn();
      pageSurprises.play(id);
    };
    Promise.all(animations.map(a => a.finished)).then(landed, landed);
  }

  function fromAddress(event) {
    const i = chapters.findIndex(c => '#' + c.id === location.hash);
    go(i < 0 ? 0 : i, Boolean(location.hash), Boolean(event));
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const control = event.target.closest('button[data-page], a[href^="#"]');
    if (!control) return;
    const id = control.dataset.page || control.hash.slice(1);
    const i = chapters.findIndex(c => c.id === id);
    if (i < 0) return;
    event.preventDefault();
    if (control.closest('.departing') || (i === active && turn)) return;
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    go(i, true, true);
  });
  window.addEventListener('hashchange', fromAddress);
  window.addEventListener('pagehide', clearTurn);
  let viewportWidth = innerWidth;
  window.addEventListener('resize', () => {
    // Mobile browser bars can resize the viewport vertically when we return
    // to the top. Only a new page width invalidates the pinned paper geometry.
    if (innerWidth !== viewportWidth) clearTurn();
    viewportWidth = innerWidth;
  });
  motion.addEventListener('change', clearTurn);
  fromAddress();
  return {
    current: () => chapters[active].id,
    reset() {
      history.replaceState(null, '', '#home');
      go(0);
    }
  };
})();
