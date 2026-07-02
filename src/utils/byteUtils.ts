/**
 * Read a byte at the given offset from a Uint8Array.
 * Returns 0 if offset is out of bounds.
 */
export function readByte(bytes: Uint8Array, offset: number): number {
  if (offset < 0 || offset >= bytes.length) return 0;
  return bytes[offset];
}

/**
 * Write a byte at the given offset in a Uint8Array.
 * Returns a new Uint8Array with the modification (immutable pattern).
 */
export function writeByte(bytes: Uint8Array, offset: number, value: number): Uint8Array {
  if (offset < 0 || offset >= bytes.length) return bytes;
  const newBytes = new Uint8Array(bytes);
  newBytes[offset] = value & 0xFF;
  return newBytes;
}

/**
 * Compare two byte ranges for equality.
 */
export function compareBytes(a: Uint8Array, b: Uint8Array, offsetA: number, offsetB: number, length: number): boolean {
  if (offsetA + length > a.length || offsetB + length > b.length) return false;
  for (let i = 0; i < length; i++) {
    if (a[offsetA + i] !== b[offsetB + i]) return false;
  }
  return true;
}

/**
 * Read a little-endian 16-bit value at the given offset.
 */
export function readLeUInt16(bytes: Uint8Array, offset: number): number {
  if (offset + 1 >= bytes.length) return 0;
  return bytes[offset] | (bytes[offset + 1] << 8);
}

/**
 * Read a little-endian 32-bit value at the given offset.
 */
export function readLeUInt32(bytes: Uint8Array, offset: number): number {
  if (offset + 3 >= bytes.length) return 0;
  return bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24);
}

/**
 * Read a big-endian 16-bit value at the given offset.
 */
export function readBeUInt16(bytes: Uint8Array, offset: number): number {
  if (offset + 1 >= bytes.length) return 0;
  return (bytes[offset] << 8) | bytes[offset + 1];
}

/**
 * Read a big-endian 32-bit value at the given offset.
 */
export function readBeUInt32(bytes: Uint8Array, offset: number): number {
  if (offset + 3 >= bytes.length) return 0;
  return (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
}

/**
 * Check if a byte is a printable ASCII character.
 */
export function isPrintableAscii(b: number): boolean {
  return b >= 0x20 && b <= 0x7E;
}

/**
 * Check if a byte is a null byte.
 */
export function isNullByte(b: number): boolean {
  return b === 0x00;
}

/**
 * Extract a slice of bytes safely.
 */
export function sliceBytes(bytes: Uint8Array, start: number, end: number): Uint8Array {
  const safeStart = Math.max(0, start);
  const safeEnd = Math.min(bytes.length, end);
  if (safeStart >= safeEnd) return new Uint8Array(0);
  return bytes.slice(safeStart, safeEnd);
}
