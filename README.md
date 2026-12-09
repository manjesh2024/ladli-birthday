# Muskaan — Birthday Surprise ❤️

A cinematic birthday surprise for Muskaan (Ladli), for **19 December 2026**.

## Included experience

- Burgundy, rose and antique-gold cinematic theme
- Mobile chapter menu with progress, and the original birthday hero
- Four-frame swipeable memories gallery (fictional AI placeholders)
- Three story chapters and an interactive mini quiz
- Countdown to midnight IST on 19 December 2026
- Tap-to-open Hindi birthday letter
- Animated gift reveal and closing wish
- Optional YouTube embed for “Raataan Lambiyan” from *Shershaah*

## Turning the page

The public link starts at the welcome card. Enter the story to unlock the gallery. Viewing all four different memories opens the story below; reaching the end of the story, quiz result, countdown, opened letter or gift message opens the next chapter. Nothing pulls the reader away on a timer. Each chapter also has a **Continue** link for moving on early. The countdown never date-locks the letter.

The chapter menu revisits unlocked sections. Existing direct links (such as `#quiz` or `#letter`) still open at the requested chapter. Replay on the final wish starts over with a closed envelope, unopened gift and fresh quiz.

## Files

- `index.html` — birthday content, base styles and interactions
- `chapters.js` — chapter unlocking, progress and direct navigation
- `chapters.css` — chapter controls and mobile layout
- `assets/hero-cinematic.webp` — hero background
- `assets/memories.webp` — 2×2 gallery image sprite
- `.nojekyll` — serves static files without Jekyll processing

## Personalise the gallery

The gallery images are fictional AI-generated placeholders, not actual photos of Muskaan. Replace the four quadrants in `assets/memories.webp` with real photos before sharing the surprise. Replace `assets/hero-cinematic.webp` too if you prefer a personal hero image. Keep the filenames unchanged.

## Music

The song is loaded from the YouTube embed only after the visitor presses Play. No copyrighted audio file is stored in this repository. YouTube and an internet connection are required.

## Deployment

A GitHub Actions workflow in `.github/workflows/pages.yml` publishes the site from `main`. The published URL is:

https://vmanjesh.github.io/ladli-birthday/

The repository is public, so anyone with the URL can view the page. Do not put private information in it.
