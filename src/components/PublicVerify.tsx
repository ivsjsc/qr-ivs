import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { acfmartApi, type VerifyResult } from '../lib/acfmartApi';
import { ShieldCheck, ShieldAlert, Loader2, CheckCircle2, XCircle, AlertTriangle, PhoneCall, Calendar, MapPin, Package } from 'lucide-react';

export default function PublicVerify() {
  const { token } = useParams<{ token: string }>();
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Mã xác minh không hợp lệ');
      setLoading(false);
      return;
    }
    acfmartApi.verifyToken(token)
      .then(setResult)
      .catch(err => setError(err.message || 'Không thể xác minh mã QR'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#da251d] mx-auto mb-4" />
          <p className="text-sm font-semibold text-slate-600">Đang xác minh sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
        <div className="max-w-sm w-full text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <XCircle size={40} className="text-[#da251d]" />
          </div>
          <h1 className="text-xl font-black text-[#0a192f] uppercase mb-2">Không Thể Xác Minh</h1>
          <p className="text-sm text-slate-600 mb-6">{error || 'Mã QR không tồn tại hoặc đã hết hiệu lực'}</p>
          <Link
            to="/scan"
            className="mb-4 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#da251d] text-[#da251d] text-sm font-black"
          >
            Quét mã khác
          </Link>
          <div className="bg-red-50 border border-red-100 rounded-xl p-4">
            <p className="text-xs font-bold text-[#da251d] uppercase mb-1">Nghi ngờ hàng giả?</p>
            <p className="text-xs text-slate-600">Liên hệ Tổng đài ACF để được hỗ trợ</p>
            <a href="tel:1900066689" className="mt-3 inline-flex items-center bg-[#da251d] text-white px-4 py-2 rounded-lg text-sm font-bold">
              <PhoneCall size={14} className="mr-2" /> 1900 066 689
            </a>
          </div>
        </div>
      </div>
    );
  }

  const isValid = result.valid && result.status === 'ACTIVE';
  const isRevoked = result.status === 'REVOKED';

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center p-4 pb-20">
      {/* Header */}
      <div className="w-full max-w-md">
        <div className="text-center mb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-[#da251d] flex items-center justify-center text-white shadow-lg border-4 border-white">
            <ShieldCheck size={28} />
          </div>
          <p className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            QR Verified by IVS / ACFMart
          </p>
        </div>

        {/* Status banner */}
        <div className={`rounded-2xl p-6 text-center mb-4 shadow-lg ${
          isValid ? 'bg-gradient-to-br from-green-500 to-green-600' :
          isRevoked ? 'bg-gradient-to-br from-red-500 to-red-600' :
          'bg-gradient-to-br from-yellow-500 to-yellow-600'
        }`}>
          <div className="bg-white/20 p-3 rounded-xl inline-flex mb-3">
            {isValid ? <CheckCircle2 size={36} className="text-white" /> :
             isRevoked ? <XCircle size={36} className="text-white" /> :
             <AlertTriangle size={36} className="text-white" />}
          </div>
          <h1 className="text-lg font-black text-white uppercase tracking-wider">
            {isValid ? 'Sản Phẩm Chính Hãng' :
             isRevoked ? 'Mã Đã Thu Hồi' :
             'Cảnh Báo Nghi Vấn'}
          </h1>
          <p className="text-xs text-white/80 mt-1 font-medium">
            {isValid ? 'Đã xác thực bởi hệ thống ACF' :
             isRevoked ? 'Mã QR này đã bị thu hồi' :
             'Mã QR này có dấu hiệu bất thường'}
          </p>
        </div>

        {result.suspicious && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 flex items-start">
            <ShieldAlert className="text-yellow-600 shrink-0 mt-0.5 mr-2" size={18} />
            <div>
              <p className="text-xs font-bold text-yellow-800">Cảnh báo bất thường</p>
              <p className="text-xs text-yellow-700 mt-0.5">{result.suspiciousReason || 'Phát hiện hoạt động quét bất thường'}</p>
            </div>
          </div>
        )}

        {/* Product info */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-4">
          <div className="p-4 border-b border-slate-50">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                <Package size={24} className="text-slate-400" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Mã: {result.sku} &middot; Serial: {result.serial}
                </p>
                <h2 className="text-sm font-black text-[#0a192f] mt-0.5">{result.productName}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{result.brand}</p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-50">
            <div className="p-4 flex items-start gap-3">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                <Calendar size={16} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Ngày cấp mã</p>
                <p className="text-xs font-bold text-[#0a192f] mt-0.5">
                  {result.issuedAt ? new Date(result.issuedAt).toLocaleDateString('vi-VN') : 'Backend chưa cung cấp'}
                </p>
              </div>
            </div>
            <div className="p-4 flex items-start gap-3">
              <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Doanh nghiệp</p>
                <p className="text-xs font-bold text-[#0a192f] mt-0.5">{result.vendor.name}</p>
                {result.vendor.verified && (
                  <span className="inline-flex items-center mt-1 text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                    <CheckCircle2 size={10} className="mr-1" /> Đã xác minh ACF
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 flex items-start gap-3">
              <div className="bg-amber-50 p-2 rounded-lg text-amber-600">
                <ShieldCheck size={16} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Lượt quét</p>
                <p className="text-xs font-bold text-[#0a192f] mt-0.5">
                  {result.scanCount} / {result.maxScans} lượt
                </p>
                {result.scanCount >= result.maxScans && (
                  <p className="text-[10px] text-red-600 font-bold mt-0.5">Đã hết lượt quét cho phép</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hotline */}
        <a href="tel:1900066689"
          className="w-full flex items-center justify-center bg-[#0a192f] text-white font-bold py-3 rounded-xl shadow-lg text-sm uppercase tracking-wide">
          <PhoneCall size={16} className="mr-2" />
          Tổng đài ACF: 1900 066 689
        </a>

        <p className="text-center text-[10px] text-slate-400 mt-4">
          Hệ thống QR Verified by IVS &mdash; ACFMart.vn
        </p>
      </div>
    </div>
  );
}
