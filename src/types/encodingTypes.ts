export interface EncodingConfig {
  label: string;
  value: string;
  isNative: boolean;
  decoderKey: string;
}

export interface DecodeResult {
  text: string;
  byteLengths: number[];
  validFlags: boolean[];
}
