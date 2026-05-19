import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download, Settings, PackagePlus, RotateCcw, Copy, Check } from 'lucide-react';

interface BatchQRConfig {
  baseDomain: string;
  productPath: string;
  serialPrefix: string;
  startNumber: number;
  endNumber: number;
  qrSize: number;
  errorCorrection: 'L' | 'M' | 'Q' | 'H';
  includeLogo: boolean;
  logoSize: number;
}

const BatchQRGenerator = () => {
  const [config, setConfig] = useState<BatchQRConfig>({
    baseDomain: 'https://trungtamacf.vn',
    productPath: '/verify',
    serialPrefix: 'SN-',
    startNumber: 1,
    endNumber: 10,
    qrSize: 100,
    errorCorrection: 'M',
    includeLogo: true,
    logoSize: 20,
  });
  
  const [generatedQRs, setGeneratedQRs] = useState<{ serial: string; url: string; qrCode: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPrinterSettings, setShowPrinterSettings] = useState(false);
  const [printerType, setPrinterType] = useState<'thermal' | 'laser' | 'inkjet'>('thermal');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const handleConfigChange = (field: keyof BatchQRConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const generateQRCodeDataURL = (url: string): string => {
    // Create a temporary canvas to convert SVG to data URL
    const svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const qrCode = new QRCodeSVG({ value: url, size: config.qrSize, level: config.errorCorrection }).render().props.children;
    
    // We'll return a placeholder here since actual conversion would require more complex implementation
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="white"/><text x="50" y="50" font-size="10" text-anchor="middle" dominant-baseline="middle">${encodeURIComponent(url)}</text></svg>`;
  };

  const generateBatch = async () => {
    setIsGenerating(true);
    const newQRs = [];

    for (let i = config.startNumber; i <= config.endNumber; i++) {
      const serial = `${config.serialPrefix}${String(i).padStart(3, '0')}`;
      const url = `${config.baseDomain}${config.productPath}?serial=${serial}`;
      
      // In a real implementation, we would generate actual QR code data
      const qrCode = generateQRCodeDataURL(url);
      
      newQRs.push({
        serial,
        url,
        qrCode
      });
    }

    setGeneratedQRs(newQRs);
    setIsGenerating(false);
  };

  const handlePrint = async () => {
    if (!printRef.current) return;
    
    setIsPrinting(true);
    
    // In a real implementation, we would send the data to the printer
    // This is a simplified version that just prints the HTML
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>In Tem QR - ACF</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
              .qr-container { display: inline-block; margin: 10px; text-align: center; }
              .qr-code { margin-bottom: 5px; }
              .serial { font-size: 12px; font-weight: bold; }
            </style>
          </head>
          <body>
            ${printRef.current.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      await new Promise(resolve => setTimeout(resolve, 500));
      printWindow.print();
      printWindow.close();
    }
    
    setIsPrinting(false);
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const downloadQRAsImage = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Tạo Tem QR Hàng Loạt</h2>
        <p className="text-gray-600">Tạo nhiều mã QR với số serial khác nhau cho in ấn và phân phối</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <h3 className="font-bold text-blue-800 mb-3 flex items-center">
              <PackagePlus className="mr-2" size={18} />
              Thiết Lập Dữ Liệu QR
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên miền cơ sở</label>
                <input
                  type="text"
                  value={config.baseDomain}
                  onChange={(e) => handleConfigChange('baseDomain', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Đường dẫn sản phẩm</label>
                <input
                  type="text"
                  value={config.productPath}
                  onChange={(e) => handleConfigChange('productPath', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiền tố Serial</label>
                <input
                  type="text"
                  value={config.serialPrefix}
                  onChange={(e) => handleConfigChange('serialPrefix', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kích thước QR (px)</label>
                <input
                  type="number"
                  value={config.qrSize}
                  onChange={(e) => handleConfigChange('qrSize', parseInt(e.target.value))}
                  min="50"
                  max="500"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số bắt đầu</label>
                <input
                  type="number"
                  value={config.startNumber}
                  onChange={(e) => handleConfigChange('startNumber', parseInt(e.target.value))}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số kết thúc</label>
                <input
                  type="number"
                  value={config.endNumber}
                  onChange={(e) => handleConfigChange('endNumber', parseInt(e.target.value))}
                  min={config.startNumber}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-3">Cài đặt QR Code</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mức sửa lỗi</label>
                <select
                  value={config.errorCorrection}
                  onChange={(e) => handleConfigChange('errorCorrection', e.target.value as 'L' | 'M' | 'Q' | 'H')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="L">Thấp (7%)</option>
                  <option value="M">Trung bình (15%) - Đề xuất</option>
                  <option value="Q">Cao (25%)</option>
                  <option value="H">Rất cao (30%)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo trong QR</label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.includeLogo}
                    onChange={(e) => handleConfigChange('includeLogo', e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Bao gồm logo ở trung tâm QR</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h3 className="font-bold text-green-800 mb-3">Hành Động</h3>
            <div className="space-y-3">
              <button
                onClick={generateBatch}
                disabled={isGenerating || config.startNumber > config.endNumber}
                className={`w-full flex items-center justify-center px-4 py-2 rounded-md font-medium ${
                  isGenerating 
                    ? 'bg-gray-300 cursor-not-allowed' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Đang tạo...
                  </>
                ) : (
                  <>
                    <PackagePlus className="mr-2" size={18} />
                    Tạo QR Hàng Loạt
                  </>
                )}
              </button>

              {generatedQRs.length > 0 && (
                <button
                  onClick={handlePrint}
                  disabled={isPrinting}
                  className={`w-full flex items-center justify-center px-4 py-2 rounded-md font-medium ${
                    isPrinting 
                      ? 'bg-gray-300 cursor-not-allowed' 
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {isPrinting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Đang in...
                    </>
                  ) : (
                    <>
                      <Printer className="mr-2" size={18} />
                      In Tem QR
                    </>
                  )}
                </button>
              )}

              <button
                onClick={() => setShowPrinterSettings(!showPrinterSettings)}
                className="w-full flex items-center justify-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md font-medium"
              >
                <Settings className="mr-2" size={18} />
                Cài đặt máy in
              </button>
            </div>
          </div>

          {showPrinterSettings && (
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="font-bold text-purple-800 mb-3">Cài đặt máy in</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại máy in</label>
                  <select
                    value={printerType}
                    onChange={(e) => setPrinterType(e.target.value as 'thermal' | 'laser' | 'inkjet')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="thermal">Máy in nhiệt (Tem decal)</option>
                    <option value="laser">Máy in laser</option>
                    <option value="inkjet">Máy in phun</option>
                  </select>
                </div>
                <div className="text-xs text-purple-700">
                  <p className="font-medium">Lưu ý:</p>
                  <ul className="list-disc pl-5 space-y-1 mt-1">
                    <li>Máy in nhiệt phù hợp cho tem decal nhỏ</li>
                    <li>Đảm bảo chọn khổ giấy phù hợp với tem</li>
                    <li>Kiểm tra mật độ DPI để đảm bảo QR đọc tốt</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {generatedQRs.length > 0 && (
            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <h3 className="font-bold text-yellow-800 mb-3">Tóm tắt</h3>
              <div className="text-sm text-yellow-700 space-y-1">
                <p><span className="font-medium">Tổng số QR:</span> {generatedQRs.length}</p>
                <p><span className="font-medium">Phạm vi serial:</span> {generatedQRs[0]?.serial} → {generatedQRs[generatedQRs.length - 1]?.serial}</p>
                <p><span className="font-medium">Định dạng URL:</span> {`${config.baseDomain}${config.productPath}?serial=...`}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {generatedQRs.length > 0 && (
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Kết quả tạo QR</h3>
            <div className="text-sm text-gray-600">
              Hiển thị {generatedQRs.length} mã QR
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {generatedQRs.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-center mb-2">
                  <QRCodeSVG 
                    value={item.url} 
                    size={config.qrSize} 
                    level={config.errorCorrection}
                    // Using a simple red dot as placeholder for the logo
                    imageSettings={config.includeLogo ? {
                      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23da251d"/></svg>',
                      height: config.logoSize,
                      width: config.logoSize,
                      excavate: true
                    } : undefined}
                  />
                </div>
                <div className="text-center">
                  <div className="text-xs font-mono truncate text-gray-700 mb-1">{item.serial}</div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => copyToClipboard(item.url, index)}
                      className="flex-1 text-xs p-1 bg-gray-100 hover:bg-gray-200 rounded flex items-center justify-center"
                    >
                      {copiedIndex === index ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                    <button
                      onClick={() => downloadQRAsImage(item.qrCode, `qr_${item.serial}.png`)}
                      className="flex-1 text-xs p-1 bg-blue-100 hover:bg-blue-200 rounded flex items-center justify-center"
                    >
                      <Download size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hidden div for printing */}
      <div ref={printRef} className="hidden">
        <div className="p-4">
          <h2 className="text-xl font-bold mb-4 text-center">Tem QR - Trung Tâm ACF</h2>
          <div className="grid grid-cols-3 gap-4">
            {generatedQRs.map((item, index) => (
              <div key={`print-${index}`} className="flex flex-col items-center p-2 border border-gray-300 rounded">
                <div className="mb-2">
                  <QRCodeSVG 
                    value={item.url} 
                    size={80} 
                    level={config.errorCorrection}
                    imageSettings={config.includeLogo ? {
                      src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23da251d"/></svg>',
                      height: 20,
                      width: 20,
                      excavate: true
                    } : undefined}
                  />
                </div>
                <div className="text-xs font-mono text-center">{item.serial}</div>
                <div className="text-[8px] text-center mt-1">{item.url.split('?')[1]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchQRGenerator;