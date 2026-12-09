// Only unlocked chapters participate in layout, focus order and normal scrolling.
// Completion extends the page; only explicit navigation moves the reader.
const journey = (() => {
  const chapters = [...document.querySelectorAll('main > [data-chapter]')];
  const menu = document.getElementById('chapterMenu');
  const links = document.getElementById('chapterLinks');
  const footer = document.querySelector('.footer');
  // Hash navigation positions its own chapters after unlocking them.
  // WebKit's later scroll restoration can otherwise put #letter back at the cover.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const hints = {
    memories: 'Explore all four memories, or turn the page now.',
    story: 'Take your time with these little chapters.',
    quiz: 'Play all three questions, or save the game for later.',
    birthday: 'No need to wait for midnight to open your letter.',
    letter: 'Open the envelope and read at your own pace.',
    gift: 'Unwrap your surprise, or go straight to your wish.'
  };
  const pad = n => String(n).padStart(2, '0');
  let frontier = 0, active = -1, frame = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cover = document.querySelector('.hero-panel');
  let opening = null, leaf = null;
  const entries = chapters.map((chapter, i) => {
    const link = document.createElement('a');
    const number = document.createElement('small');
    number.textContent = pad(i + 1);
    link.append(number, chapter.dataset.chapter);
    links.append(link);
    chapter.querySelector('h1,h2').tabIndex = -1;
    if (i > 0) {
      const folio = document.createElement('span');
      folio.className = 'folio-label';
      folio.textContent = `PANNA ${pad(i + 1)} / ${pad(chapters.length)}`;
      chapter.querySelector('.section-head').prepend(folio);
    }
    if (hints[chapter.id]) {
      const turn = document.createElement('div');
      turn.className = 'page-turn';
      const hint = document.createElement('p');
      hint.textContent = hints[chapter.id];
      const next = chapters[i + 1];
      const onward = document.createElement('a');
      onward.href = '#' + next.id;
      onward.className = 'cta';
      onward.textContent = 'Agla panna →';
      onward.setAttribute('aria-label', 'Agla panna: ' + next.dataset.chapter);
      turn.append(hint, onward);
      chapter.querySelector('.container').append(turn);
    }
    return link;
  });

  function renderLocks() {
    chapters.forEach((chapter, i) => {
      chapter.hidden = i > frontier;
      const hint = chapter.querySelector('.page-turn p');
      if (hint) hint.textContent = i < frontier ? 'The next chapter is open. Scroll on whenever you’re ready.' : hints[chapter.id];
      if (chapter.hidden) {
        entries[i].removeAttribute('href');
        entries[i].setAttribute('aria-disabled', 'true');
      } else {
        entries[i].href = '#' + chapter.id;
        entries[i].removeAttribute('aria-disabled');
      }
    });
    footer.hidden = frontier < chapters.length - 1;
  }

  function unlockThrough(i) {
    if (i <= frontier || i >= chapters.length) return;
    frontier = i;
    renderLocks();
  }

  function complete(id) {
    if (chapters[frontier].id === id) unlockThrough(frontier + 1);
  }

  function readingIndex() {
    const line = Math.min(innerHeight * 0.4, 240);
    for (let i = frontier; i > 0; i--) {
      if (chapters[i].getBoundingClientRect().top <= line) return i;
    }
    return 0;
  }

  function markCurrent(i) {
    if (active === i) return;
    active = i;
    entries.forEach((link, j) => {
      if (i === j) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    document.getElementById('chapterCount').textContent = `PANNA ${pad(i + 1)} / ${pad(chapters.length)}`;
    document.getElementById('chapterName').textContent = chapters[i].dataset.chapter;
    document.getElementById('progressBar').style.width = `${100 * (i + 1) / chapters.length}%`;
  }

  function clearTurn() {
    if (opening) { opening.cancel(); opening = null; }
    delete cover.parentElement.dataset.opening;
    if (leaf) { leaf.remove(); leaf = null; }
  }

  function go(i, focus = true, turn = false) {
    clearTurn();
    menu.open = false;
    unlockThrough(i);
    const chapter = chapters[i];
    if (focus) chapter.querySelector('h1,h2').focus({preventScroll: true});
    chapter.scrollIntoView({block: 'start', behavior: 'instant'});
    markCurrent(i);
    if (turn && !motion.matches) {
      const sheet = document.createElement('div');
      sheet.className = 'turn-leaf';
      sheet.setAttribute('aria-hidden', 'true');
      leaf = sheet;
      chapter.prepend(sheet);
      sheet.addEventListener('animationend', () => {
        sheet.remove();
        if (leaf === sheet) leaf = null;
      }, {once: true});
    }
  }

  function fromAddress() {
    const i = chapters.findIndex(c => '#' + c.id === location.hash);
    go(i < 0 ? 0 : i, Boolean(location.hash));
  }
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const i = chapters.findIndex(c => c.id === anchor.hash.slice(1));
    if (i < 0) return;
    event.preventDefault();
    const navigate = () => {
      if (location.hash !== anchor.hash) history.pushState(null, '', anchor.hash);
      go(i, true, anchor.closest('.page-turn') !== null);
    };
    if (anchor.classList.contains('hero-cta') && !motion.matches && cover.animate) {
      if (opening) return;
      cover.parentElement.dataset.opening = '';
      opening = cover.animate([
        {transform: 'perspective(1100px) rotateY(0deg)'},
        {transform: 'perspective(1100px) rotateY(-100deg)'}
      ], {duration: 500, easing: 'cubic-bezier(.5,.05,.22,1)', fill: 'forwards'});
      const thisTurn = opening;
      thisTurn.finished.then(() => { if (opening === thisTurn) navigate(); }, () => {});
    } else navigate();
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
  window.addEventListener('hashchange', fromAddress);
  window.addEventListener('pagehide', clearTurn);
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; markCurrent(readingIndex()); });
  };
  window.addEventListener('scroll', onScroll, {passive: true});
  window.addEventListener('resize', onScroll);

  renderLocks();
  fromAddress();
  if ('IntersectionObserver' in window) {
    const endObserver = new IntersectionObserver(events => {
      for (const event of events) {
        if (event.isIntersecting && event.intersectionRatio >= 0.7 && event.target.getClientRects().length) {
          complete(event.target.closest('[data-chapter]').id);
        }
      }
    }, {threshold: 0.7});
    document.querySelectorAll('[data-chapter-end]').forEach(end => endObserver.observe(end));
  }
  return {
    complete,
    current: () => chapters[readingIndex()].id,
    reset() {
      frontier = 0;
      renderLocks();
      history.replaceState(null, '', '#home');
      go(0);
    }
  };
})();
