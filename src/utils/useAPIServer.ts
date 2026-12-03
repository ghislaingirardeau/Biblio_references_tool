import { userConnection } from './useUserConnection';

export async function useAPIremoveImage(publicId: string) {
  try {
    const { token } = await userConnection();
    await fetch(`${process.env.API}/iamges/${publicId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    });

    return;
  } catch (err) {
    console.warn(err);
  }
}
