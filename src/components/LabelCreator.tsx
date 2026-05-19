import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Settings, Play, Info, CheckCircle2, Loader2, Database, PackagePlus, LayoutGrid, Square, Scissors } from 'lucide-react';
import BatchQRGenerator from './BatchQRGenerator';

// Định nghĩa các khổ giấy phổ biến
const paperSizes = [
  { id: 'label', name: 'Tem Nhãn', width: 50, height: 30, unit: 'mm', layout: '1x1' },
  { id: 'card', name: 'Thẻ Nhỏ', width: 85, height: 54, unit: 'mm', layout: '2x1' },
  { id: 'business_card', name: 'Thẻ Visiting', width: 89, height: 51, unit: 'mm', layout: '2x1' },
  { id: 'a4', name: 'A4', width: 210, height: 297, unit: 'mm', layout: '4x6' },
  { id: 'a3', name: 'A3', width: 297, height: 420, unit: 'mm', layout: '6x8' },
  { id: 'letter', name: 'Letter', width: 216, height: 279, unit: 'mm', layout: '4x6' },
];

// Định nghĩa các tùy chọn bố trí
const layoutOptions = [
  { id: '1x1', name: '1 hàng x 1 cột', rows: 1, cols: 1 },
  { id: '2x2', name: '2 hàng x 2 cột', rows: 2, cols: 2 },
  { id: '3x3', name: '3 hàng x 3 cột', rows: 3, cols: 3 },
  { id: '4x6', name: '4 hàng x 6 cột', rows: 4, cols: 6 },
  { id: '6x8', name: '6 hàng x 8 cột', rows: 6, cols: 8 },
  { id: 'custom', name: 'Tùy chỉnh', rows: 0, cols: 0 },
];

