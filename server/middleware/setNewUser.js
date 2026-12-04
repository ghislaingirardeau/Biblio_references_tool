import { db } from '../firebaseAdmin.js';
import { DATA, PLAN_LIMITS, SUBSCRIPTION } from '../planLimits.js';

export async function setNewUser(req, res, next) {
  const uid = req.user.uid;

  const now = Date.now();

  // Fetch ApiUsage info from firestore
  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  DATA.start = now;

  // if already exist
  if (doc.exists) {
    return res.status(429).json({ message: 'User already exist for first execution' });
  }

  await ref.set({ apiUsage: DATA, subscription: SUBSCRIPTION, free: PLAN_LIMITS.free });

  req.apiData = { apiUsage: DATA, subscription: SUBSCRIPTION, free: PLAN_LIMITS.free };
  next();
}
