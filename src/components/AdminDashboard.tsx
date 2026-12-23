import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  ShieldCheck,
  FileText,
  AlertTriangle,
  Building2,
  Search,
  Download,
  Loader2,
  Lock,
  RefreshCcw,
} from 'lucide-react';
import { acfmartApi, type AdminQrDashboard, type AdminQrEnterprise } from '../lib/acfmartApi';

const COLORS = ['#0f766e', '#f59e0b', '#dc2626', '#2563eb', '#64748b'];

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminQrDashboard | null>(null);
  const [enterprises, setEnterprises] = useState<AdminQrEnterprise[]>([]);
  const [totalEnterprises, setTotalEnterprises] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const applyEnterpriseData = (data?: { items?: AdminQrEnterprise[]; total?: number }) => {
    const items = Array.isArray(data?.items) ? data.items : [];
    setEnterprises(items);
    setTotalEnterprises(Number.isFinite(data?.total) ? Number(data?.total) : items.length);
  };

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const dashboardData = await acfmartApi.getAdminQrDashboard();
      setDashboard(dashboardData);

      try {
        const enterpriseData = await acfmartApi.listAdminQrEnterprises({ limit: 10, sort: 'updatedAt', direction: 'desc' });
        applyEnterpriseData(enterpriseData);
      } catch (err) {
        applyEnterpriseData();
        setError(toConsoleError(err));
      }
    } catch (err) {
      setDashboard(null);
      applyEnterpriseData();
      setError(toConsoleError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      setTableLoading(true);
      try {
        const enterpriseData = await acfmartApi.listAdminQrEnterprises({
          search: searchTerm,
          limit: 10,
          sort: 'updatedAt',
          direction: 'desc',
        });
        applyEnterpriseData(enterpriseData);
      } catch (err) {
        applyEnterpriseData();
        setError(toConsoleError(err));
      } finally {
        setTableLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  const enterpriseStatusData = useMemo(
    () => (dashboard?.enterpriseStatus || []).map((item) => ({
      name: formatStatus(item.status),
      value: item.count,
    })),
    [dashboard],
  );
  const monthlyActivity = dashboard?.monthlyActivity ?? [];

  const handleExport = async () => {
    setExporting(true);
    try {
      const metadata = await acfmartApi.exportAdminQrSummary();
      const blob = new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${metadata.exportId || 'admin-qr-export'}.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(toConsoleError(err));
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#da251d] mr-3" size={24} />
        <span className="text-sm font-semibold text-slate-600">Đang tải QRVerified Console...</span>
      </div>
    );
  }

  if (error && !dashboard) {
    const forbidden = error.includes('403') || error.toLowerCase().includes('quyền');
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
          <div className="mx-auto w-14 h-14 rounded-full bg-red-50 text-[#da251d] flex items-center justify-center mb-4">
            {forbidden ? <Lock size={26} /> : <AlertTriangle size={26} />}
          </div>
          <h1 className="text-lg font-black text-[#0a192f] uppercase">
            {forbidden ? 'Không có quyền truy cập' : 'Console chưa kết nối'}
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {forbidden
              ? 'Tài khoản này không có vai trò OWNER hoặc ADMIN trong backend IVS Trust Platform.'
              : error}
          </p>
          <button
            onClick={loadDashboard}
            className="mt-5 inline-flex items-center px-4 py-2 rounded-lg bg-[#0a192f] text-white text-sm font-bold"
          >
            <RefreshCcw size={14} className="mr-2" />
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">QRVerified Console</h1>
          <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">
            Dữ liệu quản trị lấy trực tiếp từ IVS Trust Platform API.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0a192f] text-white text-sm font-bold disabled:opacity-60"
        >
          {exporting ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Download size={16} className="mr-2" />}
          Xuất dữ liệu
        </button>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatCard label="Tổng doanh nghiệp" value={dashboard?.totalEnterprises ?? 0} icon={Building2} tone="blue" />
        <StatCard label="Mã đã cấp" value={dashboard?.totalQrCodesIssued ?? 0} icon={FileText} tone="green" />
        <StatCard label="Lượt xác minh" value={dashboard?.totalVerifications ?? 0} icon={ShieldCheck} tone="indigo" />
        <StatCard
          label="Cảnh báo mở"
          value={dashboard?.suspiciousAlerts ?? 0}
          icon={AlertTriangle}
          tone="red"
          subLabel={formatAlertDelta(dashboard?.alertDeltaPercent)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
        <div className="bg-white p-3 sm:p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-[12px] sm:text-[15px] font-bold text-[#0a192f] mb-3 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-2 sm:pb-4">
            Hoạt động 6 tháng
          </h2>
          <ChartFrame hasData={monthlyActivity.length > 0}>
            <BarChart data={monthlyActivity} margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 500 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10 }} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '16px', fontSize: '11px', fontWeight: 500 }} />
              <Bar name="Mã đã cấp" dataKey="issued" fill="#0a192f" radius={[4, 4, 0, 0]} />
              <Bar name="Lượt xác minh" dataKey="verified" fill="#0f766e" radius={[4, 4, 0, 0]} />
              <Bar name="Nghi vấn" dataKey="flagged" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartFrame>
        </div>

        <div className="bg-white p-3 sm:p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-[12px] sm:text-[15px] font-bold text-[#0a192f] mb-3 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-2 sm:pb-4">
            Trạng thái doanh nghiệp
          </h2>
          <ChartFrame hasData={enterpriseStatusData.length > 0}>
            <PieChart>
              <Pie data={enterpriseStatusData} cx="50%" cy="50%" labelLine={false} outerRadius={82} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {enterpriseStatusData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb' }} />
            </PieChart>
          </ChartFrame>
        </div>
      </div>

      <div className="bg-white p-3 sm:p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h2 className="text-[14px] sm:text-[17px] font-bold text-[#0a192f] uppercase tracking-wider">Doanh nghiệp / seller</h2>
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Tìm kiếm doanh nghiệp..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs sm:text-sm text-slate-500 font-semibold border-b border-slate-200">
                <th className="pb-3 pt-2 px-2 sm:px-4">Tên</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Mã</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">QR</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Xác minh</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Cảnh báo</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    <Loader2 className="animate-spin inline mr-2" size={16} />
                    Đang tải...
                  </td>
                </tr>
              ) : enterprises.length ? (
                enterprises.map((enterprise) => (
                  <tr key={enterprise.id} className="text-sm hover:bg-slate-50">
                    <td className="py-3 px-2 sm:px-4">
                      <div className="font-medium text-slate-900">{enterprise.name}</div>
                      <div className="text-xs sm:text-sm text-slate-500">{enterprise.id}</div>
                    </td>
                    <td className="py-3 px-2 sm:px-4 font-bold text-slate-700">{enterprise.code || '-'}</td>
                    <td className="py-3 px-2 sm:px-4 font-bold text-slate-700">{formatCount(enterprise.totalQrCodes)}</td>
                    <td className="py-3 px-2 sm:px-4 font-bold text-green-700">{formatCount(enterprise.totalVerifications)}</td>
                    <td className="py-3 px-2 sm:px-4 font-bold text-[#da251d]">{formatCount(enterprise.suspiciousCount)}</td>
                    <td className="py-3 px-2 sm:px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {formatStatus(enterprise.status)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    Không có dữ liệu doanh nghiệp từ backend.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mt-5 text-sm text-slate-600">
          <span>
            Hiển thị <strong>{enterprises.length}</strong> trên tổng <strong>{totalEnterprises}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

function ChartFrame({ hasData, children }: { hasData: boolean; children: React.ReactElement }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const updateSize = () => {
      const rect = frame.getBoundingClientRect();
      setIsReady(rect.width > 0 && rect.height > 0);
    };

    updateSize();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className="h-[250px] sm:h-[320px] min-h-[250px] min-w-0 w-full">
      {hasData && isReady ? (
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      ) : (
        <EmptyChart />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  subLabel,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  tone: 'blue' | 'green' | 'indigo' | 'red';
  subLabel?: string | null;
}) {
  const toneClass = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-emerald-50 text-emerald-700',
    indigo: 'bg-indigo-50 text-indigo-700',
    red: 'bg-red-50 text-[#da251d]',
  }[tone];

  return (
    <div className="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100 flex items-center">
      <div className="flex justify-between items-center w-full gap-3">
        <div>
          <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">{label}</p>
          <p className="text-xl sm:text-3xl font-black text-[#0a192f]">{value.toLocaleString()}</p>
          {subLabel && (
            <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium bg-red-50 text-red-800">
              {subLabel}
            </span>
          )}
        </div>
        <div className={`w-10 h-10 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0 ${toneClass}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-full flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
      Không có dữ liệu biểu đồ
    </div>
  );
}

function formatAlertDelta(value: number | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (value === 0) {
    return 'Không đổi 7 ngày';
  }

  return `${value > 0 ? 'Tăng' : 'Giảm'} ${Math.abs(value)}% trong 7 ngày`;
}

function formatCount(value: number | null | undefined): string {
  return (Number.isFinite(value) ? Number(value) : 0).toLocaleString();
}

function formatStatus(status: string | null | undefined): string {
  const safeStatus = status || 'UNKNOWN';
  const normalized = safeStatus.toUpperCase();
  if (normalized === 'ACTIVE') return 'Hoạt động';
  if (normalized === 'SUSPENDED') return 'Tạm khóa';
  if (normalized === 'PENDING') return 'Chờ duyệt';
  if (normalized === 'REJECTED') return 'Từ chối';
  return safeStatus;
}

function toConsoleError(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'Không thể kết nối QRVerified Console với backend.';
  }

  if (error.message.includes('API error 401')) {
    return 'API error 401: Vui lòng đăng nhập lại bằng Firebase.';
  }

  if (error.message.includes('API error 403') || error.message.toLowerCase().includes('insufficient role')) {
    return 'API error 403: Tài khoản không có quyền OWNER/ADMIN.';
  }

  return error.message;
}
