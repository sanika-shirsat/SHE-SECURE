// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBODjirJv4AG-5595ByAhiu4eKVIya2Qxg",
  authDomain: "she-15573.firebaseapp.com",
  databaseURL: "https://she-15573-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "she-15573",
  storageBucket: "she-15573.appspot.com",
  messagingSenderId: "752651172904",
  appId: "1:752651172904:web:10ceebeb1eab076829891d"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app); // ✅ Realtime Database
