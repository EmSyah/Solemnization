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
        $('.modal-intro').textContent = mine ? 'Ubah maklumat anda di bawah jika perlu.' : 'Mohon maklumkan kehadiran anda ke majlis kami. Sudah RSVP? Tak perlu hantar semula.';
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
        list.replaceChildren();
        if (!items.length) {
            const li = document.createElement('li');
            li.className = 'empty'; li.textContent = 'Belum ada ucapan. Jadilah yang pertama!';
            list.append(li); return;
        }
        for (const w of items) {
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

    // Plain web requests, not the live database connection: the free plan allows only 100 live connections
    // at once, and one would be held for as long as each guest keeps the page open.
    async function api(path, { params = {}, user = null, ...options } = {}) {
        const query = new URLSearchParams(params);
        if (user) query.set('auth', await user.getIdToken());
        const stop = new AbortController();
        const timer = setTimeout(() => stop.abort(), 10000);
        try {
            const res = await fetch(`${FIREBASE_CONFIG.databaseURL}/${path}.json?${query}`, { ...options, signal: stop.signal });
            if (!res.ok) throw Object.assign(new Error(`Firebase answered ${res.status}`), { denied: res.status === 401 || res.status === 403 });
            return await res.json();
        } finally { clearTimeout(timer); }
    }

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
            auth.signInAnonymously().then(c => resolve(c.user), err => { console.warn('Anonymous sign-in off:', err.code); userP = null; resolve(null); });
        });
    }));

    // ---------- guest wishes: the newest 50, and 50 more per tap on "Lihat lagi" ----------
    const PAGE = 50, more = $('#wish-more'), end = $('#wish-end');   // the button is the list's last row, so guests meet it after the last wish
    let shown = PAGE;
    // shortcut: each tap reloads the wishes already shown, page by timestamp if guests ever scroll through thousands.
    async function loadWishes() {
        const found = await api('wishes', { params: { orderBy: '"timestamp"', limitToLast: shown + 1 } });   // one extra, to know if there are more
        const items = Object.values(found || {}).sort((a, b) => b.timestamp - a.timestamp);
        render(items.slice(0, shown));
        if (items.length > shown) { end.hidden = false; list.append(end); }
    }
    more.addEventListener('click', async () => {
        more.disabled = true;
        shown += PAGE;
        try { await loadWishes(); list.focus({ preventScroll: true }); }
        catch (err) { shown -= PAGE; console.error('More wishes could not load:', err.message); }
        finally { more.disabled = false; }
    });
    loadWishes().catch(err => {
        console.error('Guest wishes could not load:', err.message);
        list.replaceChildren(Object.assign(document.createElement('li'), { className: 'empty', textContent: 'Ucapan tidak dapat dimuatkan buat masa ini.' }));
    });

    // keep the remembered RSVP in step with the database (and forget it if the hosts deleted it)
    if (mine) (async () => {
        const { id } = mine;
        const user = await getUser();
        if (!user) return;
        const v = await api(`rsvps/${id}`, { user });
        if (mine && mine.id === id) remember(v && { id, nama: v.nama, kehadiran: v.kehadiran, jumlah: v.jumlah, ucapan: v.ucapan });
    })().catch(err => console.warn('Could not check the saved RSVP:', err.message));

    // The private RSVP and its public wish are saved together, or not at all.
    const save = (id, data, user) => api('', {
        user, method: 'PATCH',
        body: JSON.stringify({
            [`rsvps/${id}`]: data,
            [`wishes/${id}`]: data.ucapan ? { nama: data.nama, ucapan: data.ucapan, timestamp: data.timestamp } : null
        })
    });
    const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    let unsent = null;   // the ID of a send that failed, so trying again can't create a second RSVP

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const data = {
            nama: form.nama.value.trim(),
            kehadiran: form.kehadiran.value,
            jumlah: form.kehadiran.value === 'Hadir' ? Number(form.jumlah.value) : 0,
            ucapan: form.ucapan.value.trim(),
            timestamp: { '.sv': 'timestamp' }
        };
        msg.className = 'form-msg';
        if (!data.nama) { msg.textContent = 'Sila masukkan nama anda.'; return; }
        if (!data.kehadiran) { msg.textContent = 'Sila pilih status kehadiran.'; return; }
        if (data.kehadiran === 'Hadir' && !(data.jumlah >= 1 && data.jumlah <= 5)) { msg.textContent = 'Sila pilih bilangan tetamu.'; return; }

        const label = submitBtn.textContent;
        submitBtn.disabled = true; submitBtn.textContent = 'Menghantar…'; msg.textContent = '';
        try {
            const user = await getUser();
            if (user) data.uid = user.uid;
            // Trying the same ID again is safe only with a user: then a send that did arrive is just overwritten.
            const send = id => save(id, data, user).catch(async err => {
                if (err.denied || !user) throw err;
                await new Promise(r => setTimeout(r, 1000 + Math.random() * 2000));
                return save(id, data, user);
            });
            let id = null;
            if (mine && user) {
                try { await send(mine.id); id = mine.id; }   // update this phone's RSVP
                catch (err) { if (!err.denied) throw err; }
            }
            if (!id) {
                id = (user && unsent) || newId();
                if (user) unsent = id;
                await send(id);
                unsent = null;
            }
            const updated = mine && id === mine.id;
            remember({ id, nama: data.nama, kehadiran: data.kehadiran, jumlah: data.jumlah, ucapan: data.ucapan });
            msg.className = 'form-msg ok';
            msg.textContent = updated ? 'Terima kasih! RSVP anda telah dikemaskini.' : 'Terima kasih! Maklum balas anda telah diterima.';
            loadWishes().catch(() => {});   // show the guest's own wish at the top
            setTimeout(() => modal.close(), 2200);
        } catch (err) {
            console.error('RSVP failed:', err.message);
            msg.textContent = err.denied ? 'Maaf, RSVP tidak dapat dihantar. Sila hubungi tuan rumah.'
                : navigator.onLine === false ? 'Tiada sambungan internet. Sila cuba lagi.'
                : 'Sistem sibuk. Maklumat anda masih ada di sini, sila tekan butang sekali lagi.';
        } finally {
            submitBtn.disabled = false; submitBtn.textContent = mine ? 'Kemaskini' : label;
        }
    });
})();
