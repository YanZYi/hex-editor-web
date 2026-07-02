export enum RegionType {
  HEADER = 'HEADER',
  DATA = 'DATA',
  DIRECTORY = 'DIRECTORY',
  METADATA = 'METADATA',
  FOOTER = 'FOOTER',
  CODE = 'CODE',
  UNKNOWN = 'UNKNOWN',
}

export interface HexFile {
  name: string;
  size: number;
  bytes: Uint8Array;
  detectedFormat: string;
}

export interface FileRegion {
  name: string;
  startOffset: number;
  endOffset: number;
  type: RegionType;
  color: string;
  description: string;
}

export interface SearchResult {
  offsets: number[];
  currentIdx: number;
  pattern: string;
  patternType: 'hex' | 'text';
  total: number;
}
