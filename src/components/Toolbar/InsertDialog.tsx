import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Box,
  IconButton,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import { useViewStore } from '../../stores/useViewStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useFileStore } from '../../stores/useFileStore';
import { hexToBytes } from '../../utils/hexUtils';

/** Insert dialog - allows inserting bytes at specified position or appending to line */
const InsertDialog: React.FC = () => {
  const showInsertDialog = useViewStore((s) => s.showInsertDialog);
  const toggleInsertDialog = useViewStore((s) => s.toggleInsertDialog);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const cursor = useEditorStore((s) => s.cursor);
  const insertBytes = useEditorStore((s) => s.insertBytes);
  const appendLine = useEditorStore((s) => s.appendLine);
  const currentFile = useFileStore((s) => s.currentFile);

  const [insertOffset, setInsertOffset] = useState('');
  const [insertType, setInsertType] = useState<'position' | 'line-start' | 'line-end'>('position');
  const [insertContent, setInsertContent] = useState('');
  const [contentFormat, setContentFormat] = useState<'hex' | 'text'>('hex');
  const [error, setError] = useState('');

  const bytes = workingBytes ?? currentFile?.bytes ?? null;
  const maxOffset = bytes ? bytes.length : 0;

  const handleClose = useCallback(() => {
    toggleInsertDialog();
    setInsertOffset('');
    setInsertContent('');
    setError('');
  }, [toggleInsertDialog]);

  /** Handle insert operation */
  const handleInsert = useCallback(() => {
    if (!bytes) {
      setError('No file loaded');
      return;
    }
    if (!insertContent.trim()) {
      setError('Empty insert content');
      return;
    }

    // Parse content bytes
    let byteValues: number[];
    if (contentFormat === 'hex') {
      const parsed = hexToBytes(insertContent.trim());
      if (parsed.length === 0) {
        setError('Invalid hex format. Use e.g., "FF D8 E0"');
        return;
      }
      byteValues = Array.from(parsed);
    } else {
      byteValues = Array.from(new TextEncoder().encode(insertContent));
    }

    // Parse offset
    const offset = insertOffset.trim().startsWith('0x')
      ? parseInt(insertOffset.trim().substring(2), 16)
      : insertOffset.trim()
        ? parseInt(insertOffset.trim(), 10)
        : cursor.offset;

    if (isNaN(offset) || offset < 0) {
      setError('Invalid offset');
      return;
    }

    if (insertType === 'position') {
      if (offset > maxOffset) {
        setError(`Offset out of range (0 - ${maxOffset})`);
        return;
      }
      insertBytes(offset, byteValues);
    } else {
      // line-start or line-end: compute line offset
      const lineOffset = Math.floor(offset / 16) * 16;
      const position = insertType === 'line-start' ? 'start' : 'end';
      appendLine(lineOffset, position, byteValues);
    }

    handleClose();
  }, [bytes, insertOffset, insertContent, contentFormat, insertType, cursor.offset, maxOffset, insertBytes, appendLine, handleClose]);

  return (
    <>
      <IconButton size="small" onClick={toggleInsertDialog} title="Insert bytes (Ctrl+I)">
        <AddCircleOutlineIcon fontSize="small" />
      </IconButton>
      <Dialog open={showInsertDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Insert Bytes
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {/* Insert type selection */}
          <ToggleButtonGroup
            value={insertType}
            exclusive
            onChange={(e, val) => { if (val) setInsertType(val); }}
            size="small"
            sx={{ mb: 2 }}
          >
            <ToggleButton value="position">At Position</ToggleButton>
            <ToggleButton value="line-start">Line Start</ToggleButton>
            <ToggleButton value="line-end">Line End</ToggleButton>
          </ToggleButtonGroup>

          {/* Offset input */}
          <TextField
            fullWidth
            label="Insert position offset"
            value={insertOffset}
            onChange={(e) => setInsertOffset(e.target.value)}
            size="small"
            placeholder={`Current cursor: 0x${cursor.offset.toString(16).toUpperCase().padStart(8, '0')} (${cursor.offset})`}
            sx={{ mb: 2 }}
          />

          {/* Content format */}
          <ToggleButtonGroup
            value={contentFormat}
            exclusive
            onChange={(e, val) => { if (val) setContentFormat(val); }}
            size="small"
            sx={{ mb: 2 }}
          >
            <ToggleButton value="hex">Hex Bytes</ToggleButton>
            <ToggleButton value="text">Text</ToggleButton>
          </ToggleButtonGroup>

          {/* Content input */}
          <TextField
            fullWidth
            label={contentFormat === 'hex' ? 'Hex bytes (e.g., FF D8 E0)' : 'Text to insert'}
            value={insertContent}
            onChange={(e) => setInsertContent(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleInsert(); }}
            size="small"
            sx={{ mb: 2 }}
            autoFocus
          />

          {error && (
            <Typography color="error" variant="body2">{error}</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleInsert} variant="contained" size="small">
            Insert
          </Button>
          <Button onClick={handleClose} size="small">Cancel</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default InsertDialog;
