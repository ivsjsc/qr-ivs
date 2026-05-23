import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  Search,
  AlertTriangle,
  ShieldCheck,
  ShieldX,
  Clock,
  Send,
  X,
  Loader2,
  MapPin,
  Smartphone,
  ChevronDown,
  ChevronUp,
  History,
  ScanLine,
  FileWarning,
  HelpCircle,
  MessageCircle,
} from 'lucide-react';
import { auth, db } from '../lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  increment,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// ─── Types ───────────────────────────────────────────────────────────
interface VerificationResult {
  status: 'authentic' | 'suspicious' | 'unknown' | 'expired';
  productName: string;
  sku: string;
  serial: string;
  brand: string;
  manufacturer?: string;
  mfgDate?: string;
  expiryDate?: string;
  batchNumber?: string;
  scanCount: number;
  maxScans: number;
  verifiedAt: Date;
  location?: string;
}

interface ScanRecord {
  id: string;
  productName: string;
  sku: string;
  serial: string;
  status: 'authentic' | 'suspicious' | 'unknown' | 'expired';
  scannedAt: Date;
  scanCount: number;
  maxScans: number;
}

type Tab = 'scan' | 'history' | 'report';

// ─── Component ───────────────────────────────────────────────────────
const CustomerDashboard = () => {
  const [activeTab, setActiveTab] = useState<Tab>('scan');
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [expandedResult, setExpandedResult] = useState(false);

  // Report state
  const [reportType, setReportType] = useState<'fake' | 'damaged_qr' | 'other'>('fake');
  const [reportDescription, setReportDescription] = useState('');
  const [reportContact, setReportContact] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerRef = useRef<HTMLDivElement>(null);

  // ─── QR Scanner ──────────────────────────────────────────────────
  const startScanner = useCallback(async () => {
    setError(null);
    setResult(null);

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        (decodedText) => {
          stopScanner();
          handleVerify(decodedText);
        },
        () => {}
      );

      setScanning(true);
    } catch (err: any) {
      if (err?.toString().includes('NotAllowedError')) {
        setError('Vui lòng cho phép truy cập camera để quét mã QR.');
      } else if (err?.toString().includes('NotFoundError')) {
        setError('Không tìm thấy camera trên thiết bị này.');
      } else {
        setError('Không thể khởi động camera. Vui lòng thử lại.');
      }
    }
  }, []);

  const stopScanner = useCallback(() => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
      scannerRef.current.clear();
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  // ─── Verification Logic ──────────────────────────────────────────
  const parseQRData = (input: string): { sku: string; serial: string } | null => {
    try {
      const url = new URL(input);
      const sku = url.searchParams.get('sku');
      const serial = url.searchParams.get('serial');
      if (sku && serial) return { sku, serial };
    } catch {}

    const skuMatch = input.match(/sku[=:]?\s*([A-Za-z0-9_-]+)/i);
    const serialMatch = input.match(/serial[=:]?\s*([A-Za-z0-9_-]+)/i);
    if (skuMatch && serialMatch) return { sku: skuMatch[1], serial: serialMatch[1] };

    const cleaned = input.replace(/\s+/g, '').toUpperCase();
    if (/^[A-Z0-9_-]{5,}$/.test(cleaned)) {
      return { sku: cleaned, serial: cleaned };
    }

    return null;
  };

  const handleVerify = async (input: string) => {
    if (!input.trim()) return;
    setVerifying(true);
    setError(null);
    setResult(null);

    const parsed = parseQRData(input.trim());
    if (!parsed) {
      setError('Mã QR không hợp lệ. Vui lòng kiểm tra lại.');
      setVerifying(false);
      return;
    }

    try {
      const codesRef = collection(db, 'qr_codes');
      const q = query(
        codesRef,
        where('sku', '==', parsed.sku),
        where('serial', '==', parsed.serial),
        limit(1)
      );

      const snapshot = await getDocs(q);

      const user = auth.currentUser;
      const now = new Date();

      let verificationResult: VerificationResult;

      if (snapshot.empty) {
        verificationResult = {
          status: 'unknown',
          productName: 'Sản phẩm không xác định',
          sku: parsed.sku,
          serial: parsed.serial,
          brand: '',
          scanCount: 0,
          maxScans: 0,
          verifiedAt: now,
        };
      } else {
        const codeDoc = snapshot.docs[0];
        const codeData = codeDoc.data();

        const currentScans = (codeData.scanCount ?? 0) + 1;
        const maxScans = codeData.maxScans ?? 5;

        let status: VerificationResult['status'] = 'authentic';

        if (codeData.status === 'suspended' || codeData.status === 'revoked') {
          status = 'suspicious';
        } else if (codeData.expiryDate) {
          const expiry = codeData.expiryDate.toDate ? codeData.expiryDate.toDate() : new Date(codeData.expiryDate);
          if (expiry < now) {
            status = 'expired';
          }
        }

        if (currentScans > maxScans) {
          status = 'suspicious';
        }

        await updateDoc(doc(db, 'qr_codes', codeDoc.id), {
          scanCount: increment(1),
          lastScannedAt: serverTimestamp(),
          lastScannedBy: user?.uid ?? 'anonymous',
        });

        verificationResult = {
          status,
          productName: codeData.productName ?? 'Sản phẩm',
          sku: parsed.sku,
          serial: parsed.serial,
          brand: codeData.brand ?? '',
          manufacturer: codeData.manufacturer,
          mfgDate: codeData.mfgDate,
          expiryDate: codeData.expiryDate
            ? (codeData.expiryDate.toDate ? codeData.expiryDate.toDate().toLocaleDateString('vi-VN') : codeData.expiryDate)
            : undefined,
          batchNumber: codeData.batchNumber,
          scanCount: currentScans,
          maxScans,
          verifiedAt: now,
        };
      }

      if (user) {
        await addDoc(collection(db, 'scan_history'), {
          userId: user.uid,
          sku: parsed.sku,
          serial: parsed.serial,
          status: verificationResult.status,
          productName: verificationResult.productName,
          scanCount: verificationResult.scanCount,
          maxScans: verificationResult.maxScans,
          scannedAt: serverTimestamp(),
          deviceInfo: navigator.userAgent,
        });
      }

      setResult(verificationResult);
    } catch (err: any) {
      console.error('[verify]', err);
      setError('Lỗi kết nối hệ thống. Vui lòng thử lại sau.');
    } finally {
      setVerifying(false);
    }
  };

  // ─── Scan History ────────────────────────────────────────────────
  const loadHistory = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;

    setLoadingHistory(true);
    try {
      const historyRef = collection(db, 'scan_history');
      const q = query(
        historyRef,
        where('userId', '==', user.uid),
        orderBy('scannedAt', 'desc'),
        limit(20)
      );

      const snapshot = await getDocs(q);
      const records: ScanRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          productName: data.productName ?? 'Sản phẩm',
          sku: data.sku,
          serial: data.serial,
          status: data.status,
          scannedAt: data.scannedAt?.toDate?.() ?? new Date(),
          scanCount: data.scanCount ?? 0,
          maxScans: data.maxScans ?? 5,
        };
      });
      setScanHistory(records);
    } catch (err) {
      console.error('[loadHistory]', err);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      loadHistory();
    }
  }, [activeTab, loadHistory]);

  // ─── Report ──────────────────────────────────────────────────────
  const handleSubmitReport = async () => {
    if (!reportDescription.trim()) {
      setError('Vui lòng mô tả chi tiết sự cố.');
      return;
    }

    setReportSubmitting(true);
    setError(null);

    try {
      const user = auth.currentUser;

      await addDoc(collection(db, 'incident_reports'), {
        userId: user?.uid ?? 'anonymous',
        userEmail: user?.email ?? reportContact,
        type: reportType,
        description: reportDescription,
        contact: reportContact,
        relatedSku: result?.sku ?? null,
        relatedSerial: result?.serial ?? null,
        status: 'pending',
        createdAt: serverTimestamp(),
        deviceInfo: navigator.userAgent,
      });

      setReportSuccess(true);
      setReportDescription('');
      setReportContact('');
      setTimeout(() => setReportSuccess(false), 5000);
    } catch (err) {
      console.error('[submitReport]', err);
      setError('Không thể gửi báo cáo. Vui lòng thử lại.');
    } finally {
      setReportSubmitting(false);
    }
  };

  // ─── Status UI helpers ───────────────────────────────────────────
  const statusConfig = {
    authentic: {
      icon: ShieldCheck,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      badge: 'bg-emerald-100 text-emerald-800',
      label: 'HÀNG CHÍNH HÃNG',
      description: 'Sản phẩm đã được xác thực thành công qua hệ thống QR Code ACF.',
    },
    suspicious: {
      icon: ShieldX,
      color: 'text-red-600',
      bg: 'bg-red-50',
      border: 'border-red-200',
      badge: 'bg-red-100 text-red-800',
      label: 'NGHI VẤN HÀNG GIẢ',
      description: 'Mã QR có dấu hiệu bất thường. Vui lòng liên hệ tổng đài 1900.066.689.',
    },
    unknown: {
      icon: HelpCircle,
      color: 'text-gray-600',
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      badge: 'bg-gray-100 text-gray-800',
      label: 'KHÔNG TÌM THẤY',
      description: 'Mã QR không tồn tại trong hệ thống. Có thể đây là hàng giả hoặc mã chưa được đăng ký.',
    },
    expired: {
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      badge: 'bg-amber-100 text-amber-800',
      label: 'ĐÃ HẾT HẠN',
      description: 'Sản phẩm đã quá hạn sử dụng. Không nên tiếp tục sử dụng.',
    },
  };

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'scan', label: 'Quét & Xác minh', icon: ScanLine },
    { key: 'history', label: 'Lịch sử', icon: History },
    { key: 'report', label: 'Báo cáo', icon: FileWarning },
  ];

  return (
    <div className="max-w-2xl mx-auto pb-24">
      {/* Tab Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-[52px] z-40">
        <div className="flex">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => {
                if (scanning) stopScanner();
                setActiveTab(key);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === key
                  ? 'border-[#da251d] text-[#da251d]'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      <div className="p-4 space-y-4">
        {/* ─── TAB: SCAN ─────────────────────────────────────────── */}
        {activeTab === 'scan' && (
          <>
            {/* Camera Scanner */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="p-4">
                <h2 className="text-base font-bold text-[#0a192f] mb-1">Quét mã QR</h2>
                <p className="text-xs text-gray-500 mb-3">
                  Hướng camera vào mã QR trên sản phẩm để xác thực nguồn gốc.
                </p>

                {!scanning ? (
                  <button
                    onClick={startScanner}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#0a192f] text-white rounded-lg font-semibold text-sm hover:bg-[#112240] transition-colors active:scale-[0.98]"
                  >
                    <Camera size={18} />
                    Mở camera quét QR
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div
                      id="qr-reader"
                      ref={scannerContainerRef}
                      className="rounded-lg overflow-hidden bg-black"
                    />
                    <button
                      onClick={stopScanner}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-200 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-300 transition-colors"
                    >
                      <X size={16} />
                      Đóng camera
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Manual Input */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <h2 className="text-base font-bold text-[#0a192f] mb-1">Nhập mã thủ công</h2>
              <p className="text-xs text-gray-500 mb-3">
                Nhập URL hoặc mã QR in trên sản phẩm.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify(manualCode)}
                  placeholder="VD: https://trungtamacf.vn/verify?sku=..."
                  className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
                />
                <button
                  onClick={() => handleVerify(manualCode)}
                  disabled={verifying || !manualCode.trim()}
                  className="px-4 py-2.5 bg-[#da251d] text-white rounded-lg font-semibold text-sm hover:bg-[#b91c1c] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 active:scale-[0.98]"
                >
                  {verifying ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                  Kiểm tra
                </button>
              </div>
            </div>

            {/* Loading */}
            {verifying && (
              <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm flex flex-col items-center gap-3">
                <Loader2 size={32} className="animate-spin text-[#da251d]" />
                <p className="text-sm font-semibold text-gray-600">Đang xác minh sản phẩm...</p>
                <p className="text-xs text-gray-400">Kết nối hệ thống ACF Central Server</p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">{error}</p>
                  <button
                    onClick={() => setError(null)}
                    className="text-xs text-red-600 underline mt-1"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            )}

            {/* Verification Result */}
            {result && !verifying && (
              <div
                className={`rounded-xl border-2 overflow-hidden shadow-sm ${statusConfig[result.status].border} ${statusConfig[result.status].bg}`}
              >
                {/* Status Header */}
                <div className="p-4 flex items-center gap-3">
                  {React.createElement(statusConfig[result.status].icon, {
                    size: 36,
                    className: statusConfig[result.status].color,
                  })}
                  <div className="flex-1">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${statusConfig[result.status].badge}`}
                    >
                      {statusConfig[result.status].label}
                    </span>
                    <p className="text-xs text-gray-600 mt-1">
                      {statusConfig[result.status].description}
                    </p>
                  </div>
                </div>

                {/* Product Info */}
                <div className="bg-white p-4 border-t border-gray-100">
                  <h3 className="text-lg font-bold text-[#0a192f] mb-2">{result.productName}</h3>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-gray-50 rounded-lg p-2">
                      <span className="text-gray-500 block">Mã SP</span>
                      <span className="font-bold text-[#0a192f] font-mono">{result.sku}</span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <span className="text-gray-500 block">Serial</span>
                      <span className="font-bold text-[#0a192f] font-mono">{result.serial}</span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <span className="text-gray-500 block">Lượt quét</span>
                      <span className={`font-bold ${result.scanCount > result.maxScans ? 'text-red-600' : 'text-[#0a192f]'}`}>
                        {result.scanCount}/{result.maxScans}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <span className="text-gray-500 block">Thời điểm</span>
                      <span className="font-bold text-[#0a192f]">
                        {result.verifiedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Expandable details */}
                  {(result.brand || result.manufacturer || result.mfgDate || result.expiryDate || result.batchNumber) && (
                    <>
                      <button
                        onClick={() => setExpandedResult(!expandedResult)}
                        className="flex items-center gap-1 text-xs text-blue-600 font-semibold mt-3 hover:text-blue-800"
                      >
                        {expandedResult ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {expandedResult ? 'Thu gọn' : 'Xem chi tiết'}
                      </button>

                      {expandedResult && (
                        <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                          {result.brand && (
                            <div className="bg-gray-50 rounded-lg p-2">
                              <span className="text-gray-500 block">Thương hiệu</span>
                              <span className="font-bold text-[#0a192f]">{result.brand}</span>
                            </div>
                          )}
                          {result.manufacturer && (
                            <div className="bg-gray-50 rounded-lg p-2">
                              <span className="text-gray-500 block">Nhà sản xuất</span>
                              <span className="font-bold text-[#0a192f]">{result.manufacturer}</span>
                            </div>
                          )}
                          {result.mfgDate && (
                            <div className="bg-gray-50 rounded-lg p-2">
                              <span className="text-gray-500 block">Ngày sản xuất</span>
                              <span className="font-bold text-[#0a192f]">{result.mfgDate}</span>
                            </div>
                          )}
                          {result.expiryDate && (
                            <div className="bg-gray-50 rounded-lg p-2">
                              <span className="text-gray-500 block">Hạn sử dụng</span>
                              <span className="font-bold text-[#0a192f]">{result.expiryDate}</span>
                            </div>
                          )}
                          {result.batchNumber && (
                            <div className="bg-gray-50 rounded-lg p-2 col-span-2">
                              <span className="text-gray-500 block">Mã lô sản xuất</span>
                              <span className="font-bold text-[#0a192f] font-mono">{result.batchNumber}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => {
                        setResult(null);
                        setManualCode('');
                      }}
                      className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-200 transition-colors"
                    >
                      Quét mã khác
                    </button>
                    {(result.status === 'suspicious' || result.status === 'unknown') && (
                      <button
                        onClick={() => setActiveTab('report')}
                        className="flex-1 py-2.5 bg-[#da251d] text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-1"
                      >
                        <AlertTriangle size={14} />
                        Báo cáo nghi vấn
                      </button>
                    )}
                  </div>
                </div>

                {/* Legal notice */}
                <div className="bg-[#0a192f] text-white px-4 py-2.5 flex items-center gap-2">
                  <div className="w-6 h-6 bg-[#da251d] rounded-full flex items-center justify-center shrink-0">
                    <span className="text-[6px] font-black">ACF</span>
                  </div>
                  <p className="text-[10px] leading-tight">
                    Kết quả xác thực được bảo vệ bởi chữ ký số. Làm căn cứ xử lý theo Điều 341 BLHS.
                    Tổng đài: <span className="font-bold">1900.066.689</span>
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── TAB: HISTORY ──────────────────────────────────────── */}
        {activeTab === 'history' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-[#0a192f]">Lịch sử quét</h2>
              <button
                onClick={loadHistory}
                disabled={loadingHistory}
                className="text-xs text-blue-600 font-semibold hover:text-blue-800 flex items-center gap-1"
              >
                {loadingHistory ? <Loader2 size={12} className="animate-spin" /> : <History size={12} />}
                Làm mới
              </button>
            </div>

            {loadingHistory ? (
              <div className="flex flex-col items-center py-12 gap-3">
                <Loader2 size={28} className="animate-spin text-gray-400" />
                <p className="text-sm text-gray-500">Đang tải lịch sử...</p>
              </div>
            ) : scanHistory.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center shadow-sm">
                <History size={40} className="text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-gray-600">Chưa có lịch sử quét</p>
                <p className="text-xs text-gray-400 mt-1">
                  Quét mã QR trên sản phẩm để bắt đầu xác thực.
                </p>
                <button
                  onClick={() => setActiveTab('scan')}
                  className="mt-4 px-4 py-2 bg-[#0a192f] text-white rounded-lg text-sm font-semibold hover:bg-[#112240] transition-colors"
                >
                  Quét ngay
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {scanHistory.map((record) => {
                  const cfg = statusConfig[record.status];
                  return (
                    <div
                      key={record.id}
                      className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm flex items-center gap-3 hover:border-gray-300 transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-full ${cfg.bg} flex items-center justify-center shrink-0`}>
                        {React.createElement(cfg.icon, { size: 20, className: cfg.color })}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#0a192f] truncate">{record.productName}</p>
                        <p className="text-xs text-gray-500">
                          {record.sku} &middot; Quét {record.scanCount}/{record.maxScans}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.badge}`}>
                          {cfg.label}
                        </span>
                        <p className="text-[10px] text-gray-400 mt-1">
                          {record.scannedAt.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}{' '}
                          {record.scannedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ─── TAB: REPORT ───────────────────────────────────────── */}
        {activeTab === 'report' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0a192f]">Báo cáo sự cố</h2>
              <p className="text-xs text-gray-500 mt-1">
                Gửi báo cáo nếu phát hiện sản phẩm giả mạo hoặc vấn đề về mã QR.
              </p>
            </div>

            {reportSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
                <ShieldCheck size={40} className="text-emerald-500 mx-auto mb-3" />
                <p className="text-sm font-bold text-emerald-800">Báo cáo đã được gửi thành công!</p>
                <p className="text-xs text-emerald-600 mt-1">
                  Đội ngũ ACF sẽ xem xét và phản hồi trong vòng 24 giờ.
                </p>
                <button
                  onClick={() => setReportSuccess(false)}
                  className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  Gửi báo cáo khác
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-4">
                {/* Related product info */}
                {result && (
                  <div className="bg-gray-50 rounded-lg p-3 text-xs">
                    <p className="text-gray-500 mb-1">Sản phẩm liên quan:</p>
                    <p className="font-bold text-[#0a192f]">
                      {result.productName} — {result.sku} / {result.serial}
                    </p>
                  </div>
                )}

                {/* Report type */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Loại sự cố</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'fake' as const, label: 'Hàng giả', icon: ShieldX },
                      { key: 'damaged_qr' as const, label: 'QR hỏng', icon: ScanLine },
                      { key: 'other' as const, label: 'Khác', icon: HelpCircle },
                    ].map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => setReportType(key)}
                        className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg border-2 text-xs font-semibold transition-colors ${
                          reportType === key
                            ? 'border-[#da251d] bg-red-50 text-[#da251d]'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <Icon size={18} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Mô tả chi tiết <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Mô tả sự cố bạn gặp phải: nơi mua, tình trạng sản phẩm, dấu hiệu nghi vấn..."
                    rows={4}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d] resize-none"
                  />
                </div>

                {/* Contact */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Thông tin liên hệ (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    value={reportContact}
                    onChange={(e) => setReportContact(e.target.value)}
                    placeholder="Số điện thoại hoặc email để nhận phản hồi"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-red-500 shrink-0" />
                    <p className="text-xs text-red-700">{error}</p>
                  </div>
                )}

                <button
                  onClick={handleSubmitReport}
                  disabled={reportSubmitting || !reportDescription.trim()}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[#da251d] text-white rounded-lg font-semibold text-sm hover:bg-[#b91c1c] transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
                >
                  {reportSubmitting ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  Gửi báo cáo
                </button>

                {/* Hotline */}
                <div className="bg-[#0a192f] rounded-lg p-3 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#da251d] rounded-full flex items-center justify-center shrink-0">
                    <MessageCircle size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-white font-semibold">Tổng đài chống hàng giả</p>
                    <p className="text-sm text-white font-bold">1900.066.689</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
