import React, { useState } from 'react';
import { ShieldCheck, User, Lock, Building2 } from 'lucide-react';
import { signInWithGoogle, auth, db } from '../lib/firebase';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface LoginProps {
  onLogin?: (user: { role: 'admin' | 'enterprise', name: string, id: string }) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFirebaseLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      // Tạo doc Firestore với role mặc định 'seller' nếu chưa có
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists() || !snap.data()?.role) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName || 'Người dùng',
          email: user.email || '',
          avatar: user.photoURL || null,
          role: 'seller',
        }, { merge: true });
      }
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi đăng nhập.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const role = email.toLowerCase().includes('admin') ? 'admin' : 'seller';
      const name = role === 'admin' ? 'Quản trị viên ACF' : 'CTY TNHH CÔNG NGHỆ NANO THT';
      const { user } = await signInAnonymously(auth);
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email,
        role,
      }, { merge: true });
    } catch (err: any) {
      setError(err.message || 'Đăng nhập demo thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex py-8 sm:py-12 px-4 relative overflow-hidden font-sans">
      {/* Background Details */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#da251d] opacity-5 blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#0a192f] opacity-5 blur-[120px]"></div>
      
      <div className="max-w-sm w-full mx-auto space-y-6 sm:space-y-8 relative z-10 m-auto mt-16 sm:mt-20">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#da251d] flex items-center justify-center text-white shadow-xl border-4 border-white">
            <ShieldCheck size={36} sm:size={48} />
          </div>
          <h2 className="mt-4 sm:mt-6 text-center text-2xl sm:text-3xl font-black text-[#0a192f] tracking-tight uppercase">
            Hệ Thống ACF Guard
          </h2>
          <p className="mt-1 sm:mt-2 text-center text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest">
            Trung Tâm Kỹ Thuật Chống Hàng Giả
          </p>
        </div>
        
        <form className="mt-6 sm:mt-8 space-y-5 sm:space-y-6 bg-white p-6 sm:p-8 rounded-[20px] sm:rounded-[24px] shadow-xl sm:shadow-2xl border border-slate-100" onSubmit={handleLogin}>
          <div className="rounded-md shadow-sm space-y-3 sm:space-y-4">
            <div>
              <label className="block text-[11px] sm:text-[12px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Tài khoản đăng nhập</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={16} sm:size={18} />
                </div>
                <input
                  type="text"
                  required
                  className="appearance-none rounded-lg sm:rounded-xl relative block w-full px-3 py-3 pl-9 sm:pl-10 border border-slate-200 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-bold text-sm bg-slate-50 transition"
                  placeholder="admin@acf.vn hoặc nano@enterprise.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] sm:text-[12px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Mật khẩu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={16} sm:size={18} />
                </div>
                <input
                  type="password"
                  required
                  className="appearance-none rounded-lg sm:rounded-xl relative block w-full px-3 py-3 pl-9 sm:pl-10 border border-slate-200 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-bold text-sm bg-slate-50 transition"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-[#da251d] focus:ring-[#da251d] border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-xs sm:text-sm text-slate-600 font-medium">
                Ghi nhớ đăng nhập
              </label>
            </div>

            <div className="text-xs sm:text-sm">
              <a href="#" className="font-bold text-[#0a192f] hover:text-[#da251d]">
                Quên mật khẩu?
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 mb-3 sm:mb-4 border border-transparent text-[13px] sm:text-[14px] font-black rounded-lg sm:rounded-xl text-white bg-[#da251d] hover:bg-[#b91c1c] active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#da251d] shadow-lg shadow-red-900/20 uppercase tracking-widest"
            >
              Đăng Nhập Hệ Thống (Demo)
            </button>
            <button
              type="button"
              onClick={handleFirebaseLogin}
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-slate-200 text-[13px] sm:text-[14px] font-black rounded-lg sm:rounded-xl text-slate-700 bg-white hover:bg-slate-50 active:scale-95 transition-all shadow-sm shadow-slate-200/50 uppercase tracking-widest"
            >
              {loading ? 'Đang kết nối...' : 'Đăng Nhập G-Mail (Firebase)'}
            </button>
          </div>
          {error && <p className="text-red-500 text-xs font-bold text-center mt-3">{error}</p>}
        </form>

        <div className="bg-blue-50 border border-blue-100 p-3 sm:p-4 rounded-xl sm:rounded-2xl flex items-start text-blue-800 text-xs sm:text-sm mt-4 sm:mt-6">
           <Building2 className="mr-2 sm:mr-3 shrink-0 mt-0.5 text-blue-600" size={18} sm:size={20} />
           <div className="font-medium text-xs leading-relaxed">
             <span className="font-bold text-blue-900 mb-1 block">Tài khoản Demo:</span>
             Nhập <code className="bg-white px-1 py-0.5 rounded text-blue-700 font-bold mx-1">admin</code> để trải nghiệm quyền Quản trị viên ACF.<br/>
             Nhập <code className="bg-white px-1 py-0.5 rounded text-blue-700 font-bold mx-1">bất kỳ</code> để trải nghiệm quyền Doanh nghiệp (NANO THT).
           </div>
        </div>
      </div>
    </div>
  );
}