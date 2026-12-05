// ==========================================================
// Walimatulurus Ain & Emir: page behaviour
// ==========================================================
const $ = s => document.querySelector(s);

// ---------- Music: "Jodoh Berdua" (Hafiz Hamidun), a file served with the site ----------
// It starts from the tap on the cover, which every phone browser allows.
const music = $('#bg-music');
const musicBtn = $('#music-toggle');
music.volume = 0.7;
const syncBtn = () => musicBtn.classList.toggle('playing', !music.paused);
music.addEventListener('play', syncBtn);
music.addEventListener('pause', syncBtn);

function playMusic() { const p = music.play(); if (p) p.catch(() => {}); }
function toggleMusic() { music.paused ? playMusic() : music.pause(); }
musicBtn.addEventListener('click', toggleMusic);
// pause while the guest is in another app or tab, resume when they come back
let resumeOnReturn = false;
document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resumeOnReturn = !music.paused; music.pause(); }
    else if (resumeOnReturn) playMusic();
});

// ---------- Opening cover (Canva page 1) ----------
(() => {
    const cover = $('#cover');
    let opened = false;
    function open() {
        if (opened) return; opened = true;
        playMusic();
        cover.classList.add('opened');
        setTimeout(() => {
            document.body.classList.remove('locked');
            musicBtn.hidden = false;
            cover.remove();
        }, 1700);
    }
    cover.addEventListener('click', open);
    cover.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    cover.focus({ preventScroll: true });
})();

// ---------- Countdown to 19 September 2027, 11:00 AM (Malaysia time) ----------
(() => {
    const target = new Date('2027-09-19T11:00:00+08:00').getTime();
    const els = ['days', 'hours', 'mins', 'secs'].map(k => $('#cd-' + k));
    function tick() {
        const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
        [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
            .forEach((v, i) => { els[i].textContent = i === 0 ? v : String(v).padStart(2, '0'); });
    }
    tick(); setInterval(tick, 1000);
})();

// ---------- Reveal text layers on scroll ----------
const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.1 });
document.querySelectorAll('.fade').forEach(el => io.observe(el));
