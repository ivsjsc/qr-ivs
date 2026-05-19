import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck, MapPin, Calendar, Smartphone, PhoneCall, Scale } from 'lucide-react';

export default function MobileVerification() {
  const [isScanning, setIsScanning] = useState(true);

  return (
    <div className="bg-[#f8fafc] flex flex-col items-center justify-center p-4 w-full min-h-screen pb-20">
      <div className="text-center mb-4 relative z-10 w-full max-w-[375px]">
         <h2 className="text-xl sm:text-2xl font-black text-[#0a192f] uppercase tracking-wide">Mô Phỏng Quét QR</h2>
         <p className="text-xs sm:text-sm font-semibold text-[#da251d] mt-1 bg-red-100 rounded-full inline-block px-4 py-1">ỨNG DỤNG XÁC THỰC CỦA ACF CENTER</p>
      </div>

      <div className="relative w-full max-w-[300px] sm:max-w-[375px] h-[600px] sm:h-[750px] bg-slate-900 rounded-[44px] shadow-2xl border-[8px] sm:border-[12px] border-slate-900 overflow-hidden flex flex-col ring-1 ring-white/10">
        <div className="absolute top-0 inset-x-0 h-6 bg-slate-900 rounded-b-3xl mx-auto w-32 sm:w-40 z-50"></div>

        {isScanning ? (
          <div className="flex-1 flex flex-col relative">
            <div className="absolute inset-x-0 top-0 h-24 sm:h-28 bg-gradient-to-b from-black/80 to-transparent z-10 flex pt-8 sm:pt-10 px-4 sm:px-6 items-start justify-between">
               <div>
                  <span className="text-white text-base sm:text-lg font-black tracking-wider uppercase drop-shadow-sm flex items-center"><ShieldCheck className="mr-1" size={18} sm:size={20} /> ACF GUARD</span>
                  <p className="text-[10px] sm:text-[11px] text-zinc-300 font-medium">Trung Kâm Kỹ Thuật Chống Hàng Giả</p>
               </div>
               <Smartphone className="text-white mt-1" size={18} sm:size={20} />
            </div>
            
            <div className="flex-1 flex items-center justify-center relative bg-black/90">
               <div className="w-48 h-48 sm:w-64 sm:h-64 border-[3px] border-white/20 relative rounded-lg">
                 <div className="absolute -top-1 -left-1 w-8 h-8 sm:w-10 sm:h-10 border-t-8 border-l-8 border-[#da251d] rounded-tl-lg"></div>
                 <div className="absolute -top-1 -right-1 w-8 h-8 sm:w-10 sm:h-10 border-t-8 border-r-8 border-[#da251d] rounded-tr-lg"></div>
                 <div className="absolute -bottom-1 -left-1 w-8 h-8 sm:w-10 sm:h-10 border-b-8 border-l-8 border-[#da251d] rounded-bl-lg"></div>
                 <div className="absolute -bottom-1 -right-1 w-8 h-8 sm:w-10 sm:h-10 border-b-8 border-r-8 border-[#da251d] rounded-br-lg"></div>
                 
                 <div className="absolute top-0 inset-x-0 h-1 bg-[#da251d] shadow-[0_0_16px_rgba(218,37,29,1)] animate-[scan_2s_ease-in-out_infinite]"></div>
               </div>
            </div>

            <div className="absolute bottom-8 sm:bottom-10 left-0 right-0 flex justify-center z-10">
               <button 
                 onClick={() => setIsScanning(false)}
                 className="px-6 sm:px-8 py-2.5 sm:py-3.5 bg-white text-[#da251d] rounded-full font-black tracking-wide border-2 border-transparent hover:bg-slate-100 transition shadow-[0_0_20px_rgba(255,255,255,0.2)] text-[13px] sm:text-[15px]"
               >
                 GIẢ LẬP QUÉT THÀNH CÔNG
               </button>
            </div>
            
            <style dangerouslySetInnerHTML={{__html: `@keyframes scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }`}} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col bg-slate-50 overflow-y-auto">
             <div className="bg-[#da251d] flex flex-col items-center justify-center pt-10 sm:pt-14 pb-6 sm:pb-8 px-4 sm:px-5 w-full shrink-0 shadow-lg relative rounded-b-[40px] z-10">
                <div className="absolute top-4 sm:top-6 left-3 sm:left-5 text-white/60">
                   <ShieldCheck size={24} sm:size={28} />
                </div>
                <div className="bg-white p-2 sm:p-3 rounded-2xl flex items-center justify-center mb-3 sm:mb-4 shadow-xl">
                  <CheckCircle2 size={36} sm:size={44} className="text-[#da251d]" />
                </div>
                <h1 className="text-lg sm:text-xl font-black uppercase tracking-widest text-center text-white mb-1">Xác Thực ACF</h1>
                <p className="text-[11px] sm:text-[13px] text-red-50 bg-red-900/30 px-3 py-1 rounded-full font-semibold border border-white/10 uppercase">
                  Sản Phẩm Đạt Tiêu Chuẩn 
                </p>
             </div>

             <div className="flex-1 px-4 sm:px-5 pt-6 sm:pt-8 pb-24 sm:pb-32 space-y-4 sm:space-y-5 relative">
                
                <div className="bg-white rounded-2xl p-3 sm:p-4 flex space-x-3 sm:space-x-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 ring-1 ring-black/5">
                   <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-xl flex flex-col items-center justify-center shrink-0 border border-slate-200">
                      <div className="text-[#0a192f] font-black text-center leading-tight text-sm">HT-NANO</div>
                      <div className="text-[8px] sm:text-[9px] text-slate-500 font-bold mt-1">SƠN NƯỚC</div>
                   </div>
                   <div className="flex-1 pt-1 flex flex-col justify-center">
                      <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 mb-1 tracking-wider uppercase">Mã Truy Xuất: <span className="text-slate-700">HT-INT-2026</span></p>
                      <h2 className="text-[13px] sm:text-[15px] font-black text-[#0a192f] leading-snug">Sơn Nước Nội Thất Cao Cấp HT-NANO</h2>
                   </div>
                </div>

                <div>
                  <h3 className="font-black tracking-wider text-slate-400 uppercase text-[10px] sm:text-[11px] px-2 mb-2">Hồ Sơ Doanh Nghiệp</h3>
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-50">
                     <div className="p-3 sm:p-4 flex items-start">
                        <div className="bg-blue-50 p-1.5 sm:p-2 rounded-xl text-blue-600 mr-3 ring-1 ring-blue-100"><Calendar size={16} sm:size={18} /></div>
                        <div>
                          <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase">Ngày Xét Duyệt / Cấp Mã</p>
                          <p className="text-xs sm:text-sm font-bold text-[#0a192f] mt-0.5">11 / 05 / 2026</p>
                        </div>
                     </div>
                     <div className="p-3 sm:p-4 flex items-start">
                        <div className="bg-indigo-50 p-1.5 sm:p-2 rounded-xl text-indigo-600 mr-3 ring-1 ring-indigo-100"><MapPin size={16} sm:size={18} /></div>
                        <div>
                          <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase">Đơn vị chủ quản</p>
                          <p className="text-xs sm:text-sm font-bold text-[#0a192f] mt-0.5">CTY TNHH CÔNG NGHỆ NANO THT</p>
                          <p className="text-[10px] sm:text-[12px] text-slate-500 mt-1 font-medium leading-relaxed">Sản phẩm đã được Trung tâm kỹ thuật chống hàng giả thẩm định hồ sơ.</p>
                        </div>
                     </div>
                  </div>
                </div>
                
                <div className="bg-red-50 border border-red-100 rounded-2xl p-3 sm:p-4 ring-1 ring-red-900/5 relative overflow-hidden">
                   <div className="absolute right-0 bottom-0 opacity-5 -mb-3 -mr-3 sm:-mb-4 sm:-mr-4 text-[#da251d]">
                     <Scale size={60} sm:size={80} />
                   </div>
                   <div className="flex items-start relative z-10">
                     <Scale className="text-[#da251d] shrink-0 mt-0.5 mr-2 sm:mr-3" size={18} sm:size={20} />
                     <div>
                       <h4 className="text-[11px] sm:text-[12px] font-black uppercase text-[#da251d] mb-1">Căn Cứ Pháp Lý (NĐ 98/2020)</h4>
                       <p className="text-[10px] sm:text-[11px] text-red-900 font-medium leading-relaxed text-justify">
                         Sản phẩm được Trung tâm Kỹ thuật Chống hàng giả ACF cấp Mã QRCode duy nhất để in lên bao bì, <strong>làm căn cứ xử lý hành vi làm giả theo Điều 341 Bộ Luật Hình Sự (BLHS).</strong>
                       </p>
                     </div>
                   </div>
                </div>
             </div>

             <div className="absolute bottom-0 inset-x-0 pb-4 sm:pb-6 pt-4 px-4 sm:px-5 bg-gradient-to-t from-white via-white to-transparent">
                <button className="w-full flex items-center justify-center bg-[#0a192f] text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-900/20 active:scale-95 transition-transform text-[13px] sm:text-[14px] uppercase tracking-wide">
                   <PhoneCall size={16} sm:size={18} className="mr-2" />
                   TỔNG ĐÀI ACF: 1900 066 689
                </button>
                <button 
                   onClick={() => setIsScanning(true)}
                   className="mt-3 text-slate-500 text-[12px] sm:text-[13px] font-bold py-2 w-full text-center uppercase tracking-wider hover:text-slate-800"
                >
                   Quét Mã Mới
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}