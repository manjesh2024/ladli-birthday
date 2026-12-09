// One player: the greeting belongs to the cover; the dedication belongs to the book.
const birthdaySoundtrack = (() => {
  const audio = document.getElementById('birthdayMusic');
  const greeting = audio.getAttribute('src');
  const song = audio.dataset.song;
  const cover = document.getElementById('home');
  let inBook = false, retryOnTap = false, revision = 0;

  function play() {
    const attempt = ++revision;
    audio.play().catch(() => {
      if (attempt === revision && inBook) retryOnTap = true;
    });
  }

  function startSong() {
    // Phones can pause an otherwise healthy track without rejecting play().
    // Resume it on a gesture, but never replay a naturally completed wish.
    if (inBook && (audio.ended || (!audio.paused && !retryOnTap))) return;
    if (!inBook) {
      inBook = true;
      audio.pause();
      audio.src = song;
      audio.load();
    } else if (audio.error) {
      audio.load();
    }
    retryOnTap = false;
    play();
  }

  // Capture before the book's page-turn animation or any async work;
  // play() must run inside the original tap / keyboard activation.
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const control = event.target.closest('button:not(:disabled), a[href], summary');
    if (!control || control.id === 'replayBook') return;
    // Opening the chapter menu on the cover is not opening the book.
    // A direct chapter link still gets music on its first in-page button.
    if (inBook || control.matches('.hero-cta') || (cover.hidden && control.closest('[data-chapter]'))) startSong();
  }, true);

  audio.addEventListener('error', () => { if (inBook) retryOnTap = true; });
  play();

  return {
    restart() {
      inBook = retryOnTap = false;
      audio.pause();
      audio.src = greeting;
      audio.load();
      play();
    }
  };
})();
