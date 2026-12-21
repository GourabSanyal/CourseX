import { create } from "zustand";

type UiState = {
  cartOpen: boolean;
  signInOpen: boolean;
  authError: string | null;
  setCartOpen: (open: boolean) => void;
  toggleCart: () => void;
  setSignInOpen: (open: boolean) => void;
  setAuthError: (error: string | null) => void;
};

/** UI-only state (ARCHITECTURE A7). Server data lives in TanStack Query. */
export const useUiStore = create<UiState>((set) => ({
  cartOpen: false,
  signInOpen: false,
  authError: null,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  toggleCart: () => set((s) => ({ cartOpen: !s.cartOpen })),
  setSignInOpen: (signInOpen) => set({ signInOpen }),
  setAuthError: (authError) => set({ authError }),
}));
