import { create } from "zustand/react";
import { useShallow } from "zustand/react/shallow";
import { getAuthInfo } from "../api";

type UserState = {
  username: string | null;
  avatar: string | null;
  email: string | null;
  isLoggedIn: boolean;
  fetchLoginData: () => Promise<void>;
  login: (token: string) => void;
  logout: () => void;
  tokenExists: () => boolean;
};

export const useUserStore = create<UserState>((set) => ({
  username: null,
  avatar: null,
  email: null,
  isLoggedIn: false,
  fetchLoginData: async () => {
    set({ username: null, avatar: null, email: null, isLoggedIn: false });

    const { data, error } = await getAuthInfo();

    if (data) {
      set({
        username: data.username,
        avatar: `${import.meta.env.VITE_API_URL}/Avatar/${data.id}`,
        email: data.email,
        isLoggedIn: true,
      });
      return;
    }

    //if 403/401, then user is not logged in
    if (error.status === 403 || error.status === 401) {
      set({ username: null, avatar: null, email: null, isLoggedIn: false });
      return;
    }
  },
  login: (token: string) => {
    localStorage.setItem("token", token);
    useUserStore.getState().fetchLoginData();
  },
  logout: () => {
    localStorage.removeItem("token");
    set({ username: null, avatar: null, email: null, isLoggedIn: false });
  },
  tokenExists: () => localStorage.getItem("token") !== null,
}));

export const useUserStoreShallow = <T>(selector: (state: UserState) => T): T =>
  useUserStore(useShallow(selector));

export default useUserStoreShallow;
