import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDKg0Xvg7a9BtdEBh1qvJO-uWPnhQgUFVM",
  authDomain: "vendorbridge-erp-2026.firebaseapp.com",
  projectId: "vendorbridge-erp-2026",
  storageBucket: "vendorbridge-erp-2026.firebasestorage.app",
  messagingSenderId: "541866682558",
  appId: "1:541866682558:web:4a244549ba673def9156ef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
