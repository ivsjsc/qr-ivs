import React, { useState } from 'react';
import { auth, logout } from './lib/firebase';
import { useUserData } from './hooks/useUserData';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import LabelCreator from './components/LabelCreator';
import PrinterSettings from './components/PrinterSettings';
import BatchQRGenerator from './components/BatchQRGenerator';
import About from './components/About';
import UserGuide from './components/UserGuide';
import { LogOut, LayoutDashboard, QrCode, Printer, Package, BookOpen, Info, Home, ShieldCheck } from 'lucide-react';

type SellerTab = 'dashboard' | 'label' | 'batch' | 'printer' | 'about' | 'guide';

const SELLER_TABS: { key: SellerTab; label: string; icon: React.ElementType }[] = [
  { key: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { key: 'label',     label: 'Tạo tem QR', icon: QrCode },
  { key: 'batch',     label: 'In hàng loạt', icon: Package },
  { key: 'printer',   label: 'Máy in', icon: Printer },
  { key: 'about',     label: 'Giới thiệu', icon: Info },
  { key: 'guide',     label: 'Hướng dẫn', icon: BookOpen },
];

const App = () => {
  const { userData, loading } = useUserData();
  const [sellerTab, setSellerTab] = useState<SellerTab>('dashboard');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#da251d]" />
        <span className="ml-3 text-gray-600">Đang tải...</span>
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

      {/* Tab nav — chỉ hiện cho seller/moderator */}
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

      {/* Nội dung */}
      <main>
        {isAdmin && <AdminDashboard />}
        {isSeller && sellerTab === 'dashboard' && <Dashboard />}
        {isSeller && sellerTab === 'label'     && <LabelCreator />}
        {isSeller && sellerTab === 'batch'     && <BatchQRGenerator />}
        {isSeller && sellerTab === 'printer'   && <PrinterSettings />}
        {isSeller && sellerTab === 'about'     && <About />}
        {isSeller && sellerTab === 'guide'     && <UserGuide />}
        {!isAdmin && !isSeller && <CustomerDashboard />}
      </main>
    </div>
  );
};

export default App;