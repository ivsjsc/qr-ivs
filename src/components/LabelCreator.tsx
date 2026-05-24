import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Info, CheckCircle2, Loader2, PackagePlus, ChevronRight, ChevronLeft, ArrowRight } from 'lucide-react';
import { useSellerProducts } from '../hooks/useSellerProducts';
import { acfmartApi, type LabelTemplate, type QRBatch } from '../lib/acfmartApi';

type WizardStep = 'product' | 'template' | 'config' | 'confirm' | 'done';

const STEPS: { key: WizardStep; label: string }[] = [
  { key: 'product',  label: '1. Chọn sản phẩm' },
  { key: 'template', label: '2. Mẫu tem' },
  { key: 'config',   label: '3. Số lượng' },
  { key: 'confirm',  label: '4. Xác nhận' },
  { key: 'done',     label: '5. Hoàn tất' },
];

const BUILTIN_TEMPLATES: LabelTemplate[] = [
  { templateId: 'red_rounded', name: 'Tem ACF Chữ Nhật', description: 'QR bảo mật + Hotline tổng đài', preview: null, type: 'rectangular' },
  { templateId: 'circular', name: 'Tem Tròn Seal', description: 'Dành cho nắp đậy, bao bì niêm phong', preview: null, type: 'circular' },
  { templateId: 'standard', name: 'Tem Vuông Cơ Bản', description: 'Mã QR vuông tối giản diện tích', preview: null, type: 'standard' },
];

