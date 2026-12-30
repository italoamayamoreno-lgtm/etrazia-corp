// Capa de datos: Firebase real o demostracion en el navegador. Las rutas son "coleccion/id[/sub/id]".
import { firebaseConfig } from './config.js';
export const demo = !firebaseConfig;
export let db, auth;

if (demo) {
  const KEY = 'aula-demo';
  const load = () => JSON.parse(localStorage.getItem(KEY) || 'null') || {
    'users/admin': { email: 'admin@demo.pe', name: 'Talo', role: 'admin', companyId: 'etrazia', clave: 'demo123' }
  };
  const save = s => localStorage.setItem(KEY, JSON.stringify(s));
  let cb = () => {};
  const current = () => { const id = sessionStorage.getItem('uid'); const u = id && load()['users/' + id]; return u ? { uid: id, email: u.email } : null; };
  db = {
    async get(p) { const d = load()[p]; return d ? { id: p.split('/').pop(), ...d } : null; },
    async list(col, field, value) {
      const depth = col.split('/').length + 1;
      return Object.entries(load())
        .filter(([k, v]) => k.startsWith(col + '/') && k.split('/').length === depth && (!field || v[field] === value))
        .map(([k, v]) => ({ id: k.split('/').pop(), ...v }));
    },
    async set(p, d) { const s = load(); s[p] = d; save(s); },
    async update(p, d) { const s = load(); s[p] = { ...s[p], ...d }; save(s); },
    async del(p) { const s = load(); delete s[p]; save(s); },
    bytes: a => { let t = ''; for (let i = 0; i < a.length; i += 8192) t += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(t); },
    unbytes: t => Uint8Array.from(atob(t), c => c.charCodeAt(0))
  };
  auth = {
    onChange(f) { cb = f; f(current()); },
    async signIn(email, pass) {
      const hit = Object.entries(load()).find(([k, v]) => k.startsWith('users/') && v.email === email && v.clave === pass);
      if (!hit) throw new Error('Correo o clave incorrectos.');
      sessionStorage.setItem('uid', hit[0].split('/')[1]); cb(current());
    },
    async signOut() { sessionStorage.removeItem('uid'); cb(null); },
    async reset() {},
    async createAccount() { return 'u' + Math.random().toString(36).slice(2, 10); },
    demoExtra: { clave: 'demo123' }
  };
} else {
  const v = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-';
  const [A, U, F] = await Promise.all([import(v + 'app.js'), import(v + 'auth.js'), import(v + 'firestore.js')]);
  const app = A.initializeApp(firebaseConfig);
  const a = U.getAuth(app), f = F.getFirestore(app);
  a.languageCode = 'es';
  db = {
    async get(p) { const s = await F.getDoc(F.doc(f, p)); return s.exists() ? { id: s.id, ...s.data() } : null; },
    async list(col, field, value) {
      const ref = F.collection(f, col);
      const s = await F.getDocs(field ? F.query(ref, F.where(field, '==', value)) : ref);
      return s.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    set: (p, d) => F.setDoc(F.doc(f, p), d),
    update: (p, d) => F.updateDoc(F.doc(f, p), d),
    del: p => F.deleteDoc(F.doc(f, p)),
    bytes: x => F.Bytes.fromUint8Array(x),
    unbytes: b => b.toUint8Array()
  };
  auth = {
    onChange: cb => U.onAuthStateChanged(a, cb),
    signIn: (e, p) => U.signInWithEmailAndPassword(a, e, p).catch(() => { throw new Error('Correo o clave incorrectos.'); }),
    signOut: () => U.signOut(a),
    token: () => a.currentUser.getIdToken(),
    reset: e => U.sendPasswordResetEmail(a, e),
    // Segunda instancia para no cerrar la sesion del administrador al crear la cuenta del alumno.
    async createAccount(email) {
      const tmp = A.initializeApp(firebaseConfig, 'alta' + Date.now()), ta = U.getAuth(tmp);
      try {
        const c = await U.createUserWithEmailAndPassword(ta, email, crypto.randomUUID());
        return c.user.uid;
      } finally { await U.signOut(ta); await A.deleteApp(tmp); }
    },
    demoExtra: {}
  };
}
