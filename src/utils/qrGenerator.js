import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import QRCode from 'qrcode';
import { db } from '../firebase'; // config chung với acfmart.vn

const QR_SECRET = import.meta.env.VITE_QR_HMAC_SECRET;

export async function generateUniqueQR(shopId, productId, variantId = null, metadata = {}) {
  const uid = crypto.randomUUID();
  const timestamp = Date.now();
  const shortCode = `ACF-${uid.slice(0, 8).toUpperCase()}`;

  const payload = {
    uid,
    shopId,
    productId,
    variantId,
    timestamp,
    shortCode,
    ...metadata
  };

  // Tạo signature
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(payload) + QR_SECRET);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const signature = Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  const qrData = {
    uid,
    shopId,
    productId,
    variantId,
    fullLink: `https://acfmart.vn/s/${shopId}/p/${productId}${variantId ? `/v/${variantId}` : ''}`,
    shortCode,
    status: 'active',
    signature,
    createdAt: serverTimestamp(),
    createdBy: 'ivs-qr-system',
    enterpriseId: metadata.enterpriseId || shopId,
    scanCount: 0
  };

  // Lưu vào collection riêng - KHÔNG ảnh hưởng acfmart
  await setDoc(doc(db, 'qr_codes', uid), qrData);

  const qrImage = await QRCode.toDataURL(qrData.fullLink, { width: 512, margin: 1 });

  return { ...qrData, qrImage };
}