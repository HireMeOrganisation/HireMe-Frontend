import { create } from "zustand/react";
import { useShallow } from "zustand/react/shallow";
import { getAuthGetPublicSettings } from "../api";

type PageState = {
  loadingScreenHolders: string[];
  addLoadingScreenHolder: (holder: string) => void;
  removeLoadingScreenHolder: (holder: string) => void;
  enableUserRegistration: boolean;
  enableUserLogin: boolean;
  enableTurnstile: boolean;
  enablePasswordReset: boolean;
  fetchPublicSettings: () => Promise<void>;
};

export const usePageStore = create<PageState>((set) => ({
  loadingScreenHolders: [],
  addLoadingScreenHolder: (holder: string) =>
    set((state) => ({
      loadingScreenHolders: [...state.loadingScreenHolders, holder],
    })),
  removeLoadingScreenHolder: (holder: string) =>
    set((state) => ({
      loadingScreenHolders: state.loadingScreenHolders.filter(
        (h) => h !== holder,
      ),
    })),
  enableUserRegistration: false,
  enableUserLogin: false,
  enableTurnstile: false,
  enablePasswordReset: false,
  fetchPublicSettings: async () => {
    const { data, error } = await getAuthGetPublicSettings();
    if (data) {
      set({
        enableUserRegistration: data.enableUserRegistration,
        enableUserLogin: data.enableUserLogin,
        enableTurnstile: data.enableTurnstile,
        enablePasswordReset: data.enablePasswordReset,
      });
    }
  },
}));

export const usePageStoreShallow = <T>(selector: (state: PageState) => T): T =>
  usePageStore(useShallow(selector));

export default usePageStoreShallow;
