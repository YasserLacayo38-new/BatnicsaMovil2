import { create } from "zustand";

const useBannerStore = create((set) => ({
  banner: null,
  bannerKey: 0,
  showBanner: (type, message) =>
    set((state) => ({
      banner: { type, message },
      bannerKey: state.bannerKey + 1,
    })),
  hideBanner: () => set({ banner: null }),
}));

export default useBannerStore;