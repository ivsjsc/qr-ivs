import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';

export default function Verify() {
  const { uid } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyQR = async () => {
      const qrRef = doc(db, 'qr_codes', uid);
      const snap = await getDoc(qrRef);

      if (!snap.exists()) {
        setResult({ status: 'invalid', message: 'QR Code không tồn tại' });
      } else {
        const data = snap.data();
        
        await updateDoc(qrRef, { scanCount: increment(1) });

        setResult({
          status: data.status === 'active' ? 'genuine' : 'suspicious',
          message: data.status === 'active' ? 'HÀNG CHÍNH HÃNG' : 'Cần kiểm tra thêm',
          productInfo: data,
          scannedAt: new Date()
        });
      }
      setLoading(false);
    };

    verifyQR();
  }, [uid]);

  if (loading) return <div>Đang xác thực...</div>;

  return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1 style={{ color: result.status === 'genuine' ? 'green' : 'red' }}>
        {result.message}
      </h1>
      <p>UID: {uid}</p>
      <p>Link: {result.productInfo?.fullLink}</p>
      <button onClick={() => window.location.href = result.productInfo?.fullLink}>
        Xem chi tiết sản phẩm
      </button>
    </div>
  );
}