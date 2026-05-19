import React, { useState } from 'react';
import { Printer, Settings, CheckCircle2, ChevronDown, Usb, Wifi as WifiIcon, Cpu, Check, PackagePlus, Info } from 'lucide-react';

const supportedPrinters = [
  { id: 'xp350b', name: 'Xprinter XP-350B', type: 'In nhiệt trực tiếp', price: '2.5-3.5 triệu', recommended: true },
  { id: 'g500', name: 'Godex G500', type: 'In nhiệt / Truyền nhiệt', price: '3-4 triệu', recommended: true },
  { id: 'te200', name: 'TSC TE200', type: 'In công nghiệp nhẹ', price: '4-5 triệu', recommended: false },
  { id: 'ql800', name: 'Brother QL-800', type: 'In cuộn nhỏ gọn', price: '2-3 triệu', recommended: false },
];

export default function PrinterSettings() {
  const [selectedPrinter, setSelectedPrinter] = useState('g500');
  const [connectionType, setConnectionType] = useState('usb');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'setup' | 'instructions'>('setup');

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const handleTest = () => {
    setTestSuccess(true);
    setTimeout(() => setTestSuccess(false), 3000);
  };

  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto font-sans pb-24">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-[#0a192f] uppercase tracking-wide">Cấu Hình Máy In Tem Nhãn</h1>
          <p className="text-gray-500 mt-1 font-medium text-sm">Kết nối phần mềm với thiết bị in để xuất tem ACF tự động</p>
        </div>
        
        <div className="flex space-x-1">
          <button 
            onClick={() => setActiveTab('setup')}
            className={`px-4 py-2 text-sm font-bold rounded-l-lg ${
              activeTab === 'setup' 
                ? 'bg-[#da251d] text-white' 
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            Cài đặt
          </button>
          <button 
            onClick={() => setActiveTab('instructions')}
            className={`px-4 py-2 text-sm font-bold rounded-r-lg ${
              activeTab === 'instructions' 
                ? 'bg-[#da251d] text-white' 
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            Hướng dẫn
          </button>
        </div>
      </div>

      {activeTab === 'setup' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
             <div className="flex items-center space-x-3 text-[#0a192f] font-black uppercase text-sm tracking-wider mb-6">
                <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center border border-blue-200 text-base">1</span>
                <span>Lựa Chọn Model Máy In</span>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {supportedPrinters.map(printer => (
                  <div 
                    key={printer.id}
                    onClick={() => setSelectedPrinter(printer.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all relative ${
                      selectedPrinter === printer.id 
                      ? 'border-[#da251d] bg-red-50 ring-2 ring-red-100 shadow-md' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                     {selectedPrinter === printer.id && (
                        <div className="absolute top-4 right-4 text-[#da251d]">
                          <CheckCircle2 size={24} />
                        </div>
                     )}
                     <div className="flex items-start">
                       <div className={`p-3 rounded-xl mr-4 border transition-colors ${selectedPrinter === printer.id ? 'bg-[#da251d] text-white border-red-700' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                          <Printer size={24} />
                       </div>
                       <div>
                          <div className="flex items-center">
                            <h3 className={`font-black text-[15px] ${selectedPrinter === printer.id ? 'text-[#da251d]' : 'text-[#0a192f]'}`}>{printer.name}</h3>
                            {printer.recommended && <span className="ml-2 text-[9px] font-black uppercase tracking-widest bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full border border-yellow-200">Khuyên dùng</span>}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 mt-1">{printer.type}</p>
                          <p className="text-[11px] font-bold text-slate-400 mt-1 border border-slate-200 rounded px-1.5 py-0.5 inline-block bg-white/50">Giá tham khảo: {printer.price}</p>
                       </div>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="p-6 border-b border-slate-100 bg-white">
             <div className="flex items-center space-x-3 text-[#0a192f] font-black uppercase text-sm tracking-wider mb-6">
                <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center border border-blue-200 text-base">2</span>
                <span>Giao Thức Kết Nối</span>
             </div>

             <div className="flex space-x-6">
                <label className="flex items-center cursor-pointer group">
                   <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${connectionType === 'usb' ? 'border-[#da251d]' : 'border-slate-300 group-hover:border-slate-400'}`}>
                      {connectionType === 'usb' && <div className="w-2.5 h-2.5 bg-[#da251d] rounded-full"></div>}
                   </div>
                   <Usb size={20} className={`mr-2 transition-colors ${connectionType === 'usb' ? 'text-[#da251d]' : 'text-slate-400 group-hover:text-slate-500'}`} />
                   <span className={`font-bold text-[14px] transition-colors ${connectionType === 'usb' ? 'text-[#da251d]' : 'text-slate-600 group-hover:text-slate-800'}`}>Kết Nối USB (Cắm trực tiếp)</span>
                </label>

                <label className="flex items-center cursor-pointer group">
                   <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${connectionType === 'lan' ? 'border-[#da251d]' : 'border-slate-300 group-hover:border-slate-400'}`}>
                      {connectionType === 'lan' && <div className="w-2.5 h-2.5 bg-[#da251d] rounded-full"></div>}
                   </div>
                   <WifiIcon size={20} className={`mr-2 transition-colors ${connectionType === 'lan' ? 'text-[#da251d]' : 'text-slate-400 group-hover:text-slate-500'}`} />
                   <span className={`font-bold text-[14px] transition-colors ${connectionType === 'lan' ? 'text-[#da251d]' : 'text-slate-600 group-hover:text-slate-800'}`}>Mạng LAN / Wifi IP</span>
                </label>
             </div>

             {connectionType === 'lan' && (
               <div className="mt-4 pt-4 border-t border-slate-100 pl-8 animate-in fade-in slide-in-from-top-2 duration-300">
                 <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Nhập Địa Chỉ IP Máy In</label>
                 <input type="text" placeholder="Ví dụ: 192.168.1.100" className="w-64 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#da251d] transition-all" />
               </div>
             )}
          </div>

          <div className="p-6 bg-slate-50/80 flex items-center justify-between">
             <div className="flex items-center text-emerald-700 bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-100">
                <Cpu size={20} className="mr-3 text-emerald-500" />
                <div>
                  <p className="text-[12px] font-black uppercase tracking-wider leading-tight">Driver ACF SmartPrint</p>
                  <p className="text-[11px] font-medium mt-0.5">Hệ thống hỗ trợ in ấn tốc độ cao, không cần cài driver của hãng.</p>
                </div>
             </div>
             
             <div className="flex items-center space-x-3">
                {testSuccess && <span className="text-xs font-bold text-slate-500 animate-in fade-in duration-300">Đã gửi lệnh in test thẻ sensor!</span>}
                <button onClick={handleTest} className="px-5 py-2.5 border border-slate-300 bg-white text-slate-700 font-bold text-[13px] rounded-xl hover:bg-slate-50 transition uppercase tracking-wide shadow-sm active:scale-95">
                  In Test Sensor
                </button>
                
                <button 
                  onClick={handleSave} 
                  disabled={isSaving}
                  className="relative px-6 py-2.5 bg-[#0a192f] text-white font-bold text-[13px] rounded-xl shadow-lg shadow-blue-900/20 hover:bg-[#112240] transition uppercase tracking-widest min-w-[140px] flex justify-center items-center active:scale-95 disabled:opacity-80 disabled:cursor-wait"
                >
                  {isSaving ? (
                    <span className="flex items-center"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div> Đang Lưu...</span>
                  ) : saveSuccess ? (
                    <span className="flex items-center text-green-400"><Check size={16} className="mr-1" /> Đã Lưu</span>
                  ) : (
                    "Lưu Cấu Hình"
                  )}
                </button>
              </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center space-x-3 text-[#0a192f] font-black uppercase text-sm tracking-wider mb-6">
              <Info size={20} className="text-blue-600" />
              <span>Hướng Dẫn Kết Nối Máy In</span>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-[#0a192f] mb-3">1. Cách tích hợp vào ứng dụng để in tem QR</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Phương thức</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ưu điểm</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Phù hợp</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">Dùng lệnh máy in (ZPL / TSPL / ESC-POS)</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Nhanh, nhẹ, không cần gửi ảnh, máy tự render QR</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Android/iOS/Web/Desktop</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">Dùng SDK chính hãng</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Hỗ trợ sẵn kết nối Bluetooth/USB/WiFi, template, font</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Mobile/Desktop</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">In ảnh PNG/SVG</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Dễ implement, không phụ thuộc ngôn ngữ lệnh</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Web app, hệ thống đa nền tảng</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">In qua Driver OS</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Ổn định, hỗ trợ cắt tem, căn lề</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Desktop, quán cafe, siêu thị</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div>
                <h3 className="font-bold text-lg text-[#0a192f] mb-3">2. Thông số kỹ thuật máy in tem cần quan tâm</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Thông số</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Giá trị phổ biến</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ảnh hưởng đến in QR</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">Độ phân giải (DPI)</td>
                        <td className="px-6 py-4 text-sm text-gray-700">203 DPI (chuẩn), 300 DPI (tem nhỏ/chữ li ti), 600 DPI (linh kiện điện tử)</td>
                        <td className="px-6 py-4 text-sm text-gray-700">QR ≥203 DPI là đủ. 300 DPI giúp QR quét ổn định trên tem &lt;2x2cm</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">Khổ in tối đa</td>
                        <td className="px-6 py-4 text-sm text-gray-700">2" (58mm), 3" (80mm), 4" (104mm)</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Tem QR phổ thông: 30x20mm, 50x30mm, 100x150mm. Chọn máy khổ ≥ kích thước tem</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">Kết nối</td>
                        <td className="px-6 py-4 text-sm text-gray-700">USB, Bluetooth, WiFi, Ethernet, RS232</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Mobile → BT/WiFi; Desktop/Web → USB/Network; Server → Ethernet</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#0a192f]">Công nghệ in</td>
                        <td className="px-6 py-4 text-sm text-gray-700">Truyền nhiệt trực tiếp / Truyền nhiệt gián tiếp (Thermal Transfer + Ribbon)</td>
                        <td className="px-6 py-4 text-sm text-gray-700">QR cần lưu &gt;6 tháng hoặc chống nước/xước → dùng Thermal Transfer</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div>
                <h3 className="font-bold text-lg text-[#0a192f] mb-3">3. Quy trình tích hợp đề xuất (cho developer)</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                  <li>Chọn máy in → tải SDK/Manual lệnh (thường có mục `QR Code Command`)</li>
                  <li>Thiết kế template tem → xác định tọa độ QR, text, logo</li>
                  <li>App tạo data → ghép vào template lệnh → gửi qua kết nối (BT/USB/WiFi)</li>
                  <li>Máy in nhận lệnh → tự render QR + text → cắt tem → sẵn sàng tem tiếp</li>
                  <li>Logging → ghi nhận serial đã in, trạng thái máy, lỗi giấy/mực</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}