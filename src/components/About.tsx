import React from 'react';
import { BookOpen, ShieldCheck, FileText, Users, Settings, BarChart3, Globe, Award, Zap, Activity, Code } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8">
        QR Code ACF by IVS
      </h1>
      
      <div className="prose prose-lg">
        <h2>Mục tiêu hệ thống</h2>
        <p>
          Hệ thống Tem QR Độc Bản IVS giúp xác thực nguồn gốc sản phẩm, chống hàng giả 
          cho doanh nghiệp sản xuất và thương mại điện tử. Mỗi mã QR được tạo ra đều chứa 
          thông tin duy nhất, kết nối trực tiếp với hệ thống acfmart.vn qua API chuẩn.
        </p>
        
        <h2>Thông tin liên hệ</h2>
        <p>
          Website: <a href="https://ivsacademy.edu.vn" target="_blank">ivsacademy.edu.vn</a><br/>
          Email hỗ trợ: <a href="mailto:support@ivsacademy.edu.vn">support@ivsacademy.edu.vn</a><br/>
          Truy cập hệ thống: <a href="https://qr-ivs.web.app" target="_blank">qr-ivs.web.app</a>
        </p>
        
        <h2>Thông tin bản quyền</h2>
        <p>
          © 2024 | IVS JSC
          <br/>
          CÔNG TY CP DỊCH VỤ THƯƠNG MẠI INTEGRATE VISION SYNERGY
          <br/>
          D.U.N.S số: 64-643-4880 | Đăng ký bản quyền: 6207/2024/QTG
        </p>
      </div>
    </div>
  );
};

export default About;