import { create } from 'zustand';
import {
  CellType,
  CursorPosition,
  Selection,
  EditHistory,
  EditOperation,
  EditOpType,
  SingleEditOp,
  BatchReplaceOp,
  InsertOp,
  DeleteOp,
  AppendLineOp,
} from '../types';
import { searchHex, searchText } from '../services/searchService';
import { hexToBytes } from '../utils/hexUtils';

interface EditorStoreState {
  cursor: CursorPosition;
  selection: Selection;
  editHistory: EditHistory;
  workingBytes: Uint8Array | null;
  setCursor: (pos: CursorPosition) => void;
  setSelection: (sel: Selection) => void;
  initWorkingBytes: (bytes: Uint8Array) => void;
  editByte: (offset: number, value: number) => void;
  replaceBatch: (pattern: string, replacement: string, encoding: string) => void;
  insertBytes: (offset: number, bytes: number[]) => void;
  deleteRange: (startOffset: number, length: number) => void;
  appendLine: (lineOffset: number, position: 'start' | 'end', bytes: number[]) => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
}

const defaultCursor: CursorPosition = {
  offset: 0,
  row: 0,
  col: 0,
  activeCell: CellType.HEX,
};

const defaultSelection: Selection = {
  startOffset: 0,
  endOffset: 0,
  length: 0,
  isActive: false,
};

/** Apply undo for a given operation type to working bytes */
function applyUndoOp(workingBytes: Uint8Array, op: EditOperation): Uint8Array {
  const newBytes = new Uint8Array(workingBytes);

  switch (op.type) {
    case EditOpType.SINGLE_EDIT: {
      const singleOp = op as SingleEditOp;
      newBytes[singleOp.offset] = singleOp.oldValue;
      break;
    }
    case EditOpType.BATCH_REPLACE: {
      const batchOp = op as BatchReplaceOp;
      for (const r of batchOp.replacements) {
        newBytes[r.offset] = r.oldValue;
      }
      break;
    }
    case EditOpType.INSERT: {
      const insertOp = op as InsertOp;
      // Remove inserted bytes: splice out insertedBytes.length bytes at insertOp.offset
      const result = new Uint8Array(newBytes.length - insertOp.insertedBytes.length);
      result.set(newBytes.slice(0, insertOp.offset), 0);
      result.set(newBytes.slice(insertOp.offset + insertOp.insertedBytes.length), insertOp.offset);
      return result;
    }
    case EditOpType.DELETE: {
      const deleteOp = op as DeleteOp;
      // Re-insert deleted bytes at the deletion offset
      const result = new Uint8Array(newBytes.length + deleteOp.deletedBytes.length);
      result.set(newBytes.slice(0, deleteOp.offset), 0);
      result.set(deleteOp.deletedBytes, deleteOp.offset);
      result.set(newBytes.slice(deleteOp.offset), deleteOp.offset + deleteOp.deletedBytes.length);
      return result;
    }
    case EditOpType.APPEND_LINE: {
      const appendOp = op as AppendLineOp;
      // Remove appended bytes at the correct offset
      // For undo, we must compute the original pre-insertion length to get the line-end boundary
      const originalLength = newBytes.length - appendOp.appendedBytes.length;
      const appendOffset = appendOp.position === 'start'
        ? appendOp.lineOffset
        : Math.min(appendOp.lineOffset + 16, originalLength);
      const result = new Uint8Array(newBytes.length - appendOp.appendedBytes.length);
      result.set(newBytes.slice(0, appendOffset), 0);
      result.set(newBytes.slice(appendOffset + appendOp.appendedBytes.length), appendOffset);
      return result;
    }
  }

  return newBytes;
}

