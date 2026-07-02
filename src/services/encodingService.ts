import { EncodingConfig, DecodeResult } from '../types';
import { ENCODING_MAP, getCustomMapping, requiresCustomMapping } from '../config/encodingMap';

/**
 * Decode bytes using the specified encoding.
 * Uses TextDecoder for native encodings, custom mapping for others.
 */
export function decode(bytes: Uint8Array, encoding: string): DecodeResult {
  const slice = bytes.slice(0, Math.min(bytes.length, 64));

  if (encoding === 'base64') {
    return decodeBase64(slice);
  }

  if (encoding === 'hex-text') {
    return decodeHexText(slice);
  }

  if (encoding === 'iso-2022-jp') {
    return decodeISO2022JP(slice);
  }

  if (requiresCustomMapping(encoding)) {
    return decodeWithCustomMapping(slice, encoding);
  }

  // Use native TextDecoder
  try {
    const decoder = new TextDecoder(encoding, { fatal: false });
    const text = decoder.decode(slice);
    // Calculate byte lengths (approximate for multi-byte encodings)
    const byteLengths: number[] = [];
    const validFlags: boolean[] = [];
    // For single-byte encodings, each character = 1 byte
    // For UTF-16, each character = 2 bytes
    // For UTF-32, each character = 4 bytes
    const bytesPerChar = getBytesPerChar(encoding);
    for (let i = 0; i < text.length; i++) {
      byteLengths.push(bytesPerChar);
      validFlags.push(text[i] !== '\uFFFD');
    }
    return { text, byteLengths, validFlags };
  } catch {
    return decodeFallback(slice);
  }
}

/**
 * Get the number of bytes per character for an encoding.
 */
function getBytesPerChar(encoding: string): number {
  if (encoding.startsWith('utf-32')) return 4;
  if (encoding.startsWith('utf-16')) return 2;
  return 1;
}

/**
 * Decode bytes using a custom mapping table.
 */
function decodeWithCustomMapping(bytes: Uint8Array, encoding: string): DecodeResult {
  const mapping = getCustomMapping(encoding);
  const textChars: string[] = [];
  const byteLengths: number[] = [];
  const validFlags: boolean[] = [];

  for (let i = 0; i < bytes.length; i++) {
    const byteVal = bytes[i];
    if (mapping && mapping[byteVal] !== undefined) {
      const char = mapping[byteVal];
      if (char) {
        textChars.push(char);
        validFlags.push(true);
      } else {
        textChars.push('\uFFFD');
        validFlags.push(false);
      }
      byteLengths.push(1);
    } else if (byteVal >= 0x20 && byteVal <= 0x7E) {
      // ASCII range - direct mapping
      textChars.push(String.fromCharCode(byteVal));
      byteLengths.push(1);
      validFlags.push(true);
    } else if (byteVal >= 0xA0 && byteVal <= 0xFF) {
      // High range without specific mapping - try Latin-1 fallback
      textChars.push(String.fromCharCode(byteVal));
      byteLengths.push(1);
      validFlags.push(true);
    } else {
      textChars.push('\uFFFD');
      byteLengths.push(1);
      validFlags.push(false);
    }
  }

  return { text: textChars.join(''), byteLengths, validFlags };
}

/**
 * Decode Base64 text from raw bytes.
 */
function decodeBase64(bytes: Uint8Array): DecodeResult {
  try {
    // First decode the bytes as ASCII to get the Base64 string
    const asciiStr = new TextDecoder('ascii', { fatal: false }).decode(bytes);
    // Then decode Base64
    const decoded = atob(asciiStr.trim());
    const textChars: string[] = [];
    const byteLengths: number[] = [];
    const validFlags: boolean[] = [];
    for (let i = 0; i < decoded.length; i++) {
      textChars.push(decoded[i]);
      byteLengths.push(1);
      validFlags.push(true);
    }
    return { text: textChars.join(''), byteLengths, validFlags };
  } catch {
    return decodeFallback(bytes);
  }
}

/**
 * Decode hex text (treat input bytes as hex-encoded ASCII characters).
 */
