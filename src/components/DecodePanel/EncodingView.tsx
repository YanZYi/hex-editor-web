import React, { useMemo } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableRow, Paper } from '@mui/material';
import { decode, decodeRange } from '../../services/encodingService';
import { byteToHex } from '../../utils/hexUtils';

interface EncodingViewProps {
  bytes: Uint8Array;
  cursorOffset: number;
  encoding: string;
}

/** Encoding view - shows decoded bytes around cursor position */
const EncodingView: React.FC<EncodingViewProps> = ({ bytes, cursorOffset, encoding }) => {
  // Decode 64 bytes around cursor for context view
  const contextStart = Math.max(0, cursorOffset - 32);
  const contextEnd = Math.min(bytes.length, cursorOffset + 32);

  const decoded = useMemo(() => {
    return decodeRange(bytes, encoding, contextStart, contextEnd);
  }, [bytes, encoding, contextStart, contextEnd]);

  // Decode single byte at cursor
  const cursorByte = bytes[cursorOffset] ?? 0;

  // Build display items
  const displayItems: { offset: number; byte: number; char: string; valid: boolean }[] = [];
  for (let i = 0; i < decoded.text.length; i++) {
    const offset = contextStart + i;
    displayItems.push({
      offset,
      byte: bytes[offset] ?? 0,
      char: decoded.text[i],
      valid: decoded.validFlags[i],
    });
  }

  return (
    <Box>
      {/* Cursor byte info */}
      <Paper sx={{ p: 1.5, mb: 2 }} variant="outlined">
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Current Byte
        </Typography>
        <Table size="small">
          <TableBody>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Offset</TableCell>
              <TableCell>{`0x${cursorOffset.toString(16).toUpperCase().padStart(8, '0')} (${cursorOffset})`}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Hex</TableCell>
              <TableCell>{byteToHex(cursorByte)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Decimal</TableCell>
              <TableCell>{cursorByte}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Binary</TableCell>
              <TableCell>{cursorByte.toString(2).padStart(8, '0')}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>ASCII</TableCell>
              <TableCell>{cursorByte >= 0x20 && cursorByte <= 0x7E ? String.fromCharCode(cursorByte) : '(non-printable)'}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Paper>

      {/* Decoded context */}
      <Paper sx={{ p: 1.5 }} variant="outlined">
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Decoded ({encoding})
        </Typography>
        <Box sx={{ fontFamily: 'monospace', fontSize: 13, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
          {decoded.text}
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
          Decoded {decoded.text.length} characters from bytes {contextStart}-{contextEnd - 1}
        </Typography>
      </Paper>
    </Box>
  );
};

export default EncodingView;
