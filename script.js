// ==========================================================
// Walimatulurus Ain & Emir: page behaviour
// ==========================================================
const TALLY_FORM_ID = 'vXezq4';          // https://tally.so/r/vXezq4
const MUSIC_YOUTUBE_ID = 'w9M9rvqVp9A';  // background song from the Canva design

const $ = s => document.querySelector(s);

// ---------- Music (hidden YouTube player) ----------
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
function toggleMusic() {
    if (!ytReady) return playMusic();
    if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) { ytPlayer.pauseVideo(); wantMusic = false; }
    else playMusic();
}
musicBtn.addEventListener('click', toggleMusic);
$('#tagline').addEventListener('click', toggleMusic);

// ---------- Envelope intro ----------
$('#envelope').addEventListener('click', () => {
    playMusic();
    $('#envelope-screen').classList.add('opened');
    setTimeout(() => {
        document.body.classList.remove('locked');
        musicBtn.hidden = false;
        $('#envelope-screen').remove();
    }, 1600);
}, { once: true });

// ---------- Reveal text layers on scroll ----------
const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.1 });
document.querySelectorAll('.fade').forEach(el => io.observe(el));

// ---------- RSVP: Tally popup (falls back to opening the form page) ----------
$('#rsvp').addEventListener('click', e => {
    if (window.Tally && typeof window.Tally.openPopup === 'function') {
        e.preventDefault();
        window.Tally.openPopup(TALLY_FORM_ID, {
            layout: 'modal',
            width: 460,
            overlay: true,
            autoClose: 3000
        });
    }
});
