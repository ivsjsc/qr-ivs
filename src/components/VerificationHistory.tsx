import React, { useEffect, useState } from 'react';
import { acfmartApi, isFeatureUnavailableError, type VerificationLog } from '../lib/acfmartApi';
import { History, CheckCircle2, XCircle, AlertTriangle, ShieldAlert, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const RESULT_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  VALID:      { label: 'Hợp lệ',    color: 'bg-green-100 text-green-800',  icon: CheckCircle2 },
  INVALID:    { label: 'Không hợp lệ', color: 'bg-red-100 text-red-800',   icon: XCircle },
  SUSPICIOUS: { label: 'Nghi vấn',  color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
  REVOKED:    { label: 'Thu hồi',   color: 'bg-slate-100 text-slate-800',  icon: ShieldAlert },
};

export default function VerificationHistory() {
  const [logs, setLogs] = useState<VerificationLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [featureUnavailable, setFeatureUnavailable] = useState(false);
  const limit = 20;

  const fetchLogs = async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await acfmartApi.getVerificationHistory({ page: p, limit });
      setLogs(data.logs);
      setTotal(data.total);
    } catch (err) {
      if (isFeatureUnavailableError(err)) setFeatureUnavailable(true);
      setError(err instanceof Error ? err.message : 'Loi tai du lieu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(page); }, [page]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide flex items-center gap-2">
          <History size={22} /> Lịch Sử Xác Minh
        </h1>
        <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Theo dõi tất cả lượt quét QR của sản phẩm</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-[#da251d] mr-3" size={24} />
          <span className="text-sm text-slate-500 font-medium">Đang tải...</span>
        </div>
      ) : featureUnavailable ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
          <History size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">Chưa có dữ liệu Lịch sử</p>
          <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
            Backend hiện chưa có API lịch sử xác minh cho seller. Frontend không còn gọi endpoint lịch sử cũ không tồn tại.
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <XCircle size={32} className="text-[#da251d] mx-auto mb-2" />
          <p className="text-sm font-bold text-red-800">{error}</p>
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
          <History size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-500">Chưa có lịch sử xác minh nào</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-slate-500 font-semibold border-b border-slate-200 bg-slate-50">
                    <th className="py-3 px-4">Serial</th>
                    <th className="py-3 px-4">Sản phẩm</th>
                    <th className="py-3 px-4">Thời gian</th>
                    <th className="py-3 px-4">Vị trí</th>
                    <th className="py-3 px-4">Kết quả</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {logs.map(log => {
                    const cfg = RESULT_CONFIG[log.result] || RESULT_CONFIG.INVALID;
                    const Icon = cfg.icon;
                    return (
                      <tr key={log.id} className="hover:bg-slate-50 text-sm">
                        <td className="py-3 px-4 font-mono text-xs font-bold text-slate-700">{log.serial}</td>
                        <td className="py-3 px-4 font-medium text-slate-800">{log.productName}</td>
                        <td className="py-3 px-4 text-xs text-slate-500">
                          {new Date(log.scannedAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500">{log.location || 'N/A'}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${cfg.color}`}>
                            <Icon size={12} className="mr-1" /> {cfg.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Trang {page} / {totalPages} &middot; Tổng {total} bản ghi
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50 flex items-center"
                >
                  <ChevronLeft size={14} className="mr-1" /> Trước
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50 flex items-center"
                >
                  Sau <ChevronRight size={14} className="ml-1" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
