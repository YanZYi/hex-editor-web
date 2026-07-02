import { create } from 'zustand';
import { SearchResult } from '../types';

interface ViewStoreState {
  currentEncoding: string;
  searchResult: SearchResult | null;
  theme: 'light' | 'dark';
  showSearchDialog: boolean;
  showJumpDialog: boolean;
  showReplaceDialog: boolean;
  showInsertDialog: boolean;
  showExportDialog: boolean;
  setEncoding: (encoding: string) => void;
  setSearchResult: (result: SearchResult | null) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSearchDialog: () => void;
  toggleJumpDialog: () => void;
  toggleReplaceDialog: () => void;
  toggleInsertDialog: () => void;
  toggleExportDialog: () => void;
}

export const useViewStore = create<ViewStoreState>((set, get) => ({
  currentEncoding: 'utf-8',
  searchResult: null,
  theme: 'light',
  showSearchDialog: false,
  showJumpDialog: false,
  showReplaceDialog: false,
  showInsertDialog: false,
  showExportDialog: false,

  setEncoding: (encoding: string) => {
    set({ currentEncoding: encoding });
  },

  setSearchResult: (result: SearchResult | null) => {
    set({ searchResult: result });
  },

  setTheme: (theme: 'light' | 'dark') => {
    set({ theme });
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  toggleSearchDialog: () => {
    set({ showSearchDialog: !get().showSearchDialog });
  },

  toggleJumpDialog: () => {
    set({ showJumpDialog: !get().showJumpDialog });
  },

  toggleReplaceDialog: () => {
    set({ showReplaceDialog: !get().showReplaceDialog });
  },

  toggleInsertDialog: () => {
    set({ showInsertDialog: !get().showInsertDialog });
  },

  toggleExportDialog: () => {
    set({ showExportDialog: !get().showExportDialog });
  },
}));
