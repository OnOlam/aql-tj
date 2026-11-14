import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDQadBwGTZ3iZjjRT2kYWGSOb4Z1W9S8",
  authDomain: "aql-tj.firebaseapp.com",
  projectId: "aql-tj",
  storageBucket: "aql-tj.firebasestorage.app",
  messagingSenderId: "11030507580894",
  appId: "1:1030507580894:web:ad4537f26373f36abfe14f",
  measurementId: "G-SDSW9NZ8JW"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();