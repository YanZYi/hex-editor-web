/**
 * Export a byte range as a binary file download.
 */
export function exportRange(bytes: Uint8Array, start: number, end: number, asHex: boolean): void {
  const slice = bytes.slice(start, Math.min(end, bytes.length));

  if (asHex) {
    // Export as hex text file
    const hexLines: string[] = [];
    for (let i = 0; i < slice.length; i += 16) {
      const offset = start + i;
      const hexPart: string[] = [];
      for (let j = 0; j < 16 && i + j < slice.length; j++) {
        hexPart.push(slice[i + j].toString(16).toUpperCase().padStart(2, '0'));
      }
      hexLines.push(`0x${offset.toString(16).toUpperCase().padStart(8, '0')}  ${hexPart.join(' ')}`);
    }
    const textContent = hexLines.join('\n');
    downloadTextFile(textContent, `hex_export_${start}-${end}.txt`);
  } else {
    // Export as binary file
    downloadBinaryFile(slice, `binary_export_${start}-${end}.bin`);
  }
}

/**
 * Export the full file as a binary download.
 */
export function exportFullFile(bytes: Uint8Array, filename: string): void {
  downloadBinaryFile(bytes, filename);
}

/**
 * Export bytes with specified encoding as a text file download.
 */
export function exportWithEncoding(bytes: Uint8Array, filename: string, encoding: string): void {
  if (encoding === 'hex-dump') {
    // Export as hex dump text format
    const content = getHexDumpPreview(bytes, 0, bytes.length);
    downloadTextFile(content, filename);
  } else if (encoding === 'binary') {
    // Export as raw binary
    downloadBinaryFile(bytes, filename);
  } else {
    // Decode bytes with encoding and export as text
    const decoder = new TextDecoder(encoding, { fatal: false });
    const content = decoder.decode(bytes);
    downloadTextFile(content, filename);
  }
}

/**
 * Export selected byte range with custom filename and encoding.
 */
export function exportRangeWithEncoding(bytes: Uint8Array, start: number, end: number, filename: string, encoding: string): void {
  const slice = bytes.slice(start, Math.min(end, bytes.length));
  exportWithEncoding(slice, filename, encoding);
}

/**
 * Download a binary file using Blob.
 */
function downloadBinaryFile(data: Uint8Array, filename: string): void {
  const blob = new Blob([new Uint8Array(data)], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Download a text file using Blob.
 */
function downloadTextFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Get a hex dump preview string for a byte range.
 */
export function getHexDumpPreview(bytes: Uint8Array, start: number, length: number): string {
  const slice = bytes.slice(start, Math.min(start + length, bytes.length));
  const lines: string[] = [];
  for (let i = 0; i < slice.length; i += 16) {
    const offset = start + i;
    const hexPart: string[] = [];
    const asciiPart: string[] = [];
    for (let j = 0; j < 16 && i + j < slice.length; j++) {
      const b = slice[i + j];
      hexPart.push(b.toString(16).toUpperCase().padStart(2, '0'));
      asciiPart.push(b >= 0x20 && b <= 0x7E ? String.fromCharCode(b) : '.');
    }
    lines.push(
      `${offset.toString(16).toUpperCase().padStart(8, '0')}  ` +
      `${hexPart.join(' ').padEnd(48)}  ${asciiPart.join('')}`
    );
  }
  return lines.join('\n');
}
