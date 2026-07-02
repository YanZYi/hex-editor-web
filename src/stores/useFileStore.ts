import { create } from 'zustand';
import { HexFile } from '../types';
import { loadFile as loadFileService } from '../services/fileLoader';
import { detectFormat } from '../services/structureRecognizer';

interface FileStoreState {
  currentFile: HexFile | null;
  isLoading: boolean;
  error: string | null;
  loadFile: (file: File) => Promise<void>;
  clearFile: () => void;
}

export const useFileStore = create<FileStoreState>((set) => ({
  currentFile: null,
  isLoading: false,
  error: null,

  loadFile: async (file: File) => {
    set({ isLoading: true, error: null });
    try {
      const hexFile = await loadFileService(file);
      // Detect format automatically
      const detectedFormat = detectFormat(hexFile.bytes) ?? 'Unknown';
      hexFile.detectedFormat = detectedFormat;
      set({ currentFile: hexFile, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load file';
      set({ error: message, isLoading: false });
    }
  },

  clearFile: () => {
    set({ currentFile: null, error: null, isLoading: false });
  },
}));
