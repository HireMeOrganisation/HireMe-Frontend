import { create } from "zustand/react";
import { useShallow } from "zustand/react/shallow";
import { getAuthInfo, postAdminHangfireClearSession } from "../api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5176";

type UserState = {
  id: string | null;
  username: string | null;
  avatar: string | null;
  email: string | null;
  isOp: boolean;
  isActive: boolean;
  isLoggedIn: boolean;
  fetchLoginData: () => Promise<void>;
  login: (token: string) => void;
  logout: () => void;
  tokenExists: () => boolean;
};

export const useUserStore = create<UserState>((set) => ({
  id: null,
  username: null,
  avatar: null,
  email: null,
  isOp: false,
  isActive: false,
  isLoggedIn: false,
  fetchLoginData: async () => {
    set({
      id: null,
      username: null,
      avatar: null,
      email: null,
      isOp: false,
      isActive: false,
      isLoggedIn: false,
    });

    const { data, error } = await getAuthInfo();

    if (data) {
      set({
        id: data.id ?? null,
        username: data.username ?? null,
        avatar: data.id ? `${API_URL}/Avatar/${data.id}` : null,
        email: data.email ?? null,
        isOp: Boolean(data.isOp),
        isActive: Boolean(data.isActive),
        isLoggedIn: true,
      });
      return;
    }

    if (error && (error.status === 403 || error.status === 401)) {
      set({
        id: null,
        username: null,
        avatar: null,
        email: null,
        isOp: false,
        isActive: false,
        isLoggedIn: false,
      });
    }
  },
  login: (token: string) => {
    localStorage.setItem("token", token);
    useUserStore.getState().fetchLoginData();
  },
  logout: () => {
    localStorage.removeItem("token");
    void postAdminHangfireClearSession({ withCredentials: true });
    set({
      id: null,
      username: null,
      avatar: null,
      email: null,
      isOp: false,
      isActive: false,
      isLoggedIn: false,
    });
  },
  tokenExists: () => localStorage.getItem("token") !== null,
}));

export const useUserStoreShallow = <T>(selector: (state: UserState) => T): T =>
  useUserStore(useShallow(selector));

export default useUserStoreShallow;
