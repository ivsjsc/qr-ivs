import React, { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowRight, Camera, Lock, ScanLine, ShieldCheck } from 'lucide-react';
import QrScanModal from './QrScanModal';

export default function PublicLanding({ autoScan = false }: { autoScan?: boolean }) {
  const [token, setToken] = useState('');
  const [scanOpen, setScanOpen] = useState(autoScan);
  const navigate = useNavigate();

  const goToVerify = (value: string) => {
    const normalized = value.trim();
    if (normalized) {
      navigate(`/verify/${encodeURIComponent(normalized)}`);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goToVerify(token);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-[#0a192f]">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#da251d] text-white flex items-center justify-center font-black text-xs">
              IVS
            </div>
            <div>
              <p className="text-sm font-black uppercase leading-tight">QRVerified by IVS</p>
              <p className="text-[11px] text-slate-500 font-semibold">ACFMart trust verification</p>
            </div>
          </div>
          <Link
            to="/console"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            <Lock size={15} />
            Console
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-10 sm:py-14 grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-800 border border-green-100 px-3 py-1.5 rounded-full text-xs font-bold">
            <ShieldCheck size={14} />
            Public product verification
          </div>
          <div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-normal leading-tight">
              Xác minh QR chống hàng giả từ ACFMart
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-600 font-medium max-w-2xl">
              Quét mã trên tem hoặc nhập mã xác minh để kiểm tra trạng thái sản phẩm. Trang xác minh công khai không yêu cầu đăng nhập.
            </p>
          </div>

          <form onSubmit={submit} className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 shadow-sm max-w-xl">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider" htmlFor="qr-token">
              Mã xác minh
            </label>
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <input
                id="qr-token"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="Nhập public code trên tem QR"
                className="flex-1 px-4 py-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#da251d] focus:border-[#da251d]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#da251d] text-white text-sm font-black"
              >
                Xác minh
                <ArrowRight size={16} className="ml-2" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-bold text-slate-400 uppercase">hoặc</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => setScanOpen(true)}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border-2 border-[#da251d] text-[#da251d] text-sm font-black hover:bg-red-50 transition-colors"
            >
              <Camera size={18} />
              Quét mã QR bằng camera
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Mẫu tem</p>
              <p className="text-sm font-bold text-slate-700">Mã thật do backend cấp sau duyệt</p>
            </div>
            <ScanLine className="text-[#da251d]" size={24} />
          </div>
          <div className="mx-auto w-fit border-4 border-[#da251d] rounded-xl p-3 bg-white">
            <QRCodeSVG value="https://qr.acfmart.vn/verify/SAMPLE" size={180} level="H" />
          </div>
          <button
            type="button"
            onClick={() => setScanOpen(true)}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#da251d] text-white text-sm font-black"
          >
            <Camera size={16} />
            Mở camera quét tem
          </button>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <StatusPill label="Public" value="/verify/:token" />
            <StatusPill label="Console" value="OWNER/ADMIN" />
            <StatusPill label="API" value="/v1/verify" />
          </div>
        </div>
      </section>

      <QrScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onDetected={(detected) => {
          setScanOpen(false);
          goToVerify(detected);
        }}
      />
    </main>
  );
}

function StatusPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-2">
      <p className="text-[10px] font-black text-slate-400 uppercase">{label}</p>
      <p className="text-[11px] font-bold text-slate-700 truncate">{value}</p>
    </div>
  );
}
