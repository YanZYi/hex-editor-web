import { create } from 'zustand';
import { FileRegion, RegionType } from '../types';
import { detectFormat, parseRegions } from '../services/structureRecognizer';

interface StructureStoreState {
  regions: FileRegion[];
  detectedFormat: string | null;
  analyze: (bytes: Uint8Array) => void;
  getRegionAtOffset: (offset: number) => FileRegion | null;
  clear: () => void;
}

const REGION_COLORS: Record<RegionType, string> = {
  [RegionType.HEADER]: '#7B1FA2',
  [RegionType.DATA]: '#1565C0',
  [RegionType.DIRECTORY]: '#00838F',
  [RegionType.METADATA]: '#558B2F',
  [RegionType.FOOTER]: '#E65100',
  [RegionType.CODE]: '#AD1457',
  [RegionType.UNKNOWN]: '#757575',
};

export const useStructureStore = create<StructureStoreState>((set, get) => ({
  regions: [],
  detectedFormat: null,

  analyze: (bytes: Uint8Array) => {
    const format = detectFormat(bytes);
    if (!format) {
      set({ regions: [], detectedFormat: null });
      return;
    }
    const parsedRegions = parseRegions(bytes, format);
    // Ensure colors are set
    const regionsWithColors = parsedRegions.map(r => ({
      ...r,
      color: r.color || REGION_COLORS[r.type] || '#757575',
    }));
    set({ regions: regionsWithColors, detectedFormat: format });
  },

  getRegionAtOffset: (offset: number) => {
    const { regions } = get();
    for (const region of regions) {
      if (offset >= region.startOffset && offset < region.endOffset) {
        return region;
      }
    }
    return null;
  },

  clear: () => {
    set({ regions: [], detectedFormat: null });
  },
}));