/** Apply redo for a given operation type to working bytes */
function applyRedoOp(workingBytes: Uint8Array, op: EditOperation): Uint8Array {
  const newBytes = new Uint8Array(workingBytes);

  switch (op.type) {
    case EditOpType.SINGLE_EDIT: {
      const singleOp = op as SingleEditOp;
      newBytes[singleOp.offset] = singleOp.newValue;
      break;
    }
    case EditOpType.BATCH_REPLACE: {
      const batchOp = op as BatchReplaceOp;
      for (const r of batchOp.replacements) {
        newBytes[r.offset] = r.newValue;
      }
      break;
    }
    case EditOpType.INSERT: {
      const insertOp = op as InsertOp;
      // Re-insert the bytes
      const result = new Uint8Array(newBytes.length + insertOp.insertedBytes.length);
      result.set(newBytes.slice(0, insertOp.offset), 0);
      result.set(insertOp.insertedBytes, insertOp.offset);
      result.set(newBytes.slice(insertOp.offset), insertOp.offset + insertOp.insertedBytes.length);
      return result;
    }
    case EditOpType.DELETE: {
      const deleteOp = op as DeleteOp;
      // Re-delete the bytes
      const result = new Uint8Array(newBytes.length - deleteOp.deletedBytes.length);
      result.set(newBytes.slice(0, deleteOp.offset), 0);
      result.set(newBytes.slice(deleteOp.offset + deleteOp.deletedBytes.length), deleteOp.offset);
      return result;
    }
    case EditOpType.APPEND_LINE: {
      const appendOp = op as AppendLineOp;
      // Re-append the bytes
      const appendOffset = appendOp.position === 'start'
        ? appendOp.lineOffset
        : appendOp.lineOffset + 16; // line end = lineOffset + bytes in that line
      const result = new Uint8Array(newBytes.length + appendOp.appendedBytes.length);
      result.set(newBytes.slice(0, appendOffset), 0);
      result.set(appendOp.appendedBytes, appendOffset);
      result.set(newBytes.slice(appendOffset), appendOffset + appendOp.appendedBytes.length);
      return result;
    }
  }

  return newBytes;
}

