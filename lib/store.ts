import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Group } from "./types";

type StudyState = {
  sessionId: string | null;
  group: Group | null;
  stepIndex: number;
  answers: Record<string, unknown>;
  submitted: boolean;
  start: (sessionId: string, group: Group) => void;
  next: () => void;
  saveAnswer: (key: string, value: unknown) => void;
  markSubmitted: () => void;
  reset: () => void;
};

const initial = {
  sessionId: null,
  group: null,
  stepIndex: 0,
  answers: {},
  submitted: false,
};

export const useStudy = create<StudyState>()(
  persist(
    (set) => ({
      ...initial,
      start: (sessionId, group) => set({ ...initial, sessionId, group }),
      next: () => set((s) => ({ stepIndex: s.stepIndex + 1 })),
      saveAnswer: (key, value) =>
        set((s) => ({ answers: { ...s.answers, [key]: value } })),
      markSubmitted: () => set({ submitted: true }),
      reset: () => set(initial),
    }),
    {
      name: "evenlight-session",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);