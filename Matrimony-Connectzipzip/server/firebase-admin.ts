import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let _initialized = false;

function initFirebaseAdmin() {
  if (_initialized || getApps().length > 0) return;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson) {
    console.warn("[firebase-admin] FIREBASE_SERVICE_ACCOUNT_JSON not set — Firebase Admin disabled");
    return;
  }
  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    initializeApp({ credential: cert(serviceAccount) });
    _initialized = true;
    console.log("[firebase-admin] Initialized successfully");
  } catch (e: any) {
    console.error("[firebase-admin] Failed to initialize:", e.message);
  }
}

initFirebaseAdmin();

export function getAdminAuth() {
  return getAuth();
}

export function getFirestoreDb() {
  return getFirestore();
}

export function isFirebaseAdminReady(): boolean {
  return _initialized || getApps().length > 0;
}
