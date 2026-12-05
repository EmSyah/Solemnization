# Walimatulurus Ain & Emir: digital invitation

This is a static wedding invitation website built from the Canva design *Walimatulurus Ain & Emir*. Its structure and features (envelope opening, music, countdown, save-the-date, RSVP and guest wishes) are based on [moodychu/Wedding-Invitation-Adi-Mulia](https://github.com/moodychu/Wedding-Invitation-Adi-Mulia).
It has no build step. Open `index.html` in a browser or publish the folder with GitHub Pages.

## Files
| File | What it holds |
|---|---|
| `index.html` | All the text: names, parents, date, venue, programme, RSVP form |
| `style.css` | Colours and fonts from the Canva design (green `#35471c`, gold `#d3a13f`) and the layout |
| `script.js` | Envelope, YouTube background music (`MUSIC_YOUTUBE_ID`), countdown, calendar, RSVP and wishes |
| `firebase-rsvp.js` | RSVP storage. Fill in `FIREBASE_CONFIG`, or the page stays in **demo mode** |
| `database.rules.json` | Rules to paste into Firebase → Realtime Database → Rules |
| `img/*.svg` | Watercolour flowers, garlands and splash background |

## Use your Canva flowers instead
The flower art in `img/` is drawn in SVG. To use the original Canva artwork instead, export each flower group from Canva as a **PNG with a transparent background**. Put the files in `img/` and change the `src` of the matching `<img class="garland …">` or `<img class="bouquet …">` in `index.html`.

## Turn on RSVP
1. Go to https://console.firebase.google.com, create a project, then open Build → Realtime Database → Create (region `asia-southeast1`).
2. Open Rules, paste in `database.rules.json` and click Publish.
3. Open Project settings → Your apps → Web, register an app and copy the config into `FIREBASE_CONFIG` in `firebase-rsvp.js`.
4. Send a test RSVP and check that it appears under `rsvps` in the Data tab.

Anyone can read RSVP names and wishes, because they are shown on the page.

## Publish on GitHub Pages
Push this folder to a repository, then go to Settings → Pages → Deploy from a branch → `main` / root.
After that, set the full address in the `og:` meta tags in `index.html` so the WhatsApp link preview works. You can also add an `img/share-preview.jpg` (1200×630) image.
