/**
 * Format file size in human-readable format (KB/MB auto-switch, 2 decimal places).
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * Format an offset as "0x00000020 (32)" - hex prefix, 8-digit zero-padded, plus decimal.
 */
export function formatOffset(offset: number): string {
  const hex = offset.toString(16).toUpperCase().padStart(8, '0');
  return `0x${hex} (${offset})`;
}

/**
 * Format offset as just hex string with 0x prefix.
 */
export function formatOffsetHex(offset: number): string {
  return `0x${offset.toString(16).toUpperCase().padStart(8, '0')}`;
}

/**
 * Parse an offset string that may be hex (0x prefix) or decimal.
 * Returns the numeric offset value, or null if invalid.
 */
export function parseOffsetString(str: string): number | null {
  const trimmed = str.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('0x') || trimmed.startsWith('0X')) {
    const hexStr = trimmed.substring(2);
    const val = parseInt(hexStr, 16);
    if (isNaN(val) || val < 0) return null;
    return val;
  }

  const val = parseInt(trimmed, 10);
  if (isNaN(val) || val < 0) return null;
  return val;
}

/**
 * Format a percentage value.
 */
export function formatPercentage(value: number, total: number): string {
  if (total === 0) return '0%';
  return `${((value / total) * 100).toFixed(1)}%`;
}

/**
 * Format a byte value for display in different notations.
 */
export function formatByteValue(b: number): string {
  return `0x${b.toString(16).toUpperCase().padStart(2, '0')} (${b})`;
}

/**
 * Format a region type to display name.
 */
export function formatRegionType(type: string): string {
  const names: Record<string, string> = {
    HEADER: 'Header',
    DATA: 'Data',
    DIRECTORY: 'Directory',
    METADATA: 'Metadata',
    FOOTER: 'Footer',
    CODE: 'Code',
    UNKNOWN: 'Unknown',
  };
  return names[type] || type;
}
