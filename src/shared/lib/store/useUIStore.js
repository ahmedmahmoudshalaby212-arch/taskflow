import { create } from 'zustand';
import { createPersistedStore } from '@/shared/lib/store/middleware/persist';
import { THEMES } from '@/shared/config/theme';

const persisted = createPersistedStore('taskflow-ui', (state) => ({
  theme: state.theme,
  sidebarOpen: state.sidebarOpen,
  sidebarPosition: state.sidebarPosition,
  sidebarCollapsed: state.sidebarCollapsed,
  focusMode: state.focusMode,
}));

export const useUIStore = create(
  persisted((set) => ({
    theme: THEMES.SYSTEM,
    sidebarOpen: true,
    sidebarPosition: 'left', // 'left' | 'right'
    sidebarCollapsed: false,
    focusMode: false,
    activeModal: null,
    commandPaletteOpen: false,

    setTheme: (theme) => set({ theme }),
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    setSidebarOpen: (open) => set({ sidebarOpen: open }),
    setSidebarPosition: (position) => set({ sidebarPosition: position }),
    toggleSidebarPosition: () =>
      set((s) => ({ sidebarPosition: s.sidebarPosition === 'left' ? 'right' : 'left' })),
    toggleSidebarCollapsed: () =>
      set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
    openModal: (modal) => set({ activeModal: modal }),
    closeModal: () => set({ activeModal: null }),
    toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
    setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  }))
);