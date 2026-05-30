import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertTriangle, Loader2 } from 'lucide-react';

const READER_ID = 'qr-scan-reader';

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
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    handledRef.current = false;
    setError(null);
    setStarting(true);

    const stop = async () => {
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
    };

    const start = async () => {
      try {
        const scanner = new Html5Qrcode(READER_ID, { verbose: false });
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText) => {
            if (handledRef.current) return;
            const token = extractVerifyToken(decodedText);
            if (!token) return;
            handledRef.current = true;
            void stop().then(() => {
              if (!cancelled) onDetected(token);
            });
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
            ? 'Không truy cập được camera. Hãy cấp quyền camera cho trình duyệt rồi thử lại.'
            : 'Không khởi động được camera. Thiết bị có thể không có camera hoặc đang bị ứng dụng khác sử dụng.';
        setError(message);
        setStarting(false);
      }
    };

    void start();

    return () => {
      cancelled = true;
      void stop();
    };
  }, [open, onDetected]);

  if (!open) return null;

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
            <div className="text-center py-8">
              <div className="mx-auto w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-3">
                <AlertTriangle size={28} className="text-[#da251d]" />
              </div>
              <p className="text-sm text-slate-700 font-medium">{error}</p>
              <button
                onClick={onClose}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#da251d] text-white text-sm font-black"
              >
                Đóng
              </button>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
