import { usePageStore } from "../stores/pageState.ts";

export const showLoadingScreenWhenAsync = async (holder: string, asyncFunc: () => Promise<void>) => {
  const { addLoadingScreenHolder, removeLoadingScreenHolder } = usePageStore.getState();
  addLoadingScreenHolder(holder);
  try {
    await asyncFunc();
  } finally {
    removeLoadingScreenHolder(holder);
  }
}

export const showLoadingScreenWhen = (holder: string, asyncFunc: () => Promise<void>) => {
  showLoadingScreenWhenAsync(holder, asyncFunc);
}

export default showLoadingScreenWhenAsync;