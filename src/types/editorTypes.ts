export enum CellType {
  HEX = 'HEX',
  ASCII = 'ASCII',
}

export interface CursorPosition {
  offset: number;
  row: number;
  col: number;
  activeCell: CellType;
}

export interface Selection {
  startOffset: number;
  endOffset: number;
  length: number;
  isActive: boolean;
}

// Operation type enumeration
export enum EditOpType {
  SINGLE_EDIT = 'SINGLE_EDIT',      // Single byte modification
  BATCH_REPLACE = 'BATCH_REPLACE',   // Batch replace (find and replace)
  INSERT = 'INSERT',                 // Insert bytes at specified position
  DELETE = 'DELETE',                 // Delete bytes in specified range
  APPEND_LINE = 'APPEND_LINE',       // Append at line start/end
}

// Single byte edit operation
export interface SingleEditOp {
  type: EditOpType.SINGLE_EDIT;
  offset: number;
  oldValue: number;
  newValue: number;
  timestamp: number;
}

// Batch replace operation (records all replaced byte positions and old values)
export interface BatchReplaceOp {
  type: EditOpType.BATCH_REPLACE;
  replacements: { offset: number; oldValue: number; newValue: number }[];
  timestamp: number;
}

// Insert operation (records insertion position and inserted byte values)
export interface InsertOp {
  type: EditOpType.INSERT;
  offset: number;
  insertedBytes: number[];
  timestamp: number;
}

// Delete operation (records deletion position and deleted byte values for recovery)
export interface DeleteOp {
  type: EditOpType.DELETE;
  offset: number;
  deletedBytes: number[];
  length: number;
  timestamp: number;
}

// Line start/end append operation
export interface AppendLineOp {
  type: EditOpType.APPEND_LINE;
  lineOffset: number;
  position: 'start' | 'end';
  appendedBytes: number[];
  timestamp: number;
}

// Unified EditOperation type
export type EditOperation = SingleEditOp | BatchReplaceOp | InsertOp | DeleteOp | AppendLineOp;

export class EditHistory {
  undoStack: EditOperation[] = [];
  redoStack: EditOperation[] = [];
  maxStackSize: number = 1000;

  push(op: EditOperation): void {
    this.undoStack.push(op);
    if (this.undoStack.length > this.maxStackSize) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  undo(): EditOperation | null {
    if (this.undoStack.length === 0) return null;
    const op = this.undoStack.pop()!;
    this.redoStack.push(op);
    return op;
  }

  redo(): EditOperation | null {
    if (this.redoStack.length === 0) return null;
    const op = this.redoStack.pop()!;
    this.undoStack.push(op);
    return op;
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
}
