import React, { useState } from 'react';
<<<<<<< HEAD
import { ShieldCheck, User, Lock, Building2 } from 'lucide-react';
import { signInWithGoogle, auth, db } from '../lib/firebase';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
=======
import { ShieldCheck, Lock, AtSign, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { signInWithGoogle, loginWithEmail, signupWithEmail, resetPassword } from '../lib/firebase';
>>>>>>> 63d36b7352149c30cf81d2a0ec1cef557193af80

type View = 'login' | 'signup' | 'forgot';

export default function Login() {
  const [view, setView] = useState<View>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  function clearForm() {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setDisplayName('');
    setError(null);
    setResetSent(false);
  }

  function switchView(v: View) {
    clearForm();
    setView(v);
  }

  function mapFirebaseError(code: string): string {
    const map: Record<string, string> = {
      'auth/user-not-found': 'Tài khoản không tồn tại',
      'auth/wrong-password': 'Mật khẩu không đúng',
      'auth/invalid-credential': 'Email hoặc mật khẩu không đúng',
      'auth/email-already-in-use': 'Email đã được sử dụng',
      'auth/weak-password': 'Mật khẩu tối thiểu 6 ký tự',
      'auth/invalid-email': 'Email không hợp lệ',
      'auth/too-many-requests': 'Quá nhiều lần thử. Vui lòng đợi rồi thử lại',
      'auth/popup-closed-by-user': 'Cửa sổ đăng nhập đã bị đóng',
      'auth/network-request-failed': 'Lỗi mạng. Kiểm tra kết nối internet',
    };
    return map[code] || 'Có lỗi xảy ra. Vui lòng thử lại';
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
<<<<<<< HEAD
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
=======
      await loginWithEmail(email, password);
>>>>>>> 63d36b7352149c30cf81d2a0ec1cef557193af80
    } catch (err: any) {
      setError(mapFirebaseError(err?.code));
    } finally {
      setLoading(false);
    }
  }

<<<<<<< HEAD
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
=======
  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
>>>>>>> 63d36b7352149c30cf81d2a0ec1cef557193af80
    }
    setLoading(true);
    setError(null);
    try {
      await signupWithEmail(email, password, displayName);
    } catch (err: any) {
      setError(mapFirebaseError(err?.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(mapFirebaseError(err?.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await resetPassword(email);
      setResetSent(true);
    } catch (err: any) {
      setError(mapFirebaseError(err?.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex py-8 px-4 relative overflow-hidden font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#da251d] opacity-5 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#0a192f] opacity-5 blur-[120px]" />

      <div className="max-w-sm w-full mx-auto relative z-10 m-auto">
        <div className="text-center mb-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-[#da251d] flex items-center justify-center text-white shadow-xl border-4 border-white">
            <ShieldCheck size={36} />
          </div>
          <h2 className="mt-4 text-2xl font-black text-[#0a192f] tracking-tight uppercase">
            Hệ Thống ACF Guard
          </h2>
          <p className="mt-1 text-xs font-bold text-slate-500 uppercase tracking-widest">
            Trung Tâm Kỹ Thuật Chống Hàng Giả
          </p>
        </div>

        <div className="bg-white p-6 rounded-[20px] shadow-xl border border-slate-100">
          {/* Login view */}
          {view === 'login' && (
            <>
              <h3 className="text-lg font-bold text-[#0a192f] mb-4">Đăng nhập</h3>
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Email</label>
                  <div className="relative">
                    <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@email.com"
                      required
                      autoComplete="email"
                      className="w-full pl-9 pr-3 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-[#0a192f] uppercase tracking-wide">Mật khẩu</label>
                    <button type="button" onClick={() => switchView('forgot')} className="text-[11px] font-bold text-[#0a192f] hover:text-[#da251d]">
                      Quên mật khẩu?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      className="w-full pl-9 pr-10 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent text-[13px] font-black rounded-xl text-white bg-[#da251d] hover:bg-[#b91c1c] active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#da251d] shadow-lg shadow-red-900/20 uppercase tracking-widest disabled:opacity-50"
                >
                  {loading ? <><Loader2 size={16} className="animate-spin mr-2" /> Đang đăng nhập...</> : 'Đăng nhập'}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] text-slate-400 font-medium">hoặc</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-slate-200 text-[13px] font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 active:scale-95 transition-all shadow-sm uppercase tracking-wider disabled:opacity-50"
              >
                <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
                Đăng nhập bằng Google
              </button>

              <p className="text-center text-xs text-slate-500 mt-4">
                Chưa có tài khoản?{' '}
                <button type="button" onClick={() => switchView('signup')} className="font-bold text-[#da251d] hover:underline">
                  Đăng ký ngay
                </button>
              </p>
            </>
          )}

          {/* Signup view */}
          {view === 'signup' && (
            <>
              <button type="button" onClick={() => switchView('login')} className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#da251d] mb-3">
                <ArrowLeft size={14} /> Quay lại đăng nhập
              </button>
              <h3 className="text-lg font-bold text-[#0a192f] mb-4">Tạo tài khoản</h3>
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Họ và tên</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    required
                    className="w-full px-3 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Email</label>
                  <div className="relative">
                    <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@email.com"
                      required
                      autoComplete="email"
                      className="w-full pl-9 pr-3 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Mật khẩu</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="w-full px-3 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Xác nhận mật khẩu</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    required
                    autoComplete="new-password"
                    className="w-full px-3 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                  />
                </div>

                {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent text-[13px] font-black rounded-xl text-white bg-[#da251d] hover:bg-[#b91c1c] active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#da251d] shadow-lg shadow-red-900/20 uppercase tracking-widest disabled:opacity-50"
                >
                  {loading ? <><Loader2 size={16} className="animate-spin mr-2" /> Đang tạo...</> : 'Tạo tài khoản'}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] text-slate-400 font-medium">hoặc</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-slate-200 text-[13px] font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 active:scale-95 transition-all shadow-sm uppercase tracking-wider disabled:opacity-50"
              >
                <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
                Đăng ký bằng Google
              </button>
            </>
          )}

          {/* Forgot password view */}
          {view === 'forgot' && (
            <>
              <button type="button" onClick={() => switchView('login')} className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#da251d] mb-3">
                <ArrowLeft size={14} /> Quay lại đăng nhập
              </button>
              <h3 className="text-lg font-bold text-[#0a192f] mb-2">Quên mật khẩu?</h3>
              <p className="text-xs text-slate-500 mb-4">Nhập email để nhận liên kết đặt lại mật khẩu</p>

              {resetSent ? (
                <div className="text-center py-4">
                  <div className="mx-auto w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mb-3">
                    <ShieldCheck size={28} className="text-green-600" />
                  </div>
                  <p className="text-sm font-bold text-[#0a192f]">Đã gửi email!</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Kiểm tra hộp thư <strong>{email}</strong> (kể cả thư rác)
                  </p>
                  <button type="button" onClick={() => switchView('login')} className="mt-4 text-xs font-bold text-[#da251d] hover:underline">
                    Quay lại đăng nhập
                  </button>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-[#0a192f] mb-1 uppercase tracking-wide">Email đã đăng ký</label>
                    <div className="relative">
                      <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ban@email.com"
                        required
                        autoComplete="email"
                        autoFocus
                        className="w-full pl-9 pr-3 py-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] font-medium transition"
                      />
                    </div>
                  </div>

                  {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}

                  <button
                    type="submit"
                    disabled={loading || !email}
                    className="w-full flex justify-center py-3 px-4 border border-transparent text-[13px] font-black rounded-xl text-white bg-[#da251d] hover:bg-[#b91c1c] active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#da251d] shadow-lg shadow-red-900/20 uppercase tracking-widest disabled:opacity-50"
                  >
                    {loading ? <><Loader2 size={16} className="animate-spin mr-2" /> Đang gửi...</> : 'Gửi liên kết đặt lại'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-slate-400">
          <ShieldCheck size={12} />
          <span>Bảo mật bởi Firebase Auth &mdash; cùng tài khoản acfmart.vn</span>
        </div>
      </div>
    </div>
  );
}
