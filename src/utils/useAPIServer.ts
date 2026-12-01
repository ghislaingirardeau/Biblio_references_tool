import { userConnection } from './useUserConnection';

export async function useAPIremoveImage(publicId: string) {
  try {
    const { token } = await userConnection();
    await fetch(`${process.env.API}/deleteImage`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ publicId }),
    });

    return;
  } catch (err) {
    console.warn(err);
  }
}
