/** Magic number signatures for file format detection */
export interface MagicNumberEntry {
  name: string;
  signature: number[];
  offset: number;
  description: string;
}

export const MAGIC_NUMBERS: MagicNumberEntry[] = [
  // PNG
  {
    name: 'PNG',
    signature: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
    offset: 0,
    description: 'Portable Network Graphics image',
  },
  // JPEG/JFIF
  {
    name: 'JPEG',
    signature: [0xFF, 0xD8, 0xFF, 0xE0],
    offset: 0,
    description: 'JPEG image (JFIF)',
  },
  // JPEG/EXIF
  {
    name: 'JPEG_EXIF',
    signature: [0xFF, 0xD8, 0xFF, 0xE1],
    offset: 0,
    description: 'JPEG image (EXIF)',
  },
  // GIF87a
  {
    name: 'GIF',
    signature: [0x47, 0x49, 0x46, 0x38, 0x37, 0x61],
    offset: 0,
    description: 'Graphics Interchange Format (87a)',
  },
  // GIF89a
  {
    name: 'GIF89a',
    signature: [0x47, 0x49, 0x46, 0x38, 0x39, 0x61],
    offset: 0,
    description: 'Graphics Interchange Format (89a)',
  },
  // BMP
  {
    name: 'BMP',
    signature: [0x42, 0x4D],
    offset: 0,
    description: 'Bitmap image',
  },
  // PDF
  {
    name: 'PDF',
    signature: [0x25, 0x50, 0x44, 0x46],
    offset: 0,
    description: 'Portable Document Format',
  },
  // ZIP / PKZIP
  {
    name: 'ZIP',
    signature: [0x50, 0x4B, 0x03, 0x04],
    offset: 0,
    description: 'ZIP archive',
  },
  // ZIP (empty)
  {
    name: 'ZIP_EMPTY',
    signature: [0x50, 0x4B, 0x05, 0x06],
    offset: 0,
    description: 'ZIP archive (empty)',
  },
  // ZIP (spanned)
  {
    name: 'ZIP_SPANNED',
    signature: [0x50, 0x4B, 0x07, 0x08],
    offset: 0,
    description: 'ZIP archive (spanned)',
  },
  // RAR
  {
    name: 'RAR',
    signature: [0x52, 0x61, 0x72, 0x21],
    offset: 0,
    description: 'RAR archive',
  },
  // 7z
  {
    name: '7Z',
    signature: [0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C],
    offset: 0,
    description: '7-Zip archive',
  },
  // GZIP
  {
    name: 'GZIP',
    signature: [0x1F, 0x8B],
    offset: 0,
    description: 'GZIP compressed',
  },
  // BZIP2
  {
    name: 'BZIP2',
    signature: [0x42, 0x5A, 0x68],
    offset: 0,
    description: 'BZIP2 compressed',
  },
  // ELF
  {
    name: 'ELF',
    signature: [0x7F, 0x45, 0x4C, 0x46],
    offset: 0,
    description: 'Executable and Linkable Format',
  },
  // PE (MZ header)
  {
    name: 'PE',
    signature: [0x4D, 0x5A],
    offset: 0,
    description: 'PE executable (Windows)',
  },
  // Mach-O 32-bit
  {
    name: 'MACHO32',
    signature: [0xFE, 0xED, 0xFA, 0xCE],
    offset: 0,
    description: 'Mach-O 32-bit executable (macOS)',
  },
  // Mach-O 64-bit
  {
    name: 'MACHO64',
    signature: [0xFE, 0xED, 0xFA, 0xCF],
    offset: 0,
    description: 'Mach-O 64-bit executable (macOS)',
  },
  // Mach-O FAT
  {
    name: 'MACHO_FAT',
    signature: [0xCA, 0xFE, 0xBA, 0xBE],
    offset: 0,
    description: 'Mach-O FAT binary (macOS)',
  },
  // TIFF (little-endian)
  {
    name: 'TIFF_LE',
    signature: [0x49, 0x49, 0x2A, 0x00],
    offset: 0,
    description: 'TIFF image (little-endian)',
  },
  // TIFF (big-endian)
  {
    name: 'TIFF_BE',
    signature: [0x4D, 0x4D, 0x00, 0x2A],
    offset: 0,
    description: 'TIFF image (big-endian)',
  },
  // WAV
  {
    name: 'WAV',
    signature: [0x52, 0x49, 0x46, 0x46],
    offset: 0,
    description: 'RIFF WAV audio',
  },
  // AVI
  {
    name: 'AVI',
    signature: [0x52, 0x49, 0x46, 0x46],
    offset: 0,
    description: 'RIFF AVI video',
  },
  // FLAC
  {
    name: 'FLAC',
    signature: [0x66, 0x4C, 0x61, 0x43],
    offset: 0,
    description: 'FLAC audio',
  },
  // MP3 (ID3)
  {
    name: 'MP3_ID3',
    signature: [0x49, 0x44, 0x33],
    offset: 0,
    description: 'MP3 audio (with ID3 tag)',
  },
  // CLASS (Java)
  {
    name: 'JAVA_CLASS',
    signature: [0xCA, 0xFE, 0xBA, 0xBE],
    offset: 0,
    description: 'Java class file',
  },
  // SQLite
  {
    name: 'SQLite',
    signature: [0x53, 0x51, 0x4C, 0x69, 0x74, 0x65],
    offset: 0,
    description: 'SQLite database',
  },
  // TAR (ustar at offset 257)
  {
    name: 'TAR',
    signature: [0x75, 0x73, 0x74, 0x61, 0x72],
    offset: 257,
    description: 'tar archive',
  },
  // XML
  {
    name: 'XML',
    signature: [0x3C, 0x3F, 0x78, 0x6D, 0x6C],
    offset: 0,
    description: 'XML document',
  },
  // HTML
  {
    name: 'HTML',
    signature: [0x3C, 0x21, 0x44, 0x4F, 0x43],
    offset: 0,
    description: 'HTML document (DOCTYPE)',
  },
  // JSON (starts with {)
  {
    name: 'JSON',
    signature: [0x7B],
    offset: 0,
    description: 'JSON document',
  },
  // Matroska/WebM
  {
    name: 'MKV',
    signature: [0x1A, 0x45, 0xDF, 0xA3],
    offset: 0,
    description: 'Matroska/WebM video',
  },
  // ICO
  {
    name: 'ICO',
    signature: [0x00, 0x00, 0x01, 0x00],
    offset: 0,
    description: 'Icon file',
  },
  // CUR
  {
    name: 'CUR',
    signature: [0x00, 0x00, 0x02, 0x00],
    offset: 0,
    description: 'Cursor file',
  },
  // EXE COM
  {
    name: 'COM',
    signature: [0xE9],
    offset: 0,
    description: 'COM executable',
  },
  // OGG
  {
    name: 'OGG',
    signature: [0x4F, 0x67, 0x67, 0x53],
    offset: 0,
    description: 'OGG audio/video',
  },
  // DMG
  {
    name: 'DMG',
    signature: [0x78, 0x01, 0x73, 0x0D, 0x62, 0x62],
    offset: 0,
    description: 'Apple Disk Image',
  },
];

/**
 * Detect file format by matching magic numbers.
 * Returns the name of the detected format or null if no match.
 */
export function detectByMagicNumber(bytes: Uint8Array): string | null {
  for (const entry of MAGIC_NUMBERS) {
    if (entry.offset + entry.signature.length > bytes.length) {
      continue;
    }
    let match = true;
    for (let i = 0; i < entry.signature.length; i++) {
      if (bytes[entry.offset + i] !== entry.signature[i]) {
        match = false;
        break;
      }
    }
    if (match) {
      return entry.name;
    }
  }
  return null;
}
