import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Hàm hỗ trợ đăng nhập bằng Google
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error('Lỗi đăng nhập bằng Google:', error);
    throw error;
  }
};

// Đảm bảo đồng bộ session với acfmart.vn
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('Đăng nhập thành công với tài khoản chung:', user.email);
    // Tự động chuyển hướng về trang chính sau khi đăng nhập
    if (window.location.pathname === '/login') {
      window.location.href = '/';
    }
  }
});
