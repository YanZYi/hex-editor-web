import { useCallback } from 'react';
import { useEditorStore } from '../stores/useEditorStore';
import { useFileStore } from '../stores/useFileStore';
import { CellType, CursorPosition, Selection } from '../types';
import { getRowForOffset, getColForOffset } from '../utils/hexUtils';

/**
 * Hook for hex editor cursor navigation and selection management.
 */
export function useHexNavigation(): {
  moveCursor: (offset: number, cellType?: CellType) => void;
  moveCursorByRow: (delta: number) => void;
  moveCursorByCol: (delta: number) => void;
  toggleCellType: () => void;
  selectRange: (startOffset: number, endOffset: number) => void;
  clearSelection: () => void;
  extendSelection: (offset: number) => void;
} {
  const cursor = useEditorStore((s) => s.cursor);
  const setCursor = useEditorStore((s) => s.setCursor);
  const selection = useEditorStore((s) => s.selection);
  const setSelection = useEditorStore((s) => s.setSelection);
  const currentFile = useFileStore((s) => s.currentFile);

  const maxOffset = currentFile ? currentFile.bytes.length - 1 : 0;
  const bytesPerRow = 16;

  const moveCursor = useCallback(
    (offset: number, cellType?: CellType) => {
      const clampedOffset = Math.max(0, Math.min(offset, maxOffset));
      const newRow = getRowForOffset(clampedOffset, bytesPerRow);
      const newCol = getColForOffset(clampedOffset, bytesPerRow);
      const newPos: CursorPosition = {
        offset: clampedOffset,
        row: newRow,
        col: newCol,
        activeCell: cellType ?? cursor.activeCell,
      };
      setCursor(newPos);
    },
    [maxOffset, cursor.activeCell, setCursor]
  );

  const moveCursorByRow = useCallback(
    (delta: number) => {
      const newOffset = cursor.offset + delta * bytesPerRow;
      moveCursor(newOffset);
    },
    [cursor.offset, moveCursor]
  );

  const moveCursorByCol = useCallback(
    (delta: number) => {
      const newOffset = cursor.offset + delta;
      moveCursor(newOffset);
    },
    [cursor.offset, moveCursor]
  );

  const toggleCellType = useCallback(() => {
    const newPos: CursorPosition = {
      ...cursor,
      activeCell: cursor.activeCell === CellType.HEX ? CellType.ASCII : CellType.HEX,
    };
    setCursor(newPos);
  }, [cursor, setCursor]);

  const selectRange = useCallback(
    (startOffset: number, endOffset: number) => {
      const safeStart = Math.max(0, Math.min(startOffset, maxOffset));
      const safeEnd = Math.max(0, Math.min(endOffset, maxOffset));
      const sel: Selection = {
        startOffset: Math.min(safeStart, safeEnd),
        endOffset: Math.max(safeStart, safeEnd),
        length: Math.abs(safeEnd - safeStart) + 1,
        isActive: true,
      };
      setSelection(sel);
    },
    [maxOffset, setSelection]
  );

  const clearSelection = useCallback(() => {
    setSelection({
      startOffset: 0,
      endOffset: 0,
      length: 0,
      isActive: false,
    });
  }, [setSelection]);

  const extendSelection = useCallback(
    (offset: number) => {
      if (!selection.isActive) {
        // Start new selection from current cursor
        selectRange(cursor.offset, offset);
      } else {
        // Extend existing selection
        selectRange(selection.startOffset, offset);
      }
    },
    [selection, cursor.offset, selectRange]
  );

  return {
    moveCursor,
    moveCursorByRow,
    moveCursorByCol,
    toggleCellType,
    selectRange,
    clearSelection,
    extendSelection,
  };
}
