import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ShieldCheck, Users, FileText, AlertTriangle, TrendingUp, Package, PhoneCall, Building2, Search, Filter, Download, Calendar } from 'lucide-react';

// Mock data
const enterpriseData = [
  { id: 'E001', name: 'CTY TNHH NANO THT', code: 'HT-NANO', verified: 450, flagged: 2, status: 'active', lastActive: '2026-05-12' },
  { id: 'E002', name: 'CTY CP SƠN VIỆT NAM', code: 'SV-VN', verified: 320, flagged: 5, status: 'active', lastActive: '2026-05-11' },
  { id: 'E003', name: 'CTY TNHH SX TM DV ĐẠI PHÚC', code: 'DP-CORP', verified: 680, flagged: 1, status: 'active', lastActive: '2026-05-10' },
  { id: 'E004', name: 'CTY CP BÌNH MINH XANH', code: 'BMX-GREEN', verified: 210, flagged: 8, status: 'review', lastActive: '2026-05-09' },
  { id: 'E005', name: 'CTY TNHH CÔNG NGHỆ CAO CẤP', code: 'HTECH', verified: 540, flagged: 3, status: 'active', lastActive: '2026-05-08' },
];

const monthlyData = [
  { month: 'Tháng 1', issued: 1200, verified: 980, flagged: 15 },
  { month: 'Tháng 2', issued: 1900, verified: 1500, flagged: 22 },
  { month: 'Tháng 3', issued: 2500, verified: 2100, flagged: 18 },
  { month: 'Tháng 4', issued: 3200, verified: 2800, flagged: 30 },
  { month: 'Tháng 5', issued: 4100, verified: 3500, flagged: 25 },
];

const pieData = [
  { name: 'Hoạt động', value: 85 },
  { name: 'Cần xem xét', value: 10 },
  { name: 'Ngừng hoạt động', value: 5 },
];

const COLORS = ['#10B981', '#F59E0B', '#EF4444'];

