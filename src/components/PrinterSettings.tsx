import React, { useState, useEffect } from 'react';
import { Printer, CheckCircle2, Usb, Wifi as WifiIcon, Cpu, Check, Info, Loader2 } from 'lucide-react';
import { acfmartApi, isFeatureUnavailableError, type PrinterProfile } from '../lib/acfmartApi';

const supportedPrinters = [
  { id: 'xp350b', name: 'Xprinter XP-350B', type: 'In nhiệt trực tiếp', price: '2.5-3.5 triệu', recommended: true },
  { id: 'g500', name: 'Godex G500', type: 'In nhiệt / Truyền nhiệt', price: '3-4 triệu', recommended: true },
  { id: 'te200', name: 'TSC TE200', type: 'In công nghiệp nhẹ', price: '4-5 triệu', recommended: false },
  { id: 'ql800', name: 'Brother QL-800', type: 'In cuộn nhỏ gọn', price: '2-3 triệu', recommended: false },
];

export default function PrinterSettings() {
  const [selectedPrinter, setSelectedPrinter] = useState('g500');
  const [connectionType, setConnectionType] = useState<'usb' | 'lan'>('usb');
  const [ipAddress, setIpAddress] = useState('');
  const [dpi, setDpi] = useState(203);
  const [labelWidth, setLabelWidth] = useState(50);
  const [labelHeight, setLabelHeight] = useState(30);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'setup' | 'instructions'>('setup');
  const [featureUnavailable, setFeatureUnavailable] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    acfmartApi.getPrinterProfile().then(profile => {
      if (profile) {
        setSelectedPrinter(profile.printerModel);
        setConnectionType(profile.connectionType);
        setIpAddress(profile.ipAddress || '');
        setDpi(profile.dpi);
        setLabelWidth(profile.labelWidth);
        setLabelHeight(profile.labelHeight);
      }
    }).catch(err => {
      if (isFeatureUnavailableError(err)) setFeatureUnavailable(true);
      else setSaveError(err instanceof Error ? err.message : 'Không thể tải cấu hình máy in');
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (featureUnavailable) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);
    try {
      await acfmartApi.savePrinterProfile({
        printerModel: selectedPrinter,
        connectionType,
        ipAddress: connectionType === 'lan' ? ipAddress : null,
        dpi,
        labelWidth,
        labelHeight,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Không thể lưu cấu hình máy in');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-[#da251d] mr-3" size={24} />
        <span className="text-sm text-slate-500 font-medium">Đang tải cấu hình...</span>
      </div>
    );
  }

  if (featureUnavailable) {
    return (
      <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto font-sans pb-24">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Cấu Hình Máy In Tem Nhãn</h1>
          <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Chưa có API backend cho cấu hình máy in theo seller</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">
          <Info size={36} className="text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">Tính năng cần API backend bổ sung</p>
          <p className="text-xs text-slate-500 mt-2 max-w-lg mx-auto">
            Frontend đã dừng gọi endpoint máy in cũ không tồn tại. Backend hiện chỉ có nhóm API admin/printer-devices, chưa có profile máy in riêng cho seller.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-4xl mx-auto font-sans pb-24">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Cấu Hình Máy In Tem Nhãn</h1>
          <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Cấu hình được lưu theo shop/seller trên backend</p>
        </div>
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('setup')}
            className={`px-4 py-2 text-sm font-bold rounded-l-lg ${activeTab === 'setup' ? 'bg-[#da251d] text-white' : 'bg-slate-200 text-slate-700'}`}
          >Cài đặt</button>
          <button
            onClick={() => setActiveTab('instructions')}
            className={`px-4 py-2 text-sm font-bold rounded-r-lg ${activeTab === 'instructions' ? 'bg-[#da251d] text-white' : 'bg-slate-200 text-slate-700'}`}
          >Hướng dẫn</button>
        </div>
      </div>

      {activeTab === 'setup' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Step 1: Chọn máy in */}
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
                    <div className="absolute top-4 right-4 text-[#da251d]"><CheckCircle2 size={24} /></div>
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
                      <p className="text-[11px] font-bold text-slate-400 mt-1 border border-slate-200 rounded px-1.5 py-0.5 inline-block bg-white/50">Giá: {printer.price}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Kết nối */}
          <div className="p-6 border-b border-slate-100 bg-white">
            <div className="flex items-center space-x-3 text-[#0a192f] font-black uppercase text-sm tracking-wider mb-6">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center border border-blue-200 text-base">2</span>
              <span>Giao Thức Kết Nối</span>
            </div>
            <div className="flex space-x-6 flex-wrap gap-y-3">
              <label className="flex items-center cursor-pointer group" onClick={() => setConnectionType('usb')}>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${connectionType === 'usb' ? 'border-[#da251d]' : 'border-slate-300'}`}>
                  {connectionType === 'usb' && <div className="w-2.5 h-2.5 bg-[#da251d] rounded-full" />}
                </div>
                <Usb size={20} className={`mr-2 ${connectionType === 'usb' ? 'text-[#da251d]' : 'text-slate-400'}`} />
                <span className={`font-bold text-[14px] ${connectionType === 'usb' ? 'text-[#da251d]' : 'text-slate-600'}`}>USB</span>
              </label>
              <label className="flex items-center cursor-pointer group" onClick={() => setConnectionType('lan')}>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 transition-colors ${connectionType === 'lan' ? 'border-[#da251d]' : 'border-slate-300'}`}>
                  {connectionType === 'lan' && <div className="w-2.5 h-2.5 bg-[#da251d] rounded-full" />}
                </div>
                <WifiIcon size={20} className={`mr-2 ${connectionType === 'lan' ? 'text-[#da251d]' : 'text-slate-400'}`} />
                <span className={`font-bold text-[14px] ${connectionType === 'lan' ? 'text-[#da251d]' : 'text-slate-600'}`}>Mạng LAN / WiFi</span>
              </label>
            </div>
            {connectionType === 'lan' && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Địa Chỉ IP</label>
                <input type="text" value={ipAddress} onChange={e => setIpAddress(e.target.value)}
                  placeholder="192.168.1.100"
                  className="w-64 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#da251d]" />
              </div>
            )}
          </div>

          {/* Step 3: Thông số tem */}
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center space-x-3 text-[#0a192f] font-black uppercase text-sm tracking-wider mb-6">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center border border-blue-200 text-base">3</span>
              <span>Thông Số Tem</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">DPI</label>
                <select value={dpi} onChange={e => setDpi(parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#da251d]">
                  <option value={203}>203 DPI (chuẩn)</option>
                  <option value={300}>300 DPI (rõ nét)</option>
                  <option value={600}>600 DPI (siêu nét)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Chiều rộng (mm)</label>
                <input type="number" value={labelWidth} onChange={e => setLabelWidth(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#da251d]" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Chiều cao (mm)</label>
                <input type="number" value={labelHeight} onChange={e => setLabelHeight(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#da251d]" />
              </div>
            </div>
          </div>

          {/* Save */}
          <div className="p-6 bg-slate-50/80 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center text-emerald-700 bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-100">
              <Cpu size={20} className="mr-3 text-emerald-500" />
              <div>
                <p className="text-[12px] font-black uppercase tracking-wider leading-tight">Print File từ Backend</p>
                <p className="text-[11px] font-medium mt-0.5">In tem qua file PDF/ZPL tải từ api.acfmart.vn</p>
              </div>
            </div>
            {saveError && (
              <p className="w-full text-xs font-semibold text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {saveError}
              </p>
            )}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="relative px-6 py-2.5 bg-[#0a192f] text-white font-bold text-[13px] rounded-xl shadow-lg hover:bg-[#112240] transition uppercase tracking-widest min-w-[140px] flex justify-center items-center active:scale-95 disabled:opacity-80"
            >
              {isSaving ? (
                <span className="flex items-center"><Loader2 size={16} className="animate-spin mr-2" /> Đang Lưu...</span>
              ) : saveSuccess ? (
                <span className="flex items-center text-green-400"><Check size={16} className="mr-1" /> Đã Lưu</span>
              ) : (
                'Lưu Cấu Hình'
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center space-x-3 text-[#0a192f] font-black uppercase text-sm tracking-wider mb-6">
              <Info size={20} className="text-blue-600" />
              <span>Hướng Dẫn In Tem</span>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-lg text-[#0a192f] mb-3">Quy trình in tem mới</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                  <li>Tạo batch tem tại tab <strong>"Tạo tem QR"</strong> (wizard)</li>
                  <li>Batch ở trạng thái DRAFT → gửi duyệt</li>
                  <li>Admin/Compliance duyệt batch → APPROVED</li>
                  <li>Tải file in từ backend khi API print-job/export cho seller được bổ sung</li>
                  <li>In tem bằng máy in đã cấu hình</li>
                  <li>Đánh dấu đã in → Kích hoạt khi dán lên sản phẩm</li>
                </ol>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <p className="text-xs font-bold text-blue-800 mb-1">Lưu ý quan trọng</p>
                <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                  <li>Frontend <strong>không tự sinh</strong> QR hợp lệ trong production</li>
                  <li>Mọi QR chính thức có chữ ký HMAC từ backend</li>
                  <li>URL verify: <code className="bg-blue-100 px-1 rounded">qr.acfmart.vn/verify/:token</code></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
