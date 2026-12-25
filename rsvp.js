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

    // ---------- this guest's RSVP, remembered on their phone ----------
    // Saved in the browser after sending, so coming back (even weeks later) shows it again
    // and the form opens already filled in. Sending again updates the same RSVP.
    const KEY = 'rsvp-ain-emir';
    let mine = null;
    try { mine = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked */ }
    const remember = v => {
        mine = v;
        try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch { /* storage blocked */ }
        showMine();
    };
    function showMine() {
        const card = $('#my-rsvp');
        card.hidden = !mine;
        if (!mine) return;
        $('#my-name').textContent = mine.nama;
        const badge = $('#my-badge');
        badge.textContent = mine.kehadiran === 'Hadir' ? '✓ Hadir' : 'Tidak Hadir';
        badge.classList.toggle('no', mine.kehadiran !== 'Hadir');
        $('#my-count').textContent = mine.kehadiran === 'Hadir' ? `· ${mine.jumlah} orang` : '';
    }
    showMine();

    // ---------- popup ----------
    const showJumlah = () => { form.jumlah.hidden = form.kehadiran.value === 'Tidak Hadir'; };
    function openForm() {
        msg.textContent = ''; msg.className = 'form-msg';
        if (mine) {
            form.nama.value = mine.nama;
            form.kehadiran.value = mine.kehadiran;
            form.jumlah.value = mine.kehadiran === 'Hadir' ? String(mine.jumlah) : '';
            form.ucapan.value = mine.ucapan || '';
        }
        $('#rsvp-title').textContent = mine ? 'Kemaskini RSVP' : 'Sahkan Kehadiran';
        $('.modal-intro').textContent = mine ? 'Ubah maklumat anda di bawah jika perlu.' : 'Mohon maklumkan kehadiran anda ke majlis kami.';
        submitBtn.textContent = mine ? 'Kemaskini' : 'Hantar';
        showJumlah();
        modal.showModal();
    }
    $('#rsvp').addEventListener('click', openForm);
    $('#my-edit').addEventListener('click', openForm);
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

    const app = firebase.initializeApp(FIREBASE_CONFIG);
    const db = app.database();
    const rsvps = db.ref('rsvps');      // private: only the guest who sent it (and the hosts, in the console) can read it
    const wishes = db.ref('wishes');    // public: just the name and wish shown on page 4

    // Anonymous sign-in gives this phone a private ID, so only this phone can change its own RSVP.
    // (Needs Authentication → Sign-in method → Anonymous turned on; without it RSVPs still work,
    // a second send just becomes a new RSVP.)
    let userP = null;
    const getUser = () => userP || (userP = new Promise(resolve => {
        if (!firebase.auth) return resolve(null);
        const auth = app.auth();
        const off = auth.onAuthStateChanged(u => {
            off();
            if (u) return resolve(u);
            auth.signInAnonymously().then(c => resolve(c.user), err => { console.warn('Anonymous sign-in off:', err.code); resolve(null); });
        });
    }));

    wishes.orderByChild('timestamp').on('value', snap => {
        const items = [];
        snap.forEach(c => { items.push(c.val()); });
        render(items);
    }, err => {
        console.error('Guest wishes could not load:', err.code);
        list.replaceChildren(Object.assign(document.createElement('li'), { className: 'empty', textContent: 'Ucapan tidak dapat dimuatkan buat masa ini.' }));
    });

    // keep the remembered RSVP in step with the database (and forget it if the hosts deleted it)
    if (mine) (async () => {
        const { id } = mine;
        if (!await getUser()) return;
        const v = (await rsvps.child(id).once('value')).val();
        if (mine && mine.id === id) remember(v && { id, nama: v.nama, kehadiran: v.kehadiran, jumlah: v.jumlah, ucapan: v.ucapan });
    })().catch(err => console.warn('Could not check the saved RSVP:', err.code || err.message));

    // The private RSVP and its public wish are saved together, or not at all.
    const save = (id, data) => db.ref().update({
        [`rsvps/${id}`]: data,
        [`wishes/${id}`]: data.ucapan ? { nama: data.nama, ucapan: data.ucapan, timestamp: data.timestamp } : null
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

        const label = submitBtn.textContent;
        submitBtn.disabled = true; submitBtn.textContent = 'Menghantar…'; msg.textContent = '';
        try {
            await waitForConnection();
            const user = await getUser();
            if (user) data.uid = user.uid;
            let id = null;
            if (mine && user) {
                try { await save(mine.id, data); id = mine.id; }   // update this phone's RSVP
                catch (err) { if (!/permission/i.test(err.code || err.message)) throw err; }
            }
            if (!id) { id = rsvps.push().key; await save(id, data); }
            const updated = mine && id === mine.id;
            remember({ id, nama: data.nama, kehadiran: data.kehadiran, jumlah: data.jumlah, ucapan: data.ucapan });
            msg.className = 'form-msg ok';
            msg.textContent = updated ? 'Terima kasih! RSVP anda telah dikemaskini.' : 'Terima kasih! Maklum balas anda telah diterima.';
            setTimeout(() => modal.close(), 2200);
        } catch (err) {
            console.error('RSVP failed:', err.code || err.message);
            msg.textContent = /permission/i.test(err.code || err.message)
                ? 'Maaf, RSVP tidak dapat dihantar. Sila hubungi tuan rumah.'
                : (err.message.startsWith('Tiada') ? err.message : 'Maaf, RSVP tidak dapat dihantar. Sila cuba lagi.');
        } finally {
            submitBtn.disabled = false; submitBtn.textContent = mine ? 'Kemaskini' : label;
        }
    });
})();
