import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download, Settings, PackagePlus, Copy, Check, AlertCircle, ChevronDown } from 'lucide-react';
import { useSellerProducts } from '../hooks/useSellerProducts';
import { useQRConfig } from '../hooks/useQRConfig';
import type { SellerProduct } from '../lib/acfmartApi';

interface BatchQRConfig {
  serialPrefix: string;
  startNumber: number;
  endNumber: number;
  qrSize: number;
  errorCorrection: 'L' | 'M' | 'Q' | 'H';
  includeLogo: boolean;
  logoSize: number;
}

const BatchQRGenerator = () => {
  const { products, loading: productsLoading, error: productsError } = useSellerProducts();
  const [selectedProduct, setSelectedProduct] = useState<SellerProduct | null>(null);
  const { config: qrConfigData, loading: qrLoading } = useQRConfig(selectedProduct?.productId);

  const [config, setConfig] = useState<BatchQRConfig>({
    serialPrefix: 'SN-',
    startNumber: 1,
    endNumber: 10,
    qrSize: 100,
    errorCorrection: 'H',
    includeLogo: true,
    logoSize: 20,
  });

  const [generatedQRs, setGeneratedQRs] = useState<{ serial: string; url: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPrinterSettings, setShowPrinterSettings] = useState(false);
  const [printerType, setPrinterType] = useState<'thermal' | 'laser' | 'inkjet'>('thermal');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (qrConfigData) {
      setConfig(prev => ({
        ...prev,
        serialPrefix: `${qrConfigData.shopSlug}-${qrConfigData.productId.slice(0, 6)}-`,
        endNumber: qrConfigData.totalStock,
        errorCorrection: (qrConfigData.qrConfig.errorCorrection as 'L' | 'M' | 'Q' | 'H') || 'H',
        qrSize: qrConfigData.qrConfig.size || 100,
      }));
    }
  }, [qrConfigData]);

  const handleConfigChange = (field: keyof BatchQRConfig, value: unknown) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const generateBatch = async () => {
    if (!qrConfigData) return;
    setIsGenerating(true);
    try {
      const newQRs = [];
      const template = qrConfigData.qrConfig.urlTemplate;
      const baseUrl = qrConfigData.qrConfig.baseUrl;

      for (let i = config.startNumber; i <= config.endNumber; i++) {
        const serial = `${config.serialPrefix}${String(i).padStart(5, '0')}`;
        const url = template
          .replace('{baseUrl}', baseUrl)
          .replace('{serial}', serial)
          .replace('{productId}', qrConfigData.productId)
          .replace('{shopSlug}', qrConfigData.shopSlug);

        newQRs.push({ serial, url });
      }

      setGeneratedQRs(newQRs);
    } catch (error) {
      console.error('Error generating QR codes:', error);
      alert('Lỗi tạo QR codes. Vui lòng thử lại.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = async () => {
    if (!printRef.current) return;
    setIsPrinting(true);
    try {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>In Tem QR - IVS QR Guard</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
                .qr-item { text-align: center; padding: 8px; border: 1px solid #ddd; border-radius: 8px; }
                .serial { font-size: 11px; font-weight: bold; font-family: monospace; margin-top: 4px; }
                .badge { font-size: 8px; color: #16a34a; margin-top: 2px; }
              </style>
            </head>
            <body>
              <h2 style="text-align:center">Tem QR - ${qrConfigData?.productName ?? ''}</h2>
              <p style="text-align:center;font-size:12px;color:#666">
                Shop: ${qrConfigData?.shopSlug ?? ''} | ${qrConfigData?.qrBadge ?? ''}
              </p>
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
    } catch (error) {
      console.error('Error printing:', error);
      alert('Lỗi in QR. Vui lòng thử lại.');
    } finally {
      setIsPrinting(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (productsLoading) {
    return (
      <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mr-3"></div>
          <span className="text-gray-600">Đang tải danh sách sản phẩm từ acfmart.vn...</span>
        </div>
      </div>
    );
  }

  if (productsError) {
    return (
      <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="text-red-600" size={20} />
          <div>
            <h3 className="font-semibold text-red-800">Lỗi kết nối acfmart.vn</h3>
            <p className="text-sm text-red-700">{productsError}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Tạo Tem QR Hàng Loạt</h2>
        <p className="text-gray-600">Chọn sản phẩm từ shop của bạn tại acfmart.vn để tạo tem QR chống hàng giả</p>
      </div>

      {/* Product Selector */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Chọn sản phẩm</label>
        <div className="relative">
          <select
            value={selectedProduct?.productId ?? ''}
            onChange={(e) => {
              const p = products.find(p => p.productId === e.target.value) ?? null;
              setSelectedProduct(p);
              setGeneratedQRs([]);
            }}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
          >
            <option value="">-- Chọn sản phẩm ({products.length} sản phẩm) --</option>
            {products.map(p => (
              <option key={p.productId} value={p.productId}>
                {p.title} — Tồn kho: {p.totalStock} | Đã bán: {p.totalSold}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
        </div>
      </div>

      {/* Selected product info */}
      {selectedProduct && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-4">
            {selectedProduct.thumbnail && (
              <img src={selectedProduct.thumbnail} alt="" className="w-16 h-16 rounded-lg object-cover" />
            )}
            <div className="flex-1">
              <h3 className="font-bold text-green-800">{selectedProduct.title}</h3>
              <div className="text-sm text-green-700 mt-1 flex flex-wrap gap-x-4">
                <span>Thương hiệu: {selectedProduct.brand || '—'}</span>
                <span>Tồn kho: <strong>{selectedProduct.totalStock}</strong></span>
                <span>Đã bán: {selectedProduct.totalSold}</span>
                {selectedProduct.acfVerified && (
                  <span className="text-green-600 font-semibold">✓ ACF Verified</span>
                )}
              </div>
            </div>
          </div>
          {qrLoading && (
            <div className="mt-3 flex items-center text-sm text-green-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500 mr-2"></div>
              Đang tải cấu hình QR...
            </div>
          )}
        </div>
      )}

      {/* Config & Generate */}
      {qrConfigData && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h3 className="font-bold text-blue-800 mb-3 flex items-center">
                  <PackagePlus className="mr-2" size={18} />
                  Thiết Lập Dữ Liệu QR
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sản phẩm</label>
                    <input type="text" value={qrConfigData.productName} disabled className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Shop</label>
                    <input type="text" value={qrConfigData.shopSlug} disabled className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600" />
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số kết thúc (tồn kho: {qrConfigData.totalStock})
                    </label>
                    <input
                      type="number"
                      value={config.endNumber}
                      onChange={(e) => handleConfigChange('endNumber', parseInt(e.target.value))}
                      min={config.startNumber}
                      max={qrConfigData.batchLimits.maxPerRequest}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Verification rules */}
                <div className="mt-4 p-3 bg-white rounded-md border border-blue-100">
                  <p className="text-xs font-semibold text-blue-700 mb-1">{qrConfigData.qrBadge}</p>
                  <ul className="text-xs text-blue-600 space-y-0.5">
                    {qrConfigData.verificationRules.map((rule, i) => (
                      <li key={i}>• {rule}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-bold text-gray-800 mb-3">Cài đặt QR Code</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mức sửa lỗi</label>
                    <select
                      value={config.errorCorrection}
                      onChange={(e) => handleConfigChange('errorCorrection', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="L">Thấp (7%)</option>
                      <option value="M">Trung bình (15%)</option>
                      <option value="Q">Cao (25%)</option>
                      <option value="H">Rất cao (30%) - Đề xuất</option>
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
                      <span className="ml-2 text-sm text-gray-700">Bao gồm logo ACF ở trung tâm QR</span>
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
                        Tạo {config.endNumber - config.startNumber + 1} Tem QR
                      </>
                    )}
                  </button>

                  {generatedQRs.length > 0 && (
                    <button
                      onClick={handlePrint}
                      disabled={isPrinting}
                      className={`w-full flex items-center justify-center px-4 py-2 rounded-md font-medium ${
                        isPrinting ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'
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
                </div>
              )}

              {generatedQRs.length > 0 && (
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h3 className="font-bold text-yellow-800 mb-3">Tóm tắt</h3>
                  <div className="text-sm text-yellow-700 space-y-1">
                    <p><span className="font-medium">Tổng số QR:</span> {generatedQRs.length}</p>
                    <p><span className="font-medium">Serial:</span> {generatedQRs[0]?.serial} → {generatedQRs[generatedQRs.length - 1]?.serial}</p>
                    <p><span className="font-medium">URL mẫu:</span></p>
                    <p className="text-xs break-all font-mono bg-white p-1 rounded">{generatedQRs[0]?.url}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Generated QR codes grid */}
          {generatedQRs.length > 0 && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Kết quả tạo QR</h3>
                <div className="text-sm text-gray-600">{generatedQRs.length} mã QR</div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {generatedQRs.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-center mb-2">
                      <QRCodeSVG
                        value={item.url}
                        size={config.qrSize}
                        level={config.errorCorrection}
                        imageSettings={config.includeLogo ? {
                          src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23da251d"/></svg>',
                          height: config.logoSize,
                          width: config.logoSize,
                          excavate: true,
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
                          onClick={() => {
                            const svg = document.querySelector(`[data-qr-index="${index}"]`)?.querySelector('svg');
                            if (!svg) return;
                            const svgData = new XMLSerializer().serializeToString(svg);
                            const blob = new Blob([svgData], { type: 'image/svg+xml' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `qr_${item.serial}.svg`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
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
        </>
      )}

      {/* Hidden div for printing */}
      <div ref={printRef} className="hidden">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {generatedQRs.map((item, index) => (
            <div key={`print-${index}`} className="qr-item" style={{ textAlign: 'center', padding: '8px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <QRCodeSVG
                value={item.url}
                size={80}
                level={config.errorCorrection}
                imageSettings={config.includeLogo ? {
                  src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23da251d"/></svg>',
                  height: 20,
                  width: 20,
                  excavate: true,
                } : undefined}
              />
              <div className="serial" style={{ fontSize: '11px', fontWeight: 'bold', fontFamily: 'monospace', marginTop: '4px' }}>{item.serial}</div>
              <div className="badge" style={{ fontSize: '8px', color: '#16a34a', marginTop: '2px' }}>Chính hãng ACF</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BatchQRGenerator;
