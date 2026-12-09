# Muskaan — Birthday Surprise ❤️

A cinematic birthday surprise for Muskaan (Ladli), for **19 December 2026**.

Share the [birthday QR card](invitation/Muskaan-Birthday-QR.png) to open the [live book](https://manjesh2024.github.io/ladli-birthday/). The [editable SVG](invitation/Muskaan-Birthday-QR.svg) includes the QR itself.

## Included experience

- Burgundy, rose and antique-gold cinematic theme
- A single centered rose-glass book with Muskaan’s portrait mounted on its hinged cover, frosted numbered pages and a mobile chapter menu
- Ten personal birthday portraits, each with a handwritten-style dedication for Muskaan
- Three story chapters and an interactive mini quiz
- Countdown to midnight IST on 19 December 2026
- Tap-to-open Hindi birthday letter
- Animated gift reveal and closing wish
- An original birthday greeting and romantic soundtrack embedded in the book

## Turning the page

The public link starts at the book cover. Tap **Mere liye kholo** to open the album, then **Agla panna** to turn each page. Only the current chapter is visible. Scrolling reads that page, and swiping the album changes only the photo. Completing the quiz, opening the letter or gift, and reaching the bottom never turns a page. The countdown never date-locks the letter.

The whole cover or printed page turns around its binding, starting at the reader’s current scroll position. A backward turn uses the opposite edge. The outgoing page is decorative and inert during the turn; only the new chapter responds after it settles. Hearts and pearl bubbles float over the pages without intercepting taps. With reduced motion the motifs stay visible and the chapter switches instantly.

The chapter menu revisits unlocked sections. Existing direct links (such as `#quiz` or `#letter`) still open at the requested chapter. Replay on the final wish starts over with a closed envelope, unopened gift and fresh quiz.

## Files

- `index.html` — birthday content, base styles and interactions
- `chapters.js` — button-driven page turns, progress and direct navigation
- `chapters.css` — chapter controls and mobile layout
- `book.css` — crystal cover, raised photo mounts, paper folds and reduced-motion/transparency styling
- `soundtrack.js` — cover autoplay, first-tap handoff and replay
- `assets/birthday-wish.mp3` — the short sung cover greeting
- `assets/Meri_Laadli.mp3` — the dedication played after opening the book
- `assets/memories/01.webp` through `10.webp` — individually framed album photos
- `assets/memories/05.webp` is also used on the welcome cover; it turns with the book
- `.nojekyll` — serves static files without Jekyll processing

## Personalise the gallery

Each memory is a `<figure>` in the Memories chapter in `index.html`. Its `img` describes the photo and its `figcaption` holds the title and personal quote. To add a memory, add a 4:5 portrait to `assets/memories/` and another figure; numbering, navigation and Replay follow the figure order. Photos are framed before export (720 × 900 WebP) so their composition stays the same on phones and desktops.

## Music

On arrival the cover tries to sing “Happy happy birthday, happy birthday, happy happy birthday to you” once. Some mobile browsers block sound before a gesture. Either way, tapping **Mere liye kholo** immediately switches to **Meri Laadli** (2:49) from the beginning. On a direct chapter link, the first chapter button starts it. The song plays across page turns and ends once; there is no visible player. **Replay our little story** stops the dedication, brings back the cover greeting, and resets the gallery, quiz, envelope, gift, and reading progress. Opening the book again starts the dedication from zero.

## Deployment

A GitHub Actions workflow in `.github/workflows/pages.yml` publishes the site from `main`. The published URL is:

https://vmanjesh.github.io/ladli-birthday/

The repository is public, so anyone with the URL can view the page. Do not put private information in it.
