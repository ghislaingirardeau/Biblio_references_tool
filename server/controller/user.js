import { db } from '../firebaseAdmin.js';
import { DATA, PLAN_LIMITS, SUBSCRIPTION } from '../planLimits.js';

export async function createUser(req, res) {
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

  const apiData = { apiUsage: DATA, subscription: SUBSCRIPTION, free: PLAN_LIMITS.free };

  await ref.set(apiData);

  res.status(200).json({ apiData });
}

export async function userData(req, res) {
  const uid = req.user.uid;

  const ref = db.collection('users').doc(uid);
  const doc = await ref.get();

  const apiData = doc.data();

  res.status(200).json({ apiData });
}

export async function userLimitReferences(req, res) {
  res.json({ message: 'Plan currently available' });
}

export async function userLimitQuotes(req, res) {
  res.json({ message: 'Plan currently available' });
}
