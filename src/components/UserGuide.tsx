import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, FileText, Smartphone, Package, Printer, ShieldCheck, Users, Settings, Building2, PhoneCall } from 'lucide-react';

const guideSections = [
  {
    id: 'overview',
    title: 'Giới thiệu hệ thống',
    icon: <BookOpen size={18} />,
    content: [
      'Hệ thống IVS QR Guard là giải pháp chống hàng giả dựa trên công nghệ mã QR.',
      'Mỗi mã QR chứa thông tin xác thực độc nhất không thể sao chép.',
      'Người tiêu dùng có thể quét mã để xác minh tính xác thực của sản phẩm.'
    ]
  },
  {
    id: 'issuing',
    title: 'Phát hành tem QR',
    icon: <FileText size={18} />,
    content: [
      'Đăng nhập vào tài khoản doanh nghiệp của bạn.',
      'Chọn "Phát hành tem ACF" từ menu bên trái.',
      'Nhập thông tin sản phẩm và số lượng tem cần tạo.',
      'Tải xuống tệp PDF chứa các mã QR để in.'
    ]
  },
  {
    id: 'verification',
    title: 'Xác minh sản phẩm',
    icon: <Smartphone size={18} />,
    content: [
      'Mở ứng dụng quét QR hoặc camera điện thoại.',
      'Quét mã QR trên sản phẩm.',
      'So sánh thông tin hiển thị với thông tin trên bao bì.',
      'Liên hệ tổng đài nếu nghi ngờ hàng giả.'
    ]
  },
  {
    id: 'printing',
    title: 'In tem nhãn',
    icon: <Printer size={18} />,
    content: [
      'Tích hợp với máy in chuyên dụng để in tem trực tiếp.',
      'Đảm bảo chất lượng in cao để dễ quét mã.',
      'Kiểm tra định kỳ chất lượng in và độ bám dính của tem.'
    ]
  },
  {
    id: 'enterprise',
    title: 'Quản lý doanh nghiệp',
    icon: <Building2 size={18} />,
    content: [
      'Quản lý thông tin doanh nghiệp và sản phẩm.',
      'Theo dõi số lượng tem đã phát hành.',
      'Xem báo cáo xác minh và nghi vấn hàng giả.'
    ]
  },
  {
    id: 'support',
    title: 'Hỗ trợ kỹ thuật',
    icon: <PhoneCall size={18} />,
    content: [
      'Tổng đài hỗ trợ: 1900 066 689',
      'Email hỗ trợ: support@acfguard.vn',
      'Giờ làm việc: Thứ 2 - Thứ 6, 8h00 - 17h30',
      'Website hỗ trợ: https://help.acfguard.vn'
    ]
  }
];

const UserGuide = () => {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8">
        Hệ Thống IVS QR Guard - Công nghệ Kỹ Thuật Chống Hàng Giả
      </h1>
      
      <div className="prose prose-lg">
        <h2>Giới thiệu</h2>
        <p>
          Hệ thống IVS QR Guard là giải pháp in nhãn mã QR độc bản cho sản phẩm, tích hợp 
          liền mạch với sàn thương mại điện tử acfmart.vn. Bạn có thể truy cập hệ thống tại:
          <br/>
          <a href="https://qr-ivs.web.app" target="_blank">https://qr-ivs.web.app</a>
        </p>
        
        <h2>Thông tin hỗ trợ</h2>
        <p>
          Nếu bạn cần hỗ trợ kỹ thuật, vui lòng liên hệ:
          <br/>
          Email: <a href="mailto:support@ivsacademy.edu.vn">support@ivsacademy.edu.vn</a>
        </p>
      </div>
    </div>
  );
};

export default UserGuide;