export default function AdminDashboard() {
  const [dateRange, setDateRange] = useState('month');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEnterprises = enterpriseData.filter(enterprise =>
    enterprise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    enterprise.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Bảng Điều Khiển Quản Trị Viên</h1>
        <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Hệ thống cấp phát mã QR Chống Hàng Giả - Trung tâm quản lý doanh nghiệp</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 flex items-center relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-16 h-16 bg-blue-50 text-blue-100 rounded-full translate-x-6 -translate-y-6 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Tổng Doanh Nghiệp</p>
              <p className="text-xl sm:text-3xl font-black text-[#0a192f]">142</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-blue-50 text-blue-600 rounded-xl sm:rounded-2xl flex items-center justify-center">
              <Building2 size={20} sm:size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-16 h-16 bg-green-50 text-green-100 rounded-full translate-x-6 -translate-y-6 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Mã Đã Cấp</p>
              <p className="text-xl sm:text-3xl font-black text-[#0a192f]">245,690</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-green-50 text-green-600 rounded-xl sm:rounded-2xl flex items-center justify-center">
              <FileText size={20} sm:size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-16 h-16 bg-purple-50 text-purple-100 rounded-full translate-x-6 -translate-y-6 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Lượt Xác Minh</p>
              <p className="text-xl sm:text-3xl font-black text-[#0a192f]">189,420</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-purple-50 text-purple-600 rounded-xl sm:rounded-2xl flex items-center justify-center">
              <ShieldCheck size={20} sm:size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border border-red-100 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-16 h-16 bg-red-50 text-red-100 rounded-full translate-x-6 -translate-y-6 z-0 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10 flex justify-between items-center w-full">
            <div>
              <p className="text-xs sm:text-sm text-gray-500 font-semibold mb-1">Cảnh Báo Nguy Cơ</p>
              <p className="text-xl sm:text-3xl font-black text-[#da251d]">42</p>
              <span className="inline-flex items-center mt-1 px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium bg-red-100 text-red-800">
                Tăng 12% tuần này
              </span>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-red-50 text-[#da251d] rounded-xl sm:rounded-2xl flex items-center justify-center">
              <AlertTriangle size={20} sm:size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
        <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-[12px] sm:text-[15px] font-bold text-[#0a192f] mb-3 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-2 sm:pb-4">Thống Kê Hoạt Động (6 Tháng)</h2>
          <div className="h-[250px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 500 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10 }} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#0a192f', marginBottom: '8px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '16px', fontSize: '11px', fontWeight: 500 }} />
                <Bar name="Mã đã cấp" dataKey="issued" fill="#0a192f" radius={[4, 4, 0, 0]} />
                <Bar name="Lượt xác minh" dataKey="verified" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar name="Nghi vấn" dataKey="flagged" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-[12px] sm:text-[15px] font-bold text-[#0a192f] mb-3 sm:mb-6 uppercase tracking-wider border-b border-slate-100 pb-2 sm:pb-4">Trạng Thái Doanh Nghiệp</h2>
          <div className="h-[250px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Tỷ lệ']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Enterprises Table */}
      <div className="bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h2 className="text-[14px] sm:text-[17px] font-bold text-[#0a192f] uppercase tracking-wider">Doanh Nghiệp Đang Hoạt Động</h2>
          
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Tìm kiếm doanh nghiệp..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
            </div>
            
            <div className="flex gap-2">
              <select 
                className="text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                <option value="week">Tuần này</option>
                <option value="month">Tháng này</option>
                <option value="quarter">Quý này</option>
                <option value="year">Năm nay</option>
              </select>
              
              <button className="flex items-center text-sm bg-[#0a192f] text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition">
                <Download size={16} className="mr-1" /> Xuất
              </button>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs sm:text-sm text-slate-500 font-semibold border-b border-slate-200">
                <th className="pb-3 pt-2 px-2 sm:px-4">Tên Doanh Nghiệp</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Mã</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Đã Xác Minh</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Nghi Vấn</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Trạng Thái</th>
                <th className="pb-3 pt-2 px-2 sm:px-4">Tác vụ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEnterprises.map((enterprise) => (
                <tr key={enterprise.id} className="text-sm hover:bg-slate-50">
                  <td className="py-3 px-2 sm:px-4">
                    <div className="font-medium text-slate-900">{enterprise.name}</div>
                    <div className="text-xs sm:text-sm text-slate-500">{enterprise.id}</div>
                  </td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-slate-700">{enterprise.code}</td>
                  <td className="py-3 px-2 sm:px-4">
                    <span className="font-bold text-green-600">{enterprise.verified}</span>
                  </td>
                  <td className="py-3 px-2 sm:px-4">
                    <span className={`font-bold ${enterprise.flagged > 5 ? 'text-red-600' : 'text-yellow-600'}`}>
                      {enterprise.flagged}
                    </span>
                  </td>
                  <td className="py-3 px-2 sm:px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      enterprise.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {enterprise.status === 'active' ? 'Hoạt động' : 'Cần xem xét'}
                    </span>
                  </td>
                  <td className="py-3 px-2 sm:px-4">
                    <div className="flex gap-1">
                      <button className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded hover:bg-blue-200 transition">
                        Xem
                      </button>
                      <button className="text-xs bg-slate-100 text-slate-800 px-2 py-1 rounded hover:bg-slate-200 transition">
                        Lịch sử
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
          <p className="text-sm text-slate-600">
            Hiển thị <span className="font-bold">5</span> trên tổng <span className="font-bold">142</span> doanh nghiệp
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg">Trước</button>
            <button className="px-3 py-1.5 text-sm bg-[#da251d] text-white rounded-lg">1</button>
            <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg">2</button>
            <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg">...</button>
            <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg">29</button>
            <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg">Sau</button>
          </div>
        </div>
      </div>
    </div>
  );
}