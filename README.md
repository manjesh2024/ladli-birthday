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
- Birthday dedication: “Happy Birthday” from *Ishq Forever*, sung by Nakash Aziz

## Turning the page

The public link starts at the book cover. Tap **Mere liye kholo** to open the album. Viewing all four different memories opens the story below; reaching the end of the story, quiz result, countdown, opened letter or gift message opens the next chapter. Nothing pulls the reader away on a timer. Each chapter also has an **Agla panna** link for moving on early. The countdown never date-locks the letter.

The chapter menu revisits unlocked sections. Existing direct links (such as `#quiz` or `#letter`) still open at the requested chapter. Replay on the final wish starts over with a closed envelope, unopened gift and fresh quiz.

## Files

- `index.html` — birthday content, base styles and interactions
- `chapters.js` — chapter unlocking, progress and direct navigation
- `chapters.css` — chapter controls and mobile layout
- `book.css` — bound cover, album prints, paper folds and reduced-motion styling
- `assets/hero-cinematic.webp` — hero background
- `assets/memories.webp` — 2×2 gallery image sprite
- `.nojekyll` — serves static files without Jekyll processing

## Personalise the gallery

The gallery images are fictional AI-generated placeholders, not actual photos of Muskaan. Replace the four quadrants in `assets/memories.webp` with real photos before sharing the surprise. Replace `assets/hero-cinematic.webp` too if you prefer a personal hero image. Keep the filenames unchanged.

## Music

The cover and the opened gift share a player for “Happy Birthday” from *Ishq Forever*. **Yahin suno** streams the [official Apple Music preview](https://music.apple.com/in/album/happy-birthday/1529548654?i=1529548837) with native audio controls. **Poora gaana** loads [Zee Music Company’s full video](https://www.youtube.com/watch?v=3CkPtuxb6FA); **Stop song** unloads it. Switching sources stops the other one. Direct links remain available if an embed is restricted. Neither provider is contacted until the visitor chooses to listen. No audio is stored in the repository.

## Deployment

A GitHub Actions workflow in `.github/workflows/pages.yml` publishes the site from `main`. The published URL is:

https://vmanjesh.github.io/ladli-birthday/

The repository is public, so anyone with the URL can view the page. Do not put private information in it.
