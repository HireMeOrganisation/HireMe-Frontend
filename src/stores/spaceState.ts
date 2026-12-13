import { create } from "zustand/react";
import { useShallow } from "zustand/react/shallow";
import { getSpacesBySpaceId, type SpaceDetailDto } from "../api";

type SpaceState = {
  currentSpace: SpaceDetailDto | null;
  setCurrentSpace: (space: SpaceDetailDto | null) => void;
  fetchCurrentSpace: (spaceId: string) => Promise<SpaceDetailDto | null>;
  clearCurrentSpace: () => void;
};

export const useSpaceStore = create<SpaceState>((set) => ({
  currentSpace: null,
  setCurrentSpace: (space) => set({ currentSpace: space }),
  fetchCurrentSpace: async (spaceId: string) => {
    const { data, error } = await getSpacesBySpaceId({
      path: { spaceId },
    });
    if (error || !data) {
      set({ currentSpace: null });
      return null;
    }
    set({ currentSpace: data });
    return data;
  },
  clearCurrentSpace: () => set({ currentSpace: null }),
}));

export const useSpaceStoreShallow = <T>(
  selector: (state: SpaceState) => T,
): T => useSpaceStore(useShallow(selector));

export default useSpaceStoreShallow;
