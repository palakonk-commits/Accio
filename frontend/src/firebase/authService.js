import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';

/**
 * Register a new user with email + password.
 * Also creates the user profile document in Firestore.
 */
export async function registerUser({ username, email, password }) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;

  const profile = {
    uid,
    username,
    email,
    role: 'user',
    credit_balance: 0,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', uid), profile);

  return { ...profile, created_at: new Date(), updated_at: new Date() };
}

/**
 * Sign in existing user with email + password.
 * Returns the Firestore user profile.
 * If profile doesn't exist yet, creates one automatically.
 */
export async function loginUser(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const uid = credential.user.uid;
  const snap = await getDoc(doc(db, 'users', uid));

  if (!snap.exists()) {
    // Auto-create profile for users created outside the app (e.g. REST API, Firebase Console)
    const profile = {
      uid,
      username: email.split('@')[0],
      email,
      role: 'user',
      credit_balance: 0,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', uid), profile);
    return { ...profile, created_at: new Date(), updated_at: new Date() };
  }

  return { uid, ...snap.data() };
}

/**
 * Sign out the current user.
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Get the Firestore profile for the currently authenticated user.
 */
export async function getCurrentUserProfile() {
  const user = auth.currentUser;
  if (!user) return null;

  const snap = await getDoc(doc(db, 'users', user.uid));
  if (!snap.exists()) return null;

  return { uid: user.uid, ...snap.data() };
}

/**
 * Send a password-reset email.
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Change the password of the currently signed-in user.
 * Requires reauthentication.
 */
export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Not authenticated');

  const cred = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, cred);
  await updatePassword(user, newPassword);
}

/**
 * Helper: subscribe to auth state changes.
 */
export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
