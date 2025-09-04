import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: 'fit-noticias',
  appId: '1:1024975292701:web:102036e4b6c139520979f4',
  storageBucket: 'fit-noticias.firebasestorage.app',
  apiKey: 'AIzaSyDIRv5u7Rt_E6wWXSEHN7s6Vlp3yT8SB80',
  authDomain: 'fit-noticias.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '1024975292701'
};


// Initialize Firebase
let app;
if (!getApps().length) {
    try {
        app = initializeApp(firebaseConfig);
    } catch (e) {
        console.error('Failed to initialize Firebase', e);
    }
} else {
    app = getApp();
}


const auth = getAuth(app);

export { app, auth };
