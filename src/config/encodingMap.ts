import { EncodingConfig } from '../types';

/** Supported encoding configurations */
export const ENCODING_MAP: EncodingConfig[] = [
  // UTF family
  { label: 'UTF-8', value: 'utf-8', isNative: true, decoderKey: 'utf-8' },
  { label: 'UTF-16 LE', value: 'utf-16le', isNative: true, decoderKey: 'utf-16le' },
  { label: 'UTF-16 BE', value: 'utf-16be', isNative: true, decoderKey: 'utf-16be' },
  { label: 'UTF-32 LE', value: 'utf-32le', isNative: true, decoderKey: 'utf-32le' },
  { label: 'UTF-32 BE', value: 'utf-32be', isNative: true, decoderKey: 'utf-32be' },

  // Chinese encodings
  { label: 'GB2312', value: 'gb2312', isNative: true, decoderKey: 'gb2312' },
  { label: 'GBK', value: 'gbk', isNative: true, decoderKey: 'gbk' },
  { label: 'GB18030', value: 'gb18030', isNative: true, decoderKey: 'gb18030' },
  { label: 'Big5', value: 'big5', isNative: true, decoderKey: 'big5' },

  // Japanese encodings
  { label: 'Shift_JIS', value: 'shift_jis', isNative: true, decoderKey: 'shift_jis' },
  { label: 'EUC-JP', value: 'euc-jp', isNative: true, decoderKey: 'euc-jp' },
  { label: 'ISO-2022-JP', value: 'iso-2022-jp', isNative: false, decoderKey: 'iso-2022-jp' },

  // Korean encoding
  { label: 'EUC-KR', value: 'euc-kr', isNative: true, decoderKey: 'euc-kr' },

  // ISO-8859 series
  { label: 'ISO-8859-1 (Latin-1)', value: 'iso-8859-1', isNative: true, decoderKey: 'iso-8859-1' },
  { label: 'ISO-8859-2 (Latin-2)', value: 'iso-8859-2', isNative: true, decoderKey: 'iso-8859-2' },
  { label: 'ISO-8859-3 (Latin-3)', value: 'iso-8859-3', isNative: true, decoderKey: 'iso-8859-3' },
  { label: 'ISO-8859-4 (Latin-4)', value: 'iso-8859-4', isNative: true, decoderKey: 'iso-8859-4' },
  { label: 'ISO-8859-5 (Cyrillic)', value: 'iso-8859-5', isNative: true, decoderKey: 'iso-8859-5' },
  { label: 'ISO-8859-6 (Arabic)', value: 'iso-8859-6', isNative: true, decoderKey: 'iso-8859-6' },
  { label: 'ISO-8859-7 (Greek)', value: 'iso-8859-7', isNative: true, decoderKey: 'iso-8859-7' },
  { label: 'ISO-8859-8 (Hebrew)', value: 'iso-8859-8', isNative: true, decoderKey: 'iso-8859-8' },
  { label: 'ISO-8859-9 (Latin-5)', value: 'iso-8859-9', isNative: true, decoderKey: 'iso-8859-9' },
  { label: 'ISO-8859-10 (Latin-6)', value: 'iso-8859-10', isNative: true, decoderKey: 'iso-8859-10' },
  { label: 'ISO-8859-11 (Thai)', value: 'iso-8859-11', isNative: true, decoderKey: 'iso-8859-11' },
  { label: 'ISO-8859-12 (Latin-12)', value: 'iso-8859-12', isNative: false, decoderKey: 'iso-8859-12' },
  { label: 'ISO-8859-13 (Latin-7)', value: 'iso-8859-13', isNative: true, decoderKey: 'iso-8859-13' },
  { label: 'ISO-8859-14 (Latin-8)', value: 'iso-8859-14', isNative: true, decoderKey: 'iso-8859-14' },
  { label: 'ISO-8859-15 (Latin-9)', value: 'iso-8859-15', isNative: true, decoderKey: 'iso-8859-15' },
  { label: 'ISO-8859-16 (Latin-10)', value: 'iso-8859-16', isNative: false, decoderKey: 'iso-8859-16' },

  // Windows codepages
  { label: 'Windows-1250 (Central European)', value: 'windows-1250', isNative: false, decoderKey: 'windows-1250' },
  { label: 'Windows-1251 (Cyrillic)', value: 'windows-1251', isNative: true, decoderKey: 'windows-1251' },
  { label: 'Windows-1252 (Western)', value: 'windows-1252', isNative: true, decoderKey: 'windows-1252' },
  { label: 'Windows-1253 (Greek)', value: 'windows-1253', isNative: true, decoderKey: 'windows-1253' },
  { label: 'Windows-1254 (Turkish)', value: 'windows-1254', isNative: true, decoderKey: 'windows-1254' },
  { label: 'Windows-1255 (Hebrew)', value: 'windows-1255', isNative: true, decoderKey: 'windows-1255' },
  { label: 'Windows-1256 (Arabic)', value: 'windows-1256', isNative: true, decoderKey: 'windows-1256' },
  { label: 'Windows-1257 (Baltic)', value: 'windows-1257', isNative: true, decoderKey: 'windows-1257' },
  { label: 'Windows-1258 (Vietnamese)', value: 'windows-1258', isNative: true, decoderKey: 'windows-1258' },

  // KOI8
  { label: 'KOI8-R (Russian)', value: 'koi8-r', isNative: false, decoderKey: 'koi8-r' },

  // Special
  { label: 'ASCII', value: 'ascii', isNative: true, decoderKey: 'ascii' },
  { label: 'Base64 → Text', value: 'base64', isNative: false, decoderKey: 'base64' },
  { label: 'Hex → Text', value: 'hex-text', isNative: false, decoderKey: 'hex-text' },
];

