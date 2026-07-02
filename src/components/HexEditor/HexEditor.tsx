import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useFileStore } from '../../stores/useFileStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useViewStore } from '../../stores/useViewStore';
import { useStructureStore } from '../../stores/useStructureStore';
import { useHexNavigation } from '../../hooks/useHexNavigation';
import HexRow from './HexRow';
import HexVirtualList from './HexVirtualList';

/** Hex editor main component - virtual scrolling container for hex view */
const HexEditor: React.FC = () => {
  const currentFile = useFileStore((s) => s.currentFile);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const cursor = useEditorStore((s) => s.cursor);
  const selection = useEditorStore((s) => s.selection);
  const searchResult = useViewStore((s) => s.searchResult);
  const currentEncoding = useViewStore((s) => s.currentEncoding);
  const regions = useStructureStore((s) => s.regions);
  const { moveCursor, selectRange, clearSelection } = useHexNavigation();

  const parentRef = useRef<HTMLDivElement>(null);

  // Use working bytes (editable copy) if available, else original
  const bytes = workingBytes ?? currentFile?.bytes ?? null;

  // Calculate row count
  const rowCount = useMemo(() => {
    if (!bytes) return 0;
    return Math.ceil(bytes.length / 16);
  }, [bytes]);

  // Scroll to cursor position when it changes
  useEffect(() => {
    if (parentRef.current && rowCount > 0) {
      const rowHeight = 22;
      const cursorRow = cursor.row;
      const containerHeight = parentRef.current.clientHeight;
      const scrollTop = parentRef.current.scrollTop;

      const cursorTop = cursorRow * rowHeight;
      const cursorBottom = cursorTop + rowHeight;

      // If cursor is outside visible area, scroll to it
      if (cursorTop < scrollTop || cursorBottom > scrollTop + containerHeight) {
        parentRef.current.scrollTop = cursorTop - containerHeight / 2 + rowHeight / 2;
      }
    }
  }, [cursor.row, rowCount]);

  // Handle click on editor area to move cursor
  const handleEditorClick = useCallback(
    (e: React.MouseEvent) => {
      // This is handled by individual cell click handlers
    },
    []
  );

  // Handle mouse down for selection start
  const handleMouseDown = useCallback(
    (offset: number) => {
      clearSelection();
      moveCursor(offset);
    },
    [clearSelection, moveCursor]
  );

  // Handle mouse move for selection extension
  const handleMouseMove = useCallback(
    (offset: number, isShift: boolean) => {
      if (isShift) {
        selectRange(cursor.offset, offset);
      }
    },
    [cursor.offset, selectRange]
  );

  if (!bytes) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          minHeight: 300,
          color: 'text.secondary',
          fontSize: 14,
        }}
      >
        No file loaded. Open a file or drag and drop to start.
      </Box>
    );
  }

  return (
    <HexVirtualList
      bytes={bytes}
      rowCount={rowCount}
      cursor={cursor}
      selection={selection}
      searchResult={searchResult}
      currentEncoding={currentEncoding}
      regions={regions}
      parentRef={parentRef}
    />
  );
};

export default HexEditor;
