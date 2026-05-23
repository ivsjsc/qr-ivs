import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { Printer, ShieldAlert, FileText, BadgeCheck, PhoneCall, AlertTriangle, Loader2 } from 'lucide-react';
import { acfmartApi, type DashboardStats } from '../lib/acfmartApi';

<<<<<<< HEAD
export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    acfmartApi.getDashboardStats()
      .then(setStats)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-[#da251d] mr-3" size={24} />
        <span className="text-sm text-slate-500 font-medium">Đang tải dashboard...</span>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertTriangle size={32} className="text-[#da251d] mx-auto mb-2" />
          <p className="text-sm font-bold text-red-800">{error || 'Không thể tải dữ liệu'}</p>
        </div>
      </div>
    );
  }

  const verifyRate = stats.totalIssued > 0
    ? ((stats.validScans / stats.totalIssued) * 100).toFixed(1)
    : '0';

=======
export default function Dashboard({ userStr }: { userStr?: string }) {
  const [chartData] = React.useState([]);
  
>>>>>>> 8d1ff6621a02311e0a8561263049389a4d03666a
  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Bảng Điều Khiển Của Bạn</h1>
        <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Hệ thống cấp phát mã QR Chống Hàng Giả — Dữ liệu thời gian thực</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 rounded-full translate-x-8 -translate-y-8 z-0 transition-transform group-hover:scale-110" />
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Tổng Mã QR Đã Cấp</p>
              <p className="text-2xl sm:text-3xl font-black text-[#0a192f]">{stats.totalIssued.toLocaleString()}</p>
              <div className="flex gap-3 mt-2 text-[11px] font-bold">
                <span className="text-green-600">Kích hoạt: {stats.totalActive.toLocaleString()}</span>
                <span className="text-slate-400">In: {stats.totalPrinted.toLocaleString()}</span>
              </div>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <FileText size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-green-50 rounded-full translate-x-8 -translate-y-8 z-0 transition-transform group-hover:scale-110" />
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Lượt Truy Xuất Hợp Lệ</p>
              <p className="text-2xl sm:text-3xl font-black text-[#0a192f]">{stats.validScans.toLocaleString()}</p>
              <span className="inline-flex items-center mt-2 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                Tỷ lệ xác thực: {verifyRate}%
              </span>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
              <BadgeCheck size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-red-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-red-50 rounded-full translate-x-8 -translate-y-8 z-0 transition-transform group-hover:scale-110" />
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Nghi Vấn / Thu Hồi</p>
              <p className="text-2xl sm:text-3xl font-black text-[#da251d]">{stats.suspiciousScans}</p>
              <div className="flex gap-3 mt-2 text-[11px] font-bold">
                <span className="text-red-500">Thu hồi: {stats.revokedCodes}</span>
              </div>
              <button className="text-xs font-bold text-white bg-[#da251d] hover:bg-red-800 px-3 py-1 mt-2 rounded transition-colors flex items-center">
                <PhoneCall size={12} className="mr-1" /> Chuyển Tổng Đài ACF
              </button>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-50 text-[#da251d] rounded-2xl flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
          </div>
        </div>
      </div>

<<<<<<< HEAD
      {/* Chart */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-[13px] sm:text-[15px] font-bold text-[#0a192f] mb-4 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-3 sm:pb-4">
          Thống Kê Phát Hành & Truy Xuất (Tuần)
        </h2>
        <div className="h-[250px] sm:h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.weeklyChart} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 500 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10 }} dx={-10} tickFormatter={(val: number) => `${val / 1000}k`} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ fontWeight: 'bold', color: '#0a192f', marginBottom: '8px' }}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '16px', fontSize: '11px', fontWeight: 500 }} />
              <Line type="monotone" name="Mã tem cấp mới" dataKey="printed" stroke="#0a192f" strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5, stroke: '#0a192f', strokeWidth: 2 }} />
              <Line type="monotone" name="Lượt quét xác thực" dataKey="scanned" stroke="#10B981" strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
=======
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6">
        {/* Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-[13px] sm:text-[15px] font-bold text-[#0a192f] mb-4 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-3 sm:pb-4">Thống Kê Phát Hành & Truy Xuất Chuyên Biệt (Tuần)</h2>
          <div className="h-[250px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 500 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10 }} dx={-10} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#0a192f', marginBottom: '8px' }}
                  formatter={(value) => [value, 'Số lượng']}
                  labelFormatter={(label) => `Tuần: ${label}`}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '16px', fontSize: '11px', fontWeight: 500 }} />
                <Line type="monotone" name="Mã tem cấp mới" dataKey="printed" stroke="#0a192f" strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5, stroke: '#0a192f', strokeWidth: 2 }} />
                <Line type="monotone" name="Lượt quét xác thực" dataKey="scanned" stroke="#10B981" strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
>>>>>>> 8d1ff6621a02311e0a8561263049389a4d03666a
        </div>
      </div>

      {/* Legal compliance */}
      <div className="bg-gradient-to-br from-[#112240] to-[#0a192f] p-4 sm:p-6 rounded-2xl shadow-md border border-slate-700 text-white relative overflow-hidden">
        <div className="absolute -right-4 -top-4 opacity-10">
          <ShieldAlert size={80} />
        </div>
        <h2 className="text-[13px] sm:text-[15px] font-bold text-white mb-3 sm:mb-4 uppercase tracking-wider relative z-10 flex items-center">
          <ShieldAlert size={14} className="mr-2 text-yellow-500" />
          Tuân Thủ Pháp Lý
        </h2>
        <div className="space-y-3 sm:space-y-4 relative z-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-yellow-400">Trạng Thái Hệ Thống</p>
            <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1">Mọi mã QR được cấp phát từ backend api.acfmart.vn, có HMAC/signature xác thực.</p>
          </div>
          <div className="h-px bg-slate-700 w-full" />
          <div>
            <p className="text-xs sm:text-sm font-semibold text-white">Nghị định 98/2020/NĐ-CP</p>
            <p className="text-[9px] sm:text-[11px] text-slate-400 mt-1">Audit log được lưu trữ an toàn, đảm bảo dữ liệu truy xuất nguồn gốc tối thiểu 2 năm.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
