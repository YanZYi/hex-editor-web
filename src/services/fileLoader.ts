import { HexFile } from '../types';

/**
 * Load a file using FileReader and return a HexFile object.
 */
export async function loadFile(file: File): Promise<HexFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const arrayBuffer = reader.result as ArrayBuffer;
      const bytes = new Uint8Array(arrayBuffer);
      resolve({
        name: file.name,
        size: file.size,
        bytes,
        detectedFormat: '',
      });
    };
    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${file.name}`));
    };
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Read a slice of bytes from a HexFile.
 */
export function readBytes(hexFile: HexFile, offset: number, length: number): Uint8Array {
  if (offset < 0 || offset >= hexFile.bytes.length) {
    return new Uint8Array(0);
  }
  const end = Math.min(offset + length, hexFile.bytes.length);
  return hexFile.bytes.slice(offset, end);
}
