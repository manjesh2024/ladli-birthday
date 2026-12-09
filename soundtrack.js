// One continuous recording: no new download, second voice, or seek when
// the reader opens the book in the middle of the sung greeting.
const birthdaySoundtrack = (() => {
  const audio = document.getElementById('birthdayMusic');
  const introEnd = Number(audio.dataset.introEnd);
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
    inBook = true;
    if (audio.error) audio.load();
    retryOnTap = false;
    play();
  }

  audio.addEventListener('timeupdate', () => {
    if (!inBook && !audio.paused && audio.currentTime >= introEnd) audio.pause();
  });

  // Capture before the book's page-turn animation or any async work;
  // play() must run inside the original tap / keyboard activation.
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const control = event.target.closest('button:not(:disabled), a[href], summary');
    if (control && control.id !== 'replayBook') startSong();
  }, true);

  audio.addEventListener('error', () => { if (inBook) retryOnTap = true; });
  play();

  return {
    restart() {
      inBook = retryOnTap = false;
      audio.load();
      play();
    }
  };
})();
