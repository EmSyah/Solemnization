// ==========================================================
// RSVP + guest wishes storage (Firebase Realtime Database)
// 1. Create a Firebase project → Build → Realtime Database (region: asia-southeast1).
// 2. Project settings → Your apps → Web app → copy the config below.
// 3. Realtime Database → Rules → paste database.rules.json → Publish.
// Until the config is filled in, the page runs in DEMO mode: RSVPs are kept
// only in this browser and the hosts will NOT receive them.
// ==========================================================
const FIREBASE_CONFIG = {
    apiKey: '',
    authDomain: '',
    databaseURL: '',
    projectId: '',
    appId: ''
};

(() => {
    const configured = typeof firebase !== 'undefined' && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.databaseURL;

    function validate(form) {
        const data = {
            nama: (form.nama || '').trim(),
            kehadiran: form.kehadiran,
            jumlah: form.kehadiran === 'Hadir' ? Number(form.jumlah) : 0,
            ucapan: (form.ucapan || '').trim()
        };
        if (!data.nama || data.nama.length > 100) throw new Error('Sila masukkan nama anda.');
        if (!['Hadir', 'Tidak Hadir'].includes(data.kehadiran)) throw new Error('Sila pilih status kehadiran.');
        if (data.kehadiran === 'Hadir' && !(data.jumlah >= 1 && data.jumlah <= 5)) throw new Error('Sila pilih bilangan tetamu.');
        if (data.ucapan.length > 1000) throw new Error('Ucapan terlalu panjang (maksimum 1000 aksara).');
        return data;
    }

    if (!configured) {
        // ---- DEMO mode (local only) ----
        const KEY = 'ain-emir-rsvp-demo';
        const read = () => JSON.parse(localStorage.getItem(KEY) || '[]');
        let listener = () => {};
        window.weddingRSVP = {
            demo: true,
            async submit(form) {
                const data = validate(form);
                const all = read();
                all.push({ ...data, timestamp: Date.now(), id: String(Date.now()) });
                localStorage.setItem(KEY, JSON.stringify(all));
                listener(read());
            },
            listen(onData) { listener = onData; onData(read()); }
        };
        console.info('RSVP demo mode: fill in FIREBASE_CONFIG in firebase-rsvp.js to save RSVPs online.');
        return;
    }

    const app = firebase.initializeApp(FIREBASE_CONFIG);
    const db = app.database();
    const entries = db.ref('rsvps');

    window.weddingRSVP = {
        demo: false,
        async submit(form) {
            const data = validate(form);
            data.timestamp = firebase.database.ServerValue.TIMESTAMP;
            try {
                await Promise.race([
                    entries.push(data),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 15000))
                ]);
            } catch (error) {
                console.error('RSVP write failed:', error.code || error.message);
                throw new Error('Maaf, RSVP tidak dapat dihantar. Sila semak sambungan internet dan cuba lagi.');
            }
        },
        listen(onData, onError) {
            entries.orderByChild('timestamp').limitToLast(300).on('value', snap => {
                const items = [];
                snap.forEach(child => { items.push({ id: child.key, ...child.val() }); });
                onData(items);
            }, onError);
        }
    };
})();