export default function LabelCreator() {
  const [productName, setProductName] = useState('Sơn Nội Thất Cao Cấp HT-NANO');
  const [sku, setSku] = useState('HT-INT-2026');
  const [mfgDate, setMfgDate] = useState('11/05/2026');
  const [copies, setCopies] = useState(500);
  const [qrTemplate, setQrTemplate] = useState<'standard' | 'red_rounded' | 'circular'>('red_rounded');
  
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [printComplete, setPrintComplete] = useState(false);
  const [availableCodes, setAvailableCodes] = useState(45000);
  const [generatedUrls, setGeneratedUrls] = useState<string[]>([]);
  const [showUrlList, setShowUrlList] = useState(false);
  const [activeTab, setActiveTab] = useState<'design' | 'batch'>('design'); // New state for tabs
  
  // State cho tùy chọn in ấn
  const [selectedPaperSize, setSelectedPaperSize] = useState(paperSizes[0].id);
  const [selectedLayout, setSelectedLayout] = useState(layoutOptions[0].id);
  const [qrSize, setQrSize] = useState(30); // Kích thước QR code theo mm
  const [customRows, setCustomRows] = useState(4);
  const [customCols, setCustomCols] = useState(6);
  const [cutLines, setCutLines] = useState(true); // Có cắt lát hay không

  // SVG ACF logo cho QR Code giữa
  const acfLogoSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23da251d" stroke="white" stroke-width="5"/><text x="50" y="52" fill="white" font-family="sans-serif" font-weight="900" font-size="32" text-anchor="middle" dy=".3em">ACF</text></svg>`;

  const generateUrlsForPrinting = () => {
    if (copies > availableCodes) {
       alert("Số lượng tem yêu cầu vượt quá kho mã đã cấp phát hợp lệ!");
       return;
    }
    
    const urls: string[] = [];
    const startSerial = 45000 - availableCodes + 1;
    
    for (let i = 0; i < copies; i++) {
      const serial = String(startSerial + i).padStart(9, '0');
      const url = `https://trungtamacf.vn/verify?sku=${sku}&serial=${serial}`;
      urls.push(url);
    }
    
    setGeneratedUrls(urls);
    setShowUrlList(true);
  };

  const copyUrlsToClipboard = () => {
    const urlsText = generatedUrls.join('\n');
    navigator.clipboard.writeText(urlsText);
    alert(`Đã sao chép ${generatedUrls.length} URL vào clipboard!`);
  };

  const handlePrint = () => {
    if (copies > availableCodes) {
       alert("Số lượng tem yêu cầu vượt quá kho mã đã cấp phát hợp lệ!");
       return;
    }
    setIsPrinting(true);
    setPrintProgress(0);
    setPrintComplete(false);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPrinting) {
      interval = setInterval(() => {
        setPrintProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsPrinting(false);
            setPrintComplete(true);
            setAvailableCodes((av) => av - copies);
            setTimeout(() => setPrintComplete(false), 5000);
            return 100;
          }
           // Print speed simulation
          return prev + Math.floor(Math.random() * 15) + 5;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPrinting, copies]);

  // Lấy thông tin khổ giấy đã chọn
  const currentPaperSize = paperSizes.find(size => size.id === selectedPaperSize) || paperSizes[0];
  const currentLayout = layoutOptions.find(layout => layout.id === selectedLayout) || layoutOptions[0];
  
  // Tính toán số lượng tem tối đa có thể in trên trang
  const calculateMaxItemsPerPage = () => {
    const rows = selectedLayout === 'custom' ? customRows : currentLayout.rows;
    const cols = selectedLayout === 'custom' ? customCols : currentLayout.cols;
    return rows * cols;
  };
  
  // Tính toán số trang cần in
  const totalPages = Math.ceil(copies / calculateMaxItemsPerPage());

  return (
    <div className="h-full flex flex-col font-sans">
      <div className="w-full bg-white border-b border-slate-200 p-4 flex flex-col relative z-20 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg sm:text-xl font-black text-[#0a192f]">Thiết Kế & In Tem ACF</h2>
          <div className="flex space-x-1">
            <button 
              onClick={() => setActiveTab('design')}
              className={`px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs font-bold rounded-full ${
                activeTab === 'design' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              Thiết kế
            </button>
            <button 
              onClick={() => setActiveTab('batch')}
              className={`px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs font-bold rounded-full ${
                activeTab === 'batch' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              QR hàng loạt
            </button>
          </div>
        </div>
        <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Trình Sinh Tem Chuẩn Pháp Lý</p>
        
        {activeTab === 'design' && (
          <div className="space-y-4 overflow-y-auto pb-4">
            
            <div className="flex justify-between items-center bg-slate-100 p-2.5 sm:p-3 rounded-lg border border-slate-200">
               <div className="flex items-center">
                  <Database size={16} sm:size={18} className="text-blue-600 mr-2" />
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase text-slate-500">Kho Mã Hợp Lệ</span>
               </div>
               <span className="text-base sm:text-lg font-black text-blue-600 tracking-tight">{availableCodes.toLocaleString()}</span>
            </div>

            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 transition-all hover:bg-blue-50">
               <div className="flex items-start">
                 <Info className="text-blue-600 mt-0.5 mr-2 shrink-0" size={14} sm:size={16} />
                 <div className="text-[10px] sm:text-[11px] text-blue-900 font-medium leading-relaxed">
                   Hệ thống tự động nhúng các mã định danh QR duy nhất vào mỗi tem được in, trừ dần vào Kho Mã Hợp Lệ mà ACF đã cấp duyệt.
                 </div>
               </div>
            </div>

            <div className="space-y-3">
               <label className="block text-xs sm:text-sm font-bold text-[#0a192f]">Định dạng Tem Nhận Diện</label>
               <div className="grid grid-cols-1 gap-2">
                  <button onClick={() => setQrTemplate('red_rounded')} className={`flex items-center p-2.5 sm:p-3 rounded-lg sm:rounded-xl border-2 text-left transition-all ${qrTemplate === 'red_rounded' ? 'border-[#da251d] bg-red-50 ring-2 ring-red-100' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                     <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#da251d] rounded-lg mr-2 sm:mr-3 shrink-0 p-1 flex justify-center items-center shadow-inner"><div className="w-4 h-4 sm:w-5 sm:h-5 bg-white rounded-sm"></div></div>
                     <div>
                       <p className={`text-[11px] sm:text-[13px] font-bold ${qrTemplate === 'red_rounded' ? 'text-[#da251d]' : 'text-slate-700'}`}>Tem ACF Khuôn Khổ Chữ Nhật</p>
                       <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium leading-tight mt-0.5">Combo QR bảo mật + Hotline tổng đài</p>
                     </div>
                  </button>

                  <button onClick={() => setQrTemplate('circular')} className={`flex items-center p-2.5 sm:p-3 rounded-lg sm:rounded-xl border-2 text-left transition-all ${qrTemplate === 'circular' ? 'border-[#da251d] bg-red-50 ring-2 ring-red-100' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                     <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-[3px] border-[#da251d] border-dashed mr-2 sm:mr-3 shrink-0 flex items-center justify-center p-1"><div className="w-3 h-3 sm:w-4 sm:h-4 bg-slate-200 rounded-sm"></div></div>
                     <div>
                       <p className={`text-[11px] sm:text-[13px] font-bold ${qrTemplate === 'circular' ? 'text-[#da251d]' : 'text-slate-700'}`}>Tem Tròn Nhận Diện Seal</p>
                       <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium leading-tight mt-0.5">Dành cho nắp đậy, bao bì niêm phong</p>
                     </div>
                  </button>

                  <button onClick={() => setQrTemplate('standard')} className={`flex items-center p-2.5 sm:p-3 rounded-lg sm:rounded-xl border-2 text-left transition-all ${qrTemplate === 'standard' ? 'border-[#da251d] bg-red-50 ring-2 ring-red-100' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                     <div className="w-8 h-8 sm:w-10 sm:h-10 border border-slate-300 mr-2 sm:mr-3 shrink-0 bg-white p-[3px] rounded-lg"><div className="w-full h-full bg-slate-800 rounded-md"></div></div>
                     <div>
                       <p className={`text-[11px] sm:text-[13px] font-bold ${qrTemplate === 'standard' ? 'text-[#da251d]' : 'text-slate-700'}`}>Tem Vuông Cơ Bản</p>
                       <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium leading-tight mt-0.5">Mã QR vuông tối giản diện tích</p>
                     </div>
                  </button>
               </div>
            </div>

            <div className="h-px bg-slate-100 my-1.5" />

            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Thông Tin (Dòng 1)</label>
                <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs sm:text-sm font-bold text-[#0a192f] transition outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Mã SP</label>
                  <input type="text" value={sku} onChange={(e) => setSku(e.target.value)} className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs sm:text-sm font-bold text-[#0a192f] transition outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">NSX</label>
                  <input type="text" value={mfgDate} onChange={(e) => setMfgDate(e.target.value)} className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs sm:text-sm font-bold text-[#0a192f] transition outline-none" />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100 my-1.5" />

            {/* Tùy chọn in ấn */}
            <div className="space-y-3">
              <label className="block text-xs sm:text-sm font-bold text-[#0a192f]">Tùy Chọn In Ấn</label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Khổ Giấy</label>
                  <select 
                    value={selectedPaperSize} 
                    onChange={(e) => setSelectedPaperSize(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs font-bold text-[#0a192f] transition outline-none"
                  >
                    {paperSizes.map(size => (
                      <option key={size.id} value={size.id}>
                        {size.name} ({size.width}x{size.height}{size.unit})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Bố Trí</label>
                  <select 
                    value={selectedLayout} 
                    onChange={(e) => setSelectedLayout(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs font-bold text-[#0a192f] transition outline-none"
                  >
                    {layoutOptions.map(layout => (
                      <option key={layout.id} value={layout.id}>
                        {layout.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                {selectedLayout === 'custom' && (
                  <>
                    <div>
                      <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Số Hàng</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="20" 
                        value={customRows} 
                        onChange={(e) => setCustomRows(parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs font-bold text-[#0a192f] transition outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Số Cột</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="20" 
                        value={customCols} 
                        onChange={(e) => setCustomCols(parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] text-xs font-bold text-[#0a192f] transition outline-none"
                      />
                    </div>
                  </>
                )}
                
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Kích Thước QR (mm)</label>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    value={qrSize} 
                    onChange={(e) => setQrSize(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-center text-xs font-bold text-[#0a192f]">{qrSize}mm</div>
                </div>
                
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Tùy Chọn</label>
                  <div className="flex items-center space-x-2">
                    <label className="flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={cutLines}
                        onChange={() => setCutLines(!cutLines)}
                        className="form-checkbox h-4 w-4 text-blue-600 rounded"
                      />
                      <span className="ml-2 text-xs font-bold text-slate-700">Đường cắt</span>
                    </label>
                  </div>
                </div>
              </div>
              
              {/* Hiển thị thông tin về bố trí */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mt-2">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-slate-600">Số lượng tem mỗi trang: <span className="text-blue-600">{calculateMaxItemsPerPage()}</span></p>
                    <p className="text-xs font-bold text-slate-600">Số trang cần in: <span className="text-green-600">{totalPages}</span></p>
                  </div>
                  <div className="flex items-center">
                    <LayoutGrid className="text-slate-500 mr-1" size={16} />
                    <span className="text-xs font-bold text-slate-500">{currentLayout.rows}×{currentLayout.cols}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#0a192f] rounded-xl sm:rounded-2xl p-3 sm:p-4 text-white mt-3 relative overflow-hidden shadow-lg">
               <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-blue-500/20 rounded-full blur-[30px] pointer-events-none"></div>
              <h3 className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 sm:mb-3 border-b border-slate-700/50 pb-1.5 sm:pb-2 relative z-10">Thiết Lập Số Lượng In</h3>
              <div className="relative z-10 flex flex-col items-center">
                <div className="flex bg-[#081326] rounded-lg sm:rounded-xl p-1 sm:p-1.5 border border-slate-700 shadow-inner w-full">
                   <button onClick={() => setCopies(Math.max(1, copies - 50))} className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center font-black text-slate-400 hover:text-white transition rounded-lg hover:bg-slate-800 text-lg sm:text-xl">-</button>
                   <input type="number" value={copies} onChange={(e) => setCopies(parseInt(e.target.value) || 0)} className="w-full bg-transparent text-center font-black text-xl sm:text-3xl px-1 sm:px-2 focus:outline-none text-white appearance-none" />
                   <button onClick={() => setCopies(copies + 50)} className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center font-black text-slate-400 hover:text-white transition rounded-lg hover:bg-slate-800 text-lg sm:text-xl">+</button>
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 mt-2">1 cuộn chuẩn ≈ 500 tem</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-slate-200 space-y-3 bg-white z-30">
          {activeTab === 'design' && (
            <>
              {printComplete ? (
                 <div className="w-full flex items-center justify-center py-3 px-4 rounded-xl border border-green-200 bg-green-50 text-green-700 font-black text-[13px] sm:text-[14px] uppercase tracking-wider">
                   <CheckCircle2 className="mr-2" size={18} sm:size={20} /> HOÀN TẤT IN XUẤT {copies} TEM
                 </div>
              ) : isPrinting ? (
                 <div className="w-full relative py-3 px-4 rounded-xl bg-slate-100 overflow-hidden isolate">
                    <div className="absolute inset-y-0 left-0 bg-blue-500 z-0 transition-all duration-300 ease-out" style={{ width: `${printProgress}%` }}></div>
                    <div className="relative z-10 flex items-center justify-center font-black text-[#0a192f] text-[12px] sm:text-[13px] uppercase tracking-widest mix-blend-color-burn">
                      <Printer className="mr-2 animate-bounce" size={16} sm:size={18} /> Đang Gửi Lệnh Đến Máy In... {Math.min(100, printProgress)}%
                    </div>
                 </div>
              ) : (
                <div className="space-y-3">
                  <button onClick={generateUrlsForPrinting} className="w-full flex items-center justify-center py-2.5 sm:py-3 px-4 rounded-xl shadow-lg shadow-blue-900/20 text-white bg-blue-600 hover:bg-blue-700 font-black text-[12px] sm:text-[13px] transition-transform active:scale-95 uppercase tracking-wider">
                    <Database className="mr-2" size={16} sm:size={18} /> TẠO URL CHO MÁY IN
                  </button>
                  <button onClick={handlePrint} className="w-full flex items-center justify-center py-2.5 sm:py-3 px-4 rounded-xl shadow-lg shadow-red-900/20 text-white bg-[#da251d] hover:bg-[#b91c1c] font-black text-[12px] sm:text-[13px] transition-transform active:scale-95 uppercase tracking-wider">
                    <Printer className="mr-2" size={16} sm:size={18} /> IN TRỰC TIẾP TỪ HỆ THỐNG
                  </button>
                </div>
              )}
            </>
          )}
          
          {activeTab === 'batch' && (
            <div className="space-y-3">
              <div className="text-center py-2">
                <h3 className="font-bold text-[#0a192f]">Tính năng QR hàng loạt</h3>
                <p className="text-xs text-slate-600">Tạo nhiều mã QR với serial khác nhau</p>
              </div>
              <button className="w-full flex items-center justify-center py-2.5 sm:py-3 px-4 rounded-xl shadow-lg shadow-blue-900/20 text-white bg-blue-600 hover:bg-blue-700 font-black text-[12px] sm:text-[13px] transition-transform active:scale-95 uppercase tracking-wider">
                <PackagePlus className="mr-2" size={16} sm:size={18} /> Quản lý QR hàng loạt
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Vùng Render Canvas */}
      <div className="flex-1 bg-slate-200/50 flex flex-col relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] isolate">
        <div className="bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row justify-between items-center z-10 shadow-sm shrink-0">
          <div className="flex items-center mb-2 sm:mb-0">
             <div className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-[9px] sm:text-[10px] font-black mr-3 flex items-center tracking-widest uppercase">
                <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></div> Live Renderer
             </div>
             <h3 className="text-[12px] sm:text-[14px] font-bold text-[#0a192f] uppercase tracking-wide">Xem Trước Mẫu Nhiệt (Canvas)</h3>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-center z-10">
          {activeTab === 'design' && (
            <div className="bg-white shadow-xl sm:shadow-2xl p-[4px] sm:p-[6px] relative rounded-sm sm:rounded-md border border-slate-100 ring-1 ring-black/5" style={{ width: '100%', maxWidth: '400px' }}>
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] sm:text-[10px] text-slate-400 font-mono font-bold tracking-widest bg-white px-2 py-0.5 rounded-full shadow-sm">Chiều ngang: Khổ Giấy Nhiệt Phổ Thông</div>
              
              <div className="border-[2px] border-slate-200 w-full h-full p-3 sm:p-4 flex flex-col justify-between bg-white overflow-hidden relative grayscale hover:grayscale-0 transition-all duration-700"> {/* grayscale to simulate thermal printer feel, removed on hover */}
                
                {qrTemplate !== 'circular' && (
                  <div className="flex justify-between items-start mb-3 sm:mb-4 relative z-10">
                    <div className="font-black text-[18px] sm:text-[22px] leading-[1.1] text-black max-w-[210px] tracking-tight uppercase" style={{ fontFamily: 'Arial, sans-serif' }}>
                      {productName}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between relative z-10 w-full">
                  
                  {qrTemplate !== 'circular' && (
                     <div className="flex flex-col space-y-1 sm:space-y-1.5 flex-1 pr-3 sm:pr-4 justify-end h-full">
                        <span className="text-[11px] sm:text-[13px] font-bold text-slate-800 bg-slate-100 px-1.5 sm:px-2 py-0.5 w-max">
                           Mã: <span className="font-mono text-black font-black">{sku}</span>
                        </span>
                        <span className="text-[11px] sm:text-[13px] font-bold text-slate-800 px-1.5 sm:px-2 py-0.5">NSX: {mfgDate}</span>
                        
                        <div className="mt-2 sm:mt-3 rounded border border-slate-300 pl-1.5 py-1 pr-2 relative overflow-hidden bg-white">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-black"></div>
                          <div className="text-[7px] sm:text-[8px] font-black text-black uppercase flex items-center leading-tight ml-2 tracking-wide">
                            LÀM CĂN CỨ XỬ LÝ HÀNH VI<br/>LÀM GIẢ THEO ĐIỀU 341 BLHS
                          </div>
                        </div>
                     </div>
                  )}
                  
                  {qrTemplate === 'red_rounded' && (
                    <div className="bg-[#da251d] p-[4px] sm:p-[5px] rounded-[12px] sm:rounded-[14px] flex flex-col items-center justify-center shrink-0 shadow-sm border-[1.5px] border-white ring-1 ring-red-900/10">
                      <div className="text-[8px] sm:text-[9px] font-black text-center leading-[1.2] mb-1 sm:mb-1.5 text-white tracking-widest pl-0.5">
                        TỔNG ĐÀI<br/>CHỐNG HÀNG GIẢ<br/><span className="text-[10px] sm:text-[11px] bg-white text-[#da251d] px-1 rounded block mt-[2px] tracking-wide">1900.066.689</span>
                      </div>
                      <div className="bg-white p-1 rounded-xl w-full flex justify-center">
                        <QRCodeSVG value={`https://trungtamacf.vn/verify?sku=${sku}&serial=000000001`} size={75} sm:size={85} level="H" imageSettings={{ src: acfLogoSvg, height: 20, width: 20, excavate: true }}/>
                      </div>
                    </div>
                  )}

                  {qrTemplate === 'standard' && (
                    <div className="shrink-0 border-[3px] border-black rounded-lg p-1 sm:p-1.5 relative bg-white flex items-center justify-center">
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-black text-white text-[6px] sm:text-[7px] font-black px-1.5 py-0.5 whitespace-nowrap uppercase tracking-wider">Mã định danh</div>
                      <QRCodeSVG value={`https://trungtamacf.vn/verify?sku=${sku}&serial=000000001`} size={90} sm:size={105} level="M" />
                    </div>
                  )}

                  {qrTemplate === 'circular' && (
                    <div className="w-full flex items-center justify-center py-3 sm:py-4">
                      <div className="w-[160px] h-[160px] sm:w-[180px] sm:h-[180px] rounded-full border-[6px] sm:border-[8px] border-black flex flex-col items-center justify-center relative bg-white overflow-hidden">
                         <div className="absolute inset-1 border-[2px] border-dashed border-black/40 rounded-full"></div>
                         <div className="absolute top-[6px] sm:top-[8px] flex flex-col items-center text-black font-black text-center w-full z-10 px-4">
                            <span className="text-[10px] sm:text-[11px] uppercase tracking-tighter">Trung Tâm Kỹ Thuật</span>
                            <span className="text-[10px] sm:text-[11px] uppercase tracking-widest mt-[-2px]">Chống Hàng Giả</span>
                         </div>
                         <div className="bg-white p-[2px] sm:p-[3px] rounded-lg z-20 mt-3 sm:mt-4 border border-black/10">
                            <QRCodeSVG value={`https://trungtamacf.vn/verify?sku=${sku}&serial=000000001`} size={65} sm:size={75} level="Q" imageSettings={{ src: acfLogoSvg.replace('%23da251d', 'black'), height: 18, width: 18, excavate: true }}/>
                         </div>
                         <div className="absolute bottom-[8px] sm:bottom-[10px] w-full text-center z-10">
                            <span className="text-[9px] sm:text-[10px] font-black text-white bg-black px-2.5 sm:px-3 py-[1px] sm:py-[2px] rounded-full uppercase tracking-wider">1900 066 689</span>
                         </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
           </div>
          )}
          
          {activeTab === 'batch' && (
            <div className="w-full h-full p-4">
              <BatchQRGenerator />
            </div>
          )}
        </div>
      </div>

      {/* Modal for URL List */}
      {showUrlList && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold">Danh Sách URL Cho Máy In</h3>
              <p className="text-blue-100 text-sm mt-1">Tổng cộng: {generatedUrls.length} URL</p>
            </div>
            
            <div className="p-4 sm:p-6">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-3 sm:mb-4">
                <p className="text-sm text-slate-600 font-medium mb-2">Hướng dẫn sử dụng:</p>
                <ol className="text-xs text-slate-500 space-y-1 list-decimal list-inside">
                  <li>Nút "Sao Chép Tất Cả" sẽ copy toàn bộ URL vào clipboard</li>
                  <li>Dán vào file Excel hoặc Notepad để quản lý</li>
                  <li>Nhập URL vào phần mềm thiết kế tem của bạn</li>
                  <li>Mỗi URL tương ứng với 1 mã QR duy nhất</li>
                </ol>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-between items-center mb-3 sm:mb-4 gap-2">
                <div className="text-sm font-medium text-slate-700">
                  SKU: <span className="font-bold text-blue-600">{sku}</span>
                </div>
                <div className="space-x-2 flex flex-wrap gap-2">
                  <button 
                    onClick={copyUrlsToClipboard}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
                  >
                    Sao Chép Tất Cả
                  </button>
                  <button 
                    onClick={() => setShowUrlList(false)}
                    className="px-3 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 text-sm font-medium transition-colors"
                  >
                    Đóng
                  </button>
                </div>
              </div>
              
              <div className="bg-slate-100 rounded-lg p-2.5 sm:p-3 h-40 sm:h-60 overflow-y-auto">
                <div className="grid grid-cols-1 gap-1 text-xs font-mono">
                  {generatedUrls.map((url, index) => (
                    <div key={index} className="bg-white px-1.5 sm:px-2 py-1 rounded border border-slate-200 hover:bg-blue-50 transition-colors">
                      <span className="text-slate-500 mr-2">#{String(index + 1).padStart(3, '0')}:</span>
                      <span className="text-slate-800 break-all">{url}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}