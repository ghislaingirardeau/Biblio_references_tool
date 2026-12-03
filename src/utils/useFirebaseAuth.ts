import { GoogleAuthProvider, signInWithCredential, signInWithPopup, signOut } from 'firebase/auth';
import { auth, provider } from 'src/boot/firebase';

export const useFirebaseAuth = {
  async signInWithGoogle() {
    try {
      if (window.electronAPI) {
        const { idToken } = await window.electronAPI.signInWithGoogle();

        const credential = GoogleAuthProvider.credential(idToken);

        return await signInWithCredential(auth, credential);
      }
      const response = await signInWithPopup(auth, provider);
      return response;
    } catch (error: any) {
      console.error('Erreur Google Auth :', {
        code: error.code,
        message: error.message,
        customData: error.customData,
      });

      throw error;
    }
  },

  async logout(router: any) {
    await signOut(auth);
    await router.push({ name: 'guest' });
    console.log('Utilisateur déconnecté');
  },
};
