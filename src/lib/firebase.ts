import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyBcg3prMPFHQHwNCi613VuLKUXnXpr7sxs",
  authDomain: "ecommerce-acf.firebaseapp.com",
  projectId: "ecommerce-acf",
  storageBucket: "ecommerce-acf.firebasestorage.app",
  messagingSenderId: "748453055972",
  appId: "1:748453055972:web:7cad804bbeae4c24e84bf1",
  measurementId: "G-N9CEE9XWQE"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const analytics = getAnalytics(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};