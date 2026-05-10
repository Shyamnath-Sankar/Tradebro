import { Capacitor } from '@capacitor/core'
import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import {
  getAuth,
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithCredential,
  signOut,
} from 'firebase/auth'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'

const firebaseConfig = {
  apiKey: 'AIzaSyByfVyt0vmuZtcpxlFImV-LLM-_YgawzpM',
  authDomain: 'tradebro-a23fb.firebaseapp.com',
  projectId: 'tradebro-a23fb',
  storageBucket: 'tradebro-a23fb.firebasestorage.app',
  messagingSenderId: '717468700039',
  appId: '1:717468700039:web:193c90b6b95aad65165722',
  measurementId: 'G-GWJF8VKLT2',
}

const app = initializeApp(firebaseConfig)
export const analyticsPromise = isSupported().then((supported) => (supported ? getAnalytics(app) : null))
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

export async function resolveGoogleRedirectResult() {
  return getRedirectResult(auth)
}

export async function signInWithGoogle() {
  if (Capacitor.isNativePlatform()) {
    const result = await FirebaseAuthentication.signInWithGoogle()
    const credential = GoogleAuthProvider.credential(result.credential?.idToken)
    return signInWithCredential(auth, credential)
  }

  return signInWithPopup(auth, googleProvider)
}

export async function signOutUser() {
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut()
  }
  return signOut(auth)
}

export { onAuthStateChanged }
