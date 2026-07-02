import { FileRegion, RegionType } from '../types';

/** Structure parser definition */
export interface StructureParser {
  name: string;
  format: string;
  parse: (bytes: Uint8Array) => FileRegion[];
}

/** PNG structure parser */
function parsePNG(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  // PNG signature: 8 bytes
  regions.push({
    name: 'PNG Signature',
    startOffset: 0,
    endOffset: 8,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'PNG file signature (8 bytes)',
  });

  // Parse IHDR chunk
  if (bytes.length >= 24) {
    const ihdrLength = (bytes[8] << 24) | (bytes[9] << 16) | (bytes[10] << 8) | bytes[11];
    regions.push({
      name: 'IHDR',
      startOffset: 8,
      endOffset: 8 + 4 + 4 + ihdrLength + 4,
      type: RegionType.METADATA,
      color: '#558B2F',
      description: 'Image header chunk',
    });
  }

  // Walk remaining chunks until IEND
  let offset = 8;
  while (offset < bytes.length - 8) {
    const chunkLen = (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
    const chunkType = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    const totalChunkSize = 4 + 4 + chunkLen + 4;
    if (chunkType === 'IEND') {
      regions.push({
        name: 'IEND',
        startOffset: offset,
        endOffset: offset + totalChunkSize,
        type: RegionType.FOOTER,
        color: '#E65100',
        description: 'End of image marker',
      });
      break;
    }
    const isData = ['IDAT', 'PLTE', 'tRNS'].includes(chunkType);
    regions.push({
      name: chunkType,
      startOffset: offset,
      endOffset: Math.min(offset + totalChunkSize, bytes.length),
      type: isData ? RegionType.DATA : RegionType.METADATA,
      color: isData ? '#1565C0' : '#558B2F',
      description: `PNG ${chunkType} chunk`,
    });
    offset += totalChunkSize;
  }

  return regions;
}

/** ZIP/PKZIP structure parser */
function parseZIP(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  regions.push({
    name: 'ZIP Local File Header',
    startOffset: 0,
    endOffset: 30,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'ZIP local file header signature',
  });

  // Scan for central directory headers (PK\x01\x02)
  let centralDirOffset = -1;
  let centralDirEnd = bytes.length;
  for (let i = 0; i < bytes.length - 4; i++) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4B && bytes[i + 2] === 0x01 && bytes[i + 3] === 0x02) {
      centralDirOffset = i;
      break;
    }
  }

  if (centralDirOffset > 0) {
    regions.push({
      name: 'Compressed Data',
      startOffset: 30,
      endOffset: centralDirOffset,
      type: RegionType.DATA,
      color: '#1565C0',
      description: 'Compressed file data entries',
    });
    regions.push({
      name: 'Central Directory',
      startOffset: centralDirOffset,
      endOffset: centralDirEnd,
      type: RegionType.DIRECTORY,
      color: '#00838F',
      description: 'ZIP central directory',
    });
  } else {
    regions.push({
      name: 'File Data',
      startOffset: 30,
      endOffset: bytes.length,
      type: RegionType.DATA,
      color: '#1565C0',
      description: 'ZIP file data',
    });
  }

  return regions;
}

/** PDF structure parser */
function parsePDF(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  regions.push({
    name: 'PDF Header',
    startOffset: 0,
    endOffset: Math.min(bytes.length, 8),
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'PDF version header',
  });

  // Find xref start
  let xrefOffset = -1;
  // Search from end for "startxref"
  for (let i = bytes.length - 20; i >= 0; i--) {
    if (
      bytes[i] === 0x73 && bytes[i + 1] === 0x74 && bytes[i + 2] === 0x61 &&
      bytes[i + 3] === 0x72 && bytes[i + 4] === 0x74 && bytes[i + 5] === 0x78 &&
      bytes[i + 6] === 0x72 && bytes[i + 7] === 0x65 && bytes[i + 8] === 0x66
    ) {
      // Read the offset number after startxref
      let numStart = i + 9;
      while (numStart < bytes.length && (bytes[numStart] === 0x0A || bytes[numStart] === 0x0D || bytes[numStart] === 0x20)) numStart++;
      let numEnd = numStart;
      while (numEnd < bytes.length && bytes[numEnd] >= 0x30 && bytes[numEnd] <= 0x39) numEnd++;
      const xrefNumStr = new TextDecoder().decode(bytes.slice(numStart, numEnd));
      xrefOffset = parseInt(xrefNumStr, 10);
      break;
    }
  }

  if (xrefOffset > 0 && xrefOffset < bytes.length) {
    regions.push({
      name: 'PDF Body',
      startOffset: 8,
      endOffset: xrefOffset,
      type: RegionType.DATA,
      color: '#1565C0',
      description: 'PDF document body (objects)',
    });
    regions.push({
      name: 'Cross-Reference Table',
      startOffset: xrefOffset,
      endOffset: bytes.length,
      type: RegionType.METADATA,
      color: '#558B2F',
      description: 'PDF xref table + trailer',
    });
  } else {
    regions.push({
      name: 'PDF Body',
      startOffset: 8,
      endOffset: bytes.length,
      type: RegionType.DATA,
      color: '#1565C0',
      description: 'PDF document body',
    });
  }

  return regions;
}

