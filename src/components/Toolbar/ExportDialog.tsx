import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Box,
  IconButton,
} from '@mui/material';
import IosShareIcon from '@mui/icons-material/IosShare';
import CloseIcon from '@mui/icons-material/Close';
import { useViewStore } from '../../stores/useViewStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useFileStore } from '../../stores/useFileStore';
import { exportFullFile, exportWithEncoding, exportRangeWithEncoding } from '../../services/exportService';

/** Export dialog - allows exporting file with custom filename and encoding */
const ExportDialog: React.FC = () => {
  const showExportDialog = useViewStore((s) => s.showExportDialog);
  const toggleExportDialog = useViewStore((s) => s.toggleExportDialog);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const selection = useEditorStore((s) => s.selection);
  const currentFile = useFileStore((s) => s.currentFile);

  const [filename, setFilename] = useState('');
  const [encoding, setEncoding] = useState('binary');
  const [exportRange, setExportRange] = useState<'full' | 'selection' | 'custom'>('full');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [error, setError] = useState('');

  const bytes = workingBytes ?? currentFile?.bytes ?? null;

  // Default filename based on current file
  const defaultFilename = currentFile
    ? currentFile.name.replace(/\.[^.]+$/, '') + (encoding === 'binary' ? '.bin' : '.txt')
    : 'export';

  const handleClose = useCallback(() => {
    toggleExportDialog();
    setFilename('');
    setRangeStart('');
    setRangeEnd('');
    setError('');
  }, [toggleExportDialog]);

  /** Handle export operation */
  const handleExport = useCallback(() => {
    if (!bytes) {
      setError('No file loaded');
      return;
    }

    const exportFilename = filename.trim() || defaultFilename;

    if (exportRange === 'full') {
      if (encoding === 'binary') {
        exportFullFile(bytes, exportFilename);
      } else {
        exportWithEncoding(bytes, exportFilename, encoding);
      }
    } else if (exportRange === 'selection' && selection.isActive) {
      exportRangeWithEncoding(bytes, selection.startOffset, selection.endOffset + 1, exportFilename, encoding);
    } else if (exportRange === 'custom') {
      const start = rangeStart.trim().startsWith('0x')
        ? parseInt(rangeStart.trim().substring(2), 16)
        : parseInt(rangeStart.trim(), 10);
      const end = rangeEnd.trim().startsWith('0x')
        ? parseInt(rangeEnd.trim().substring(2), 16)
        : parseInt(rangeEnd.trim(), 10);

      if (isNaN(start) || isNaN(end) || start < 0 || end > bytes.length || start >= end) {
        setError('Invalid range. Start must be less than end and within file bounds.');
        return;
      }

      exportRangeWithEncoding(bytes, start, end, exportFilename, encoding);
    } else {
      setError('No selection available or invalid range');
      return;
    }

    handleClose();
  }, [bytes, filename, defaultFilename, encoding, exportRange, selection, rangeStart, rangeEnd, handleClose]);

  const encodingOptions = [
    { value: 'binary', label: 'Binary (raw bytes)' },
    { value: 'hex-dump', label: 'Hex Dump (text)' },
    { value: 'utf-8', label: 'UTF-8 Text' },
    { value: 'ascii', label: 'ASCII Text' },
    { value: 'utf-16le', label: 'UTF-16 LE Text' },
    { value: 'utf-16be', label: 'UTF-16 BE Text' },
  ];

  return (
    <>
      <IconButton size="small" onClick={toggleExportDialog} title="Export (Ctrl+E)">
        <IosShareIcon fontSize="small" />
      </IconButton>
      <Dialog open={showExportDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Export File
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {/* Filename */}
          <TextField
            fullWidth
            label="Filename"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            size="small"
            placeholder={defaultFilename}
            sx={{ mb: 2 }}
          />

          {/* Encoding format */}
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Encoding Format</InputLabel>
            <Select
              value={encoding}
              label="Encoding Format"
              onChange={(e) => setEncoding(e.target.value)}
            >
              {encodingOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Export range */}
          <ToggleButtonGroup
            value={exportRange}
            exclusive
            onChange={(e, val) => { if (val) setExportRange(val); }}
            size="small"
            sx={{ mb: 2 }}
          >
            <ToggleButton value="full">Full File</ToggleButton>
            <ToggleButton value="selection">Selection</ToggleButton>
            <ToggleButton value="custom">Custom Range</ToggleButton>
          </ToggleButtonGroup>

          {exportRange === 'custom' && (
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField
                label="Start offset"
                value={rangeStart}
                onChange={(e) => setRangeStart(e.target.value)}
                size="small"
                placeholder="0x..."
                sx={{ flex: 1 }}
              />
              <TextField
                label="End offset"
                value={rangeEnd}
                onChange={(e) => setRangeEnd(e.target.value)}
                size="small"
                placeholder="0x..."
                sx={{ flex: 1 }}
              />
            </Box>
          )}

          {error && (
            <Typography color="error" variant="body2">{error}</Typography>
          )}

          {bytes && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              File size: {bytes.length} bytes
              {selection.isActive && ` | Selection: ${selection.startOffset} - ${selection.endOffset}`}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleExport} variant="contained" size="small">
            Export
          </Button>
          <Button onClick={handleClose} size="small">Cancel</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ExportDialog;
