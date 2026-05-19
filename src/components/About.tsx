import React from 'react';
import { BookOpen, ShieldCheck, FileText, Users, Settings, BarChart3, Globe, Award, Zap, Activity, Code } from 'lucide-react';

const About = () => {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-[#0a192f] mb-4">Giải Pháp Chống Hàng Giả: Ứng Dụng Công Nghệ QR Code ACF by IVS</h1>
        <p className="text-lg text-gray-600">Tài Liệu Kỹ Thuật & Giải Pháp Toàn Diện</p>
        <div className="mt-4 inline-block bg-gradient-to-r from-orange-500 to-yellow-500 text-white px-4 py-2 rounded-full text-sm font-medium">
          Phiên bản: 1.0 | Phát triển bởi: IVS (Integrate Vision Synergy)
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
          <div className="flex items-start">
            <div className="bg-blue-100 p-3 rounded-lg mr-4">
              <ShieldCheck className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0a192f] mb-2">Bảo Mật Đa Lớp</h3>
              <p className="text-gray-700">Cơ chế sinh mã độc đáo với UID 128-bit, mã hóa đầu-cuối và xác thực một lần giúp ngăn chặn hiệu quả việc sao chép hay giả mạo mã QR.</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-100">
          <div className="flex items-start">
            <div className="bg-green-100 p-3 rounded-lg mr-4">
              <Globe className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0a192f] mb-2">Tuân Thủ Pháp Lý</h3>
              <p className="text-gray-700">Tích hợp sẵn Nghị định 98/2020/NĐ-CP và các quy định pháp lý liên quan, hỗ trợ doanh nghiệp tuân thủ đầy đủ nghĩa vụ truy xuất nguồn gốc.</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-100">
          <div className="flex items-start">
            <div className="bg-amber-100 p-3 rounded-lg mr-4">
              <Zap className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0a192f] mb-2">Tích Hợp In Ấn</h3>
              <p className="text-gray-700">Hỗ trợ đa dạng thiết bị in từ công nghiệp đến văn phòng, với nhiều giao thức chuyên dụng như ZPL II, TSPL, ESC/POS...</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-6 rounded-xl border border-purple-100">
          <div className="flex items-start">
            <div className="bg-purple-100 p-3 rounded-lg mr-4">
              <Activity className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0a192f] mb-2">AI Hỗ Trợ</h3>
              <p className="text-gray-700">Tích hợp Google Gemini giúp phát hiện hành vi bất thường, phân tích dữ liệu và cung cấp cảnh báo rủi ro kịp thời.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <div className="flex items-center mb-6">
          <BookOpen className="h-8 w-8 text-[#0a192f] mr-3" />
          <h2 className="text-3xl font-bold text-[#0a192f]">Giới Thiệu Tổng Quan</h2>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-gray-700 mb-4">
            QR Code ACF by IVS không đơn thuần là công cụ tạo mã QR – đây là <strong className="text-[#0a192f]">hệ sinh thái xác thực – truy xuất nguồn gốc toàn diện</strong>, được thiết kế chuyên biệt cho bài toán chống hàng giả tại Việt Nam.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
            <div className="flex items-start p-4 bg-blue-50 rounded-lg">
              <div className="mr-3 text-blue-600 mt-1">✅</div>
              <div>
                <h4 className="font-bold text-[#0a192f]">Bảo mật đa lớp</h4>
                <p className="text-sm text-gray-600">Không thể sao chép, giả mạo</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 bg-green-50 rounded-lg">
              <div className="mr-3 text-green-600 mt-1">✅</div>
              <div>
                <h4 className="font-bold text-[#0a192f]">Tuân thủ pháp lý</h4>
                <p className="text-sm text-gray-600">Tích hợp sẵn Nghị định 98/2020/NĐ-CP</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 bg-amber-50 rounded-lg">
              <div className="mr-3 text-amber-600 mt-1">✅</div>
              <div>
                <h4 className="font-bold text-[#0a192f]">Đa dạng thiết bị</h4>
                <p className="text-sm text-gray-600">Từ máy in công nghiệp đến máy văn phòng phổ thông</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 bg-purple-50 rounded-lg">
              <div className="mr-3 text-purple-600 mt-1">✅</div>
              <div>
                <h4 className="font-bold text-[#0a192f]">AI thông minh</h4>
                <p className="text-sm text-gray-600">Phát hiện bất thường, cảnh báo rủi ro</p>
              </div>
            </div>
          </div>
          
          <p className="text-gray-700">
            Ứng dụng phục vụ đa dạng đối tượng: từ nhà sản xuất, doanh nghiệp chế tạo đến các đơn vị logistics, phân phối, dược phẩm, và cơ quan quản lý nhà nước.
          </p>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-3xl font-bold text-[#0a192f] mb-6 flex items-center">
          <Code className="h-8 w-8 mr-3" />
          API Integration Capabilities
        </h2>
        
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-gray-700 mb-4">
            Hệ thống QR Code ACF cung cấp đầy đủ API để tích hợp với các hệ thống hiện có như ERP, WMS, POS và các nền tảng thương mại điện tử.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-bold text-[#0a192f] mb-2">Các Endpoint Chính</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <span className="inline-block bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 mr-2 text-xs">POST</span>
                  <span className="font-mono">/api/v1/codes/generate</span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block bg-green-100 text-green-800 rounded-full px-2 py-0.5 mr-2 text-xs">GET</span>
                  <span className="font-mono">/api/v1/codes/verify/:uid</span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block bg-purple-100 text-purple-800 rounded-full px-2 py-0.5 mr-2 text-xs">POST</span>
                  <span className="font-mono">/api/v1/print/batch</span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block bg-yellow-100 text-yellow-800 rounded-full px-2 py-0.5 mr-2 text-xs">GET</span>
                  <span className="font-mono">/api/v1/inventory/status</span>
                </li>
              </ul>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-bold text-[#0a192f] mb-2">Tích hợp hệ thống</h3>
              <ul className="space-y-2 text-sm">
                <li>ERP Systems (SAP, Oracle, Microsoft Dynamics)</li>
                <li>WMS (Warehouse Management Systems)</li>
                <li>E-commerce platforms (Shopee, Lazada, Tiki)</li>
                <li>POS systems (KiotViet, Sapo, Haravan)</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="font-bold text-[#0a192f] mb-2">Ví dụ gọi API:</h4>
            <pre className="bg-gray-800 text-gray-100 p-4 rounded text-xs overflow-x-auto">
              {`// Tạo mã QR cho sản phẩm
const response = await fetch('https://api.ivs-acf.vn/v1/api/v1/codes/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY',
    'X-Enterprise-ID': 'YOUR_ENTERPRISE_ID'
  },
  body: JSON.stringify({
    count: 100,
    productInfo: {
      productId: "PROD_12345",
      productName: "Tên sản phẩm",
      batchNumber: "BATCH_202605"
    }
  })
});`}
            </pre>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-3xl font-bold text-[#0a192f] mb-6 flex items-center">
          <BarChart3 className="h-8 w-8 mr-3" />
          Tính Năng Kỹ Thuật Nổi Bật
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-bold text-[#0a192f] mb-4">Tích Hợp In Ấn Đa Giao Thức</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="bg-blue-100 text-blue-800 rounded-full p-1 mr-3 mt-1">✓</div>
                <div>
                  <p className="font-medium">Hỗ trợ ngôn ngữ in chuyên dụng:</p>
                  <ul className="list-disc pl-5 mt-1 text-sm text-gray-600">
                    <li>ZPL II (Zebra), TSPL (TSC) - dành cho thiết bị công nghiệp</li>
                    <li>ESC/POS (Epson, Xprinter) - cho thiết bị POS và in nhiệt</li>
                    <li>CPCL, EPL - hỗ trợ thiết bị di động và legacy</li>
                    <li>PCL/PostScript - cho máy in văn phòng (HP, Canon, Brother)</li>
                  </ul>
                </div>
              </li>
              
              <li className="flex items-start">
                <div className="bg-blue-100 text-blue-800 rounded-full p-1 mr-3 mt-1">✓</div>
                <div>
                  <p className="font-medium">Kết nối đa dạng:</p>
                  <ul className="list-disc pl-5 mt-1 text-sm text-gray-600">
                    <li>USB (plug-and-play), mạng LAN/Wi-Fi/Bluetooth</li>
                    <li>WebUSB API - không cần driver riêng</li>
                    <li>Tương thích với hầu hết trình duyệt Chromium</li>
                  </ul>
                </div>
              </li>
            </ul>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-bold text-[#0a192f] mb-4">Cơ Chế Bảo Mật ACF</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="bg-green-100 text-green-800 rounded-full p-1 mr-3 mt-1">✓</div>
                <div>
                  <p className="font-medium">UID 128-bit duy nhất:</p>
                  <p className="text-sm text-gray-600 mt-1">Kết hợp: timestamp (ms), enterprise hash, random serial và product metadata</p>
                </div>
              </li>
              
              <li className="flex items-start">
                <div className="bg-green-100 text-green-800 rounded-full p-1 mr-3 mt-1">✓</div>
                <div>
                  <p className="font-medium">One-Time Token:</p>
                  <p className="text-sm text-gray-600 mt-1">Token chỉ sử dụng 1 lần trong 5 phút, ghi nhận thiết bị, vị trí, IP</p>
                </div>
              </li>
              
              <li className="flex items-start">
                <div className="bg-green-100 text-green-800 rounded-full p-1 mr-3 mt-1">✓</div>
                <div>
                  <p className="font-medium">Mã hóa đầu-cuối:</p>
                  <p className="text-sm text-gray-600 mt-1">AES-256, TLS 1.3, HTTPS + JWT</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-3xl font-bold text-[#0a192f] mb-6 flex items-center">
          <Award className="h-8 w-8 mr-3" />
          Hiệu Quả Mang Lại
        </h2>
        
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead>
              <tr className="bg-gray-50">
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700 border-b">Chỉ Số</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700 border-b">Giá Trị</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700 border-b">Phương Pháp Đo</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Tốc độ sinh mã</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">10,000 mã/giây</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Load testing</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Độ chính xác</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">99.999%</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Statistical sampling</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Thời gian xác minh</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">{'< 500ms'}</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Real-user monitoring</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Tỷ lệ mã giả bị từ chối</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">{'> 99.9%'}</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Penetration testing</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">Uptime hệ thống</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">99.95%</td>
                <td className="py-3 px-4 text-sm text-gray-600 border-b">SLA monitoring</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
          <h3 className="text-xl font-bold text-[#0a192f] mb-3">Tiết kiệm chi phí hàng năm (cho SME doanh thu 10 tỷ/năm)</h3>
          <ul className="space-y-2">
            <li className="flex justify-between border-b pb-2">
              <span>Giảm nhân sự kiểm tra:</span>
              <span className="font-bold text-green-600">32 triệu đồng/tháng</span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <span>Giảm xử lý khiếu nại:</span>
              <span className="font-bold text-green-600">8 triệu đồng/tháng</span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <span>Giảm hàng giả thu hồi:</span>
              <span className="font-bold text-green-600">90 triệu đồng/năm</span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <span>Giảm mất doanh thu:</span>
              <span className="font-bold text-green-600">450 triệu đồng/năm</span>
            </li>
            <li className="flex justify-between pt-2 font-bold text-lg">
              <span>Tổng tiết kiệm:</span>
              <span className="text-green-600">~580 triệu đồng/năm</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Cam Kết Từ IVS</h2>
          <p className="text-indigo-100 mb-6">
            Chúng tôi cam kết mang đến giải pháp chất lượng cao với hỗ trợ chuyên nghiệp và hiệu quả đo lường được
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-white/10 p-4 rounded-lg">
              <Settings className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-bold">Chất lượng</h3>
              <p className="text-sm text-indigo-200">Uptime 99.95%, response {'< 500ms'}</p>
            </div>
            
            <div className="bg-white/10 p-4 rounded-lg">
              <ShieldCheck className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-bold">Bảo mật</h3>
              <p className="text-sm text-indigo-200">ISO 27001, kiểm thử định kỳ</p>
            </div>
            
            <div className="bg-white/10 p-4 rounded-lg">
              <Users className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-bold">Hỗ trợ</h3>
              <p className="text-sm text-indigo-200">24/7, SLA rõ ràng</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center text-gray-600 text-sm">
        <p>IVS (Integrate Vision Synergy) - CÔNG TY CP DỊCH VỤ THƯƠNG MẠI INTEGRATE VISION SYNERGY</p>
        <p className="mt-1">WEBSITE: ivsacademy.edu.vn | © 2024 | IVS JSC | Bản quyền số: 6207/2024/QTG</p>
        <p className="mt-2">🌐 Verified Enterprise D.U.N.S: 64-643-4880</p>
      </div>
    </div>
  );
};

export default About;