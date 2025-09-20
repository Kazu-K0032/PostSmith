"use client";
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// クライアントサイドでのみFirebaseを初期化
let app: ReturnType<typeof initializeApp> | null;
let auth: ReturnType<typeof getAuth> | null;
let googleProvider: GoogleAuthProvider | null;

if (typeof window !== "undefined") {
  try {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
  } catch (error) {
    console.error("❌ Firebase Client初期化失敗:", error);
    app = null;
    auth = null;
    googleProvider = null;
  }
} else {
  app = null;
  auth = null;
  googleProvider = null;
}

export { app, auth, googleProvider };

// カスタムパラメータを設定
if (typeof window !== "undefined" && googleProvider) {
  googleProvider.setCustomParameters({
    prompt: "select_account",
    // リダイレクトURIを明示的に指定
    redirect_uri: `${window.location.origin}/__/auth/handler`,
  });
}
