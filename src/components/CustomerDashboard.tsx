import React from 'react';

const CustomerDashboard = () => {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8">
        Bảng điều khiển Khách hàng
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-800 mb-2">Quét mã QR</h2>
          <p className="text-blue-600 mb-4">Quét mã QR trên sản phẩm để xác thực nguồn gốc và trạng thái.</p>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            Mở máy ảnh
          </button>
        </div>
        
        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
          <h2 className="text-xl font-semibold text-green-800 mb-2">Kiểm tra sản phẩm</h2>
          <p className="text-green-600 mb-4">Nhập mã QR thủ công để kiểm tra thông tin sản phẩm và lịch sử quét.</p>
          <input 
            type="text" 
            placeholder="Nhập mã QR hoặc URL..." 
            className="w-full px-4 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        
        <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
          <h2 className="text-xl font-semibold text-purple-800 mb-2">Báo cáo sự cố</h2>
          <p className="text-purple-600 mb-4">Gửi báo cáo nếu phát hiện sản phẩm giả mạo hoặc vấn đề về mã QR.</p>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
            Gửi báo cáo
          </button>
        </div>
      </div>
      
      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Lịch sử quét gần đây</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-white rounded-md border">
            <div>
              <p className="font-medium">Áo thun cotton cao cấp</p>
              <p className="text-sm text-gray-500">QR-ABC123... - Đã quét 3/5 lần</p>
            </div>
            <span className="text-sm text-green-600 font-medium">Đã xác thực</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-white rounded-md border">
            <div>
              <p className="font-medium">Quần jeans nam</p>
              <p className="text-sm text-gray-500">QR-DEF456... - Đã quét 1/5 lần</p>
            </div>
            <span className="text-sm text-yellow-600 font-medium">Đang xử lý</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;