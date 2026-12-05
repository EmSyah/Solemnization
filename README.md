# Walimatulurus Ain & Emir: digital invitation

Live site: https://emsyah.github.io/Solemnization/

This is a static website built from the Canva design *Walimatulurus Ain & Emir*. Each section is a 360 × 720 artboard, the same size as the Canva pages. The layers exported from Canva sit at their Canva positions.

## Files
| Path | What it is |
|---|---|
| `index.html` | The four Canva pages. Each layer has `--x`, `--y` and `--w` set in Canva units |
| `style.css` | Artboard scaling (`--u` = 1 Canva unit) and the envelope opening screen |
| `script.js` | Opening cover (Canva page 1), countdown, YouTube background music (`MUSIC_YOUTUBE_ID`) and the Tally RSVP popup (`TALLY_FORM_ID`) |
| `wishes.js` | "Ucapan & Doa" wishes box. Fill in `FIREBASE_CONFIG` to save and show wishes; until then it opens the Tally form |
| `database.rules.json` | Paste into Firebase → Realtime Database → Rules |
| `img/canva/` | Optimised layers with transparent backgrounds, used by the site |
| `design/` | The original PNG exports from Canva (1.png–10.png) |

## RSVP
**Sahkan Kehadiran** opens the Tally form https://tally.so/r/vXezq4 as a popup. If the popup script is blocked, the form opens in a new tab. Replies are in your Tally dashboard.

## Changing the design
Edit the design in Canva, export the changed layer as PNG and replace it in `design/`. Then make the matching file in `img/canva/` again, either with any background-remover tool saving as `.webp`/`.png`, or by asking Claude.
