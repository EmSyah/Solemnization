// ==========================================================
// RSVP + guest wishes, stored in Firebase Realtime Database
// (works the same way as the sample invitation).
//
// Paste your web app config from Firebase → Project settings → Your apps.
// The database rules are in database.rules.json (Realtime Database → Rules).
// ==========================================================
const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyD_gJJM2j07P_zVUA7KwOqe_NOEBn8wjr0',
    authDomain: 'solemnization.firebaseapp.com',
    databaseURL: 'https://solemnization-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'solemnization',
    storageBucket: 'solemnization.firebasestorage.app',
    messagingSenderId: '687334790579',
    appId: '1:687334790579:web:b97112f09d11e04ff6e7c6'
};

(() => {
    const $ = s => document.querySelector(s);
    const modal = $('#rsvp-modal'), form = $('#rsvp-form'), msg = $('#rsvp-msg'), submitBtn = $('#rsvp-submit');
    const list = $('#wish-list');

    // ---------- popup ----------
    const showJumlah = () => { form.jumlah.hidden = form.kehadiran.value === 'Tidak Hadir'; };
    $('#rsvp').addEventListener('click', () => { msg.textContent = ''; msg.className = 'form-msg'; modal.showModal(); });
    $('#rsvp-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
    form.kehadiran.addEventListener('change', showJumlah);

    // ---------- wishes list ----------
    function render(items) {
        const wishes = items.filter(i => i.ucapan).sort((a, b) => b.timestamp - a.timestamp);
        list.replaceChildren();
        if (!wishes.length) {
            const li = document.createElement('li');
            li.className = 'empty'; li.textContent = 'Belum ada ucapan. Jadilah yang pertama!';
            list.append(li); return;
        }
        for (const w of wishes) {
            const li = document.createElement('li');
            const b = document.createElement('b'); b.textContent = w.nama;
            const t = document.createElement('span'); t.textContent = `“${w.ucapan}”`;
            const d = document.createElement('small');
            d.textContent = new Date(w.timestamp).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
            li.append(b, t, d);
            list.append(li);
        }
    }

    // ---------- Firebase ----------
    const configured = typeof firebase !== 'undefined' && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.appId;
    if (!configured) {
        console.info('RSVP: fill in FIREBASE_CONFIG in rsvp.js');
        form.addEventListener('submit', e => {
            e.preventDefault();
            msg.className = 'form-msg';
            msg.textContent = 'Maaf, RSVP belum dibuka. Sila cuba lagi kemudian.';
        });
        return;
    }

    const db = firebase.initializeApp(FIREBASE_CONFIG).database();
    const rsvps = db.ref('rsvps');

    rsvps.orderByChild('timestamp').on('value', snap => {
        const items = [];
        snap.forEach(c => { items.push(c.val()); });
        render(items);
    }, err => {
        console.error('Guest wishes could not load:', err.code);
        list.replaceChildren(Object.assign(document.createElement('li'), { className: 'empty', textContent: 'Ucapan tidak dapat dimuatkan buat masa ini.' }));
    });

    function waitForConnection() {
        return new Promise((resolve, reject) => {
            const ref = db.ref('.info/connected');
            const timer = setTimeout(() => { ref.off('value', fn); reject(new Error('Tiada sambungan internet. Sila cuba lagi.')); }, 10000);
            function fn(s) { if (s.val()) { clearTimeout(timer); ref.off('value', fn); resolve(); } }
            ref.on('value', fn);
        });
    }

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const data = {
            nama: form.nama.value.trim(),
            kehadiran: form.kehadiran.value,
            jumlah: form.kehadiran.value === 'Hadir' ? Number(form.jumlah.value) : 0,
            ucapan: form.ucapan.value.trim(),
            timestamp: firebase.database.ServerValue.TIMESTAMP
        };
        msg.className = 'form-msg';
        if (!data.nama) { msg.textContent = 'Sila masukkan nama anda.'; return; }
        if (!data.kehadiran) { msg.textContent = 'Sila pilih status kehadiran.'; return; }
        if (data.kehadiran === 'Hadir' && !(data.jumlah >= 1 && data.jumlah <= 5)) { msg.textContent = 'Sila pilih bilangan tetamu.'; return; }

        submitBtn.disabled = true; submitBtn.textContent = 'Menghantar…'; msg.textContent = '';
        try {
            await waitForConnection();
            await rsvps.push(data);
            msg.className = 'form-msg ok';
            msg.textContent = 'Terima kasih! Maklum balas anda telah diterima.';
            form.reset(); showJumlah();
            setTimeout(() => modal.close(), 2200);
        } catch (err) {
            console.error('RSVP failed:', err.code || err.message);
            msg.textContent = /permission/i.test(err.code || err.message)
                ? 'Maaf, RSVP tidak dapat dihantar. Sila hubungi tuan rumah.'
                : (err.message.startsWith('Tiada') ? err.message : 'Maaf, RSVP tidak dapat dihantar. Sila cuba lagi.');
        } finally {
            submitBtn.disabled = false; submitBtn.textContent = 'Hantar';
        }
    });
})();
