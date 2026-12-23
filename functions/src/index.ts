import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import cors from 'cors';
import { Request, Response } from 'express';

// Khởi tạo Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const auth = admin.auth();

// Middleware CORS
const corsHandler = cors({
  origin: ['https://qr-ivs.web.app'],
  credentials: true,
});

// Hàm lấy thông tin shop/vendor của seller đang đăng nhập
export const qrGuardVendorProfile = functions.https.onRequest(
  (req: Request, res: Response) => {
    return corsHandler(req, res, async () => {
      try {
        // Kiểm tra Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ error: 'Unauthorized' });
        }

        const idToken = authHeader.split('Bearer ')[1];
        const decodedToken = await auth.verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Kiểm tra vai trò người dùng (seller/admin/owner)
        const userRecord = await auth.getUser(uid);
        const role = userRecord.customClaims?.role;
        if (role !== 'seller' && role !== 'admin' && role !== 'owner') {
          return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
        }

        // Lấy thông tin shop từ collection 'shops'
        const shopRef = db.collection('shops').doc(uid);
        const shopSnap = await shopRef.get();

        if (!shopSnap.exists) {
          return res.status(404).json({ error: 'Shop not found' });
        }

        const shopData = shopSnap.data();
        res.status(200).json({
          uid,
          shopName: shopData?.name,
          shopEmail: shopData?.email,
          shopPhone: shopData?.phone,
          address: shopData?.address,
          verified: shopData?.verified || false,
        });
      } catch (error) {
        console.error('qrGuardVendorProfile error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
      return res;
    });
  }
);

// Hàm danh sách sản phẩm + tồn kho + variants (filter theo status)
export const qrGuardProducts = functions.https.onRequest(
  (req: Request, res: Response) => {
    return corsHandler(req, res, async () => {
      try {
        // Kiểm tra Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ error: 'Unauthorized' });
        }

        const idToken = authHeader.split('Bearer ')[1];
        const decodedToken = await auth.verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Kiểm tra vai trò người dùng
        const userRecord = await auth.getUser(uid);
        const role = userRecord.customClaims?.role;
        if (role !== 'seller' && role !== 'admin' && role !== 'owner') {
          return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
        }

        // Lấy tham số status từ query
        const status = req.query.status as string || 'approved';

        // Truy vấn sản phẩm thuộc shop của seller
        const productsRef = db.collection('products').where('shopId', '==', uid).where('status', '==', status);
        const productsSnapshot = await productsRef.get();

        const products: Array<{
          id: string;
          name: string;
          sku: string;
          totalStock: number;
          status: string;
          variants: any[];
          createdAt: string;
        }> = [];
        productsSnapshot.forEach((doc) => {
          const data = doc.data();
          products.push({
            id: doc.id,
            name: data.name,
            sku: data.sku,
            totalStock: data.totalStock,
            status: data.status,
            variants: data.variants || [],
            createdAt: data.createdAt?.toDate().toISOString(),
          });
        });

        res.status(200).json({ products });
      } catch (error) {
        console.error('qrGuardProducts error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
      return res;
    });
  }
);

// Hàm QR config chi tiết cho 1 sản phẩm (URL template, error correction, batch limits theo totalStock)
export const qrGuardQrConfig = functions.https.onRequest(
  (req: Request, res: Response) => {
    return corsHandler(req, res, async () => {
      try {
        // Kiểm tra Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({ error: 'Unauthorized' });
        }

        const idToken = authHeader.split('Bearer ')[1];
        const decodedToken = await auth.verifyIdToken(idToken);
        const uid = decodedToken.uid;

        // Kiểm tra vai trò người dùng
        const userRecord = await auth.getUser(uid);
        const role = userRecord.customClaims?.role;
        if (role !== 'seller' && role !== 'admin' && role !== 'owner') {
          return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
        }

        // Lấy productId từ query
        const productId = req.query.productId as string;
        if (!productId) {
          return res.status(400).json({ error: 'Missing productId parameter' });
        }

        // Lấy sản phẩm từ Firestore
        const productRef = db.collection('products').doc(productId);
        const productSnap = await productRef.get();
        if (!productSnap.exists) {
          return res.status(404).json({ error: 'Product not found' });
        }
        const productData = productSnap.data();

        // Kiểm tra ownership: seller chỉ thấy sản phẩm của mình
        if (productData?.shopId !== uid && role !== 'admin' && role !== 'owner') {
          return res.status(403).json({ error: 'Forbidden: product belongs to another seller' });
        }

        // Tính toán cấu hình QR theo totalStock
        const totalStock = productData?.totalStock || 0;
        const recommendedBatchSize = Math.min(500, totalStock);
        const maxPerBatch = Math.min(1000, totalStock);
        const maxTotal = totalStock;

        // Trả về cấu hình QR
        res.status(200).json({
          productId: productSnap.id,
          productName: productData?.name,
          shopId: productData?.shopId,
          qrConfig: {
            baseUrl: 'https://qr-ivs.web.app/verify',
            urlTemplate: `${process.env.PUBLIC_URL || 'https://qr-ivs.web.app/verify'}/{UUID}`,
            errorCorrection: 'Q', // Quartile (25%) - mức trung bình
            size: 300, // Kích thước QR code (px)
            margin: 4, // Lề xung quanh QR code
            colorDark: '#000000',
            colorLight: '#ffffff',
            logo: 'https://ivsacademy.edu.vn/logo.png', // Logo doanh nghiệp
            logoSize: 30, // Kích thước logo (%)
            logoMargin: 6, // Khoảng cách logo với QR
            logoCornerRadius: 8, // Bo góc logo (%)
          },
          stockQuantity: totalStock,
          qrBadge: 'IVS QR Guard Certified',
          verificationRules: {
            oneTimeVerification: true,
            strictIpChecking: false,
            locationTracking: false,
            deviceFingerprinting: true,
          },
          batchLimits: {
            maxPerBatch,
            maxTotal,
            recommendedBatchSize,
          },
          createdAt: productData?.createdAt?.toDate().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        console.error('qrGuardQrConfig error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
      return res;
    });
  }
);
