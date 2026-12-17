import { firebaseConfig, sitterEmail } from "./config.js";
const V = "https://www.gstatic.com/firebasejs/12.6.0/";
export const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
let A, F, auth, db;

export async function connect(onUser) {
  const [app, a, f] = await Promise.all(["app", "auth", "firestore"].map(n => import(V + "firebase-" + n + ".js")));
  A = a; F = f;
  const x = app.initializeApp(firebaseConfig);
  auth = A.getAuth(x); db = F.getFirestore(x);
  A.onAuthStateChanged(auth, u => onUser(Boolean(u)));
}
export const signIn = pass => A.signInWithEmailAndPassword(auth, sitterEmail, pass);
export const signOut = () => A.signOut(auth);

const live = { includeMetadataChanges: true };
export const watchAll = (name, next, error) => F.onSnapshot(F.collection(db, name), live,
  s => next(Object.fromEntries(s.docs.map(d => [d.id, d.data()])), s.metadata.fromCache), error);
export const watchSettings = (next, error) => F.onSnapshot(F.doc(db, "settings", "home"), live,
  s => next(s.data() || {}, s.metadata.fromCache), error);

// Transactions check what is on the server first, so two phones can't overwrite each other.
export const setShift = (id, expected, who) => F.runTransaction(db, async t => {
  const r = F.doc(db, "shifts", id), s = await t.get(r);
  if ((s.data()?.who || "") !== expected) throw { code: "changed" };
  who ? t.set(r, { who }) : t.delete(r);
});
export const saveLog = (id, data, baseAt) => F.runTransaction(db, async t => {
  const r = F.doc(db, "logs", id), s = await t.get(r);
  if ((s.data()?.at || "") !== baseAt) throw { code: "changed" };
  t.set(r, data);
});
export const saveSettings = data => F.setDoc(F.doc(db, "settings", "home"), data);
