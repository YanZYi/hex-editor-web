import React from 'react';
import { Box } from '@mui/material';
import OffsetColumn from './OffsetColumn';
import HexCell from './HexCell';
import AsciiCell from './AsciiCell';
import RegionHighlight from './RegionHighlight';
import { CursorPosition, Selection, SearchResult, FileRegion, CellType } from '../../types';
import { byteToHex, byteToAscii } from '../../utils/hexUtils';
import { decode } from '../../services/encodingService';

interface HexRowProps {
  rowIndex: number;
  bytes: Uint8Array;
  cursor: CursorPosition;
  selection: Selection;
  searchResult: SearchResult | null;
  currentEncoding: string;
  regions: FileRegion[];
  onCellClick: (offset: number, cellType: CellType) => void;
  onCellShiftClick: (offset: number, cellType: CellType) => void;
}

/** Single row rendering: offset + 16 hex bytes + ASCII characters */
const HexRow: React.FC<HexRowProps> = ({
  rowIndex,
  bytes,
  cursor,
  selection,
  searchResult,
  currentEncoding,
  regions,
  onCellClick,
  onCellShiftClick,
}) => {
  const rowOffset = rowIndex * 16;
  const rowBytes = bytes.slice(rowOffset, Math.min(rowOffset + 16, bytes.length));

  // Decode row bytes for ASCII/encoding display
  const decoded = decode(rowBytes, currentEncoding);

  // Build hex cells
  const hexCells: React.ReactNode[] = [];
  const asciiCells: React.ReactNode[] = [];

  for (let col = 0; col < rowBytes.length; col++) {
    const byteOffset = rowOffset + col;
    const byteValue = rowBytes[col];

    // Determine cell states
    const isCursorHex = cursor.offset === byteOffset && cursor.activeCell === CellType.HEX;
    const isCursorAscii = cursor.offset === byteOffset && cursor.activeCell === CellType.ASCII;
    const isSelected = selection.isActive && byteOffset >= selection.startOffset && byteOffset <= selection.endOffset;
    const isSearchHighlight = searchResult ? searchResult.offsets.includes(byteOffset) : false;
    const region = regions.find(r => byteOffset >= r.startOffset && byteOffset < r.endOffset);

    hexCells.push(
      <HexCell
        key={`hex-${col}`}
        byteValue={byteValue}
        offset={byteOffset}
        isCursor={isCursorHex}
        isSelected={isSelected}
        isSearchHighlight={isSearchHighlight}
        region={region}
        onClick={(e) => {
          if (e.shiftKey) {
            onCellShiftClick(byteOffset, CellType.HEX);
          } else {
            onCellClick(byteOffset, CellType.HEX);
          }
        }
        }
      />
    );

    // Get decoded character for this column
    let asciiChar = byteToAscii(byteValue);
    if (decoded.text && col < decoded.text.length) {
      asciiChar = decoded.text[col];
      if (!decoded.validFlags[col]) {
        asciiChar = '\uFFFD';
      }
      // Make replacement character visible
      if (asciiChar === '\uFFFD') asciiChar = '';
    }

    asciiCells.push(
      <AsciiCell
        key={`ascii-${col}`}
        char={asciiChar}
        offset={byteOffset}
        isCursor={isCursorAscii}
        isSelected={isSelected}
        isSearchHighlight={isSearchHighlight}
        region={region}
        onClick={(e) => {
          if (e.shiftKey) {
            onCellShiftClick(byteOffset, CellType.ASCII);
          } else {
            onCellClick(byteOffset, CellType.ASCII);
          }
        }}
      />
    );
  }

  // Fill empty columns with placeholders
  for (let col = rowBytes.length; col < 16; col++) {
    hexCells.push(
      <span key={`hex-empty-${col}`} className="hex-cell" style={{ opacity: 0.3 }}>
        --
      </span>
    );
    asciiCells.push(
      <span key={`ascii-empty-${col}`} className="ascii-cell" style={{ opacity: 0.3 }}>
        ·
      </span>
    );
  }

  return (
    <Box className="hex-row" sx={{ position: 'relative' }}>
      <OffsetColumn offset={rowOffset} />
      <Box sx={{ display: 'flex', gap: 0 }}>
        {hexCells.slice(0, 8)}
        <span className="hex-separator">│</span>
        {hexCells.slice(8, 16)}
      </Box>
      <span className="hex-separator">│</span>
      <Box sx={{ display: 'flex', gap: 0 }}>
        {asciiCells}
      </Box>
    </Box>
  );
};

export default HexRow;