/** Windows-1250 mapping table (supplemental characters beyond Latin-1) */
const WINDOWS_1250_MAP: Record<number, string> = {
  0x80: '\u20AC', 0x81: '', 0x82: '\u201A', 0x83: '', 0x84: '\u201E', 0x85: '\u2026',
  0x86: '\u2020', 0x87: '\u2021', 0x88: '', 0x89: '\u2030', 0x8A: '\u0160',
  0x8B: '\u2039', 0x8C: '\u015A', 0x8D: '\u0164', 0x8E: '\u017D', 0x8F: '\u0179',
  0x90: '', 0x91: '\u2018', 0x92: '\u2019', 0x93: '\u201C', 0x94: '\u201D',
  0x95: '\u2022', 0x96: '\u2013', 0x97: '\u2014', 0x98: '', 0x99: '\u2122',
  0x9A: '\u0161', 0x9B: '\u203A', 0x9C: '\u015B', 0x9D: '\u0165', 0x9E: '\u017E',
  0x9F: '\u017A', 0xA0: '\u00A0', 0xA1: '\u02C7', 0xA2: '\u02D8', 0xA3: '\u0141',
  0xA5: '\u0144', 0xA6: '\u0158', 0xA7: '\u00A7', 0xA8: '\u00A8', 0xA9: '\u0159',
  0xAA: '\u016A', 0xAB: '\u00AB', 0xAC: '\u00AC', 0xAD: '\u00AD', 0xAE: '\u00AE',
  0xAF: '\u017B', 0xB0: '\u00B0', 0xB1: '\u00B1', 0xB2: '\u02DB', 0xB3: '\u0142',
  0xB5: '\u0145', 0xB6: '\u015A', 0xB7: '\u00B7', 0xB8: '\u00B8', 0xB9: '\u015B',
  0xBA: '\u016B', 0xBB: '\u00BB', 0xBC: '\u02C7', 0xBD: '\u02DD', 0xBE: '\u015E',
  0xBF: '\u015F',
};

