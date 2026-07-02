import { FileRegion } from '../types';
import { detectByMagicNumber } from '../config/magicNumbers';
import { getParserForFormat } from '../config/structureParsers';

/**
 * Detect the format of a byte array using magic numbers.
 */
export function detectFormat(bytes: Uint8Array): string | null {
  return detectByMagicNumber(bytes);
}

/**
 * Parse file regions based on the detected format.
 */
export function parseRegions(bytes: Uint8Array, format: string): FileRegion[] {
  const parser = getParserForFormat(format);
  if (!parser) {
    // Fallback: single unknown region covering entire file
    return [{
      name: 'Unknown Data',
      startOffset: 0,
      endOffset: bytes.length,
      type: 'UNKNOWN' as FileRegion['type'],
      color: '#757575',
      description: `Unrecognized file format: ${format}`,
    }];
  }
  try {
    return parser.parse(bytes);
  } catch {
    return [{
      name: 'Parse Error',
      startOffset: 0,
      endOffset: bytes.length,
      type: 'UNKNOWN' as FileRegion['type'],
      color: '#757575',
      description: `Failed to parse ${format} structure`,
    }];
  }
}
