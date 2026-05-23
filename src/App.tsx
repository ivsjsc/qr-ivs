import React, { useState, useEffect } from 'react';
import { auth, logout } from './lib/firebase';
import { useUserData } from './hooks/useUserData';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import LabelCreator from './components/LabelCreator';
import PrinterSettings from './components/PrinterSettings';
<<<<<<< HEAD
import BatchQRManager from './components/BatchQRManager';
import VerificationHistory from './components/VerificationHistory';
import SuspiciousAlerts from './components/SuspiciousAlerts';
import { LogOut, LayoutDashboard, QrCode, Printer, Layers, History, ShieldAlert } from 'lucide-react';

type SellerTab = 'dashboard' | 'label' | 'batch' | 'history' | 'alerts' | 'printer';
type AdminTab = 'admin-dashboard' | 'history' | 'alerts';

const SELLER_TABS: { key: SellerTab; label: string; icon: React.ElementType }[] = [
  { key: 'dashboard', label: 'Tổng quan',      icon: LayoutDashboard },
  { key: 'label',     label: 'Tạo tem QR',     icon: QrCode },
  { key: 'batch',     label: 'Kho tem QR',      icon: Layers },
  { key: 'history',   label: 'Lịch sử',         icon: History },
  { key: 'alerts',    label: 'Cảnh báo',        icon: ShieldAlert },
  { key: 'printer',   label: 'Máy in',          icon: Printer },
];

const ADMIN_TABS: { key: AdminTab; label: string; icon: React.ElementType }[] = [
  { key: 'admin-dashboard', label: 'Tổng quan',  icon: LayoutDashboard },
  { key: 'history',         label: 'Lịch sử',    icon: History },
  { key: 'alerts',          label: 'Cảnh báo',   icon: ShieldAlert },
=======
import BatchQRGenerator from './components/BatchQRGenerator';
import UserGuide from './components/UserGuide';
import About from './components/About';
import { LogOut, LayoutDashboard, QrCode, Printer, Layers, Info, BookOpen, Eye } from 'lucide-react';

type SellerTab = 'dashboard' | 'label' | 'batch' | 'printer' | 'guide' | 'about';

const SELLER_TABS: { key: SellerTab; label: string; icon: React.ElementType }[] = [
  { key: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { key: 'label',     label: 'Tạo tem QR',    icon: QrCode },
  { key: 'batch',     label: 'In hàng loạt',  icon: Layers },
  { key: 'printer',   label: 'Máy in',        icon: Printer },
  { key: 'guide',     label: 'Hướng dẫn',     icon: BookOpen },
  { key: 'about',     label: 'Giới thiệu',    icon: Info },
>>>>>>> 8d1ff6621a02311e0a8561263049389a4d03666a
];

// Dữ liệu guest mặc định cho chế độ xem thử
const GUEST_USER = {
  uid: 'guest-user',
  email: 'guest@demo.com',
  name: 'Khách xem thử',
  role: 'vendor' as const,
  sellerId: 'demo-seller',
  phone: '',
  verified: true,
};

const App = () => {
  const { userData, loading } = useUserData();
  const [sellerTab, setSellerTab] = useState<SellerTab>('dashboard');
<<<<<<< HEAD
  const [adminTab, setAdminTab] = useState<AdminTab>('admin-dashboard');
=======
  const [isGuestMode, setIsGuestMode] = useState(false);

  // Kiểm tra chế độ guest từ URL param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('guest') === 'true') {
      setIsGuestMode(true);
    }
  }, []);
