import { db } from '../firebaseAdmin.js';

export async function deleteReference(req, res) {
  try {
    const { uid } = req.body;
    const { id } = req.params;

    const userRef = db.collection('users').doc(uid);

    const referenceRef = userRef.collection('references').doc(id);

    const quotesRef = userRef.collection('quotes');

    // Récupération des quotes associées
    const snapshot = await quotesRef.where('reference_id', '==', id).get();

    // BulkWriter pour gérer les suppressions
    const bulkWriter = db.bulkWriter();

    // Suppression des quotes
    snapshot.docs.forEach((doc) => {
      bulkWriter.delete(doc.ref);
    });

    // Suppression de la référence
    bulkWriter.delete(referenceRef);

    // Exécution de toutes les suppressions
    await bulkWriter.close();

    res.json({ message: 'Reference and quotes associated deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).send('Removing image failed.');
  }
}
