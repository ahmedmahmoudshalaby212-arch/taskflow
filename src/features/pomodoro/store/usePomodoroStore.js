import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';

const persisted = createPersistedStore('taskflow-pomodoro', (state) => ({
  sessionsCompleted: state.sessionsCompleted,
  workDuration: state.workDuration,
  breakDuration: state.breakDuration,
}));

export const usePomodoroStore = create(
  persisted((set) => ({
    isRunning: false,
    timeRemaining: 25 * 60,
    sessionsCompleted: 0,
    workDuration: 25,
    breakDuration: 5,
    isBreak: false,

    start: () => set({ isRunning: true }),
    pause: () => set({ isRunning: false }),
    reset: (state) =>
      set({
        isRunning: false,
        timeRemaining: (state?.isBreak ? state.breakDuration : state.workDuration) * 60,
        isBreak: false,
      }),
    tick: () =>
      set((s) => {
        if (s.timeRemaining <= 1) {
          if (s.isBreak) {
            return { timeRemaining: s.workDuration * 60, isBreak: false, isRunning: false };
          }
          return {
            timeRemaining: s.breakDuration * 60,
            isBreak: true,
            sessionsCompleted: s.sessionsCompleted + 1,
            isRunning: false,
          };
        }
        return { timeRemaining: s.timeRemaining - 1 };
      }),
    setWorkDuration: (min) => set({ workDuration: min, timeRemaining: min * 60, isRunning: false }),
    setBreakDuration: (min) => set({ breakDuration: min }),
  }))
);
