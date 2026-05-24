import { Navigate, Route, Routes } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { auth, logout } from './lib/firebase';
import { useUserData } from './hooks/useUserData';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';

const App = () => {
  const { userData, loading } = useUserData();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#da251d]" />
        <span className="ml-3 text-gray-600">Đang tải...</span>
      </div>
    );
  }

  if (!auth.currentUser || !userData) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/console" replace />} />
      <Route
        path="/*"
        element={
          <div className="min-h-screen bg-[#f8fafc] font-sans">
            <header className="bg-[#0a192f] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#da251d] rounded-full flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-black">IVS</span>
                </div>
                <div>
                  <span className="font-semibold text-sm block truncate max-w-xs">
                    QRVerified Console
                  </span>
                  <span className="text-[11px] text-slate-300 hidden sm:block">
                    {userData.name} - quyền truy cập được xác thực bởi backend
                  </span>
                </div>
              </div>
              <button
                onClick={() => logout()}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-semibold transition-colors"
              >
                <LogOut size={14} />
                <span>Đăng xuất</span>
              </button>
            </header>

            <main>
              <AdminDashboard />
            </main>
          </div>
        }
      />
    </Routes>
  );
};

export default App;
