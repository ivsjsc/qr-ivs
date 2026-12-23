import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertTriangle, Loader2, Upload } from 'lucide-react';

const READER_ID = 'qr-scan-reader';
const FILE_READER_ID = 'qr-scan-file-reader';

/**
 * Tách public code từ nội dung QR.
 * Hỗ trợ:
 *   - URL đầy đủ:  https://qr.acfmart.vn/verify/qr_ABC  -> qr_ABC
 *   - URL bất kỳ chứa /verify/<code>
 *   - Chuỗi mã thô: qr_ABC
 */
export function extractVerifyToken(text: string): string | null {
  const raw = (text ?? '').trim();
  if (!raw) return null;

  const fromVerifyPath = raw.match(/\/verify\/([^/?#\s]+)/i);
  if (fromVerifyPath?.[1]) {
    try {
      return decodeURIComponent(fromVerifyPath[1]);
    } catch {
      return fromVerifyPath[1];
    }
  }

  try {
    const url = new URL(raw);
    const lastSegment = url.pathname.split('/').filter(Boolean).pop();
    if (lastSegment) {
      try {
        return decodeURIComponent(lastSegment);
      } catch {
        return lastSegment;
      }
    }
    return null;
  } catch {
    // Không phải URL -> coi như mã thô (loại bỏ khoảng trắng/ký tự xuống dòng)
    return raw.split(/\s/)[0] || null;
  }
}

interface QrScanModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (token: string) => void;
}

export default function QrScanModal({ open, onClose, onDetected }: QrScanModalProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileScanning, setFileScanning] = useState(false);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (!scanner) return;
    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }
      scanner.clear();
    } catch {
      /* ignore cleanup errors */
    }
  }, []);

  const handleDetected = useCallback(
    (token: string) => {
      if (handledRef.current) return;
      handledRef.current = true;
      void stopCamera().then(() => onDetected(token));
    },
    [stopCamera, onDetected],
  );

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    handledRef.current = false;
    setError(null);
    setFileError(null);
    setStarting(true);

    const start = async () => {
      try {
        const scanner = new Html5Qrcode(READER_ID, { verbose: false });
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            const token = extractVerifyToken(decodedText);
            if (token && !cancelled) handleDetected(token);
          },
          () => {
            /* mỗi khung hình không đọc được -> bỏ qua */
          },
        );
        if (!cancelled) setStarting(false);
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error && /permission|denied|notallowed/i.test(err.message)
            ? 'Không truy cập được camera. Hãy cấp quyền camera, hoặc quét từ ảnh bên dưới.'
            : 'Không mở được camera (thiết bị không có camera hoặc đang bận). Bạn có thể quét từ ảnh bên dưới.';
        setError(message);
        setStarting(false);
      }
    };

    void start();

    return () => {
      cancelled = true;
      void stopCamera();
    };
  }, [open, handleDetected, stopCamera]);

  const scanFromFile = async (file: File) => {
    setFileError(null);
    setFileScanning(true);
    const fileScanner = new Html5Qrcode(FILE_READER_ID, { verbose: false });
    try {
      const decoded = await fileScanner.scanFile(file, false);
      const token = extractVerifyToken(typeof decoded === 'string' ? decoded : '');
      if (token) {
        handleDetected(token);
      } else {
        setFileError('Không đọc được mã QR hợp lệ trong ảnh.');
      }
    } catch {
      setFileError('Không tìm thấy mã QR trong ảnh. Hãy chọn ảnh rõ nét, chứa trọn mã QR.');
    } finally {
      try {
        fileScanner.clear();
      } catch {
        /* ignore */
      }
      setFileScanning(false);
    }
  };

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void scanFromFile(file);
  };

  if (!open) return null;

  const fileScanButton = (
    <>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={fileScanning}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border-2 border-[#da251d] text-[#da251d] text-sm font-black hover:bg-red-50 transition-colors disabled:opacity-60"
      >
        {fileScanning ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
        {fileScanning ? 'Đang đọc ảnh...' : 'Quét QR từ ảnh có sẵn'}
      </button>
      {fileError && <p className="mt-2 text-center text-xs text-[#da251d] font-medium">{fileError}</p>}
    </>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-[#0a192f] text-white">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Camera size={18} />
            Quét mã QR
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          {error ? (
            <div className="text-center py-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-3">
                <AlertTriangle size={28} className="text-[#da251d]" />
              </div>
              <p className="text-sm text-slate-700 font-medium mb-5">{error}</p>
              <div className="space-y-2">
                {fileScanButton}
                <button
                  onClick={onClose}
                  className="w-full px-5 py-2.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-bold"
                >
                  Đóng
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="relative mx-auto w-full aspect-square max-w-xs rounded-xl overflow-hidden bg-black">
                <div id={READER_ID} className="w-full h-full [&_video]:w-full [&_video]:h-full [&_video]:object-cover" />
                {starting && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-xs font-semibold">Đang mở camera...</span>
                  </div>
                )}
              </div>
              <p className="mt-4 text-center text-xs text-slate-500 font-medium">
                Đưa mã QR trên tem sản phẩm vào khung hình để xác minh tự động.
              </p>

              <div className="mt-3 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-bold text-slate-400 uppercase">hoặc</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="mt-3">{fileScanButton}</div>
            </>
          )}

          {/* Phần tử ẩn phục vụ quét từ ảnh */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFileChange}
          />
          <div id={FILE_READER_ID} className="hidden" />
        </div>
      </div>
    </div>
  );
}