/** ELF structure parser */
function parseELF(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  // ELF header: 64 bytes (64-bit) or 52 bytes (32-bit)
  const is64Bit = bytes[4] === 2;

  const ehdrSize = is64Bit ? 64 : 52;
  regions.push({
    name: 'ELF Header',
    startOffset: 0,
    endOffset: ehdrSize,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: `ELF ${is64Bit ? '64-bit' : '32-bit'} header`,
  });

  // Parse section header table
  if (bytes.length >= ehdrSize) {
    const le = bytes[5] === 1; // little-endian

    const readU32 = (off: number): number => {
      if (le) return bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24);
      return (bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3];
    };

    const readU16 = (off: number): number => {
      if (le) return bytes[off] | (bytes[off + 1] << 8);
      return (bytes[off] << 8) | bytes[off + 1];
    };

    const e_shoff = is64Bit
      ? le
        ? bytes[40] | (bytes[41] << 8) | (bytes[42] << 16) | ((bytes[43] | (bytes[44] << 8) | (bytes[45] << 16) | (bytes[46] << 24)) << 16)
        : (bytes[40] << 24) | (bytes[41] << 16) | (bytes[42] << 8) | bytes[43]
      : readU32(32);

    const e_shentsize = readU16(is64Bit ? 58 : 46);
    const e_shnum = readU16(is64Bit ? 60 : 48);
    const e_shstrndx = readU16(is64Bit ? 62 : 50);

    // Parse section names from string table
    let strTableOffset = 0;
    if (e_shstrndx < e_shnum && e_shoff + e_shstrndx * e_shentsize + (is64Bit ? 24 : 16) < bytes.length) {
      const strShOffset = is64Bit
        ? readU32(e_shoff + e_shstrndx * e_shentsize + 24)
        : readU32(e_shoff + e_shstrndx * e_shentsize + 16);
      strTableOffset = strShOffset;
    }

    // Parse each section
    for (let i = 0; i < e_shnum && i < 30; i++) {
      const shStart = e_shoff + i * e_shentsize;
      if (shStart + e_shentsize > bytes.length) break;

      const sh_name = readU32(shStart);
      const sh_offset = is64Bit ? readU32(shStart + 24) : readU32(shStart + 16);
      const sh_size = is64Bit ? readU32(shStart + 32) : readU32(shStart + 20);
      const sh_type = readU32(shStart + 4);

      // Read section name from string table
      let sectionName = `Section ${i}`;
      if (strTableOffset > 0 && strTableOffset + sh_name < bytes.length) {
        let nameEnd = strTableOffset + sh_name;
        while (nameEnd < bytes.length && bytes[nameEnd] !== 0) nameEnd++;
        try {
          sectionName = new TextDecoder('ascii').decode(bytes.slice(strTableOffset + sh_name, nameEnd));
        } catch { /* keep default */ }
      }

      // Determine region type
      let regionType = RegionType.DATA;
      let regionColor = '#1565C0';
      if (i === 0) {
        regionType = RegionType.METADATA;
        regionColor = '#558B2F';
      } else if (sh_type === 0) {
        regionType = RegionType.METADATA;
        regionColor = '#558B2F';
      } else if (sh_type === 1 || sectionName === '.text') {
        regionType = RegionType.CODE;
        regionColor = '#AD1457';
      } else if (sh_type === 2 || sectionName.startsWith('.symtab')) {
        regionType = RegionType.DIRECTORY;
        regionColor = '#00838F';
      } else if (sh_type === 3 || sectionName.startsWith('.strtab') || sectionName.startsWith('.shstrtab')) {
        regionType = RegionType.DATA;
        regionColor = '#1565C0';
      } else if (sectionName.startsWith('.rodata') || sectionName.startsWith('.data')) {
        regionType = RegionType.DATA;
        regionColor = '#1565C0';
      } else if (sectionName.startsWith('.bss')) {
        regionType = RegionType.DATA;
        regionColor = '#1565C0';
      } else if (sh_type === 9 || sectionName.startsWith('.rel')) {
        regionType = RegionType.METADATA;
        regionColor = '#558B2F';
      } else if (sh_type === 11 || sh_type === 6) {
        regionType = RegionType.DIRECTORY;
        regionColor = '#00838F';
      }

      regions.push({
        name: sectionName,
        startOffset: sh_offset,
        endOffset: sh_offset + sh_size,
        type: regionType,
        color: regionColor,
        description: `ELF section: ${sectionName} (type ${sh_type})`,
      });
    }
  }

  return regions;
}

