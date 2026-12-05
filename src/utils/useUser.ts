import { getAuth } from 'firebase/auth';
import { storeToRefs } from 'pinia';
import { Notify } from 'quasar';
import { useAuth } from 'src/stores/auth';
import { useQuotesStore } from 'src/stores/quotes';
import { useReferencesStore } from 'src/stores/references';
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

  isreferencesLimitReach() {
    const auth = useAuth();
    const { userState } = storeToRefs(auth);
    const ReferencesStore = useReferencesStore();
    const { referencesAsArray } = storeToRefs(ReferencesStore);

    const plan = userState.value?.subscription.plan as Plan;
    const referencesLimit = userState.value![plan].references;

    if (referencesAsArray.value.length >= referencesLimit) {
      Notify.create({
        message: `Your plan allowed to save maximum of ${referencesLimit} references ! Upgrade for the next plan`,
        color: 'warning',
        icon: 'warning',
        timeout: 10000,
      });
      return true;
    }

    return false;
  },
  isQuotesLimitReach() {
    const auth = useAuth();
    const { userState } = storeToRefs(auth);
    const QuotesStore = useQuotesStore();
    const { quotes } = storeToRefs(QuotesStore);

    const plan = userState.value?.subscription.plan as Plan;
    const quotesLimit = userState.value![plan].quotes;

    if (quotes.value.length >= quotesLimit) {
      Notify.create({
        message: `Your plan allowed to save maximum of ${quotesLimit} quotes ! Upgrade for the next plan`,
        color: 'warning',
        icon: 'warning',
        timeout: 10000,
      });
      return true;
    }

    return false;
  },
};
