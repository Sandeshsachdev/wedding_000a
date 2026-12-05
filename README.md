# Alizeh Weds Shehryar — Shahi Bangla Wedding Card

Royal Sapphire Blue, Obsidian Black & Burnished Gold interactive wedding invitation featuring a first-person road approach, 3D Shahi Darwaza opening doors, 7-second celebratory aerial fireworks with sky boom & crackle audio, smooth vertical scroll-snap event cards, and wedding soundtrack.

## Project Structure
- `index.html` — Portrait card stage, one-time Road POV + Shahi Gate overlay, and vertical card deck
- `css/style.css` — Optimized Royal Blue, Black & Gold theme, 3D door swings, couple left/right split layout
- `js/wedding-data.js` — Central config for couple names, song path, venues, dates, families & duas
- `js/door-journey.js` — Opening Road POV & 3D Shahi Gate controller
- `js/fireworks-canvas.js` — Grand aerial HTML5 Canvas fireworks synchronized with stereo sky booms & crackles
- `js/stardust-canvas.js` — Lightweight offscreen-sprite royal stardust motes
- `js/foil-reveal.js` — GPU-only editorial text reveal
- `js/audio-engine.js` — Single-instance music controller (`./assets/audio/saiyaan-dil-mein-aana.mp3`)

## Running Locally
```powershell
python -m http.server 5500 --directory "C:\Users\sande\Desktop\MarrigeCard_1"
```
Open `http://localhost:5500` in your browser.
