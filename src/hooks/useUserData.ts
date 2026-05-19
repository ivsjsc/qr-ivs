import { useEffect, useState } from 'react';
import { auth } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface UserData {
  role: 'customer' | 'vendor' | 'admin';
  shopName?: string;
  customerName?: string;
  email: string;
}

export const useUserData = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const user = auth.currentUser;
        
        if (!user) {
          setUserData(null);
          return;
        }

        // Lấy thông tin từ Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData({
            role: data.role,
            shopName: data.shopName,
            customerName: data.customerName,
            email: user.email || ''
          });
        } else {
          // Trường hợp mới đăng nhập lần đầu
          setUserData({
            role: 'customer',
            email: user.email || ''
          });
        }
      } catch (err) {
        console.error('Lỗi lấy thông tin người dùng:', err);
        setError('Không thể tải thông tin người dùng');
      } finally {
        setLoading(false);
      }
    };

    // Theo dõi thay đổi auth state
    const unsubscribe = auth.onAuthStateChanged(() => {
      fetchUserData();
    });

    return () => unsubscribe();
  }, []);

  return { userData, loading, error };
};