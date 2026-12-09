# Muskaan — Birthday Surprise ❤️

A cinematic birthday surprise for Muskaan (Ladli), for **19 December 2026**.

## Included experience

- Burgundy, rose and antique-gold cinematic theme
- A cloth-bound 3D cover, numbered pages and a mobile chapter menu
- Four-frame swipeable memories gallery (fictional AI placeholders)
- Three story chapters and an interactive mini quiz
- Countdown to midnight IST on 19 December 2026
- Tap-to-open Hindi birthday letter
- Animated gift reveal and closing wish
- An original birthday greeting and romantic soundtrack embedded in the book

## Turning the page

The public link starts at the book cover. Tap **Mere liye kholo** to open the album. Viewing all four different memories opens the story below; reaching the end of the story, quiz result, countdown, opened letter or gift message opens the next chapter. Nothing pulls the reader away on a timer. Each chapter also has an **Agla panna** link for moving on early. The countdown never date-locks the letter.

The chapter menu revisits unlocked sections. Existing direct links (such as `#quiz` or `#letter`) still open at the requested chapter. Replay on the final wish starts over with a closed envelope, unopened gift and fresh quiz.

## Files

- `index.html` — birthday content, base styles and interactions
- `chapters.js` — chapter unlocking, progress and direct navigation
- `chapters.css` — chapter controls and mobile layout
- `book.css` — bound cover, album prints, paper folds and reduced-motion styling
- `soundtrack.js` — cover autoplay, first-tap handoff and replay
- `assets/birthday-wish.mp3` — the complete birthday recording, including the opening greeting
- `assets/hero-cinematic.webp` — hero background
- `assets/memories.webp` — 2×2 gallery image sprite
- `.nojekyll` — serves static files without Jekyll processing

## Personalise the gallery

The gallery images are fictional AI-generated placeholders, not actual photos of Muskaan. Replace the four quadrants in `assets/memories.webp` with real photos before sharing the surprise. Replace `assets/hero-cinematic.webp` too if you prefer a personal hero image. Keep the filenames unchanged.

## Music

The 55-second original recording begins with a 9.6-second synthesized vocal greeting: “Happy happy birthday, happy birthday, happy happy birthday to you.” On arrival the cover tries to play that greeting once. The first tap on **Mere liye kholo** (or the first control used on a direct chapter link) continues the same recording without restarting it. Browsers that require a gesture for audible playback start from the first word on that tap. No extra tap, third-party player, or on-page play/pause controls are involved. The music plays through chapter changes and finishes once; replaying the book brings back the greeting.

## Deployment

A GitHub Actions workflow in `.github/workflows/pages.yml` publishes the site from `main`. The published URL is:

https://vmanjesh.github.io/ladli-birthday/

The repository is public, so anyone with the URL can view the page. Do not put private information in it.
