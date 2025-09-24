import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface UserState {
  isAuthenticated: boolean;
  email: string;
  setUser: (user: { email?: string }) => void;
  setIsAuthenticated: (value: boolean) => void;
  clearUser: () => void;
}
const saved = typeof window !== "undefined" ? localStorage.getItem("user-store") : null;
const parsed: Partial<UserState> = saved ? JSON.parse(saved) : {};

export const useUserStore = create<UserState>()(
  devtools(
    (set) => ({
      isAuthenticated: parsed.isAuthenticated ?? false,
      email: parsed.email ?? "",

      setUser: (user) =>
        set((state) => ({
          email: user.email ?? state.email,
        })),

      setIsAuthenticated: (value) => set(() => ({ isAuthenticated: value })),

      clearUser: () =>
        set({
          isAuthenticated: false,
          email: "",
        }),
    }),
    { name: "UserStore" }
  )
);

// Write to localStorage on changes
if (typeof window !== "undefined") {
  useUserStore.subscribe((state) => {
    const toPersist = {
      isAuthenticated: state.isAuthenticated,
      email: state.email,
    };
    localStorage.setItem("user-store", JSON.stringify(toPersist));
  });
}
