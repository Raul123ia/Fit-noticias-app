import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Hardcoded config to fix initialization errors.
const firebaseConfig = {
  projectId: "fit-noticias",
  appId: "1:1024975292701:web:102036e4b6c139520979f4",
  storageBucket: "fit-noticias.firebasestorage.app",
  apiKey: "AIzaSyDIRv5u7Rt_E6wWXSEHN7s6Vlp3yT8SB80",
  authDomain: "fit-noticias.firebaseapp.com",
  messagingSenderId: "1024975292701",
};

// Initialize Firebase
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);

export { app, auth };
