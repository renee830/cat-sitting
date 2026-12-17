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
// A shift holds who is coming, plus "no": the names of people who can't come.
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const editShift = (id, expected, change) => F.runTransaction(db, async t => {
  const r = F.doc(db, "shifts", id), d = (await t.get(r)).data() || {};
  if ((d.who || "") !== expected) throw { code: "changed" };
  const { who, no } = change(d.who || "", d.no || []);
  who || no.length ? t.set(r, { ...(who && { who }), ...(no.length && { no }) }) : t.delete(r);
});
export const setShift = (id, expected, who) =>
  editShift(id, expected, (_, no) => ({ who, no: no.filter(n => !same(n, who)) }));
export const setCant = (id, expected, me, cant) => editShift(id, expected, (who, no) => ({
  who: cant && same(who, me) ? "" : who,
  no: [...no.filter(n => !same(n, me)), ...(cant ? [me] : [])],
}));
export const saveLog = (id, data, baseAt) => F.runTransaction(db, async t => {
  const r = F.doc(db, "logs", id), s = await t.get(r);
  if ((s.data()?.at || "") !== baseAt) throw { code: "changed" };
  t.set(r, data);
});
export const saveSettings = data => F.setDoc(F.doc(db, "settings", "home"), data);
