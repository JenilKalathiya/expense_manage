import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  initializeAuth,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateEmail,
  updatePassword,
  updateProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  type User,
  type Persistence,
  onAuthStateChanged,
} from "firebase/auth";
import * as FirebaseAuth from "firebase/auth";
import {
  getDatabase,
  onValue,
  push,
  ref,
  set,
  update,
} from "firebase/database";
import { Platform } from "react-native";
import type { Transaction } from "../data/transactions";

export type Budget = { id: string; amount: number; type: string; remark: string; createdAt: number };

const firebaseConfig = {
  apiKey: "AIzaSyAJW9sq05xGr5AP5kGxqcj67TlzQbvnsIQ",
  authDomain: "expense-manage-520a5.firebaseapp.com",
  databaseURL: "https://expense-manage-520a5-default-rtdb.firebaseio.com",
  projectId: "expense-manage-520a5",
  storageBucket: "expense-manage-520a5.firebasestorage.app",
  messagingSenderId: "809066405245",
  appId: "1:809066405245:web:fb06285737bca4636b8014",
  measurementId: "G-B4245WSWME",
};

export const firebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);
const getReactNativePersistence = (
  FirebaseAuth as unknown as {
    getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
  }
).getReactNativePersistence;
export const auth = (() => {
  try {
    return initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return getAuth(firebaseApp);
  }
})();
export const database = getDatabase(firebaseApp);

if (Platform.OS === "web") {
  void isSupported().then((supported) => {
    if (supported) getAnalytics(firebaseApp);
  });
}

export type UserProfile = {
  name: string;
  email: string;
  photoBase64: string | null;
  photoMimeType: string | null;
  photoURL?: string | null;
};
export const subscribeToAuth = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback);

export async function register(email: string, password: string, name: string) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  await updateProfile(credential.user, { displayName: name.trim() });
  await set(ref(database, `users/${credential.user.uid}/profile`), {
    name: name.trim(),
    email: credential.user.email ?? email.trim(),
    photoBase64: null,
    photoMimeType: null,
  } satisfies UserProfile);
  return credential.user;
}

export const login = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password);
export const logout = () => signOut(auth);
export const resetPassword = (email: string) =>
  sendPasswordResetEmail(auth, email.trim());

export function listenToProfile(
  uid: string,
  callback: (profile: UserProfile | null) => void,
) {
  return onValue(ref(database, `users/${uid}/profile`), (snapshot) => {
    const saved = snapshot.val() as UserProfile | null;
    callback(saved ? {
      ...saved,
      photoBase64: saved.photoBase64 ?? null,
      photoMimeType: saved.photoMimeType ?? null,
    } : null);
  });
}

export function listenToTransactions(
  uid: string,
  callback: (items: Transaction[]) => void,
  onError: (error: Error) => void,
) {
  return onValue(
    ref(database, `users/${uid}/transactions`),
    (snapshot) => {
      const value = snapshot.val() as Record<
        string,
        Omit<Transaction, "id">
      > | null;
      callback(
        value
          ? Object.entries(value).map(([id, item]) => ({ ...item, id }))
          : [],
      );
    },
    onError,
  );
}

export async function addTransaction(uid: string, transaction: Transaction) {
  const itemRef = push(ref(database, `users/${uid}/transactions`));
  const { id: _localId, ...data } = transaction;
  await set(itemRef, data);
}

export function listenToBudgets(uid: string, callback: (items: Budget[]) => void, onError: (error: Error) => void) {
  return onValue(ref(database, `users/${uid}/budgets`), (snapshot) => {
    const value = snapshot.val() as Record<string, Omit<Budget, "id">> | null;
    callback(value ? Object.entries(value).map(([id, item]) => ({ ...item, id })) : []);
  }, onError);
}

export async function addBudget(uid: string, budget: Omit<Budget, "id">) {
  const itemRef = push(ref(database, `users/${uid}/budgets`));
  await set(itemRef, budget);
  return itemRef.key!;
}

export async function addBudgetTransaction(uid: string, budgetId: string, transaction: Transaction) {
  const itemRef = push(ref(database, `users/${uid}/budgetTransactions/${budgetId}`));
  const { id: _localId, ...data } = transaction;
  const accountRef = push(ref(database, `users/${uid}/transactions`));
  await Promise.all([set(itemRef, data), set(accountRef, { ...data, budgetId })]);
}

export function listenToBudgetTransactions(uid: string, budgetId: string, callback: (items: Transaction[]) => void, onError: (error: Error) => void) {
  return onValue(ref(database, `users/${uid}/budgetTransactions/${budgetId}`), (snapshot) => {
    const value = snapshot.val() as Record<string, Omit<Transaction, "id">> | null;
    callback(value ? Object.entries(value).map(([id, item]) => ({ ...item, id })) : []);
  }, onError);
}

export async function saveUserProfile(user: User, profile: UserProfile) {
  const changes: { displayName?: string } = {};
  if (user.displayName !== profile.name) changes.displayName = profile.name;
  await updateProfile(user, changes);
  if (user.email !== profile.email) await updateEmail(user, profile.email);
  await update(ref(database, `users/${user.uid}/profile`), profile);
}

export async function saveProfilePhoto(
  uid: string,
  photoBase64: string | null,
  photoMimeType: string | null,
) {
  await update(ref(database, `users/${uid}/profile`), { photoBase64, photoMimeType });
}

export async function changeUserPassword(
  user: User,
  current: string,
  next: string,
) {
  if (!user.email)
    throw new Error("This account does not have an email address.");
  const credential = EmailAuthProvider.credential(user.email, current);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, next);
}
