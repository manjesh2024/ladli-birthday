# Muskaan — Birthday Surprise ❤️

A cinematic birthday surprise for Muskaan (Ladli), for **19 December 2026**.

## Included experience

- Burgundy, rose and antique-gold cinematic theme
- A hinged rose-glass cover with a faceted heart, frosted numbered pages and a mobile chapter menu
- Four-frame swipeable memories gallery (fictional AI placeholders)
- Three story chapters and an interactive mini quiz
- Countdown to midnight IST on 19 December 2026
- Tap-to-open Hindi birthday letter
- Animated gift reveal and closing wish
- An original birthday greeting and romantic soundtrack embedded in the book

## Turning the page

The public link starts at the book cover. Tap **Mere liye kholo** to open the album, then **Agla panna** to turn each page. Only the current chapter is visible. Scrolling reads that page, and swiping the album changes only the photo. Completing the quiz, opening the letter or gift, and reaching the bottom never turns a page. The countdown never date-locks the letter.

The chapter menu revisits unlocked sections. Existing direct links (such as `#quiz` or `#letter`) still open at the requested chapter. Replay on the final wish starts over with a closed envelope, unopened gift and fresh quiz.

## Files

- `index.html` — birthday content, base styles and interactions
- `chapters.js` — button-driven page turns, progress and direct navigation
- `chapters.css` — chapter controls and mobile layout
- `book.css` — crystal cover, raised photo mounts, paper folds and reduced-motion/transparency styling
- `soundtrack.js` — cover autoplay, first-tap handoff and replay
- `assets/birthday-wish.mp3` — the short sung cover greeting
- `assets/Meri_Laadli.mp3` — the dedication played after opening the book
- `assets/hero-cinematic.webp` — hero background
- `assets/memories.webp` — 2×2 gallery image sprite
- `.nojekyll` — serves static files without Jekyll processing

## Personalise the gallery

The gallery images are fictional AI-generated placeholders, not actual photos of Muskaan. Replace the four quadrants in `assets/memories.webp` with real photos before sharing the surprise. Replace `assets/hero-cinematic.webp` too if you prefer a personal hero image. Keep the filenames unchanged.

## Music

On arrival the cover tries to sing “Happy happy birthday, happy birthday, happy happy birthday to you” once. Some mobile browsers block sound before a gesture. Either way, tapping **Mere liye kholo** immediately switches to **Meri Laadli** (2:49) from the beginning. On a direct chapter link, the first chapter button starts it. The song plays across page turns and ends once; there is no visible player. **Replay our little story** stops the dedication, brings back the cover greeting, and resets the gallery, quiz, envelope, gift, and reading progress. Opening the book again starts the dedication from zero.

## Deployment

A GitHub Actions workflow in `.github/workflows/pages.yml` publishes the site from `main`. The published URL is:

https://vmanjesh.github.io/ladli-birthday/

The repository is public, so anyone with the URL can view the page. Do not put private information in it.