function decodeHexText(bytes: Uint8Array): DecodeResult {
  try {
    const hexStr = new TextDecoder('ascii', { fatal: false }).decode(bytes).trim();
    // Parse pairs of hex digits
    const textChars: string[] = [];
    const byteLengths: number[] = [];
    const validFlags: boolean[] = [];
    for (let i = 0; i + 1 < hexStr.length; i += 2) {
      const pair = hexStr.substring(i, i + 2);
      const code = parseInt(pair, 16);
      if (code >= 0 && code <= 255) {
        textChars.push(String.fromCharCode(code));
        byteLengths.push(2);
        validFlags.push(true);
      } else {
        textChars.push('\uFFFD');
        byteLengths.push(2);
        validFlags.push(false);
      }
    }
    return { text: textChars.join(''), byteLengths, validFlags };
  } catch {
    return decodeFallback(bytes);
  }
}

/**
 * Decode ISO-2022-JP with escape sequence handling.
 */
function decodeISO2022JP(bytes: Uint8Array): DecodeResult {
  const textChars: string[] = [];
  const byteLengths: number[] = [];
  const validFlags: boolean[] = [];
  let state = 'ASCII';
  let i = 0;

  while (i < bytes.length) {
    // Check for escape sequences
    if (bytes[i] === 0x1B && i + 2 < bytes.length) {
      const esc = String.fromCharCode(bytes[i], bytes[i + 1], bytes[i + 2]);
      if (esc === '\x1B$B') {
        state = 'JIS0208';
        i += 3;
        continue;
      } else if (esc === '\x1B(B' || esc === '\x1B(J') {
        state = 'ASCII';
        i += 3;
        continue;
      }
    }

    if (state === 'ASCII') {
      if (bytes[i] >= 0x20 && bytes[i] <= 0x7E) {
        textChars.push(String.fromCharCode(bytes[i]));
        byteLengths.push(1);
        validFlags.push(true);
      } else {
        textChars.push('\uFFFD');
        byteLengths.push(1);
        validFlags.push(false);
      }
      i++;
    } else if (state === 'JIS0208') {
      if (i + 1 < bytes.length) {
        // JIS X 0208 2-byte character
        try {
          const decoder = new TextDecoder('euc-jp', { fatal: false });
          // Convert JIS to EUC by adding 0x80 to each byte
          const eucBytes = new Uint8Array([bytes[i] + 0x80, bytes[i + 1] + 0x80]);
          const char = decoder.decode(eucBytes);
          textChars.push(char);
          byteLengths.push(2);
          validFlags.push(char !== '\uFFFD');
          i += 2;
        } catch {
          textChars.push('\uFFFD');
          byteLengths.push(2);
          validFlags.push(false);
          i += 2;
        }
      } else {
        textChars.push('\uFFFD');
        byteLengths.push(1);
        validFlags.push(false);
        i++;
      }
    } else {
      textChars.push('\uFFFD');
      byteLengths.push(1);
      validFlags.push(false);
      i++;
    }
  }

  return { text: textChars.join(''), byteLengths, validFlags };
}

/**
 * Fallback decoder: treat bytes as ASCII with replacement for non-printable.
 */
function decodeFallback(bytes: Uint8Array): DecodeResult {
  const textChars: string[] = [];
  const byteLengths: number[] = [];
  const validFlags: boolean[] = [];

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b >= 0x20 && b <= 0x7E) {
      textChars.push(String.fromCharCode(b));
      validFlags.push(true);
    } else if (b === 0x0A || b === 0x0D || b === 0x09) {
      textChars.push(String.fromCharCode(b));
      validFlags.push(true);
    } else {
      textChars.push('\uFFFD');
      validFlags.push(false);
    }
    byteLengths.push(1);
  }

  return { text: textChars.join(''), byteLengths, validFlags };
}

/**
 * Get all supported encoding configurations.
 */
export function getSupportedEncodings(): EncodingConfig[] {
  return ENCODING_MAP;
}

/**
 * Check if an encoding is natively supported by TextDecoder.
 */
export function isNativeSupported(encoding: string): boolean {
  try {
    new TextDecoder(encoding, { fatal: false });
    return true;
  } catch {
    return false;
  }
}

/**
 * Decode a full byte range for display (used by DecodePanel).
 */
export function decodeRange(bytes: Uint8Array, encoding: string, start: number, end: number): DecodeResult {
  const slice = bytes.slice(start, Math.min(end, bytes.length));
  return decode(slice, encoding);
}