>>>>>>> 8d1ff6621a02311e0a8561263049389a4d03666a

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#da251d]" />
        <span className="ml-3 text-gray-600">Đang tải...</span>
      </div>
    );
  }

  // Chế độ xem thử không cần đăng nhập
  if (isGuestMode) {
    return (
      <div className="min-h-screen bg-[#f8fafc] font-sans">
        {/* Header với thông báo guest mode */}
        <header className="bg-[#0a192f] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#da251d] rounded-full flex items-center justify-center shrink-0">
              <span className="text-[10px] font-black">IVS</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye size={14} className="text-yellow-400" />
              <span className="font-semibold text-sm hidden sm:block truncate max-w-xs">
                👁 CHẾ ĐỘ XEM THỬ — {GUEST_USER.name}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded font-bold hidden sm:block">
              DEMO
            </span>
            <button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-semibold transition-colors"
            >
              <LogOut size={14} />
              <span>Thoát xem thử</span>
            </button>
          </div>
        </header>

        {/* Tab nav cho seller */}
        <nav className="bg-white border-b border-gray-200 px-4 overflow-x-auto">
          <div className="flex gap-0 max-w-7xl mx-auto">
            {SELLER_TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setSellerTab(key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  sellerTab === key
                    ? 'border-[#da251d] text-[#da251d]'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}>
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </nav>

        {/* Nội dung - chỉ hiện một số tính năng demo */}
        <main>
          {sellerTab === 'dashboard' && <Dashboard />}
          {sellerTab === 'label'     && <LabelCreator />}
          {sellerTab === 'batch'     && <BatchQRGenerator />}
          {sellerTab === 'printer'   && <PrinterSettings />}
          {sellerTab === 'guide'     && <UserGuide />}
          {sellerTab === 'about'     && <About />}
        </main>

        {/* Banner thông báo guest mode */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#0a192f] text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 max-w-md text-center">
          <Eye size={18} className="text-yellow-400 shrink-0" />
          <span className="text-xs font-bold">
            Bạn đang ở chế độ XEM THỬ. Một số tính năng có thể bị giới hạn.
          </span>
        </div>
      </div>
    );
  }

  if (!auth.currentUser || !userData) {
    return <Login />;
  }

  const isSeller = userData.role === 'seller' || userData.role === 'vendor' || userData.role === 'moderator';
  const isAdmin  = userData.role === 'admin'  || userData.role === 'owner';

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans">
      {/* Header */}
      <header className="bg-[#0a192f] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#da251d] rounded-full flex items-center justify-center shrink-0">
            <span className="text-[10px] font-black">IVS</span>
          </div>
          <span className="font-semibold text-sm hidden sm:block truncate max-w-xs">
            {isAdmin ? 'Quản trị viên' : isSeller ? (userData.role === 'vendor' ? 'Shop' : 'Đối tác') : 'Khách hàng'} — {userData.name}
          </span>
        </div>
        <button
          onClick={() => logout()}
          className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-semibold transition-colors"
        >
          <LogOut size={14} />
          <span>Đăng xuất</span>
        </button>
      </header>

      {/* Tab nav — seller/moderator */}
      {isSeller && (
        <nav className="bg-white border-b border-gray-200 px-4 overflow-x-auto">
          <div className="flex gap-0 max-w-7xl mx-auto">
            {SELLER_TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setSellerTab(key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  sellerTab === key
                    ? 'border-[#da251d] text-[#da251d]'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Tab nav — admin/owner */}
      {isAdmin && (
        <nav className="bg-white border-b border-gray-200 px-4 overflow-x-auto">
          <div className="flex gap-0 max-w-7xl mx-auto">
            {ADMIN_TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setAdminTab(key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  adminTab === key
                    ? 'border-[#da251d] text-[#da251d]'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Content */}
      <main>
        {isAdmin && adminTab === 'admin-dashboard' && <AdminDashboard />}
        {isAdmin && adminTab === 'history' && <VerificationHistory />}
        {isAdmin && adminTab === 'alerts' && <SuspiciousAlerts />}

        {isSeller && sellerTab === 'dashboard' && <Dashboard />}
        {isSeller && sellerTab === 'label'     && <LabelCreator />}
        {isSeller && sellerTab === 'batch'     && <BatchQRManager />}
        {isSeller && sellerTab === 'history'   && <VerificationHistory />}
        {isSeller && sellerTab === 'alerts'    && <SuspiciousAlerts />}
        {isSeller && sellerTab === 'printer'   && <PrinterSettings />}

        {!isAdmin && !isSeller && <CustomerDashboard />}
      </main>
    </div>
  );
};

export default App;
