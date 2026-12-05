import { getAuth } from 'firebase/auth';
import { storeToRefs } from 'pinia';
import { useAuth } from 'src/stores/auth';
import type { Plan } from 'src/types/user';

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
    const auth = useAuth();
    const { userState } = storeToRefs(auth);
    const apiUsage = userState.value?.apiUsage;
    if (apiUsage) {
      apiUsage.ocrCount += 1;
    }
  },
  isFirestoreLimitReach(totalRef: number, totalQuote: number) {
    const auth = useAuth();
    const { userState } = storeToRefs(auth);

    const plan = userState.value?.subscription.plan as Plan;
    const referencesLimit = userState.value![plan].references;
    const quotesLimit = userState.value![plan].quotes;

    if (totalRef >= referencesLimit) {
      return {
        message: `Your plan allowed to save maximum of ${referencesLimit} references ! Upgrade for the next plan`,
      };
    }
    if (totalQuote >= quotesLimit) {
      return {
        message: `Your plan allowed to save maximum of ${referencesLimit} quotes ! Upgrade for the next plan`,
      };
    }
    return false;
  },
};
