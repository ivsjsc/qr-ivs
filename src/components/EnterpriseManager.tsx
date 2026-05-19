import React, { useState } from 'react';
import { User, Mail, Phone, Building2, Calendar, ShieldCheck, AlertTriangle, CheckCircle, XCircle, MoreVertical, Search, Plus, Edit, Trash2, Eye, Download, Menu } from 'lucide-react';

const mockEnterprises = [
  { id: 'ENT-001', name: 'CTY CP DỊCH VỤ THƯƠNG MẠI INTEGRATE VISION SYNERGY', contactPerson: 'Nguyễn Minh Triết', email: 'info@ivsacademy.edu.vn', phone: '079 5555 789', status: 'verified', joinDate: '2025-10-15', totalIssued: 12500, verified: 11850, flagged: 650 },
  { id: 'ENT-002', name: 'CTY CP SẢN XUẤT SƠN VIỆT', contactPerson: 'Trần Thị B', email: 'contact@sonviet.com', phone: '0902 345 678', status: 'pending', joinDate: '2026-01-22', totalIssued: 8450, verified: 7200, flagged: 1250 },
  { id: 'ENT-003', name: 'CTY TNHH SX-TM ĐẠI PHÚC', contactPerson: 'Lê Văn C', email: 'sales@daiphuc.co', phone: '0903 456 789', status: 'verified', joinDate: '2025-12-05', totalIssued: 15600, verified: 14950, flagged: 650 },
  { id: 'ENT-004', name: 'CTY CP BAO BÌ XANH', contactPerson: 'Phạm Thị D', email: 'hello@baobixanh.vn', phone: '0904 567 890', status: 'suspended', joinDate: '2026-02-18', totalIssued: 5400, verified: 3200, flagged: 2200 },
  { id: 'ENT-005', name: 'CTY TNHH DỊCH VỤ HÀNG HẢI', contactPerson: 'Hoàng Văn E', email: 'info@hanghai.com', phone: '0905 678 901', status: 'verified', joinDate: '2025-11-30', totalIssued: 9200, verified: 8950, flagged: 250 },
];