/** PE structure parser */
function parsePE(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  // MZ header
  regions.push({
    name: 'MZ Header',
    startOffset: 0,
    endOffset: 64,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'DOS MZ header',
  });

  // Read PE header offset (at offset 0x3C)
  if (bytes.length >= 64) {
    const peOffset = bytes[0x3C] | (bytes[0x3D] << 8) | (bytes[0x3E] << 16) | (bytes[0x3F] << 24);

    if (peOffset > 0 && peOffset < bytes.length - 4) {
      // Check PE signature (PE\0\0)
      if (bytes[peOffset] === 0x50 && bytes[peOffset + 1] === 0x45 && bytes[peOffset + 2] === 0x00 && bytes[peOffset + 3] === 0x00) {
        regions.push({
          name: 'DOS Stub',
          startOffset: 64,
          endOffset: peOffset,
          type: RegionType.METADATA,
          color: '#558B2F',
          description: 'DOS stub program',
        });

        // PE signature + COFF header = 24 bytes
        const coffHeaderStart = peOffset + 4;
        const numSections = bytes[coffHeaderStart + 2] | (bytes[coffHeaderStart + 3] << 8);

        // Optional header size
        const optHeaderSize = bytes[coffHeaderStart + 16] | (bytes[coffHeaderStart + 17] << 8);

        const sectionTableStart = coffHeaderStart + 20 + optHeaderSize;

        regions.push({
          name: 'PE Signature',
          startOffset: peOffset,
          endOffset: peOffset + 4,
          type: RegionType.HEADER,
          color: '#7B1FA2',
          description: 'PE signature (PE\\0\\0)',
        });

        regions.push({
          name: 'COFF Header',
          startOffset: coffHeaderStart,
          endOffset: coffHeaderStart + 20,
          type: RegionType.HEADER,
          color: '#7B1FA2',
          description: 'COFF file header',
        });

        if (optHeaderSize > 0) {
          regions.push({
            name: 'Optional Header',
            startOffset: coffHeaderStart + 20,
            endOffset: coffHeaderStart + 20 + optHeaderSize,
            type: RegionType.METADATA,
            color: '#558B2F',
            description: `PE Optional Header (${optHeaderSize} bytes)`,
          });
        }

        // Parse section headers
        for (let i = 0; i < numSections && i < 16; i++) {
          const shStart = sectionTableStart + i * 40;
          if (shStart + 40 > bytes.length) break;

          // Section name (8 bytes, null-terminated)
          let nameEnd = shStart;
          while (nameEnd < shStart + 8 && bytes[nameEnd] !== 0) nameEnd++;
          const sectionName = new TextDecoder('ascii').decode(bytes.slice(shStart, nameEnd)).trim();

          const virtualSize = bytes[shStart + 8] | (bytes[shStart + 9] << 8) | (bytes[shStart + 10] << 16) | (bytes[shStart + 11] << 24);
          const rawOffset = bytes[shStart + 20] | (bytes[shStart + 21] << 8) | (bytes[shStart + 22] << 16) | (bytes[shStart + 23] << 24);
          const rawSize = bytes[shStart + 16] | (bytes[shStart + 17] << 8) | (bytes[shStart + 18] << 16) | (bytes[shStart + 19] << 24);

          let regionType = RegionType.DATA;
          let regionColor = '#1565C0';
          if (sectionName === '.text') {
            regionType = RegionType.CODE;
            regionColor = '#AD1457';
          } else if (sectionName === '.rdata' || sectionName === '.data') {
            regionType = RegionType.DATA;
            regionColor = '#1565C0';
          } else if (sectionName === '.idata') {
            regionType = RegionType.DIRECTORY;
            regionColor = '#00838F';
          } else if (sectionName === '.edata') {
            regionType = RegionType.DIRECTORY;
            regionColor = '#00838F';
          } else if (sectionName === '.reloc') {
            regionType = RegionType.METADATA;
            regionColor = '#558B2F';
          } else if (sectionName === '.rsrc') {
            regionType = RegionType.METADATA;
            regionColor = '#558B2F';
          }

          regions.push({
            name: sectionName,
            startOffset: rawOffset,
            endOffset: rawOffset + rawSize,
            type: regionType,
            color: regionColor,
            description: `PE section: ${sectionName} (vsize=${virtualSize}, rawsize=${rawSize})`,
          });
        }
      }
    }
  }

  return regions;
}

