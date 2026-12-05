import { Notify } from 'quasar';
import { useNavigatorLanguage } from '@vueuse/core';
import { userConnection } from './useUserConnection';
import { useAuth } from 'src/stores/auth';
import { storeToRefs } from 'pinia';

const auth = useAuth();
const { userState } = storeToRefs(auth);

export async function useSentToOcr(screenshot: ImageData | string, APIRoute: string) {
  try {
    const { language } = useNavigatorLanguage();

    const { token } = await userConnection();
    const response = await fetch(`${process.env.API}${APIRoute}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ imageBase64: screenshot, language: language.value }),
    });

    const data = await response.json();

    const apiUsage = userState.value?.apiUsage;
    if (apiUsage) {
      apiUsage.ocrCount += 1;
    }

    return data;
  } catch (err) {
    Notify.create({
      message: 'Error: extracting text.',
      color: 'negative',
      icon: 'system_update',
      timeout: 3000,
    });
    console.log(err);
  }
}
