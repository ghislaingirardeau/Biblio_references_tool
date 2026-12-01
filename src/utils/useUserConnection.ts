import { getAuth } from 'firebase/auth';


export async function userConnection() {
  const auth = getAuth();
  const user = auth.currentUser;
  const uid = user?.uid;
  if (!user) {
    throw new Error('Utilisateur non connecté');
  }
  const token = await user.getIdToken();

  return {
    token,
    uid,
  };
}
