"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.qrGuardQrConfig = exports.qrGuardProducts = exports.qrGuardVendorProfile = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const cors_1 = __importDefault(require("cors"));
// Khởi tạo Firebase Admin SDK
if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();
const auth = admin.auth();
// Middleware CORS
const corsHandler = (0, cors_1.default)({
    origin: ['https://qr-ivs.web.app'],
    credentials: true,
});
// Hàm lấy thông tin shop/vendor của seller đang đăng nhập
exports.qrGuardVendorProfile = functions.https.onRequest((req, res) => {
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
        }
        catch (error) {
            console.error('qrGuardVendorProfile error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
        return res;
    });
});
// Hàm danh sách sản phẩm + tồn kho + variants (filter theo status)
exports.qrGuardProducts = functions.https.onRequest((req, res) => {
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
            const status = req.query.status || 'approved';
            // Truy vấn sản phẩm thuộc shop của seller
            const productsRef = db.collection('products').where('shopId', '==', uid).where('status', '==', status);
            const productsSnapshot = await productsRef.get();
            const products = [];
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
        }
        catch (error) {
            console.error('qrGuardProducts error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
        return res;
    });
});
// Hàm QR config chi tiết cho 1 sản phẩm (URL template, error correction, batch limits theo totalStock)
exports.qrGuardQrConfig = functions.https.onRequest((req, res) => {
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
            const productId = req.query.productId;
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
            // Tính batch limits dựa trên totalStock
            const totalStock = productData?.totalStock || 0;
            const batchLimits = {
                maxPerBatch: Math.min(1000, totalStock),
                maxTotal: totalStock,
                recommendedBatchSize: Math.min(500, totalStock),
            };
            res.status(200).json({
                productId: productSnap.id,
                productName: productData?.name,
                shopId: productData?.shopId,
                qrConfig: {
                    baseUrl: 'https://qr-ivs.web.app/verify',
                    urlTemplate: `${process.env.PUBLIC_URL || 'https://qr-ivs.web.app/verify'}/{UUID}`,
                    errorCorrection: 'Q',
                    size: 300,
                    margin: 4,
                    colorDark: '#000000',
                    colorLight: '#ffffff',
                    logo: 'https://ivsacademy.edu.vn/logo.png',
                    logoSize: 30,
                    logoMargin: 6,
                    logoCornerRadius: 8,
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
                    maxPerBatch: Math.min(1000, totalStock),
                    maxTotal: totalStock,
                    recommendedBatchSize: Math.min(500, totalStock),
                },
                createdAt: productData?.createdAt?.toDate().toISOString(),
                updatedAt: new Date().toISOString(),
            });
        }
        catch (error) {
            console.error('qrGuardQrConfig error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
        return res;
    });
});
//# sourceMappingURL=index.js.map