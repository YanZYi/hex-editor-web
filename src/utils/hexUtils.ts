/** Format a single byte as a 2-digit hex string */
export function byteToHex(b: number): string {
  return b.toString(16).toUpperCase().padStart(2, '0');
}

/** Format a 16-byte row as hex string with spaces */
export function rowToHex(rowBytes: Uint8Array): string[] {
  const hexStrings: string[] = [];
  for (let i = 0; i < rowBytes.length; i++) {
    hexStrings.push(byteToHex(rowBytes[i]));
  }
  return hexStrings;
}

/** Format offset as 8-digit hex string with 0x prefix */
export function offsetToHex(offset: number): string {
  return `0x${offset.toString(16).toUpperCase().padStart(8, '0')}`;
}

/** Parse a hex string (e.g., "4D5A" or "4D 5A") into byte array */
export function hexToBytes(hexStr: string): Uint8Array {
  const normalized = hexStr.replace(/\s+/g, '').toUpperCase();
  if (normalized.length % 2 !== 0) return new Uint8Array(0);

  const bytes = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < normalized.length; i += 2) {
    const val = parseInt(normalized.substring(i, i + 2), 16);
    if (isNaN(val)) return new Uint8Array(0);
    bytes[i / 2] = val;
  }
  return bytes;
}

/** Format a byte as a displayable ASCII character or dot */
export function byteToAscii(b: number): string {
  if (b >= 0x20 && b <= 0x7E) {
    return String.fromCharCode(b);
  }
  return '·';
}

/** Get the number of rows needed for a given byte length */
export function getRowCount(byteLength: number, bytesPerRow: number = 16): number {
  return Math.ceil(byteLength / bytesPerRow);
}

/** Get the byte offset for a given row and column */
export function getByteOffset(row: number, col: number, bytesPerRow: number = 16): number {
  return row * bytesPerRow + col;
}

/** Get the row for a given byte offset */
export function getRowForOffset(offset: number, bytesPerRow: number = 16): number {
  return Math.floor(offset / bytesPerRow);
}

/** Get the column for a given byte offset */
export function getColForOffset(offset: number, bytesPerRow: number = 16): number {
  return offset % bytesPerRow;
}

/** Validate a hex character input */
export function isValidHexChar(char: string): boolean {
  return /^[0-9A-Fa-f]$/.test(char);
}

/** Parse a single hex character to its numeric value */
export function hexCharToValue(char: string): number {
  return parseInt(char, 16);
}
