import { useUser } from './useUser';

export const useAPI = {
  async setNewUserData() {
    try {
      const { token } = await useUser.connection();
      const response = await fetch(`${process.env.API}/user/set`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });

      return response.json();
    } catch (err) {
      console.warn('setNewUserData:', err);
    }
  },
  async getUserData() {
    try {
      const { token } = await useUser.connection();
      const response = await fetch(`${process.env.API}/user/read`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });

      return response.json();
    } catch (err) {
      console.warn('setNewUserData:', err);
    }
  },
  async removeImage(publicId: string) {
    try {
      const { token } = await useUser.connection();
      await fetch(`${process.env.API}/iamges/${publicId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });

      return;
    } catch (err) {
      console.warn(err);
    }
  },
};
