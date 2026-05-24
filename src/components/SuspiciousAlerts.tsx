import React, { useEffect, useState } from 'react';
import { acfmartApi, isFeatureUnavailableError, type SuspiciousAlert } from '../lib/acfmartApi';
import { ShieldAlert, CheckCircle2, Loader2, XCircle, MapPin, Clock, AlertTriangle } from 'lucide-react';

const SEVERITY_CONFIG: Record<string, { label: string; color: string }> = {
  LOW:      { label: 'Thấp',     color: 'bg-blue-100 text-blue-800' },
  MEDIUM:   { label: 'Trung bình', color: 'bg-yellow-100 text-yellow-800' },
  HIGH:     { label: 'Cao',      color: 'bg-orange-100 text-orange-800' },
  CRITICAL: { label: 'Nghiêm trọng', color: 'bg-red-100 text-red-800' },
};

export default function SuspiciousAlerts() {
  const [alerts, setAlerts] = useState<SuspiciousAlert[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [featureUnavailable, setFeatureUnavailable] = useState(false);
  const [showResolved, setShowResolved] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await acfmartApi.getSuspiciousAlerts({ resolved: showResolved, limit: 50 });
      setAlerts(data.alerts);
      setTotal(data.total);
    } catch (err) {
      if (isFeatureUnavailableError(err)) setFeatureUnavailable(true);
      setError(err instanceof Error ? err.message : 'Loi tai du lieu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAlerts(); }, [showResolved]);

  const handleResolve = async (alertId: string) => {
    setResolvingId(alertId);
    try {
      await acfmartApi.resolveAlert(alertId);
      setAlerts(prev => prev.filter(a => a.id !== alertId));
      setTotal(prev => prev - 1);
    } catch {
      // silent
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide flex items-center gap-2">
            <ShieldAlert size={22} className="text-[#da251d]" /> Cảnh Báo Nghi Vấn
          </h1>
          <p className="text-gray-500 mt-1 font-medium text-xs sm:text-sm">Phát hiện quét QR bất thường hoặc có dấu hiệu giả mạo</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowResolved(false)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg ${!showResolved ? 'bg-[#da251d] text-white' : 'bg-slate-200 text-slate-700'}`}
          >
            Chưa xử lý ({total})
          </button>
          <button
            onClick={() => setShowResolved(true)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg ${showResolved ? 'bg-[#da251d] text-white' : 'bg-slate-200 text-slate-700'}`}
          >
            Đã xử lý
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-[#da251d] mr-3" size={24} />
          <span className="text-sm text-slate-500 font-medium">Đang tải...</span>
        </div>
      ) : featureUnavailable ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
          <ShieldAlert size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">Chưa có dữ liệu Cảnh báo</p>
          <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto">
            Backend hiện chưa có API cảnh báo nghi vấn cho seller. Frontend không còn gọi endpoint cảnh báo cũ không tồn tại.
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <XCircle size={32} className="text-[#da251d] mx-auto mb-2" />
          <p className="text-sm font-bold text-red-800">{error}</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-10 text-center">
          <CheckCircle2 size={40} className="text-green-400 mx-auto mb-3" />
          <p className="text-sm font-bold text-green-700">
            {showResolved ? 'Không có cảnh báo đã xử lý' : 'Không có cảnh báo mới'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map(alert => {
            const sev = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.MEDIUM;
            return (
              <div key={alert.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sev.color}`}>
                        <AlertTriangle size={10} className="mr-1" /> {sev.label}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{alert.serial}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0a192f]">{alert.productName}</h3>
                    <p className="text-xs text-slate-600 mt-1">{alert.reason}</p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {new Date(alert.detectedAt).toLocaleString('vi-VN')}
                      </span>
                      {alert.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={11} /> {alert.location}
                        </span>
                      )}
                      <span>Quét {alert.scanCount} lần</span>
                    </div>
                  </div>

                  {!alert.resolved && (
                    <button
                      onClick={() => handleResolve(alert.id)}
                      disabled={resolvingId === alert.id}
                      className="px-4 py-2 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 whitespace-nowrap"
                    >
                      {resolvingId === alert.id ? 'Đang xử lý...' : 'Đánh dấu đã xử lý'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
