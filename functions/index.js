const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

const db = admin.firestore();

exports.generateBatchQR = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Phải đăng nhập');

  const { shopId, productId, quantity, enterpriseId } = data;
  const batch = db.batch();
  const results = [];

  for (let i = 0; i < quantity; i++) {
    const uid = admin.firestore().collection('qr_codes').doc().id;
    const qrRef = db.collection('qr_codes').doc(uid);

    const qrData = {
      uid,
      shopId,
      productId,
      status: 'active',
      enterpriseId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      createdBy: context.auth.uid
    };

    batch.set(qrRef, qrData);
    results.push({ uid, fullLink: `https://acfmart.vn/verify/${uid}` });
  }

  await batch.commit();
  return { success: true, qrList: results };
});