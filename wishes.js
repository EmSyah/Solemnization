// ==========================================================
// Guest wishes ("Ucapan & Doa"), stored in Firebase Realtime Database
//
// To switch it on:
// 1. https://console.firebase.google.com → Add project (Analytics not needed)
// 2. Build → Realtime Database → Create database → Singapore (asia-southeast1) → Start in locked mode
// 3. Rules tab → paste database.rules.json → Publish
// 4. Project settings → Your apps → Web (</>) → Register → copy the values below
//
// Until it is filled in, "Hantar Ucapan" opens the Tally form instead,
// so guests can still leave their wishes.
// ==========================================================
const FIREBASE_CONFIG = {
    apiKey: '',
    authDomain: '',
    databaseURL: '',
    projectId: '',
    appId: ''
};

(() => {
    const form = document.getElementById('wish-form');
    const list = document.getElementById('wish-list');
    const msg = document.getElementById('wish-msg');
    const btn = document.getElementById('wish-submit');
    const configured = typeof firebase !== 'undefined' && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.databaseURL;

    function render(items) {
        list.replaceChildren();
        if (!items.length) {
            const li = document.createElement('li');
            li.className = 'empty';
            li.textContent = 'Jadilah yang pertama menghantar ucapan.';
            list.append(li);
            return;
        }
        for (const w of items) {
            const li = document.createElement('li');
            const b = document.createElement('b'); b.textContent = w.nama;
            const t = document.createElement('span'); t.textContent = w.ucapan;
            const d = document.createElement('small');
            d.textContent = new Date(w.timestamp).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
            li.append(b, t, d);
            list.append(li);
        }
    }

    if (!configured) {
        list.hidden = true;
        form.addEventListener('submit', e => {
            e.preventDefault();
            const params = new URLSearchParams({ Nama: form.nama.value.trim(), Ucapan: form.ucapan.value.trim() });
            if (window.Tally && Tally.openPopup) {
                Tally.openPopup('vXezq4', { layout: 'modal', width: 460, hiddenFields: Object.fromEntries(params) });
            } else {
                window.open('https://tally.so/r/vXezq4', '_blank', 'noopener');
            }
        });
        return;
    }

    const db = firebase.initializeApp(FIREBASE_CONFIG).database();
    const ref = db.ref('ucapan');

    ref.orderByChild('timestamp').limitToLast(200).on('value', snap => {
        const items = [];
        snap.forEach(c => { items.push(c.val()); });
        render(items.reverse());   // newest first
    }, () => { list.hidden = true; });

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const nama = form.nama.value.trim(), ucapan = form.ucapan.value.trim();
        msg.className = 'wish-msg';
        if (!nama) { msg.textContent = 'Sila masukkan nama anda.'; return; }
        if (!ucapan) { msg.textContent = 'Sila tulis ucapan anda.'; return; }
        btn.disabled = true; msg.textContent = 'Menghantar…';
        try {
            await Promise.race([
                ref.push({ nama, ucapan, timestamp: firebase.database.ServerValue.TIMESTAMP }),
                new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))
            ]);
            form.reset();
            msg.className = 'wish-msg ok';
            msg.textContent = 'Terima kasih atas ucapan anda!';
        } catch (err) {
            msg.textContent = 'Maaf, ucapan tidak dapat dihantar. Sila cuba lagi.';
        } finally {
            btn.disabled = false;
        }
    });
})();
