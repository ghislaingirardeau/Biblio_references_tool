import { db } from '../firebaseAdmin.js';
import { PLAN_LIMITS, SUBSCRIPTION } from '../planLimits.js';

export async function rateReferencesLimitByUser(req, res, next) {
  const uid = req.user.uid;

  // Fetch ApiUsage info from firestore
  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  const subscription = doc.data().subscription;

  if (!subscription) {
    return res.status(429).json({ message: 'User do not have subscription' });
  }

  const referencesLimit = PLAN_LIMITS[subscription.plan].references;

  const totalReferences = req.body.totalReferences;

  // REFERENCES LIMIT
  if (totalReferences > referencesLimit)
    return res.status(429).json({ message: 'Limit of references allowed reach' });

  next();
}

export async function rateQuotesLimitByUser(req, res, next) {
  const uid = req.user.uid;

  // Fetch ApiUsage info from firestore
  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  const subscription = doc.data().subscription;

  if (!subscription) {
    return res.status(429).json({ message: 'User do not have subscription' });
  }

  const quotesLimit = PLAN_LIMITS[subscription.plan].quotes;

  const totalQuotes = req.body.totalQuotes;

  // QUOTES LIMIT
  if (totalQuotes > quotesLimit)
    return res.status(429).json({ message: 'Limit of quotes allowed reach' });

  next();
}
