import { create } from 'zustand';
import { createPersistedStore } from './middleware/persist';
import { THEMES } from '../utils/constants';

const persisted = createPersistedStore('taskflow-ui', (state) => ({
  theme: state.theme,
  sidebarOpen: state.sidebarOpen,
  focusMode: state.focusMode,
}));

export const useUIStore = create(
  persisted((set) => ({
    theme: THEMES.SYSTEM,
    sidebarOpen: true,
    focusMode: false,
    activeModal: null,
    commandPaletteOpen: false,

    setTheme: (theme) => set({ theme }),
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    setSidebarOpen: (open) => set({ sidebarOpen: open }),
    toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
    openModal: (modal) => set({ activeModal: modal }),
    closeModal: () => set({ activeModal: null }),
    toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
    setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  }))
);
