// Only the selected page is in the layout. Scroll is for reading that page.
const journey = (() => {
  const chapters = [...document.querySelectorAll('main > [data-chapter]')];
  const menu = document.getElementById('chapterMenu');
  const links = document.getElementById('chapterLinks');
  const footer = document.querySelector('.footer');
  // Hash navigation positions its own chapters after unlocking them.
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
  const pad = n => String(n).padStart(2, '0');
  let furthest = 0, active = 0;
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
      const onward = document.createElement('button');
      onward.type = 'button';
      onward.dataset.page = next.id;
      onward.className = 'cta';
      onward.textContent = 'Agla panna →';
      onward.setAttribute('aria-label', 'Agla panna: ' + next.dataset.chapter);
      turn.append(hint, onward);
      chapter.querySelector('.container').append(turn);
    }
    return link;
  });

  function showPage(i) {
    active = i;
    furthest = Math.max(furthest, i);
    chapters.forEach((chapter, j) => {
      chapter.hidden = j !== i;
      const link = entries[j];
      if (j === i) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      if (j > furthest) {
        link.removeAttribute('href');
        link.setAttribute('aria-disabled', 'true');
      } else {
        link.href = '#' + chapter.id;
        link.removeAttribute('aria-disabled');
      }
    });
    footer.hidden = i !== chapters.length - 1;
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
    showPage(i);
    const chapter = chapters[i];
    if (focus) chapter.querySelector('h1,h2').focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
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
    const control = event.target.closest('button[data-page], a[href^="#"]');
    if (!control) return;
    const id = control.dataset.page || control.hash.slice(1);
    const i = chapters.findIndex(c => c.id === id);
    if (i < 0) return;
    event.preventDefault();
    const navigate = () => {
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      go(i, true, control.closest('.page-turn') !== null);
    };
    if (control.classList.contains('hero-cta') && !motion.matches && cover.animate) {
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
    // WebKit can blur the summary without focusing the tapped link until click.
    // An actual click outside is already handled by the document listener.
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  window.addEventListener('hashchange', fromAddress);
  window.addEventListener('pagehide', clearTurn);
  fromAddress();
  return {
    current: () => chapters[active].id,
    reset() {
      furthest = 0;
      history.replaceState(null, '', '#home');
      go(0);
    }
  };
})();
