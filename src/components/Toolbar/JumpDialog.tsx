import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  IconButton,
} from '@mui/material';
import JumpToIcon from '@mui/icons-material/ArrowRightAlt';
import CloseIcon from '@mui/icons-material/Close';
import { useViewStore } from '../../stores/useViewStore';
import { useFileStore } from '../../stores/useFileStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { parseOffsetString } from '../../utils/formatUtils';
import { CellType } from '../../types';

/** Jump dialog - allows jumping to a specific offset */
const JumpDialog: React.FC = () => {
  const showJumpDialog = useViewStore((s) => s.showJumpDialog);
  const toggleJumpDialog = useViewStore((s) => s.toggleJumpDialog);
  const currentFile = useFileStore((s) => s.currentFile);
  const setCursor = useEditorStore((s) => s.setCursor);

  const [offsetInput, setOffsetInput] = useState('');
  const [error, setError] = useState('');

  const maxOffset = currentFile ? currentFile.bytes.length - 1 : 0;

  const handleJump = useCallback(() => {
    const offset = parseOffsetString(offsetInput);
    if (offset === null) {
      setError('Invalid offset format. Use hex (0x...) or decimal.');
      return;
    }
    if (offset < 0 || offset > maxOffset) {
      setError(`Offset out of range (0 - ${maxOffset})`);
      return;
    }
    setError('');
    setCursor({
      offset,
      row: Math.floor(offset / 16),
      col: offset % 16,
      activeCell: CellType.HEX,
    });
    toggleJumpDialog();
  }, [offsetInput, maxOffset, setCursor, toggleJumpDialog]);

  const handleClose = useCallback(() => {
    toggleJumpDialog();
    setOffsetInput('');
    setError('');
  }, [toggleJumpDialog]);

  return (
    <>
      <IconButton size="small" onClick={toggleJumpDialog} title="Jump to offset (Ctrl+G)">
        <JumpToIcon fontSize="small" />
      </IconButton>
      <Dialog open={showJumpDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Jump to Offset
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Offset (hex with 0x prefix or decimal)"
            value={offsetInput}
            onChange={(e) => setOffsetInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleJump(); }}
            size="small"
            placeholder="e.g., 0x00000020 or 32"
            sx={{ mb: 2 }}
            autoFocus
          />
          {error && (
            <Typography color="error" variant="body2">{error}</Typography>
          )}
          {currentFile && (
            <Typography variant="body2" color="text.secondary">
              File size: {maxOffset + 1} bytes. Valid range: 0 - {maxOffset}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleJump} variant="contained" size="small">
            Jump
          </Button>
          <Button onClick={handleClose} size="small">Cancel</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default JumpDialog;
