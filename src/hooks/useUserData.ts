import { useEffect, useState } from 'react';
import { auth } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { User } from 'firebase/auth';

type UserRole = 'customer' | 'seller' | 'vendor' | 'admin' | 'owner' | 'moderator';

interface UserData {
  uid: string;
  role: UserRole;
  name: string;
  email: string;
  avatar?: string;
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
        const tokenResult = await user.getIdTokenResult().catch(() => null);
        let data: Record<string, unknown> | undefined;

        try {
          data = (await getDoc(doc(db, 'users', user.uid))).data();
        } catch {
          data = undefined;
        }

        const role = normalizeRole(data?.role ?? tokenResult?.claims.role);

        const base: UserData = {
          uid: user.uid,
          role,
          name: readUserString(data?.name) ?? readUserString(data?.shop_name) ?? user.displayName ?? 'Người dùng',
          email: user.email ?? readUserString(data?.email) ?? '',
          avatar: readUserString(data?.avatar) ?? readUserString(data?.shop_logo) ?? user.photoURL ?? undefined,
        };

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

function normalizeRole(value: unknown): UserRole {
  const role = typeof value === 'string' ? value.toLowerCase() : '';

  if (['customer', 'seller', 'vendor', 'admin', 'owner', 'moderator'].includes(role)) {
    return role as UserRole;
  }

  return 'customer';
}

function readUserString(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}
