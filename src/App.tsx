import { useState, useEffect } from 'react';
import { LayoutDashboard, Ticket, Smartphone, ShieldCheck, PhoneCall, Users, Settings, LogOut, Building2, FileText, PackagePlus, Menu, X, Info, Mail } from 'lucide-react';
import Dashboard from './components/Dashboard';
import LabelCreator from './components/LabelCreator';
import MobileVerification from './components/MobileVerification';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import EnterpriseManager from './components/EnterpriseManager';
import PrinterSettings from './components/PrinterSettings';
import UserGuide from './components/UserGuide';
import BatchQRGenerator from './components/BatchQRGenerator';
import PrinterIntegration from './components/PrinterIntegration';
import About from './components/About';

export default function App() {
  const [user, setUser] = useState<{role: 'admin' | 'enterprise', name: string, id: string} | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'create' | 'verify' | 'enterprises' | 'settings' | 'guide' | 'batch' | 'printer' | 'about'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const isAdmin = user.role === 'admin';

  const NavButton = ({ id, icon: Icon, label }: { id: typeof activeTab, icon: any, label: string }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        if (window.innerWidth < 768) {
          setSidebarOpen(false);
        }
      }}
      className={`w-full flex items-center px-4 py-3 rounded-xl text-left transition-all duration-200 ${
        activeTab === id
          ? 'bg-[#da251d] text-white shadow-md shadow-red-900/20 font-semibold'
          : 'hover:bg-slate-800 hover:text-white font-medium'
      }`}
    >
      <Icon size={18} className="mr-3" />
      <span className="text-sm">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] overflow-hidden font-sans">
      {/* Mobile Menu Button */}
      <div className={`fixed top-4 left-4 z-50 md:hidden ${sidebarOpen ? 'hidden' : 'block'}`}>
        <button
          onClick={() => setSidebarOpen(true)}
          className="w-12 h-12 rounded-lg bg-[#da251d] flex items-center justify-center text-white shadow-lg"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar Navigation - Overlay for mobile */}
      <div 
        className={`fixed inset-0 z-40 bg-black bg-opacity-50 transition-opacity duration-300 ease-in-out md:hidden ${
          sidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar Navigation - ACF Official Brand Strategy */}
      <aside 
        className={`transform top-0 left-0 fixed md:relative z-50 h-full w-64 bg-[#0a192f] border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:w-68`}
      >
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3 bg-[#081326]">
          <div className="w-10 h-10 rounded-full bg-[#da251d] flex items-center justify-center text-white shadow-lg border-2 border-white/10 shrink-0">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-[17px] font-black text-white tracking-tight leading-tight uppercase">ACF Guard System</h1>
            <span className="text-[9px] uppercase tracking-widest text-[#da251d] font-bold inline-block mt-0.5">
              {isAdmin ? 'CỔNG QUẢN TRỊ TRUNG TÂM' : 'QUẢN TRỊ DOANH NGHIỆP'}
            </span>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="md:hidden ml-auto p-1 rounded-lg hover:bg-slate-800 text-white"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
          <NavButton id="dashboard" icon={LayoutDashboard} label="Bảng Điều Khiển" />
          <NavButton id="guide" icon={FileText} label="Hướng Dẫn Sử Dụng" />
          <NavButton id="about" icon={Info} label="Về Giải Pháp" />
          
          {isAdmin ? (
            <>
              <NavButton id="enterprises" icon={Users} label="Quản Lý Doanh Nghiệp" />
              <NavButton id="verify" icon={Smartphone} label="Mô Phỏng Quét QR" />
            </>
          ) : (
            <>
              <NavButton id="create" icon={Ticket} label="Phát Hành Tem ACF" />
              <NavButton id="batch" icon={PackagePlus} label="QR Hàng Loạt" />
              <NavButton id="printer" icon={Settings} label="Tích Hợp Máy In" />
              <NavButton id="verify" icon={Smartphone} label="Mô Phỏng Trải Nghiệm" />
            </>
          )}
        </nav>

        {!isAdmin && (
          <div className="p-4 mx-3 mb-4 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-lg relative overflow-hidden shrink-0">
             <div className="relative z-10 flex flex-col items-center text-center">
                <Mail size={24} className="mb-2 text-blue-100" />
                <p className="text-[10px] font-medium text-blue-200 uppercase tracking-wider mb-1">EMAIL HỖ TRỢ</p>
                <p className="text-base font-bold tracking-wider">support@ivsacademy.edu.vn</p>
             </div>
             <div className="absolute -top-4 -right-4 w-16 h-16 bg-white opacity-10 rounded-full blur-xl"></div>
             <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-black opacity-20 rounded-full blur-xl"></div>
          </div>
        )}

        <div className="p-4 border-t border-slate-800 bg-[#081326] flex items-center justify-between">
          <div className="flex items-center overflow-hidden pr-2">
             <div className="w-10 h-10 bg-slate-700 border border-slate-600 rounded-lg flex items-center justify-center text-sm font-bold text-white shadow-sm shrink-0">
               {isAdmin ? <ShieldCheck size={20} /> : <Building2 size={20} />}
             </div>
             <div className="ml-3 truncate">
               <p className="text-[13px] font-bold text-white truncate">{user.name}</p>
               <p className="text-[10px] font-black uppercase text-[#da251d] tracking-wider mt-0.5">{user.id}</p>
             </div>
          </div>
          <button 
            onClick={() => setUser(null)}
            className="w-8 h-8 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition"
            title="Đăng xuất"
          >
             <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-auto bg-[#f8fafc] md:ml-0 transition-all duration-300">
        {activeTab === 'dashboard' && (isAdmin ? <AdminDashboard /> : <Dashboard userStr={user.id} />)}
        {activeTab === 'guide' && <UserGuide />}
        {activeTab === 'about' && <About />}
        {activeTab === 'enterprises' && isAdmin && <EnterpriseManager />}
        {activeTab === 'create' && !isAdmin && <LabelCreator />}
        {activeTab === 'batch' && !isAdmin && <BatchQRGenerator />}
        {activeTab === 'printer' && !isAdmin && <PrinterIntegration />}
        {activeTab === 'verify' && <MobileVerification />}
      </main>
    </div>
  );
}