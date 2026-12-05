import { mdiContentSaveCheck } from '@quasar/extras/mdi-v7';
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  getDocs,
  query,
  where,
  deleteDoc,
} from 'firebase/firestore';
import { Notify } from 'quasar';
import { useProjectsStore } from 'src/stores/projects';
import type { Project } from 'src/types/projects';
import type { BibliographicEntry, Quote } from 'src/types/references';
import { useUser } from './useUser';
import { useAPI } from './useAPI';

/* FIRESTORE:

- ApiUsage & Projects are field of users/userID
- References & Quotes are sub-collections of users/userID

*/

// Initialiser Firestore
const db = getFirestore();

/* export async function saveDataFirestore() {
  const authStore = useAuth();

  if (authStore.user && authStore.user?.uid) {
    const userDocRef = doc(db, 'users', authStore.user.uid);
    // Vérification du type basée sur les propriétés distinctives
    const ProjectsStore = useProjectsStore();

    // update data
    await updateDoc(userDocRef, { projects: ProjectsStore.projects });

    Notify.create({
      message: 'Data saved',
      color: 'secondary',
      icon: mdiContentSaveCheck,
      timeout: 3000,
    });
  }
} */

export async function setUserFirestore() {
  // try to get projects
  const hasProjects = await loadProjectsFirestore();

  // If no projects, it's new user
  if (!hasProjects) {
    // Set first project template in firestore & load to pinia
    const ProjectsStore = useProjectsStore();
    await saveProjectFirestore(ProjectsStore.projectTemplate);
    ProjectsStore.loadProjects([ProjectsStore.projectTemplate], true);

    // Set new user data, with free plan by default
    const response = await useAPI.setNewUserData();

    Notify.create({
      message: 'User data set',
      color: 'secondary',
      icon: mdiContentSaveCheck,
      timeout: 3000,
    });

    // return apiData so store in pinia
    return response;
  }

  // if project already exist, get & set user api data
  const response = await useAPI.getUserData();

  //!\ no need to loadReference, because already load when project change value with WATCHER

  // return apiData so store in pinia
  return response;
}

/* PROJECTS */

export async function saveProjectFirestore(project: Project) {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const referencesCollection = doc(db, 'users', uid, 'projects', project.id);

  await setDoc(referencesCollection, project);

  Notify.create({
    message: 'Project saved',
    color: 'secondary',
    icon: mdiContentSaveCheck,
    timeout: 2000,
  });
}

export async function loadProjectsFirestore() {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const referencesCollection = collection(db, 'users', uid, 'projects');

  const q = query(referencesCollection);

  const snapshot = await getDocs(q);

  const data = snapshot.docs.map((doc) => ({
    ...doc.data(),
  }));

  if (data.length > 0) {
    // User has already a default project minimum set
    const ProjectsStore = useProjectsStore();
    ProjectsStore.loadProjects(data as Project[], false);
    return true;
  } else {
    return false;
  }
}

export const removeProjectFirestore = async (projectId: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;
  await deleteDoc(doc(db, 'users', uid, 'projects', projectId));
  Notify.create({
    message: 'Project removed',
    color: 'negative',
    icon: mdiContentSaveCheck,
    timeout: 2000,
  });
};

/* REFERENCES */

export const getReferencesByProject = async (projectId: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const referencesCollection = collection(db, 'users', uid, 'references');

  const q = query(referencesCollection, where('project_id', '==', projectId));

  const snapshot = await getDocs(q);

  const biblioData: Record<string, Array<BibliographicEntry>> = {};

  snapshot.docs.forEach((doc) => {
    const data = doc.data() as BibliographicEntry;
    const type = data.type;

    if (!biblioData[type!]) {
      biblioData[type!] = [];
    }

    biblioData[type!]!.push({
      ...data,
    });
  });

  return { biblioData };
};

export const getReferencesByTags = async (tag: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const referencesCollection = collection(db, 'users', uid, 'references');

  const q = query(referencesCollection, where('tags', 'array-contains', tag));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const saveReferenceFirestore = async (reference: BibliographicEntry) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const referencesCollection = doc(db, 'users', uid, 'references', reference.id!);

  await setDoc(referencesCollection, reference);

  Notify.create({
    message: 'Reference saved',
    color: 'secondary',
    icon: mdiContentSaveCheck,
    timeout: 2000,
  });
};

export const removeReferenceFirestore = async (referenceId: string) => {
  const { token } = await useUser.connection();

  const response = await fetch(`${process.env.API}/references/${referenceId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  console.log(response.json());
  Notify.create({
    message: 'Reference removed',
    color: 'negative',
    icon: mdiContentSaveCheck,
    timeout: 2000,
  });
};

/* QUOTES */

export const getQuotesByProject = async (projectId: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const quotesCollection = collection(db, 'users', uid, 'quotes');

  const q = query(quotesCollection, where('project_id', '==', projectId));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    ...doc.data(),
  }));
};

export const getQuotesByReference = async (referenceId: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const quotesCollection = collection(db, 'users', uid, 'quotes');

  const q = query(quotesCollection, where('reference_id', '==', encodeURIComponent(referenceId)));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    ...doc.data(),
  }));
};

export const getQuotesByTag = async (tag: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const quotesCollection = collection(db, 'users', uid, 'quotes');

  console.log('search firestore:', tag);

  const q = query(quotesCollection, where('tag', 'array-contains', tag));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const saveQuoteFirestore = async (quote: Quote) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  const quotesDoc = doc(db, 'users', uid, 'quotes', quote.id!);

  await setDoc(quotesDoc, quote);

  Notify.create({
    message: 'Quote saved',
    color: 'secondary',
    icon: mdiContentSaveCheck,
    timeout: 2000,
  });
};

export const removeQuoteFirestore = async (quoteId: string) => {
  const { uid } = await useUser.connection();

  if (!uid) return;

  await deleteDoc(doc(db, 'users', uid, 'quotes', quoteId));

  Notify.create({
    message: 'Quote removed',
    color: 'negative',
    icon: mdiContentSaveCheck,
    timeout: 2000,
  });
};
