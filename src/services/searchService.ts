/**
 * Search for a hex pattern in a byte array.
 * Pattern should be a string like "FFD8FFE0" or "50 4B 03 04".
 * Returns offsets of all matches.
 */
export function searchHex(bytes: Uint8Array, pattern: string): number[] {
  const normalizedPattern = pattern.replace(/\s+/g, '').toUpperCase();
  if (!normalizedPattern || normalizedPattern.length % 2 !== 0) return [];

  const patternBytes: number[] = [];
  for (let i = 0; i < normalizedPattern.length; i += 2) {
    const byteStr = normalizedPattern.substring(i, i + 2);
    const byteVal = parseInt(byteStr, 16);
    if (isNaN(byteVal) || byteVal < 0 || byteVal > 255) return [];
    patternBytes.push(byteVal);
  }

  if (patternBytes.length === 0) return [];

  const results: number[] = [];
  const maxOffset = bytes.length - patternBytes.length;

  for (let offset = 0; offset <= maxOffset; offset++) {
    let match = true;
    for (let j = 0; j < patternBytes.length; j++) {
      if (bytes[offset + j] !== patternBytes[j]) {
        match = false;
        break;
      }
    }
    if (match) {
      results.push(offset);
    }
  }

  return results;
}

/**
 * Search for a text pattern in a byte array using the specified encoding.
 * Returns offsets of all matches.
 */
export function searchText(bytes: Uint8Array, text: string, encoding: string): number[] {
  if (!text) return [];

  try {
    // Encode the search text using the specified encoding
    const encoder = new TextEncoder();
    let searchBytes: Uint8Array;

    if (encoding === 'utf-8') {
      searchBytes = encoder.encode(text);
    } else {
      // For other encodings, try to encode via TextDecoder round-trip
      // First decode bytes with the encoding, find text in decoded string,
      // then map back to byte offsets
      return searchTextByDecoding(bytes, text, encoding);
    }

    // Direct byte search
    const results: number[] = [];
    const maxOffset = bytes.length - searchBytes.length;

    for (let offset = 0; offset <= maxOffset; offset++) {
      let match = true;
      for (let j = 0; j < searchBytes.length; j++) {
        if (bytes[offset + j] !== searchBytes[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        results.push(offset);
      }
    }

    return results;
  } catch {
    return [];
  }
}

/**
 * Search text by decoding the bytes first, finding character positions,
 * then mapping back to byte offsets.
 */
function searchTextByDecoding(bytes: Uint8Array, text: string, encoding: string): number[] {
  try {
    const decoder = new TextDecoder(encoding, { fatal: false });
    const decoded = decoder.decode(bytes);

    // Find all character positions of the text in decoded string
    const charPositions: number[] = [];
    let searchStart = 0;
    while (searchStart < decoded.length) {
      const idx = decoded.indexOf(text, searchStart);
      if (idx === -1) break;
      charPositions.push(idx);
      searchStart = idx + 1;
    }

    // Map character positions back to byte offsets
    // This is approximate for multi-byte encodings
    const results: number[] = [];
    const bytesPerChar = encoding.startsWith('utf-32') ? 4 :
      encoding.startsWith('utf-16') ? 2 : 1;

    for (const charPos of charPositions) {
      // Approximate byte offset (works well for single-byte encodings)
      const byteOffset = charPos * bytesPerChar;
      if (byteOffset < bytes.length) {
        results.push(byteOffset);
      }
    }

    return results;
  } catch {
    return [];
  }
}

/**
 * Search for bytes matching a pattern with wildcard support.
 * '?' in hex pattern means "any byte".
 */
export function searchHexWithWildcard(bytes: Uint8Array, pattern: string): number[] {
  const normalizedPattern = pattern.replace(/\s+/g, '').toUpperCase();
  if (!normalizedPattern || normalizedPattern.length % 2 !== 0) return [];

  const patternItems: (number | null)[] = []; // null = wildcard
  for (let i = 0; i < normalizedPattern.length; i += 2) {
    const byteStr = normalizedPattern.substring(i, i + 2);
    if (byteStr === '??' || byteStr === '**') {
      patternItems.push(null);
    } else {
      const byteVal = parseInt(byteStr, 16);
      if (isNaN(byteVal)) return [];
      patternItems.push(byteVal);
    }
  }

  if (patternItems.length === 0) return [];

  const results: number[] = [];
  const maxOffset = bytes.length - patternItems.length;

  for (let offset = 0; offset <= maxOffset; offset++) {
    let match = true;
    for (let j = 0; j < patternItems.length; j++) {
      if (patternItems[j] !== null && bytes[offset + j] !== patternItems[j]) {
        match = false;
        break;
      }
    }
    if (match) {
      results.push(offset);
    }
  }

  return results;
}
