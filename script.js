// ==========================================================
// Walimatulurus Ain & Emir: page behaviour
// ==========================================================
const EVENT = {
    title: 'Walimatulurus Ain & Emir',
    start: '2027-09-19T11:00:00+08:00',
    end: '2027-09-19T15:30:00+08:00',
    location: 'The Urban Kuala Lumpur, 306, Jln Ampang, Kampung Berembang, 55000 Kuala Lumpur',
    details: 'Majlis perkahwinan Nur Ain Izzati binti Roffi & Muhammad Emir Syahmi bin Zainal Abideen'
};
// Background song (from the Canva design). Change the YouTube video ID here.
const MUSIC_YOUTUBE_ID = 'w9M9rvqVp9A';

const $ = (s, root = document) => root.querySelector(s);

// ---------- 01. Envelope + music ----------
let ytPlayer = null, ytReady = false, wantMusic = false;
const musicBtn = $('#music-toggle');

window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new YT.Player('yt-music', {
        width: 1, height: 1, videoId: MUSIC_YOUTUBE_ID,
        playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: MUSIC_YOUTUBE_ID, playsinline: 1 },
        events: {
            onReady: () => { ytReady = true; ytPlayer.setVolume(70); if (wantMusic) ytPlayer.playVideo(); },
            onStateChange: e => musicBtn.classList.toggle('playing', e.data === YT.PlayerState.PLAYING)
        }
    });
};
(() => {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
})();

function playMusic() { wantMusic = true; if (ytReady) ytPlayer.playVideo(); }
musicBtn.addEventListener('click', () => {
    if (!ytReady) return;
    if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) { ytPlayer.pauseVideo(); wantMusic = false; }
    else playMusic();
});

$('#envelope').addEventListener('click', () => {
    playMusic();
    $('#envelope-screen').classList.add('opened');
    setTimeout(() => {
        document.body.classList.remove('locked');
        musicBtn.hidden = false;
        $('#envelope-screen').remove();
    }, 1600);
}, { once: true });

// ---------- 02. Scroll reveal ----------
const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- 03. Countdown ----------
(() => {
    const target = new Date(EVENT.start).getTime();
    const els = ['days', 'hours', 'mins', 'secs'].map(k => $('#cd-' + k));
    function tick() {
        let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
        const vals = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
        vals.forEach((v, i) => { els[i].textContent = i === 0 ? v : String(v).padStart(2, '0'); });
    }
    tick(); setInterval(tick, 1000);
})();

// ---------- 04. Save the date ----------
(() => {
    const fmt = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const modal = $('#cal-modal');
    $('#gcal-link').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
        + '&text=' + encodeURIComponent(EVENT.title)
        + '&dates=' + fmt(EVENT.start) + '/' + fmt(EVENT.end)
        + '&location=' + encodeURIComponent(EVENT.location)
        + '&details=' + encodeURIComponent(EVENT.details);
    $('#ics-link').addEventListener('click', () => {
        const esc = s => s.replace(/([,;\\])/g, '\\$1');
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AinEmir//Wedding//MS', 'BEGIN:VEVENT',
            'UID:ain-emir-20270919@wedding', 'DTSTAMP:' + fmt(Date.now()),
            'DTSTART:' + fmt(EVENT.start), 'DTEND:' + fmt(EVENT.end),
            'SUMMARY:' + esc(EVENT.title), 'LOCATION:' + esc(EVENT.location), 'DESCRIPTION:' + esc(EVENT.details),
            'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(EVENT.title), 'END:VALARM',
            'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = 'walimatulurus-ain-emir.ics';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('#calendar-btn').addEventListener('click', () => modal.showModal());
    modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
})();

// close any dialog by tapping the backdrop
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

// ---------- 05. RSVP + guest wishes ----------
(() => {
    const modal = $('#rsvp-modal'), form = $('#rsvp-form'), msg = $('#rsvp-msg'), submit = $('#rsvp-submit');
    const jumlahWrap = $('#jumlah-wrap');

    $('#rsvp-open').addEventListener('click', () => { msg.textContent = ''; msg.className = 'form-msg'; modal.showModal(); });
    $('#rsvp-close').addEventListener('click', () => modal.close());
    form.addEventListener('change', () => { jumlahWrap.hidden = form.kehadiran.value === 'Tidak Hadir'; });

    form.addEventListener('submit', async e => {
        e.preventDefault();
        if (!window.weddingRSVP) return;
        msg.className = 'form-msg'; msg.textContent = '';
        submit.disabled = true; submit.textContent = 'Menghantar…';
        try {
            await window.weddingRSVP.submit({
                nama: form.nama.value, kehadiran: form.kehadiran.value,
                jumlah: form.jumlah.value, ucapan: form.ucapan.value
            });
            msg.className = 'form-msg ok';
            msg.textContent = 'Terima kasih! Maklum balas anda telah diterima.';
            form.reset(); jumlahWrap.hidden = false;
            setTimeout(() => modal.close(), 1800);
        } catch (err) {
            msg.textContent = err.message;
        } finally {
            submit.disabled = false; submit.textContent = 'Hantar';
        }
    });

    const list = $('#wish-list'), stats = $('#rsvp-stats');
    const date = ts => new Date(ts).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' });
    function render(items) {
        const hadir = items.filter(i => i.kehadiran === 'Hadir');
        const pax = hadir.reduce((n, i) => n + (Number(i.jumlah) || 0), 0);
        stats.textContent = items.length
            ? `${pax} tetamu akan hadir · ${items.length - hadir.length} tidak dapat hadir`
            : '';
        if (window.weddingRSVP && window.weddingRSVP.demo) stats.textContent += ' (mod demo)';
        const wishes = items.filter(i => i.ucapan).reverse();
        list.replaceChildren();
        if (!wishes.length) {
            const li = document.createElement('li');
            li.className = 'wish-empty'; li.textContent = 'Jadilah yang pertama menghantar ucapan.';
            list.append(li); return;
        }
        for (const w of wishes) {
            const li = document.createElement('li');
            const b = document.createElement('b'); b.textContent = w.nama;
            const p = document.createElement('span'); p.textContent = w.ucapan;
            const s = document.createElement('small'); s.textContent = `${w.kehadiran}${w.timestamp ? ' · ' + date(w.timestamp) : ''}`;
            li.append(b, p, document.createElement('br'), s);
            list.append(li);
        }
    }
    if (window.weddingRSVP) window.weddingRSVP.listen(render, () => { stats.textContent = ''; });
})();
