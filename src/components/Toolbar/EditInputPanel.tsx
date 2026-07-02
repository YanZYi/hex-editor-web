import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Divider, Paper } from '@mui/material';
import { useEditorStore } from '../../stores/useEditorStore';
import { useFileStore } from '../../stores/useFileStore';
import { byteToHex, hexToBytes } from '../../utils/hexUtils';

/** Edit input panel - independent editing input box for modifying bytes */
const EditInputPanel: React.FC = () => {
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const cursor = useEditorStore((s) => s.cursor);
  const editByte = useEditorStore((s) => s.editByte);
  const insertBytes = useEditorStore((s) => s.insertBytes);
  const deleteRange = useEditorStore((s) => s.deleteRange);
  const currentFile = useFileStore((s) => s.currentFile);

  const [editValue, setEditValue] = useState('');
  const [insertValue, setInsertValue] = useState('');
  const [insertOffset, setInsertOffset] = useState('');
  const [deleteOffset, setDeleteOffset] = useState('');
  const [deleteLength, setDeleteLength] = useState('');

  const bytes = workingBytes ?? currentFile?.bytes ?? null;

  if (!bytes) {
    return null;
  }

  const currentByteValue = cursor.offset < bytes.length ? bytes[cursor.offset] : null;
  const currentHexValue = currentByteValue !== null ? byteToHex(currentByteValue) : '--';

  /** Handle single byte edit */
  const handleEditByte = () => {
    const hexStr = editValue.trim().toUpperCase();
    if (hexStr.length !== 2) return;
    const val = parseInt(hexStr, 16);
    if (isNaN(val) || val < 0 || val > 255) return;
    editByte(cursor.offset, val);
    setEditValue('');
  };

  /** Handle insert bytes */
  const handleInsert = () => {
    const parsedBytes = hexToBytes(insertValue.trim());
    if (parsedBytes.length === 0) return;

    const offset = insertOffset.trim()
      ? (insertOffset.trim().startsWith('0x')
        ? parseInt(insertOffset.trim().substring(2), 16)
        : parseInt(insertOffset.trim(), 10))
      : cursor.offset;

    if (isNaN(offset) || offset < 0 || offset > bytes.length) return;

    insertBytes(offset, Array.from(parsedBytes));
    setInsertValue('');
    setInsertOffset('');
  };

  /** Handle delete range */
  const handleDelete = () => {
    const startOffset = deleteOffset.trim().startsWith('0x')
      ? parseInt(deleteOffset.trim().substring(2), 16)
      : parseInt(deleteOffset.trim(), 10);
    const len = parseInt(deleteLength.trim(), 10);

    if (isNaN(startOffset) || isNaN(len) || startOffset < 0 || len <= 0 || startOffset + len > bytes.length) return;

    deleteRange(startOffset, len);
    setDeleteOffset('');
    setDeleteLength('');
  };

  return (
    <Paper
      sx={{
        p: 2,
        m: 1,
        backgroundColor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
        Edit Panel
      </Typography>

      {/* Current position info */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Cursor: 0x{cursor.offset.toString(16).toUpperCase().padStart(8, '0')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Value: {currentHexValue} ({currentByteValue ?? '--'})
        </Typography>
      </Box>

      <Divider sx={{ mb: 1 }} />

      {/* Single byte edit */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
        <TextField
          label="New hex value"
          value={editValue}
          onChange={(e) => {
            const val = e.target.value.toUpperCase();
            if (val.length <= 2 && /^[0-9A-F]*$/.test(val)) {
              setEditValue(val);
            }
          }}
          size="small"
          placeholder="e.g., FF"
          sx={{ width: 120 }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleEditByte(); }}
        />
        <Button
          variant="contained"
          size="small"
          onClick={handleEditByte}
          disabled={editValue.length !== 2}
        >
          Edit Byte
        </Button>
      </Box>

      {/* Insert bytes */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
        <TextField
          label="Insert offset"
          value={insertOffset}
          onChange={(e) => setInsertOffset(e.target.value)}
          size="small"
          placeholder={`cur: 0x${cursor.offset.toString(16).toUpperCase()}`}
          sx={{ width: 130 }}
        />
        <TextField
          label="Hex bytes to insert"
          value={insertValue}
          onChange={(e) => setInsertValue(e.target.value)}
          size="small"
          placeholder="e.g., FF D8 E0"
          sx={{ width: 150 }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleInsert(); }}
        />
        <Button
          variant="outlined"
          size="small"
          onClick={handleInsert}
          disabled={!insertValue.trim()}
        >
          Insert
        </Button>
      </Box>

      {/* Delete range */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
        <TextField
          label="Delete start"
          value={deleteOffset}
          onChange={(e) => setDeleteOffset(e.target.value)}
          size="small"
          placeholder="0x..."
          sx={{ width: 130 }}
        />
        <TextField
          label="Length"
          value={deleteLength}
          onChange={(e) => setDeleteLength(e.target.value)}
          size="small"
          placeholder="bytes"
          sx={{ width: 80 }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleDelete(); }}
        />
        <Button
          variant="outlined"
          size="small"
          color="error"
          onClick={handleDelete}
          disabled={!deleteOffset.trim() || !deleteLength.trim()}
        >
          Delete
        </Button>
      </Box>
    </Paper>
  );
};

export default EditInputPanel;