/** KOI8-R mapping table */
const KOI8_R_MAP: Record<number, string> = {
  0x80: '\u2500', 0x81: '\u2502', 0x82: '\u250C', 0x83: '\u2510', 0x84: '\u2514',
  0x85: '\u2518', 0x86: '\u251C', 0x87: '\u2524', 0x88: '\u252C', 0x89: '\u2534',
  0x8A: '\u253C', 0x8B: '\u2580', 0x8C: '\u2584', 0x8D: '\u2588', 0x8E: '\u258C',
  0x8F: '\u2590', 0x90: '\u2591', 0x91: '\u2592', 0x92: '\u2593', 0x93: '\u2320',
  0x94: '\u2321', 0x95: '\u2504', 0x96: '\u2508', 0x97: '\u250C', 0x98: '\u2510',
  0x99: '\u2514', 0x9A: '\u2518', 0x9B: '\u251C', 0x9C: '\u2524', 0x9D: '\u252C',
  0x9E: '\u2534', 0x9F: '\u253C', 0xA0: '\u00A0', 0xA1: '\u0430', 0xA2: '\u0431',
  0xA3: '\u0432', 0xA4: '\u0433', 0xA5: '\u0434', 0xA6: '\u0435', 0xA7: '\u0436',
  0xA8: '\u0437', 0xA9: '\u0438', 0xAA: '\u0439', 0xAB: '\u043A', 0xAC: '\u043B',
  0xAD: '\u043C', 0xAE: '\u043D', 0xAF: '\u043E', 0xB0: '\u043F', 0xB1: '\u0440',
  0xB2: '\u0441', 0xB3: '\u0442', 0xB4: '\u0443', 0xB5: '\u0444', 0xB6: '\u0445',
  0xB7: '\u0446', 0xB8: '\u0447', 0xB9: '\u0448', 0xBA: '\u0449', 0xBB: '\u044A',
  0xBC: '\u044B', 0xBD: '\u044C', 0xBE: '\u044D', 0xBF: '\u044E', 0xC0: '\u044F',
  0xC1: '\u0410', 0xC2: '\u0411', 0xC3: '\u0412', 0xC4: '\u0413', 0xC5: '\u0414',
  0xC6: '\u0415', 0xC7: '\u0416', 0xC8: '\u0417', 0xC9: '\u0418', 0xCA: '\u0419',
  0xCB: '\u041A', 0xCC: '\u041B', 0xCD: '\u041C', 0xCE: '\u041D', 0xCF: '\u041E',
  0xD0: '\u041F', 0xD1: '\u0420', 0xD2: '\u0421', 0xD3: '\u0422', 0xD4: '\u0423',
  0xD5: '\u0424', 0xD6: '\u0425', 0xD7: '\u0426', 0xD8: '\u0427', 0xD9: '\u0428',
  0xDA: '\u0429', 0xDB: '\u042A', 0xDC: '\u042B', 0xDD: '\u042C', 0xDE: '\u042D',
  0xDF: '\u042E', 0xE0: '\u042F',
};

/** ISO-2022-JP escape sequences and state handling */
const ISO2022JP_ESCAPES: Record<string, string> = {
  '\x1b$B': 'JIS0208_1978',
  '\x1b$@': 'JIS0208_1978',
  '\x1b(B': 'ASCII',
  '\x1b(J': 'ASCII',
  '\x1b$D': 'JIS0212_1990',
};

/**
 * Get the custom mapping table for a non-native encoding.
 * Returns null if the encoding is natively supported or has no mapping.
 */
export function getCustomMapping(encoding: string): Record<number, string> | null {
  switch (encoding) {
    case 'windows-1250':
      return WINDOWS_1250_MAP;
    case 'koi8-r':
      return KOI8_R_MAP;
    default:
      return null;
  }
}

/**
 * Check if an encoding requires custom mapping (not natively supported by TextDecoder).
 */
export function requiresCustomMapping(encoding: string): boolean {
  const config = ENCODING_MAP.find(e => e.value === encoding);
  return config ? !config.isNative : false;
}

/**
 * Find the EncodingConfig for a given encoding value.
 */
export function getEncodingConfig(encoding: string): EncodingConfig | undefined {
  return ENCODING_MAP.find(e => e.value === encoding);
}
