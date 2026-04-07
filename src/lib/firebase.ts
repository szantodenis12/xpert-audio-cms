import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Configurația Firebase pentru proiectul Xpert Audio dedicat
// Proiect ID: xpert-audio
const firebaseConfig = {
  apiKey: "AIzaSyDJ0XO0FRXNb1sGT9UhL2VG6RpSew6EG0E",
  authDomain: "xpert-audio.firebaseapp.com",
  projectId: "xpert-audio",
  storageBucket: "xpert-audio.firebasestorage.app",
  messagingSenderId: "62283489679",
  appId: "1:62283489679:web:4e136d646865e9acd2abfa"
};

// Inițializare Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
