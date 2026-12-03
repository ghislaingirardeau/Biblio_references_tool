// middleware/isAuthenticated.js
import { admin } from '../firebaseAdmin.js';

export async function isAuthenticated(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant ou invalide' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken; // contient uid, email, etc.
    next();
  } catch (error) {
    console.error('Erreur vérification token:', error);
    return res.status(401).json({ message: 'Token invalide' });
  }
}
