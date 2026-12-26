// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: 'tonytor-estate.firebaseapp.com',
  projectId: 'tonytor-estate',
  storageBucket: 'tonytor-estate.firebasestorage.app',
  messagingSenderId: '480374213491',
  appId: '1:480374213491:web:e074aa7ae9de9e399cd306',
}

// Initialize Firebase
export const app = initializeApp(firebaseConfig)
