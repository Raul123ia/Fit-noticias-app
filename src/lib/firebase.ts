import { initializeApp, getApps, getApp } from 'firebase/app';

const firebaseConfig = {
  projectId: "fit-noticias",
  appId: "1:1024975292701:web:102036e4b6c139520979f4",
  storageBucket: "fit-noticias.firebasestorage.app",
  apiKey: "AIzaSyDIRv5u7Rt_E6wWXSEHN7s6Vlp3yT8SB80",
  authDomain: "fit-noticias.firebaseapp.com",
  messagingSenderId: "1024975292701",
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