/** GIF structure parser */
function parseGIF(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  // GIF header: 6 bytes signature + 7 bytes logical screen descriptor
  regions.push({
    name: 'GIF Header',
    startOffset: 0,
    endOffset: 13,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'GIF header + logical screen descriptor',
  });
  // Global color table flag
  const gctFlag = (bytes[10] & 0x80) !== 0;
  const gctSize = 3 * (2 << (bytes[10] & 0x07));
  if (gctFlag) {
    regions.push({
      name: 'Global Color Table',
      startOffset: 13,
      endOffset: 13 + gctSize,
      type: RegionType.METADATA,
      color: '#558B2F',
      description: `Global Color Table (${gctSize} bytes)`,
    });
  }
  const dataStart = 13 + (gctFlag ? gctSize : 0);
  regions.push({
    name: 'Image Data Blocks',
    startOffset: dataStart,
    endOffset: bytes.length - 1,
    type: RegionType.DATA,
    color: '#1565C0',
    description: 'GIF image/stream data blocks',
  });
  // Trailer byte (0x3B)
  if (bytes[bytes.length - 1] === 0x3B) {
    regions.push({
      name: 'GIF Trailer',
      startOffset: bytes.length - 1,
      endOffset: bytes.length,
      type: RegionType.FOOTER,
      color: '#E65100',
      description: 'GIF trailer marker (;)',
    });
  }
  return regions;
}

/** JPEG structure parser */
function parseJPEG(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  regions.push({
    name: 'JPEG SOI',
    startOffset: 0,
    endOffset: 2,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'Start of Image marker',
  });
  let offset = 2;
  while (offset < bytes.length - 1) {
    if (bytes[offset] !== 0xFF) break;
    const marker = bytes[offset + 1];
    if (marker === 0xD9) {
      regions.push({
        name: 'EOI',
        startOffset: offset,
        endOffset: offset + 2,
        type: RegionType.FOOTER,
        color: '#E65100',
        description: 'End of Image marker',
      });
      break;
    }
    if (marker === 0xDA) {
      // SOS - start of scan data (no length for compressed data)
      regions.push({
        name: 'SOS + Compressed Data',
        startOffset: offset,
        endOffset: bytes.length - 2,
        type: RegionType.DATA,
        color: '#1565C0',
        description: 'Start of Scan + compressed image data',
      });
      break;
    }
    // Most markers have a 2-byte length field
    if (offset + 3 < bytes.length) {
      const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
      const segEnd = offset + 2 + segLen;
      const isMetadata = [0xE0, 0xE1, 0xE2, 0xE3, 0xFE].includes(marker);
      regions.push({
        name: `Marker 0xFF${marker.toString(16).toUpperCase().padStart(2, '0')}`,
        startOffset: offset,
        endOffset: Math.min(segEnd, bytes.length),
        type: isMetadata ? RegionType.METADATA : RegionType.DATA,
        color: isMetadata ? '#558B2F' : '#1565C0',
        description: `JPEG marker segment`,
      });
      offset = segEnd;
    } else {
      break;
    }
  }
  return regions;
}

