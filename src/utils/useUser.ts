import { getAuth } from 'firebase/auth';
import { storeToRefs } from 'pinia';
import { useAuth } from 'src/stores/auth';

const auth = useAuth();
const { userState } = storeToRefs(auth);

export const useUser = {
  async connection() {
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
  },
  updateOcrCount() {
    const apiUsage = userState.value?.apiUsage;
    if (apiUsage) {
      apiUsage.ocrCount += 1;
    }
  },
};
