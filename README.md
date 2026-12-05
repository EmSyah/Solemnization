# Walimatulurus Ain & Emir: digital invitation

Live site: https://emsyah.github.io/Solemnization/

This is a static website built from the Canva design *Walimatulurus Ain & Emir*. Each section is a 360 × 720 artboard, the same size as the Canva pages. The layers exported from Canva sit at their Canva positions.

## Files
| Path | What it is |
|---|---|
| `index.html` | The four Canva pages. Each layer has `--x`, `--y` and `--w` set in Canva units |
| `style.css` | Artboard scaling (`--u` = 1 Canva unit) and the envelope opening screen |
| `script.js` | Opening cover (Canva page 1), countdown and YouTube background music (`MUSIC_YOUTUBE_ID`) |
| `rsvp.js` | RSVP popup and live "Ucapan Tetamu" list, saved in Firebase (`FIREBASE_CONFIG`) |
| `database.rules.json` | Paste into Firebase → Realtime Database → Rules |
| `img/canva/` | Optimised layers with transparent backgrounds, used by the site |
| `design/` | The original PNG exports from Canva (1.png–10.png) |

## RSVP and guest wishes
This works the same way as the sample invitation. **Sahkan Kehadiran** opens a popup (Nama, Kehadiran, Bilangan tetamu, Ucapan) that saves to Firebase Realtime Database under `rsvps`. Wishes appear live on page 4.
- Paste `database.rules.json` into Firebase → Realtime Database → Rules and click Publish.
- Replies are in Firebase → Realtime Database → Data → `rsvps`.
- Anyone can read names, attendance and wishes, because they are shown on the page. Guests can't edit or delete replies.

## Changing the design
Edit the design in Canva, export the changed layer as PNG and replace it in `design/`. Then make the matching file in `img/canva/` again, either with any background-remover tool saving as `.webp`/`.png`, or by asking Claude.
