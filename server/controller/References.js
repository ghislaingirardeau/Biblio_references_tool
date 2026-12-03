import { db } from '../firebaseAdmin.js';

export async function deleteReference(req, res) {
  try {
    const uid = req.user.uid;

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

export async function deleteProject(req, res) {
  try {
    // UID récupéré depuis le middleware d'authentification
    const uid = req.user.uid;
    const { id } = req.params;

    const userRef = db.collection('users').doc(uid);

    const projectRef = userRef.collection('projects').doc(id);
    const referencesRef = userRef.collection('references');
    const quotesRef = userRef.collection('quotes');

    // 1. Récupération des références associées au projet
    const snapshotRef = await referencesRef.where('project_id', '==', id).get();

    // 2. Initialisation BulkWriter
    const bulkWriter = db.bulkWriter();
    const deletePromises = [];

    // 3. Suppression des quotes associées à chaque référence
    for (const referenceDoc of snapshotRef.docs) {
      const snapshotQuote = await quotesRef.where('reference_id', '==', referenceDoc.id).get();

      snapshotQuote.docs.forEach((quoteDoc) => {
        deletePromises.push(bulkWriter.delete(quoteDoc.ref));
      });

      // Suppression de la référence
      deletePromises.push(bulkWriter.delete(referenceDoc.ref));
    }

    // 4. Suppression du projet
    deletePromises.push(bulkWriter.delete(projectRef));

    // 5. Attendre la fin de toutes les suppressions
    const results = await Promise.allSettled(deletePromises);

    await bulkWriter.close();

    const failures = results.filter((result) => result.status === 'rejected');

    if (failures.length > 0) {
      throw new Error(`${failures.length} deletion(s) failed`);
    }

    res.json({
      success: true,
      deletedReferences: snapshotRef.size,
      message: 'Project, references and quotes deleted successfully',
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Project deletion failed',
    });
  }
}
