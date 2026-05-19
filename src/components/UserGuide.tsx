import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, FileText, Smartphone, Package, Printer, ShieldCheck, Users, Settings, Building2, PhoneCall } from 'lucide-react';

const guideSections = [
  {
    id: 'overview',
    title: 'Giới thiệu hệ thống',
    icon: <BookOpen size={18} />,
    content: [
      'Hệ thống ACF Guard là giải pháp chống hàng giả dựa trên công nghệ mã QR.',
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

export default function UserGuide() {
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);

  const toggleSection = (id: string) => {
    if (expandedSections.includes(id)) {
      setExpandedSections(expandedSections.filter(sectionId => sectionId !== id));
    } else {
      setExpandedSections([...expandedSections, id]);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto font-sans">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0a192f] uppercase tracking-tight">Hướng Dẫn Sử Dụng</h1>
        <p className="text-slate-500 mt-2 text-sm sm:text-base">Tài liệu hướng dẫn chi tiết các tính năng của hệ thống ACF Guard</p>
      </div>

      <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {guideSections.map((section) => (
            <div key={section.id} className="border-b border-slate-100">
              <button
                className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50 transition-colors"
                onClick={() => toggleSection(section.id)}
              >
                <div className="flex items-center">
                  <div className="mr-3 sm:mr-4 p-2 bg-blue-50 text-blue-600 rounded-lg">
                    {section.icon}
                  </div>
                  <h3 className="font-bold text-slate-800 text-base sm:text-lg">{section.title}</h3>
                </div>
                <div className="text-slate-400 ml-2">
                  {expandedSections.includes(section.id) ? 
                    <ChevronDown size={20} /> : 
                    <ChevronRight size={20} />
                  }
                </div>
              </button>
              
              {expandedSections.includes(section.id) && (
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pl-14 sm:pl-16">
                  <ul className="space-y-2">
                    {section.content.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <div className="mr-2 mt-1 text-[#da251d]">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#da251d]"></div>
                        </div>
                        <p className="text-slate-600 text-sm sm:text-base">{item}</p>
                      </li>
                    ))}
                  </ul>
                  
                  {section.id === 'issuing' && (
                    <div className="mt-4 p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-100">
                      <h4 className="font-bold text-blue-800 text-sm sm:text-base flex items-center">
                        <ShieldCheck size={16} className="mr-2" /> Lưu ý quan trọng
                      </h4>
                      <p className="text-blue-700 text-xs sm:text-sm mt-2">
                        Mỗi mã QR chỉ được sử dụng cho một sản phẩm duy nhất. Việc sao chép hoặc tái sử dụng mã QR 
                        là hành vi vi phạm pháp luật và sẽ bị xử lý theo quy định của pháp luật hiện hành.
                      </p>
                    </div>
                  )}
                  
                  {section.id === 'verification' && (
                    <div className="mt-4 p-3 sm:p-4 bg-green-50 rounded-lg border border-green-100">
                      <h4 className="font-bold text-green-800 text-sm sm:text-base flex items-center">
                        <ShieldCheck size={16} className="mr-2" /> Mẹo nhận biết hàng thật
                      </h4>
                      <ul className="text-green-700 text-xs sm:text-sm mt-2 space-y-1">
                        <li>• Tem phải dính chắc chắn vào bao bì sản phẩm</li>
                        <li>• Mã QR phải hiển thị đầy đủ thông tin xác thực</li>
                        <li>• Kiểm tra logo và tên thương hiệu chính hãng</li>
                        <li>• Gọi tổng đài nếu phát hiện dấu hiệu bất thường</li>
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-6 sm:mt-8 bg-gradient-to-r from-[#0a192f] to-[#1e3a8a] rounded-xl sm:rounded-2xl p-5 sm:p-6 text-white">
        <div className="flex flex-col sm:flex-row items-center">
          <div className="flex-1 mb-4 sm:mb-0">
            <h3 className="font-black text-lg sm:text-xl uppercase tracking-wide">Cần hỗ trợ thêm?</h3>
            <p className="text-blue-200 mt-1 text-sm sm:text-base">
              Nếu bạn cần hỗ trợ kỹ thuật hoặc có câu hỏi chưa được giải đáp, vui lòng liên hệ tổng đài.
            </p>
          </div>
          <div className="flex items-center">
            <div className="bg-white/20 p-3 rounded-xl mr-4">
              <PhoneCall size={24} />
            </div>
            <div className="text-right">
              <p className="text-sm sm:text-base font-bold">Tổng đài hỗ trợ</p>
              <p className="text-xl sm:text-2xl font-black">1900 066 689</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}