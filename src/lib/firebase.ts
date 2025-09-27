// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "studio-9112820495-67573",
  appId: "1:399178180137:web:456df7b5a12e0d16da9e38",
  apiKey: "AIzaSyCn58l3GXCwRn4byYMs5HyDORFRl10zc3I",
  authDomain: "studio-9112820495-67573.firebaseapp.com",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