/** BMP structure parser */
function parseBMP(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  if (bytes.length < 14) return regions;
  const dataOffset = bytes[10] | (bytes[11] << 8) | (bytes[12] << 16) | (bytes[13] << 24);
  regions.push({
    name: 'BMP Header',
    startOffset: 0,
    endOffset: 14,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'BMP file header (14 bytes)',
  });
  regions.push({
    name: 'DIB Header',
    startOffset: 14,
    endOffset: dataOffset,
    type: RegionType.METADATA,
    color: '#558B2F',
    description: 'DIB (info) header',
  });
  regions.push({
    name: 'Pixel Data',
    startOffset: dataOffset,
    endOffset: bytes.length,
    type: RegionType.DATA,
    color: '#1565C0',
    description: 'BMP pixel data',
  });
  return regions;
}

/** WAV structure parser */
function parseWAV(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  regions.push({
    name: 'RIFF Header',
    startOffset: 0,
    endOffset: 12,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'RIFF container header',
  });
  if (bytes.length >= 36) {
    regions.push({
      name: 'fmt Chunk',
      startOffset: 12,
      endOffset: 36,
      type: RegionType.METADATA,
      color: '#558B2F',
      description: 'Audio format chunk',
    });
    regions.push({
      name: 'Audio Data',
      startOffset: 36,
      endOffset: bytes.length,
      type: RegionType.DATA,
      color: '#1565C0',
      description: 'Raw audio sample data',
    });
  }
  return regions;
}

/** SQLite structure parser */
function parseSQLite(bytes: Uint8Array): FileRegion[] {
  const regions: FileRegion[] = [];
  regions.push({
    name: 'SQLite Header',
    startOffset: 0,
    endOffset: 100,
    type: RegionType.HEADER,
    color: '#7B1FA2',
    description: 'SQLite database header (100 bytes)',
  });
  const pageSize = bytes.length >= 16 ? ((bytes[16] === 1 ? 65536 : bytes[16] << 8 | bytes[17])) : 4096;
  const totalPages = bytes.length >= 28 ? (bytes[28] << 24 | bytes[29] << 16 | bytes[30] << 8 | bytes[31]) : 1;
  regions.push({
    name: 'B-tree Pages',
    startOffset: 100,
    endOffset: Math.min(bytes.length, pageSize * totalPages),
    type: RegionType.DATA,
    color: '#1565C0',
    description: `SQLite B-tree pages (${totalPages} pages, ${pageSize} bytes/page)`,
  });
  return regions;
}

/** Registry of all structure parsers, keyed by format name */
export const STRUCTURE_PARSERS: Record<string, StructureParser> = {
  PNG: { name: 'PNG Parser', format: 'PNG', parse: parsePNG },
  ZIP: { name: 'ZIP Parser', format: 'ZIP', parse: parseZIP },
  PDF: { name: 'PDF Parser', format: 'PDF', parse: parsePDF },
  ELF: { name: 'ELF Parser', format: 'ELF', parse: parseELF },
  PE: { name: 'PE Parser', format: 'PE', parse: parsePE },
  GIF: { name: 'GIF Parser', format: 'GIF', parse: parseGIF },
  GIF89a: { name: 'GIF Parser', format: 'GIF89a', parse: parseGIF },
  JPEG: { name: 'JPEG Parser', format: 'JPEG', parse: parseJPEG },
  JPEG_EXIF: { name: 'JPEG Parser', format: 'JPEG_EXIF', parse: parseJPEG },
  BMP: { name: 'BMP Parser', format: 'BMP', parse: parseBMP },
  WAV: { name: 'WAV Parser', format: 'WAV', parse: parseWAV },
  SQLite: { name: 'SQLite Parser', format: 'SQLite', parse: parseSQLite },
};

/**
 * Get the appropriate parser for a detected format.
 */
export function getParserForFormat(format: string): StructureParser | null {
  return STRUCTURE_PARSERS[format] ?? null;
}
