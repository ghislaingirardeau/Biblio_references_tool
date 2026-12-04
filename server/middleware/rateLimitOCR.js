import { db } from '../firebaseAdmin.js';
import { PLAN_LIMITS } from '../planLimits.js';

export async function rateOcrLimitByUser(req, res, next) {
  const uid = req.user.uid;

  // Fetch ApiUsage info from firestore
  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  let data;
  let subscription;

  if (doc.exists && doc.data().apiUsage && doc.data().subscription) {
    data = doc.data().apiUsage;
    subscription = doc.data().subscription;
  }

  data.ocrCount += 1;

  const ocrLimit = PLAN_LIMITS[subscription.plan].ocrMonthly;

  // OCR LIMIT
  if (data.ocrCount > ocrLimit) return res.status(429).json({ message: 'Limit OCR reach' });
  await ref.update({ apiUsage: data });

  next();
}
