import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Printer, ShieldAlert, FileText, BadgeCheck, PhoneCall, AlertTriangle } from 'lucide-react';

const mockData = [
  { name: 'T2', printed: 15400, scanned: 8400 },
  { name: 'T3', printed: 12000, scanned: 9398 },
  { name: 'T4', printed: 18000, scanned: 12800 },
  { name: 'T5', printed: 22780, scanned: 15908 },
  { name: 'T6', printed: 19890, scanned: 18800 },
  { name: 'T7', printed: 25390, scanned: 21800 },
  { name: 'CN', printed: 28490, scanned: 24300 },
];

export default function Dashboard({ userStr }: { userStr?: string }) {
  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Bảng Điều Khiển Của Bạn</h1>
        <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Hệ thống cấp phát mã QR Chống Hàng Giả - Mã đối tác: <span className="font-bold text-[#da251d]">{userStr || 'HT-NANO-001'}</span></p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 text-blue-100 rounded-full translate-x-8 -translate-y-8 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Mã QR ACF Được Cấp</p>
              <p className="text-2xl sm:text-3xl font-black text-[#0a192f]">141,950</p>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <FileText size={24} sm:size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-green-50 text-green-100 rounded-full translate-x-8 -translate-y-8 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Lượt Truy Xuất Hợp Lệ</p>
              <p className="text-2xl sm:text-3xl font-black text-[#0a192f]">110,406</p>
              <span className="inline-flex items-center mt-2 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                Tỷ lệ xác thực: 77.7%
              </span>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
              <BadgeCheck size={24} sm:size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-red-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-red-50 text-red-100 rounded-full translate-x-8 -translate-y-8 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Nghi Vấn Chữ Ký Số / Làm Giả</p>
              <p className="text-2xl sm:text-3xl font-black text-[#da251d]">18</p>
              <button className="text-xs font-bold text-white bg-[#da251d] hover:bg-red-800 px-3 py-1 mt-2 rounded transition-colors flex items-center">
                <PhoneCall size={12} className="mr-1" /> Chuyển Tổng Đài ACF
              </button>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-50 text-[#da251d] rounded-2xl flex items-center justify-center">
              <AlertTriangle size={24} sm:size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6">
        {/* Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-[13px] sm:text-[15px] font-bold text-[#0a192f] mb-4 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-3 sm:pb-4">Thống Kê Phát Hành & Truy Xuất Chuyên Biệt (Tuần)</h2>
          <div className="h-[250px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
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
        </div>

        {/* Status & Support */}
        <div className="space-y-6">
          {/* Printer Hookup */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-[13px] sm:text-[15px] font-bold text-[#0a192f] mb-3 sm:mb-4 uppercase tracking-wider">Trạm Máy In Cục Bộ</h2>
            <div className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="relative">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-700 border border-slate-200">
                  <Printer size={18} sm:size={22} />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <p className="font-bold text-slate-900 leading-tight text-sm sm:text-base">Godex G500</p>
                <p className="text-xs sm:text-sm text-green-600 font-semibold mt-0.5 flex items-center">Sẵn sàng (Kết nối USB)</p>
              </div>
            </div>
          </div>

          {/* Legal Compliance Panel */}
          <div className="bg-gradient-to-br from-[#112240] to-[#0a192f] p-4 sm:p-6 rounded-2xl shadow-md border border-slate-700 text-white relative overflow-hidden">
             <div className="absolute -right-4 -top-4 opacity-10">
               <ShieldAlert size={80} sm:size={100} />
             </div>
             <h2 className="text-[13px] sm:text-[15px] font-bold text-white mb-3 sm:mb-4 uppercase tracking-wider relative z-10 flex items-center">
                <ShieldAlert size={14} sm:size={16} className="mr-2 text-yellow-500" />
                Tuân Thủ Pháp Lý
             </h2>
             <div className="space-y-3 sm:space-y-4 relative z-10">
                <div>
                   <p className="text-xs sm:text-sm font-semibold text-yellow-400">Trạng Thái Hồ Sơ (Bước 2)</p>
                   <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1 lines-clamp-2">Hồ sơ đăng ký sử dụng mã QR Code ACF đã thẩm định và ký kết hợp đồng.</p>
                </div>
                <div className="h-px bg-slate-700 w-full" />
                <div>
                   <p className="text-xs sm:text-sm font-semibold text-white">Nghị định 98/2020/NĐ-CP</p>
                   <p className="text-[9px] sm:text-[11px] text-slate-400 mt-1">Audit log được lưu trữ an toàn, đảm bảo dữ liệu truy xuất nguồn gốc tối thiểu 2 năm.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}