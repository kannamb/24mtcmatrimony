import { initializeApp, getApps } from "firebase/app";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);

let recaptchaVerifier: RecaptchaVerifier | null = null;
let lastContainerId: string | null = null;

export function clearRecaptcha() {
  if (recaptchaVerifier) {
    try {
      recaptchaVerifier.clear();
    } catch {}
    recaptchaVerifier = null;
  }
  if (lastContainerId) {
    const el = document.getElementById(lastContainerId);
    if (el) el.innerHTML = "";
    lastContainerId = null;
  }
}

export function getRecaptchaVerifier(containerId: string): RecaptchaVerifier {
  clearRecaptcha();

  const el = document.getElementById(containerId);
  if (el) el.innerHTML = "";

  lastContainerId = containerId;
  recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: "invisible",
    callback: () => {},
    "expired-callback": () => {
      clearRecaptcha();
    },
  });
  return recaptchaVerifier;
}

export async function sendPhoneOtp(
  phone: string,
  containerId: string
): Promise<ConfirmationResult> {
  const verifier = getRecaptchaVerifier(containerId);
  try {
    const result = await signInWithPhoneNumber(auth, phone, verifier);
    return result;
  } catch (err) {
    clearRecaptcha();
    throw err;
  }
}

export async function getFirebaseIdToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}
