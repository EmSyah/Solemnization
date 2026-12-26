# Digital Wedding Invitation Project

**Live site:** https://emsyah.github.io/Solemnization/

A Digital Wedding Invitation Project 

## How it was made
- **Design in Canva:** I designed every page of the invitation myself in Canva: the cover, the title page, the invitation details and the programme. The site shows my Canva pages as they are.
- **Built with Claude:** I worked with Claude (Claude Code) to turn the Canva design into a website. Claude added the opening cover, background music, countdown, RSVP form and guest wishes. It also adjusted the layout for phone screens and published each change here.
- **RSVP with Firebase:** RSVPs and guest wishes are saved in a Firebase Realtime Database. The database is free online on Firebase's no-cost Spark plan, which is plenty for a wedding.
- **Hosted on GitHub Pages:** the site is static and also hosted for free.

## What guests see
1. **Cover:** my Canva cover with the wax-seal wreath. Tapping it opens the invitation and starts the song *Jodoh Berdua* (Hafiz Hamidun).
2. **Walimatulurus:** names, verse and date.
3. **Invitation details:** hosts, date, time and venue, with tappable Google Maps and Waze icons.
4. **Atur Cara Majlis:** the programme and the **Sahkan Kehadiran** (RSVP) button. Below them are a live countdown to the wedding and the guest wishes (Ucapan Tetamu).

## RSVP and guest wishes (Firebase)
**Sahkan Kehadiran** opens a form with Nama, Kehadiran, Bilangan tetamu and Ucapan. Each reply is saved to Firebase Realtime Database under `rsvps`, which is private. The name and wish are also copied to `wishes`, which is public. The newest 50 wishes show on page 4, with a **Lihat lagi** button for older ones. Guests see each other's new wishes when they refresh.

The site uses plain web requests instead of Firebase's live connection, because the free plan allows only 100 live connections at once.

- **Reading replies:** in the Firebase console, go to Realtime Database → Data → `rsvps`.
- **Removing a reply:** delete it under `rsvps`, and delete the entry with the same ID under `wishes` if there is one.
- **Security rules:** `database.rules.json` holds the rules. Paste it into Realtime Database → Rules and click Publish.
- **What guests can do:** they can add a reply, and see or change only their own. They can't see who else is coming. Every field is checked, for example attendance must be *Hadir* or *Tidak Hadir* and the guest count must be 1–5.
- **Configuration:** the Firebase web config lives in `rsvp.js` (`FIREBASE_CONFIG`). A Firebase web config isn't secret: the database rules are what protect the data.

## Files
| Path | What it is |
|---|---|
| `index.html` | The invitation pages, RSVP popup and scripts |
| `style.css` | Layout, which scales the Canva pages to the phone width |
| `script.js` | Opening cover, background music and countdown |
| `rsvp.js` | RSVP form and live guest wishes (Firebase) |
| `database.rules.json` | Firebase Realtime Database security rules |
| `music/` | Background song (MP3) |
| `img/canva/` | Optimised images of the Canva pages that the site uses |
| `design/` | The original page exports from Canva |

## Updating the design
1. Edit the page in Canva and download it as PNG.
2. Put the downloaded file in `design/`.
3. Ask Claude to update the matching image in `img/canva/` and publish the change.
