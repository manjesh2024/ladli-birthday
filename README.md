# Muskaan — Birthday Surprise ❤️

A cinematic birthday surprise for Muskaan (Ladli), for **19 December 2026**.

## Included experience

- Burgundy, rose and antique-gold cinematic theme
- Responsive navigation and birthday hero
- Four-frame swipeable memories gallery (fictional AI placeholders)
- Three story chapters and an interactive mini quiz
- Countdown to midnight IST on 19 December 2026
- Tap-to-open Hindi birthday letter
- Animated gift reveal and closing wish
- Optional YouTube embed for “Raataan Lambiyan” from *Shershaah*

## Files

- `index.html` — complete responsive website and interactions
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
