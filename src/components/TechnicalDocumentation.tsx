import React from 'react';

const TechnicalDocumentation = () => {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-[#0a192f] mb-6">Hệ Thống IVS QR Guard - Công nghệ Kỹ Thuật Chống Hàng Giả</h1>
      
      <div className="prose max-w-none">
        <h2 className="text-2xl font-semibold text-[#0a192f]">GIẢI PHÁP CHỐNG HÀNG GIẢ: ỨNG DỤNG CÔNG NGHỆ QR CODE ACF BY IVS</h2>
        
        <p><strong>Phiên bản:</strong> 1.0</p>
        <p><strong>Ngày:</strong> Tháng 5/2026</p>
        <p><strong>Phát triển bởi:</strong> IVS (Integrate Vision Synergy)</p>
        
        <h3 className="text-xl font-medium text-[#0a192f] mt-8">1. GIỚI THIỆU TỔNG QUAN</h3>
        <p>QR Code ACF by IVS không đơn thuần là công cụ tạo mã QR – đây là hệ sinh thái xác thực – truy xuất nguồn gốc toàn diện, được thiết kế chuyên biệt cho bài toán chống hàng giả với các tính năng:</p>
        <ul>
          <li>Bảo mật đa lớp – Không thể sao chép, giả mạo</li>
          <li>Tuân thủ pháp lý – Tích hợp sẵn Nghị định 98/2020/NĐ-CP</li>
          <li>Đa dạng thiết bị – Từ máy in công nghiệp đến máy văn phòng phổ thông</li>
          <li>AI thông minh – Phát hiện bất thường, cảnh báo rủi ro</li>
          <li>Trải nghiệm tối ưu – 1 lần quét, đa tiện ích</li>
        </ul>
        
        <h3 className="text-xl font-medium text-[#0a192f] mt-8">2. CƠ CHẾ BẢO MẬT</h3>
        <p>Hệ thống sử dụng nhiều lớp bảo mật để đảm bảo tính toàn vẹn và xác thực của mã QR:</p>
        <ul>
          <li>UID 128-bit duy nhất được tạo từ: EnterpriseID + Timestamp + RandomSeed + ProductCode</li>
          <li>Token xác minh một lần (One-Time Token) có thời hạn 5 phút, chỉ sử dụng 1 lần</li>
          <li>Mã hóa đầu-cuối (AES-256) với truyền tải qua TLS 1.3</li>
          <li>Tích hợp chữ ký số và xác minh với cơ sở dữ liệu trung tâm</li>
        </ul>
        
        <h3 className="text-xl font-medium text-[#0a192f] mt-8">3. CÁCH GỌI API QR CODE ACF BY IVS</h3>
        <p>Hướng dẫn chi tiết để tích hợp và sử dụng API của hệ thống QR Code ACF:</p>
        
        <h4 className="text-lg font-medium text-[#0a192f] mt-6">3.1. Cấu hình xác thực</h4>
        <p>Trước khi gọi API, bạn cần có:</p>
        <ul>
          <li>API Key được cấp bởi IVS</li>
          <li>Enterprise ID (ID doanh nghiệp)</li>
          <li>Endpoint của hệ thống: <code>https://api.ivs-acf.vn/v1</code></li>
        </ul>
        
        <h4 className="text-lg font-medium text-[#0a192f] mt-6">3.2. Headers yêu cầu</h4>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`Content-Type: application/json
Authorization: Bearer YOUR_API_KEY
X-Enterprise-ID: YOUR_ENTERPRISE_ID`}
        </pre>
        
        <h4 className="text-lg font-medium text-[#0a192f] mt-6">3.3. Các endpoint chính</h4>
        
        <h5 className="text-md font-medium text-[#0a192f] mt-4">3.3.1. Sinh mã QR mới</h5>
        <p><strong>Method:</strong> POST</p>
        <p><strong>Endpoint:</strong> <code>/api/v1/codes/generate</code></p>
        <p><strong>Mô tả:</strong> Tạo mới một hoặc nhiều mã QR cho sản phẩm</p>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`// Request
{
  "count": 100,
  "productInfo": {
    "productId": "PROD_12345",
    "productName": "Tên sản phẩm",
    "batchNumber": "BATCH_202605",
    "manufactureDate": "2026-05-19",
    "expiryDate": "2027-05-19",
    "category": "electronics|pharma|food|cosmetics"
  },
  "metadata": {
    "customField1": "value1",
    "customField2": "value2"
  }
}

// Response
{
  "success": true,
  "data": {
    "generatedCodes": [
      {
        "uid": "unique_identifier_1",
        "qrUrl": "https://verify.ivs-acf.vn/check?id=unique_identifier_1",
        "createdAt": "2026-05-19T19:33:29.000Z"
      },
      // ... more codes
    ],
    "batchId": "BATCH_20260519001"
  }
}`}
        </pre>
        
        <h5 className="text-md font-medium text-[#0a192f] mt-4">3.3.2. Xác minh mã QR</h5>
        <p><strong>Method:</strong> GET</p>
        <p><strong>Endpoint:</strong> <code>/api/v1/codes/verify/{'{uid}'}</code></p>
        <p><strong>Mô tả:</strong> Xác minh tính hợp lệ của mã QR và lấy thông tin sản phẩm</p>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`// Response
{
  "success": true,
  "data": {
    "isValid": true,
    "productInfo": {
      "productName": "Tên sản phẩm",
      "manufacturer": "Tên nhà sản xuất",
      "batchNumber": "BATCH_202605",
      "manufactureDate": "2026-05-19",
      "expiryDate": "2027-05-19"
    },
    "verificationHistory": [
      {
        "timestamp": "2026-05-19T19:33:29.000Z",
        "location": {
          "lat": 10.762622,
          "lng": 106.660172
        },
        "ipAddress": "123.456.789.012",
        "deviceInfo": "Mozilla/5.0...",
        "verifiedBy": "customer|partner|agent"
      }
    ],
    "verificationCount": 1,
    "firstVerifiedAt": "2026-05-19T19:33:29.000Z"
  }
}`}
        </pre>
        
        <h5 className="text-md font-medium text-[#0a192f] mt-4">3.3.3. In mã QR hàng loạt</h5>
        <p><strong>Method:</strong> POST</p>
        <p><strong>Endpoint:</strong> <code>/api/v1/print/batch</code></p>
        <p><strong>Mô tả:</strong> Gửi lệnh in mã QR đến máy in được kết nối</p>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`// Request
{
  "printerId": "PRINTER_123",
  "codes": ["uid1", "uid2", "uid3", ...],
  "template": "label_template_1",
  "copiesPerCode": 1
}

// Response
{
  "success": true,
  "data": {
    "jobId": "PRINT_JOB_123",
    "status": "queued|processing|completed",
    "estimatedCompletion": "2026-05-19T19:40:00.000Z"
  }
}`}
        </pre>
        
        <h5 className="text-md font-medium text-[#0a192f] mt-4">3.3.4. Lấy trạng thái kho mã</h5>
        <p><strong>Method:</strong> GET</p>
        <p><strong>Endpoint:</strong> <code>/api/v1/inventory/status</code></p>
        <p><strong>Mô tả:</strong> Kiểm tra tình trạng kho mã QR của doanh nghiệp</p>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`// Response
{
  "success": true,
  "data": {
    "totalCodes": 10000,
    "usedCodes": 7500,
    "remainingCodes": 2500,
    "reservedForPrintJobs": 500,
    "availableForUse": 2000,
    "lowStockAlert": false
  }
}`}
        </pre>
        
        <h5 className="text-md font-medium text-[#0a192f] mt-4">3.3.5. Nhận webhook sự kiện quét</h5>
        <p><strong>Method:</strong> POST (do hệ thống gọi đến endpoint của bạn)</p>
        <p><strong>Endpoint:</strong> <code>WEBHOOK_ENDPOINT_YOU_PROVIDE</code></p>
        <p><strong>Mô tả:</strong> Hệ thống sẽ gửi thông tin mỗi khi mã QR được quét</p>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`// Payload
{
  "eventType": "qr_scanned",
  "uid": "unique_identifier_1",
  "timestamp": "2026-05-19T19:33:29.000Z",
  "location": {
    "lat": 10.762622,
    "lng": 106.660172
  },
  "deviceInfo": "Mozilla/5.0...",
  "ipAddress": "123.456.789.012",
  "scannedBy": "customer|logistics_agent|retailer"
}`}
        </pre>
        
        <h4 className="text-lg font-medium text-[#0a192f] mt-6">3.4. Ví dụ tích hợp</h4>
        <p>Dưới đây là ví dụ tích hợp API với JavaScript:</p>
        <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto">
          {`// Cấu hình axios hoặc fetch client
const API_BASE_URL = 'https://api.ivs-acf.vn/v1';
const API_KEY = 'your_api_key_here';
const ENTERPRISE_ID = 'your_enterprise_id';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': \`Bearer \${API_KEY}\`,
    'X-Enterprise-ID': ENTERPRISE_ID
  }
});

// Hàm tạo mã QR
async function generateQRCode(productId, quantity = 1) {
  try {
    const response = await apiClient.post('/api/v1/codes/generate', {
      count: quantity,
      productInfo: {
        productId: productId,
        productName: "Tên sản phẩm",
        batchNumber: \`BATCH_\${new Date().toISOString().slice(0, 10)}\`,
        manufactureDate: new Date().toISOString().split('T')[0],
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Lỗi khi tạo mã QR:', error);
    throw error;
  }
}

// Hàm xác minh mã QR
async function verifyQRCode(uid) {
  try {
    const response = await apiClient.get(\`/api/v1/codes/verify/\${uid}\`);
    return response.data;
  } catch (error) {
    console.error('Lỗi khi xác minh mã QR:', error);
    throw error;
  }
}

// Hàm lấy trạng thái kho
async function getInventoryStatus() {
  try {
    const response = await apiClient.get('/api/v1/inventory/status');
    return response.data;
  } catch (error) {
    console.error('Lỗi khi lấy trạng thái kho:', error);
    throw error;
  }
}

// Sử dụng
generateQRCode('PRODUCT_123', 100)
  .then(result => {
    console.log('Mã QR đã tạo:', result.data.generatedCodes);
    return getInventoryStatus();
  })
  .then(inventory => {
    console.log('Tình trạng kho:', inventory.data);
  })
  .catch(err => {
    console.error('Có lỗi xảy ra:', err);
  });`}
        </pre>
        
        <h4 className="text-lg font-medium text-[#0a192f] mt-6">3.5. Xử lý lỗi</h4>
        <p>Các mã lỗi trả về từ API:</p>
        <ul>
          <li><code>200</code>: Thành công</li>
          <li><code>400</code>: Bad Request - Dữ liệu gửi lên không hợp lệ</li>
          <li><code>401</code>: Unauthorized - API Key không hợp lệ</li>
          <li><code>403</code>: Forbidden - Không có quyền truy cập</li>
          <li><code>404</code>: Not Found - Tài nguyên không tồn tại</li>
          <li><code>429</code>: Too Many Requests - Vượt quá giới hạn gọi API</li>
          <li><code>500</code>: Internal Server Error - Lỗi máy chủ</li>
        </ul>
        
        <h3 className="text-xl font-medium text-[#0a192f] mt-8">4. TÍCH HỢP VỚI HỆ THỐNG</h3>
        <p>QR Code ACF hỗ trợ tích hợp với các hệ thống phổ biến:</p>
        <ul>
          <li>ERP Systems (SAP, Oracle, Microsoft Dynamics)</li>
          <li>WMS (Warehouse Management Systems)</li>
          <li>E-commerce platforms (Shopee, Lazada, Tiki, Sendo)</li>
          <li>POS systems (KiotViet, Sapo, Haravan)</li>
        </ul>
        
        <h3 className="text-xl font-medium text-[#0a192f] mt-8">5. KẾT LUẬN</h3>
        <p>IVS QR Guard là giải pháp toàn diện để chống hàng giả với cơ chế bảo mật đa lớp, tuân thủ pháp lý và trải nghiệm người dùng tối ưu. Việc tích hợp API giúp doanh nghiệp dễ dàng tích hợp vào hệ thống hiện có và tận dụng các tính năng mạnh mẽ của nền tảng.</p>
      </div>
      
      <div className="mt-12 text-center text-gray-600 text-sm">
        <p>IVS (Integrate Vision Synergy) - CÔNG TY CP DỊCH VỤ THƯƠNG MẠI INTEGRATE VISION SYNERGY</p>
        <p className="mt-1">WEBSITE: ivsacademy.edu.vn | © 2024 | IVS JSC | Bản quyền số: 6207/2024/QTG</p>
        <p className="mt-2">🌐 Verified Enterprise D.U.N.S: 64-643-4880</p>
      </div>
    </div>
  );
};

export default TechnicalDocumentation;