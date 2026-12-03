import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
} from "firebase/firestore";
import { getClientDb } from "./client";

/**
 * Centralized Cloud Firestore client data-access helpers.
 */

export function requireClientDb() {
  const db = getClientDb();
  if (!db) {
    throw new Error("Cloud Firestore is not configured. Set NEXT_PUBLIC_FIREBASE_* env vars.");
  }
  return db;
}

export async function getDocumentById(collectionName, docId) {
  const db = getClientDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, collectionName, docId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function queryCollection(collectionName, constraints = []) {
  const db = getClientDb();
  if (!db) return [];
  const q = query(collection(db, collectionName), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createDocument(collectionName, data, customId = null) {
  const db = requireClientDb();
  const payload = {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (customId) {
    await setDoc(doc(db, collectionName, customId), payload);
    return customId;
  }
  const ref = await addDoc(collection(db, collectionName), payload);
  return ref.id;
}

export async function updateDocument(collectionName, docId, data) {
  const db = requireClientDb();
  await updateDoc(doc(db, collectionName, docId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocument(collectionName, docId) {
  const db = requireClientDb();
  await deleteDoc(doc(db, collectionName, docId));
}

export { where, orderBy, limit, startAfter, serverTimestamp };
