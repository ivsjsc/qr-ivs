import React, { useEffect, useState } from 'react';
import { acfmartApi, isFeatureUnavailableError, type QRBatch, type BatchStatus } from '../lib/acfmartApi';
import { useUserData } from '../hooks/useUserData';
import {
  Layers, Loader2, Download, Printer, CheckCircle2, XCircle, Clock,
  ShieldCheck, ShieldAlert, Package, ChevronLeft, ChevronRight, AlertTriangle,
} from 'lucide-react';

const STATUS_CONFIG: Record<BatchStatus, { label: string; color: string; icon: React.ElementType }> = {
  DRAFT:            { label: 'Nháp',           color: 'bg-slate-100 text-slate-700',  icon: Clock },
  PENDING_APPROVAL: { label: 'Chờ duyệt',     color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  APPROVED:         { label: 'Đã duyệt',      color: 'bg-blue-100 text-blue-800',    icon: CheckCircle2 },
  PRINTED:          { label: 'Đã in',          color: 'bg-indigo-100 text-indigo-800', icon: Printer },
  ACTIVE:           { label: 'Kích hoạt',      color: 'bg-green-100 text-green-800',  icon: ShieldCheck },
  REVOKED:          { label: 'Thu hồi',        color: 'bg-red-100 text-red-800',      icon: ShieldAlert },
};

const STATUS_FILTERS: { key: BatchStatus | 'ALL'; label: string }[] = [
  { key: 'ALL',              label: 'Tất cả' },
  { key: 'DRAFT',            label: 'Nháp' },
  { key: 'PENDING_APPROVAL', label: 'Chờ duyệt' },
  { key: 'APPROVED',         label: 'Đã duyệt' },
  { key: 'PRINTED',          label: 'Đã in' },
  { key: 'ACTIVE',           label: 'Kích hoạt' },
  { key: 'REVOKED',          label: 'Thu hồi' },
];

export default function BatchQRManager() {
  const { userData } = useUserData();
  const [batches, setBatches] = useState<QRBatch[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [featureUnavailable, setFeatureUnavailable] = useState(false);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<BatchStatus | 'ALL'>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const limit = 15;

  const isAdmin = userData?.role === 'admin' || userData?.role === 'owner';

  const fetchBatches = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await acfmartApi.listBatches({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        page,
        limit,
      });
      setBatches(data.batches);
      setTotal(data.total);
    } catch (err) {
      if (isFeatureUnavailableError(err)) setFeatureUnavailable(true);
      setError(err instanceof Error ? err.message : 'Loi tai du lieu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBatches(); }, [page, statusFilter]);

  const handleStatusChange = async (batchId: string, newStatus: BatchStatus, reason?: string) => {
    setUpdatingId(batchId);
    try {
      const updated = await acfmartApi.updateBatchStatus(batchId, newStatus, reason);
      setBatches(prev => prev.map(b => b.batchId === batchId ? updated : b));
    } catch {
      // silent
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDownload = async (batchId: string, format: 'pdf' | 'zpl') => {
    try {
      const url = await acfmartApi.getPrintFileUrl(batchId, format);
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.download = `qr-batch-${batchId}.${url.startsWith('blob:') ? 'json' : format}`;
      a.click();
      if (url.startsWith('blob:')) {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Không thể tải file in');
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide flex items-center gap-2">
          <Layers size={22} /> Kho Tem QR / Batch
        </h1>
        <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Quản lý tất cả batch tem QR đã tạo từ backend</p>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => { setStatusFilter(key); setPage(1); }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap ${
              statusFilter === key ? 'bg-[#da251d] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-[#da251d] mr-3" size={24} />
          <span className="text-sm text-slate-500 font-medium">Đang tải...</span>
        </div>
      ) : featureUnavailable ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
          <Package size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">Chưa có dữ liệu Kho tem QR</p>
          <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
            Backend hiện chưa có API danh sách batch QR cho seller. Frontend đã dừng gọi endpoint batch QR cũ không tồn tại.
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <XCircle size={32} className="text-[#da251d] mx-auto mb-2" />
          <p className="text-sm font-bold text-red-800">{error}</p>
        </div>
      ) : batches.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
          <Package size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-500">Chưa có batch nào</p>
          <p className="text-xs text-slate-400 mt-1">Tạo tem QR mới tại tab "Tạo tem QR"</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {batches.map(batch => {
              const cfg = STATUS_CONFIG[batch.status];
              const Icon = cfg.icon;
              const isUpdating = updatingId === batch.batchId;

              return (
                <div key={batch.batchId} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.color}`}>
                          <Icon size={11} className="mr-1" /> {cfg.label}
                        </span>
                        <span className="text-xs font-mono text-slate-400">{batch.batchId}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[#0a192f] truncate">{batch.productName}</h3>
                      <div className="flex items-center gap-4 mt-1.5 text-[11px] text-slate-400 flex-wrap">
                        <span>Số lượng: <strong className="text-slate-700">{batch.quantity.toLocaleString()}</strong></span>
                        <span>Serial: <span className="font-mono">{batch.serialStart} → {batch.serialEnd}</span></span>
                        <span>Tạo: {new Date(batch.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      {/* Download actions — only for APPROVED/PRINTED/ACTIVE */}
                      {['APPROVED', 'PRINTED', 'ACTIVE'].includes(batch.status) && (
                        <>
                          <button
                            onClick={() => handleDownload(batch.batchId, 'pdf')}
                            className="px-3 py-1.5 text-xs font-bold bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 flex items-center"
                          >
                            <Download size={12} className="mr-1" /> PDF
                          </button>
                          <button
                            onClick={() => handleDownload(batch.batchId, 'zpl')}
                            className="px-3 py-1.5 text-xs font-bold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 flex items-center"
                          >
                            <Printer size={12} className="mr-1" /> ZPL
                          </button>
                        </>
                      )}

                      {/* Seller: Submit for approval */}
                      {batch.status === 'DRAFT' && !isAdmin && (
                        <button
                          onClick={() => handleStatusChange(batch.batchId, 'PENDING_APPROVAL')}
                          disabled={isUpdating}
                          className="px-3 py-1.5 text-xs font-bold bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50"
                        >
                          {isUpdating ? '...' : 'Gửi duyệt'}
                        </button>
                      )}

                      {/* Seller: Mark as printed */}
                      {batch.status === 'APPROVED' && !isAdmin && (
                        <button
                          onClick={() => handleStatusChange(batch.batchId, 'PRINTED')}
                          disabled={isUpdating}
                          className="px-3 py-1.5 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {isUpdating ? '...' : 'Đánh dấu đã in'}
                        </button>
                      )}

                      {/* Seller: Activate */}
                      {batch.status === 'PRINTED' && !isAdmin && (
                        <button
                          onClick={() => handleStatusChange(batch.batchId, 'ACTIVE')}
                          disabled={isUpdating}
                          className="px-3 py-1.5 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                          {isUpdating ? '...' : 'Kích hoạt'}
                        </button>
                      )}

                      {/* Admin: Approve */}
                      {batch.status === 'PENDING_APPROVAL' && isAdmin && (
                        <>
                          <button
                            onClick={() => handleStatusChange(batch.batchId, 'APPROVED')}
                            disabled={isUpdating}
                            className="px-3 py-1.5 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                          >
                            {isUpdating ? '...' : 'Duyệt'}
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Lý do từ chối:');
                              if (reason) handleStatusChange(batch.batchId, 'REVOKED', reason);
                            }}
                            disabled={isUpdating}
                            className="px-3 py-1.5 text-xs font-bold bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                          >
                            Từ chối
                          </button>
                        </>
                      )}

                      {/* Admin: Revoke active batch */}
                      {batch.status === 'ACTIVE' && isAdmin && (
                        <button
                          onClick={() => {
                            const reason = prompt('Lý do thu hồi:');
                            if (reason) handleStatusChange(batch.batchId, 'REVOKED', reason);
                          }}
                          disabled={isUpdating}
                          className="px-3 py-1.5 text-xs font-bold bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center"
                        >
                          <AlertTriangle size={12} className="mr-1" /> Thu hồi
                        </button>
                      )}
                    </div>
                  </div>

                  {batch.revokedAt && (
                    <div className="mt-3 bg-red-50 border border-red-100 rounded-lg p-2 text-xs text-red-700">
                      <strong>Thu hồi:</strong> {batch.revokeReason} &middot; {new Date(batch.revokedAt).toLocaleString('vi-VN')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Trang {page} / {totalPages} &middot; Tổng {total} batch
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
