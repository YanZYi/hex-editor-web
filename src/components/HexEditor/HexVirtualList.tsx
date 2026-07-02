import React, { useCallback, useMemo } from 'react';
import { Box } from '@mui/material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { CursorPosition, Selection, SearchResult, FileRegion, CellType } from '../../types';
import HexRow from './HexRow';
import RegionHighlight from './RegionHighlight';
import { useEditorStore } from '../../stores/useEditorStore';
import { useHexNavigation } from '../../hooks/useHexNavigation';

interface HexVirtualListProps {
  bytes: Uint8Array;
  rowCount: number;
  cursor: CursorPosition;
  selection: Selection;
  searchResult: SearchResult | null;
  currentEncoding: string;
  regions: FileRegion[];
  parentRef: React.RefObject<HTMLDivElement>;
}

/** Virtual scrolling engine - only renders visible rows using @tanstack/react-virtual */
const HexVirtualList: React.FC<HexVirtualListProps> = ({
  bytes,
  rowCount,
  cursor,
  selection,
  searchResult,
  currentEncoding,
  regions,
  parentRef,
}) => {
  const { moveCursor, selectRange, clearSelection } = useHexNavigation();

  const ROW_HEIGHT = 22;

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 20,
  });

  const handleCellClick = useCallback(
    (offset: number, cellType: CellType) => {
      moveCursor(offset, cellType);
    },
    [moveCursor]
  );

  const handleCellShiftClick = useCallback(
    (offset: number, cellType: CellType) => {
      selectRange(cursor.offset, offset);
    },
    [cursor.offset, selectRange]
  );

  const handleRegionClick = useCallback(
    (region: FileRegion) => {
      moveCursor(region.startOffset);
    },
    [moveCursor]
  );

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Region highlight bar */}
      <RegionHighlight
        regions={regions}
        totalBytes={bytes.length}
        onRegionClick={handleRegionClick}
      />

      {/* Hex editor scroll container */}
      <Box
        ref={parentRef}
        sx={{
          flex: 1,
          overflow: 'auto',
          backgroundColor: 'var(--hex-bg-editor)',
          fontFamily: 'Consolas, Monaco, Courier New, monospace',
          fontSize: 14,
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: `${virtualizer.getTotalSize()}px`,
            position: 'relative',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const rowIndex = virtualRow.index;
            return (
              <Box
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <HexRow
                  rowIndex={rowIndex}
                  bytes={bytes}
                  cursor={cursor}
                  selection={selection}
                  searchResult={searchResult}
                  currentEncoding={currentEncoding}
                  regions={regions}
                  onCellClick={handleCellClick}
                  onCellShiftClick={handleCellShiftClick}
                />
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};

export default HexVirtualList;