export const useEditorStore = create<EditorStoreState>((set, get) => ({
  cursor: defaultCursor,
  selection: defaultSelection,
  editHistory: new EditHistory(),
  workingBytes: null,

  setCursor: (pos: CursorPosition) => {
    set({ cursor: pos });
  },

  setSelection: (sel: Selection) => {
    set({ selection: sel });
  },

  initWorkingBytes: (bytes: Uint8Array) => {
    set({ workingBytes: new Uint8Array(bytes) });
  },

  editByte: (offset: number, value: number) => {
    const { workingBytes, editHistory } = get();
    if (!workingBytes || offset >= workingBytes.length) return;

    const oldValue = workingBytes[offset];
    if (oldValue === value) return;

    const newBytes = new Uint8Array(workingBytes);
    newBytes[offset] = value;

    const op: SingleEditOp = {
      type: EditOpType.SINGLE_EDIT,
      offset,
      oldValue,
      newValue: value,
      timestamp: Date.now(),
    };
    editHistory.push(op);

    set({ workingBytes: newBytes, editHistory });
  },

  replaceBatch: (pattern: string, replacement: string, encoding: string) => {
    const { workingBytes, editHistory } = get();
    if (!workingBytes) return;

    // Find all offsets matching the pattern
    let offsets: number[];
    if (encoding === 'hex') {
      offsets = searchHex(workingBytes, pattern);
    } else {
      offsets = searchText(workingBytes, pattern, encoding);
    }

    if (offsets.length === 0) return;

    // Parse replacement bytes
    const replacementBytes = encoding === 'hex'
      ? hexToBytes(replacement)
      : new TextEncoder().encode(replacement);

    if (replacementBytes.length === 0) return;

    // Determine pattern byte length
    const patternBytes = encoding === 'hex'
      ? hexToBytes(pattern)
      : new TextEncoder().encode(pattern);
    if (patternBytes.length === 0) return;

    // Validate: pattern and replacement must have the same byte length
    // Different-length replacements would change the array size, which BatchReplaceOp cannot undo
    if (patternBytes.length !== replacementBytes.length) {
      return; // Length mismatch — UI layer should warn the user
    }

    // Same-length in-place replacement
    const newBytes = new Uint8Array(workingBytes);
    const replacements: { offset: number; oldValue: number; newValue: number }[] = [];

    for (const offset of offsets) {
      for (let i = 0; i < patternBytes.length; i++) {
        replacements.push({
          offset: offset + i,
          oldValue: workingBytes[offset + i],
          newValue: replacementBytes[i],
        });
        newBytes[offset + i] = replacementBytes[i];
      }
    }

    const op: BatchReplaceOp = {
      type: EditOpType.BATCH_REPLACE,
      replacements,
      timestamp: Date.now(),
    };
    editHistory.push(op);

    set({ workingBytes: newBytes, editHistory });
  },

  insertBytes: (offset: number, bytes: number[]) => {
    const { workingBytes, editHistory } = get();
    if (!workingBytes) return;
    if (offset < 0 || offset > workingBytes.length) return;

    const newBytes = new Uint8Array(workingBytes.length + bytes.length);
    newBytes.set(workingBytes.slice(0, offset), 0);
    newBytes.set(bytes, offset);
    newBytes.set(workingBytes.slice(offset), offset + bytes.length);

    const op: InsertOp = {
      type: EditOpType.INSERT,
      offset,
      insertedBytes: bytes,
      timestamp: Date.now(),
    };
    editHistory.push(op);

    set({ workingBytes: newBytes, editHistory });
  },

  deleteRange: (startOffset: number, length: number) => {
    const { workingBytes, editHistory } = get();
    if (!workingBytes) return;
    if (startOffset < 0 || startOffset + length > workingBytes.length) return;

    const deletedBytes = Array.from(workingBytes.slice(startOffset, startOffset + length));
    const newBytes = new Uint8Array(workingBytes.length - length);
    newBytes.set(workingBytes.slice(0, startOffset), 0);
    newBytes.set(workingBytes.slice(startOffset + length), startOffset);

    const op: DeleteOp = {
      type: EditOpType.DELETE,
      offset: startOffset,
      deletedBytes,
      length,
      timestamp: Date.now(),
    };
    editHistory.push(op);

    set({ workingBytes: newBytes, editHistory });
  },

  appendLine: (lineOffset: number, position: 'start' | 'end', bytes: number[]) => {
    const { workingBytes, editHistory } = get();
    if (!workingBytes) return;

    // Determine append position
    const appendOffset = position === 'start'
      ? lineOffset
      : Math.min(lineOffset + 16, workingBytes.length);

    const newBytes = new Uint8Array(workingBytes.length + bytes.length);
    newBytes.set(workingBytes.slice(0, appendOffset), 0);
    newBytes.set(bytes, appendOffset);
    newBytes.set(workingBytes.slice(appendOffset), appendOffset + bytes.length);

    const op: AppendLineOp = {
      type: EditOpType.APPEND_LINE,
      lineOffset,
      position,
      appendedBytes: bytes,
      timestamp: Date.now(),
    };
    editHistory.push(op);

    set({ workingBytes: newBytes, editHistory });
  },

  undo: () => {
    const { editHistory, workingBytes } = get();
    if (!workingBytes) return;

    const op = editHistory.undo();
    if (!op) return;

    const newBytes = applyUndoOp(workingBytes, op);
    set({ workingBytes: newBytes, editHistory });
  },

  redo: () => {
    const { editHistory, workingBytes } = get();
    if (!workingBytes) return;

    const op = editHistory.redo();
    if (!op) return;

    const newBytes = applyRedoOp(workingBytes, op);
    set({ workingBytes: newBytes, editHistory });
  },

  clear: () => {
    set({
      cursor: defaultCursor,
      selection: defaultSelection,
      editHistory: new EditHistory(),
      workingBytes: null,
    });
  },
}));