export default function LabelCreator() {
  const [step, setStep] = useState<WizardStep>('product');
  const { products, loading: productsLoading, error: productsError } = useSellerProducts('approved');
  const [templates, setTemplates] = useState<LabelTemplate[]>(BUILTIN_TEMPLATES);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('red_rounded');
  const [quantity, setQuantity] = useState(500);
  const [creating, setCreating] = useState(false);
  const [createdBatch, setCreatedBatch] = useState<QRBatch | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    acfmartApi.getTemplates().then(setTemplates).catch(() => {});
  }, []);

  const selectedProduct = products.find(p => p.productId === selectedProductId);
  const selectedProductBatch = selectedProduct?.batches.find(batch => batch.status === 'ACTIVE') ?? selectedProduct?.batches[0];
  const selectedTemplate = templates.find(t => t.templateId === selectedTemplateId);
  const stepIndex = STEPS.findIndex(s => s.key === step);

  const canNext = (): boolean => {
    switch (step) {
      case 'product':  return !!selectedProductId && !!selectedProductBatch;
      case 'template': return !!selectedTemplateId;
      case 'config':   return quantity >= 1 && quantity <= 10000;
      case 'confirm':  return true;
      default:         return false;
    }
  };

  const nextStep = () => {
    const idx = stepIndex;
    if (idx < STEPS.length - 1) setStep(STEPS[idx + 1].key);
  };

  const prevStep = () => {
    const idx = stepIndex;
    if (idx > 0) setStep(STEPS[idx - 1].key);
  };

  const handleCreateBatch = async () => {
    if (!selectedProductId || !selectedTemplateId) return;
    setCreating(true);
    setError(null);
    try {
      const batch = await acfmartApi.createBatch({
        productId: selectedProductId,
        productBatchId: selectedProductBatch?.batchId,
        templateId: selectedTemplateId,
        quantity,
      });
      setCreatedBatch(batch);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tạo batch');
    } finally {
      setCreating(false);
    }
  };

  const acfLogoSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23da251d" stroke="white" stroke-width="5"/><text x="50" y="52" fill="white" font-family="sans-serif" font-weight="900" font-size="32" text-anchor="middle" dy=".3em">ACF</text></svg>`;

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto font-sans space-y-6">
      {/* Wizard header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Tạo Tem QR</h1>
        <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Tạo batch tem QR chống hàng giả từ hệ thống backend ACFMart</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1 overflow-x-auto">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center">
            <div className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
              i < stepIndex ? 'bg-green-100 text-green-700' :
              i === stepIndex ? 'bg-[#da251d] text-white' :
              'bg-slate-100 text-slate-400'
            }`}>
              {i < stepIndex ? <CheckCircle2 size={12} className="inline mr-1" /> : null}
              {s.label}
            </div>
            {i < STEPS.length - 1 && <ChevronRight size={14} className="text-slate-300 mx-1 shrink-0" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Step 1: Chọn sản phẩm đã duyệt */}
        {step === 'product' && (
          <div className="p-6">
            <h2 className="text-sm font-black text-[#0a192f] uppercase tracking-wider mb-4">Chọn sản phẩm đã duyệt</h2>
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4 flex items-start">
              <Info className="text-blue-600 mt-0.5 mr-2 shrink-0" size={14} />
              <p className="text-[11px] text-blue-900 font-medium">
                Chỉ sản phẩm có trạng thái "Đã duyệt" (approved) mới được tạo tem QR.
              </p>
            </div>

            {productsLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="animate-spin text-[#da251d] mr-2" size={20} />
                <span className="text-sm text-slate-500">Đang tải sản phẩm...</span>
              </div>
            ) : productsError ? (
              <div className="text-center py-10 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg">
                {productsError}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-10 text-sm text-slate-500">
                Không có sản phẩm nào đã duyệt
              </div>
            ) : (
              <div className="space-y-2">
                {products.map(p => (
                  <button
                    key={p.productId}
                    onClick={() => setSelectedProductId(p.productId)}
                    className={`w-full flex items-center p-3 rounded-xl border-2 text-left transition-all ${
                      selectedProductId === p.productId
                        ? 'border-[#da251d] bg-red-50 ring-2 ring-red-100'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="w-12 h-12 bg-slate-100 rounded-lg mr-3 shrink-0 flex items-center justify-center overflow-hidden">
                      {p.thumbnail ? (
                        <img src={p.thumbnail} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <PackagePlus size={20} className="text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#0a192f] truncate">{p.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {p.brand} &middot; SKU: {p.variants[0]?.sku || 'N/A'} &middot; Tồn kho: {p.totalStock}
                      </p>
                      {p.batches.length === 0 && (
                        <p className="text-[11px] text-amber-700 mt-1">
                          Sản phẩm chưa có lô hàng backend nên chưa thể gửi yêu cầu cấp QR.
                        </p>
                      )}
                    </div>
                    {selectedProductId === p.productId && (
                      <CheckCircle2 size={20} className="text-[#da251d] shrink-0 ml-2" />
                    )}
                  </button>
                ))}
              </div>
            )}
            {selectedProduct && !selectedProductBatch && (
              <div className="mt-4 bg-amber-50 border border-amber-100 rounded-lg p-3 text-[11px] text-amber-800 font-medium">
                Backend cần có product batch trước khi tạo QR. Vui lòng bổ sung lô hàng cho sản phẩm trong hệ thống backend.
              </div>
            )}
          </div>
        )}

        {/* Step 2: Chọn mẫu tem */}
        {step === 'template' && (
          <div className="p-6">
            <h2 className="text-sm font-black text-[#0a192f] uppercase tracking-wider mb-4">Chọn mẫu tem nhận diện</h2>
            <div className="space-y-3">
              {templates.map(t => (
                <button
                  key={t.templateId}
                  onClick={() => setSelectedTemplateId(t.templateId)}
                  className={`w-full flex items-center p-3 rounded-xl border-2 text-left transition-all ${
                    selectedTemplateId === t.templateId
                      ? 'border-[#da251d] bg-red-50 ring-2 ring-red-100'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg mr-3 shrink-0 flex items-center justify-center border border-slate-200 bg-white">
                    {t.type === 'rectangular' && <div className="w-8 h-6 bg-[#da251d] rounded" />}
                    {t.type === 'circular' && <div className="w-8 h-8 rounded-full border-2 border-dashed border-[#da251d]" />}
                    {t.type === 'standard' && <div className="w-7 h-7 bg-slate-800 rounded" />}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-bold ${selectedTemplateId === t.templateId ? 'text-[#da251d]' : 'text-slate-700'}`}>
                      {t.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{t.description}</p>
                  </div>
                  {selectedTemplateId === t.templateId && (
                    <CheckCircle2 size={20} className="text-[#da251d] shrink-0 ml-2" />
                  )}
                </button>
              ))}
            </div>

            {/* Preview */}
            <div className="mt-6 border border-slate-200 rounded-xl p-4 bg-slate-50">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Xem trước mẫu</p>
              <div className="flex justify-center">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
                  {selectedTemplateId === 'red_rounded' && (
                    <div className="bg-[#da251d] p-1 rounded-xl flex flex-col items-center w-[140px]">
                      <div className="text-[7px] font-black text-white text-center leading-tight mb-1 tracking-widest">
                        TỔNG ĐÀI<br/>CHỐNG HÀNG GIẢ<br/>
                        <span className="text-[8px] bg-white text-[#da251d] px-1 rounded block mt-0.5">1900.066.689</span>
                      </div>
                      <div className="bg-white p-1 rounded-lg w-full flex justify-center">
                        <QRCodeSVG value="https://qr.acfmart.vn/verify/SAMPLE" size={80} level="H"
                          imageSettings={{ src: acfLogoSvg, height: 18, width: 18, excavate: true }} />
                      </div>
                    </div>
                  )}
                  {selectedTemplateId === 'circular' && (
                    <div className="w-[130px] h-[130px] rounded-full border-4 border-black flex flex-col items-center justify-center relative">
                      <div className="text-[7px] font-black text-center uppercase mb-1">Chống Hàng Giả</div>
                      <QRCodeSVG value="https://qr.acfmart.vn/verify/SAMPLE" size={60} level="Q" />
                      <div className="text-[7px] font-black mt-1 bg-black text-white px-2 rounded-full">1900 066 689</div>
                    </div>
                  )}
                  {selectedTemplateId === 'standard' && (
                    <div className="border-2 border-black rounded-lg p-2 relative">
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-black text-white text-[6px] font-black px-1.5 py-0.5 whitespace-nowrap uppercase">Mã định danh</div>
                      <QRCodeSVG value="https://qr.acfmart.vn/verify/SAMPLE" size={90} level="M" />
                    </div>
                  )}
                </div>
              </div>
              <p className="text-center text-[10px] text-slate-400 mt-2">
                URL verify: qr.acfmart.vn/verify/:token (cấp bởi backend)
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Số lượng & cấu hình */}
        {step === 'config' && (
          <div className="p-6">
            <h2 className="text-sm font-black text-[#0a192f] uppercase tracking-wider mb-4">Số lượng tem</h2>

            <div className="bg-[#0a192f] rounded-xl p-4 text-white relative overflow-hidden shadow-lg">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/20 rounded-full blur-[30px] pointer-events-none" />
              <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-700/50 pb-2 relative z-10">
                Thiết Lập Số Lượng
              </h3>
              <div className="relative z-10 flex flex-col items-center">
                <div className="flex bg-[#081326] rounded-xl p-1.5 border border-slate-700 shadow-inner w-full max-w-xs">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 50))}
                    className="w-12 h-12 flex items-center justify-center font-black text-slate-400 hover:text-white transition rounded-lg hover:bg-slate-800 text-xl">-</button>
                  <input type="number" value={quantity} onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full bg-transparent text-center font-black text-3xl px-2 focus:outline-none text-white appearance-none" />
                  <button onClick={() => setQuantity(quantity + 50)}
                    className="w-12 h-12 flex items-center justify-center font-black text-slate-400 hover:text-white transition rounded-lg hover:bg-slate-800 text-xl">+</button>
                </div>
                <span className="text-[11px] font-bold text-slate-400 mt-2">Tối đa 10,000 tem / batch</span>
              </div>
            </div>

            <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-start">
              <Info className="text-blue-600 mt-0.5 mr-2 shrink-0" size={14} />
              <p className="text-[11px] text-blue-900 font-medium">
                Hệ thống backend sẽ sinh serial, token HMAC cho mỗi tem. Bạn không cần tự tạo URL hay serial.
              </p>
            </div>
          </div>
        )}

        {/* Step 4: Xác nhận */}
        {step === 'confirm' && (
          <div className="p-6">
            <h2 className="text-sm font-black text-[#0a192f] uppercase tracking-wider mb-4">Xác Nhận Tạo Batch</h2>

            <div className="space-y-3">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Sản phẩm</p>
                <p className="text-sm font-bold text-[#0a192f]">{selectedProduct?.title || '—'}</p>
                <p className="text-xs text-slate-500">{selectedProduct?.brand} &middot; SKU: {selectedProduct?.variants[0]?.sku || 'N/A'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Lô sản phẩm backend</p>
                <p className="text-sm font-bold text-[#0a192f]">{selectedProductBatch?.batchCode || '—'}</p>
                <p className="text-xs text-slate-500">Endpoint gửi yêu cầu: /v1/sellers/me/products/:productId/qr-batches/request</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Mẫu tem</p>
                <p className="text-sm font-bold text-[#0a192f]">{selectedTemplate?.name || '—'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Số lượng</p>
                <p className="text-2xl font-black text-[#da251d]">{quantity.toLocaleString()} tem</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Verify URL</p>
                <p className="text-xs font-mono text-slate-700">qr.acfmart.vn/verify/:token</p>
                <p className="text-[10px] text-slate-400 mt-1">Token do backend tự sinh, có chữ ký HMAC</p>
              </div>
            </div>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800 font-medium">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Step 5: Hoàn tất */}
        {step === 'done' && createdBatch && (
          <div className="p-6 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 size={32} className="text-green-600" />
            </div>
            <h2 className="text-lg font-black text-[#0a192f] uppercase mb-2">Batch Đã Được Tạo</h2>
            <p className="text-sm text-slate-600 mb-6">
              Batch ID: <span className="font-mono font-bold">{createdBatch.batchId}</span>
            </p>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Trạng thái:</span>
                <span className="font-bold text-amber-600">{createdBatch.status}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Số lượng:</span>
                <span className="font-bold">{createdBatch.quantity}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Serial:</span>
                <span className="font-mono text-xs">{createdBatch.serialStart} → {createdBatch.serialEnd}</span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-left text-xs text-blue-800 font-medium">
              Backend hiện đã nhận yêu cầu cấp QR. File in PDF/ZPL cần API print-job/export cho seller ở phase backend tiếp theo.
            </div>

            <button
              onClick={() => { setStep('product'); setCreatedBatch(null); setSelectedProductId(null); setQuantity(500); }}
              className="mt-4 text-sm font-bold text-[#da251d] hover:underline"
            >
              Tạo batch mới
            </button>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      {step !== 'done' && (
        <div className="flex justify-between">
          <button
            onClick={prevStep}
            disabled={stepIndex === 0}
            className="px-5 py-2.5 border border-slate-300 text-slate-700 font-bold text-sm rounded-xl disabled:opacity-40 hover:bg-slate-50 flex items-center"
          >
            <ChevronLeft size={16} className="mr-1" /> Quay lại
          </button>

          {step === 'confirm' ? (
            <button
              onClick={handleCreateBatch}
              disabled={creating}
              className="px-6 py-2.5 bg-[#da251d] hover:bg-[#b91c1c] text-white font-black text-sm rounded-xl shadow-lg shadow-red-900/20 uppercase tracking-wider disabled:opacity-50 flex items-center"
            >
              {creating ? (
                <><Loader2 size={16} className="animate-spin mr-2" /> Đang tạo...</>
              ) : (
                <><PackagePlus size={16} className="mr-2" /> Tạo Batch</>
              )}
            </button>
          ) : (
            <button
              onClick={nextStep}
              disabled={!canNext()}
              className="px-5 py-2.5 bg-[#0a192f] text-white font-bold text-sm rounded-xl disabled:opacity-40 hover:bg-[#112240] flex items-center"
            >
              Tiếp theo <ArrowRight size={16} className="ml-1" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
