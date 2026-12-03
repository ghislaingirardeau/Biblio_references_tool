import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, provider } from 'src/boot/firebase';
import { useAuth } from 'src/stores/auth';

const authStore = useAuth();

export const useFirebaseAuth = {
  async signInWithGoogle() {
    try {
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