export default function EnterpriseManager() {
  const [enterprises] = useState(mockEnterprises);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const enterprisesPerPage = 5;

  const filteredEnterprises = enterprises.filter(enterprise => {
    const matchesSearch = 
      enterprise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enterprise.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enterprise.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || enterprise.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const indexOfLastEnterprise = currentPage * enterprisesPerPage;
  const indexOfFirstEnterprise = indexOfLastEnterprise - enterprisesPerPage;
  const currentEnterprises = filteredEnterprises.slice(indexOfFirstEnterprise, indexOfLastEnterprise);
  const totalPages = Math.ceil(filteredEnterprises.length / enterprisesPerPage);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'verified':
        return { color: 'text-green-600', bgColor: 'bg-green-100', borderColor: 'border-green-200', icon: CheckCircle, text: 'Đã xác minh' };
      case 'pending':
        return { color: 'text-yellow-600', bgColor: 'bg-yellow-100', borderColor: 'border-yellow-200', icon: AlertTriangle, text: 'Chờ duyệt' };
      case 'suspended':
        return { color: 'text-red-600', bgColor: 'bg-red-100', borderColor: 'border-red-200', icon: XCircle, text: 'Đình chỉ' };
      default:
        return { color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-200', icon: AlertTriangle, text: 'Không rõ' };
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-[#0a192f] uppercase tracking-wide">Quản Lý Doanh Nghiệp & Cấp Mã</h1>
          <p className="text-gray-500 mt-1 font-medium text-sm">Hồ sơ đối tác đã đăng ký giải pháp chống hàng giả ACF</p>
        </div>
        <button className="bg-[#da251d] text-white px-5 py-2.5 rounded-xl font-bold text-[13px] uppercase tracking-wide shadow-lg shadow-red-900/20 hover:bg-[#b91c1c] active:scale-95 transition">
          + Thêm Doanh Nghiệp Mới
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Controls */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
           <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Tìm kiếm tên, MST, mã đối tác..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-[#da251d] focus:outline-none transition-shadow"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <select 
              className="text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="verified">Đã xác minh</option>
              <option value="pending">Chờ duyệt</option>
              <option value="suspended">Đình chỉ</option>
            </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/50 text-[#0a192f] text-[11px] uppercase tracking-widest border-b border-slate-200 font-black">
                <th className="p-4 w-16 text-center">ID</th>
                <th className="p-4">Tên Doanh Nghiệp</th>
                <th className="p-4">Người Liên Hệ</th>
                <th className="p-4">Email</th>
                <th className="p-4">Điện Thoại</th>
                <th className="p-4 text-center">Ngày Tham Gia</th>
                <th className="p-4 text-center">Trạng Thái</th>
                <th className="p-4 text-right">Mã Đã Cấp</th>
                <th className="p-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentEnterprises.map((enterprise) => {
                const statusConfig = getStatusConfig(enterprise.status);
                const StatusIcon = statusConfig.icon;
                
                return (
                  <tr key={enterprise.id} className="hover:bg-slate-50">
                    <td className="py-4 px-4 text-center font-bold text-slate-400 text-xs">{enterprise.id}</td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-[#0a192f]">{enterprise.name}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-700">{enterprise.contactPerson}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center text-slate-600">
                        <Mail size={14} className="mr-2 text-slate-400" />
                        {enterprise.email}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center text-slate-600">
                        <Phone size={14} className="mr-2 text-slate-400" />
                        {enterprise.phone}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center text-slate-600">{enterprise.joinDate}</td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${statusConfig.bgColor} ${statusConfig.color} ${statusConfig.borderColor} border`}>
                        <StatusIcon size={12} className="mr-1" />
                        {statusConfig.text}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="space-y-1">
                        <div className="font-bold text-[#0a192f]">{enterprise.totalIssued.toLocaleString()}</div>
                        <div className="text-xs text-slate-500">Tổng mã đã cấp</div>
                      </div>
                      <div className="flex mt-1 space-x-2">
                        <div className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                          {enterprise.verified.toLocaleString()} xác minh
                        </div>
                        <div className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded">
                          {enterprise.flagged.toLocaleString()} nghi vấn
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex space-x-2">
                        <button className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Eye size={16} />
                        </button>
                        <button className="p-2 text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-lg">
                          <Edit size={16} />
                        </button>
                        <button className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 sm:px-6 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between">
          <div className="text-sm text-slate-600 mb-3 sm:mb-0">
            Hiển thị <span className="font-bold">{indexOfFirstEnterprise + 1}</span> đến{' '}
            <span className="font-bold">
              {Math.min(indexOfLastEnterprise, filteredEnterprises.length)}
            </span>{' '}
            trong tổng số <span className="font-bold">{filteredEnterprises.length}</span> doanh nghiệp
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1.5 text-sm rounded-lg border ${
                currentPage === 1 
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' 
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Trước
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1.5 text-sm rounded-lg ${
                  currentPage === page
                    ? 'bg-[#da251d] text-white'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1.5 text-sm rounded-lg border ${
                currentPage === totalPages 
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' 
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* Summary Card */}
      <div className="mt-6 bg-gradient-to-r from-[#0a192f] to-[#1e3a8a] rounded-xl p-5 text-white">
        <div className="flex flex-col sm:flex-row items-center">
          <div className="flex-1 mb-4 sm:mb-0">
            <h3 className="font-black text-lg uppercase tracking-wide">Tổng quan</h3>
            <p className="text-blue-200 mt-1">
              Hệ thống đang phục vụ <span className="font-bold">{enterprises.length}</span> doanh nghiệp 
              với tổng số <span className="font-bold">{enterprises.reduce((sum, ent) => sum + ent.totalIssued, 0).toLocaleString()}</span> mã QR đã cấp
            </p>
          </div>
          <button className="flex items-center bg-white text-[#0a192f] px-4 py-2 rounded-lg font-bold hover:bg-slate-100 transition">
            <Download size={18} className="mr-2" /> Xuất báo cáo
          </button>
        </div>
      </div>
    </div>
  );
}
