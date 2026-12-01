import { Notify } from 'quasar';
import { useNavigatorLanguage } from '@vueuse/core';
import { userConnection } from './useUserConnection';

export async function useSentToOcr(screenshot: ImageData | string, APIRoute: string) {
  try {
    const { language } = useNavigatorLanguage();

    const { token, uid } = await userConnection();
    const response = await fetch(`${process.env.API}${APIRoute}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ imageBase64: screenshot, user: { uid }, language: language.value }),
    });

    const data = await response.json();

    return data;
  } catch (err) {
    Notify.create({
      message: 'Error: extracting text.',
      color: 'negative',
      icon: 'system_update',
      timeout: 3000,
    });
  }
}
