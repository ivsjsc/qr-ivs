import { useEffect, useState } from 'react';
import { auth } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { acfmartApi, type VendorProfile } from '../lib/acfmartApi';
import type { User } from 'firebase/auth';

interface UserData {
  uid: string;
  role: 'customer' | 'seller' | 'vendor' | 'admin' | 'owner' | 'moderator';
  name: string;
  email: string;
  avatar?: string;
  vendor?: VendorProfile;
}

export const useUserData = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user: User | null) => {
      if (!user) {
        setUserData(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const data = userDoc.data();
        const role = data?.role ?? 'customer';

        const base: UserData = {
          uid: user.uid,
          role,
          name: data?.name ?? data?.shop_name ?? user.displayName ?? 'Người dùng',
          email: user.email ?? data?.email ?? '',
          avatar: data?.avatar ?? data?.shop_logo ?? user.photoURL ?? undefined,
        };

        if (['seller', 'vendor', 'admin', 'owner', 'moderator'].includes(role)) {
          try {
            base.vendor = await acfmartApi.getVendorProfile();
          } catch {
            // Seller chưa có vendor doc — bỏ qua
          }
        }

        setUserData(base);
        setError(null);
      } catch (err) {
        console.error('[useUserData]', err);
        setError('Không thể tải thông tin người dùng');
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return { userData, loading, error };
};
