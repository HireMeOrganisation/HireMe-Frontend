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
  enableDirectAiProfileChat: boolean;
  enableInviteOnly: boolean;
  turnstileSiteKey: string;
  maxProfileImportFileSizeMb: number;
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
  enableDirectAiProfileChat: false,
  enableInviteOnly: false,
  turnstileSiteKey: "",
  maxProfileImportFileSizeMb: 25,
  fetchPublicSettings: async () => {
    const { data } = await getAuthGetPublicSettings();
    if (data) {
      set({
        enableUserRegistration: Boolean(data.enableUserRegistration),
        enableUserLogin: Boolean(data.enableUserLogin),
        enableTurnstile: Boolean(data.enableTurnstile),
        enablePasswordReset: Boolean(data.enablePasswordReset),
        enableDirectAiProfileChat: Boolean(data.enableDirectAiProfileChat),
        enableInviteOnly: Boolean(data.enableInviteOnly),
        turnstileSiteKey: data.turnstileSiteKey ?? "",
        maxProfileImportFileSizeMb: data.maxProfileImportFileSizeMb ?? 25,
      });
    }
  },
}));

export const usePageStoreShallow = <T>(selector: (state: PageState) => T): T =>
  usePageStore(useShallow(selector));

export default usePageStoreShallow;
