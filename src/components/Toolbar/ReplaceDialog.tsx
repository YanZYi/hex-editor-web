import React, { useState, useCallback, useMemo } from 'react';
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
import FindReplaceIcon from '@mui/icons-material/FindReplace';
import CloseIcon from '@mui/icons-material/Close';
import { useViewStore } from '../../stores/useViewStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useFileStore } from '../../stores/useFileStore';
import { searchHex, searchText } from '../../services/searchService';
import { hexToBytes } from '../../utils/hexUtils';
import { CellType, SearchResult } from '../../types';

/** Replace dialog - allows hex and text search with batch replacement (same-length only) */
const ReplaceDialog: React.FC = () => {
  const showReplaceDialog = useViewStore((s) => s.showReplaceDialog);
  const toggleReplaceDialog = useViewStore((s) => s.toggleReplaceDialog);
  const setSearchResult = useViewStore((s) => s.setSearchResult);
  const currentEncoding = useViewStore((s) => s.currentEncoding);
  const searchResult = useViewStore((s) => s.searchResult);
  const currentFile = useFileStore((s) => s.currentFile);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const setCursor = useEditorStore((s) => s.setCursor);
  const replaceBatch = useEditorStore((s) => s.replaceBatch);

  const [searchPattern, setSearchPattern] = useState('');
  const [replacePattern, setReplacePattern] = useState('');
  const [searchType, setSearchType] = useState<'hex' | 'text'>('hex');
  const [error, setError] = useState('');

  const bytes = workingBytes ?? currentFile?.bytes ?? null;

  // Compute pattern and replacement byte lengths for length-mismatch validation
  const patternByteLength = useMemo(() => {
    if (!searchPattern.trim()) return 0;
    if (searchType === 'hex') {
      return hexToBytes(searchPattern.trim()).length;
    } else {
      return new TextEncoder().encode(searchPattern.trim()).length;
    }
  }, [searchPattern, searchType]);

  const replacementByteLength = useMemo(() => {
    if (!replacePattern.trim()) return 0;
    if (searchType === 'hex') {
      return hexToBytes(replacePattern.trim()).length;
    } else {
      return new TextEncoder().encode(replacePattern.trim()).length;
    }
  }, [replacePattern, searchType]);

  const isLengthMismatch = patternByteLength > 0 && replacementByteLength > 0
    && patternByteLength !== replacementByteLength;

  /** Search for pattern and store results */
  const handleSearch = useCallback(() => {
    if (!bytes || !searchPattern.trim()) {
      setError('No file loaded or empty pattern');
      return;
    }

    setError('');
    let offsets: number[] = [];

    if (searchType === 'hex') {
      offsets = searchHex(bytes, searchPattern.trim());
    } else {
      offsets = searchText(bytes, searchPattern.trim(), currentEncoding);
    }

    if (offsets.length === 0) {
      setError('No matches found');
      setSearchResult(null);
      return;
    }

    const result: SearchResult = {
      offsets,
      currentIdx: 0,
      pattern: searchPattern.trim(),
      patternType: searchType,
      total: offsets.length,
    };
    setSearchResult(result);

    // Move cursor to first match
    const firstOffset = offsets[0];
    setCursor({
      offset: firstOffset,
      row: Math.floor(firstOffset / 16),
      col: firstOffset % 16,
      activeCell: CellType.HEX,
    });
  }, [bytes, searchPattern, searchType, currentEncoding, setSearchResult, setCursor]);

  /** Replace all matches */
  const handleReplaceAll = useCallback(() => {
    if (!bytes || !searchPattern.trim()) {
      setError('No file loaded or empty pattern');
      return;
    }
    if (!replacePattern.trim()) {
      setError('Empty replacement pattern');
      return;
    }
    if (isLengthMismatch) {
      setError('Pattern and replacement must have the same byte length for in-place replacement.');
      return;
    }

    const encoding = searchType === 'hex' ? 'hex' : currentEncoding;
    replaceBatch(searchPattern.trim(), replacePattern.trim(), encoding);
    setSearchResult(null);
    setSearchPattern('');
    setReplacePattern('');
    setError('');
    toggleReplaceDialog();
  }, [bytes, searchPattern, replacePattern, searchType, currentEncoding, replaceBatch, setSearchResult, toggleReplaceDialog, isLengthMismatch]);

  /** Replace next match and jump to next */
  const handleReplaceNext = useCallback(() => {
    if (!searchResult || !bytes) return;
    if (!replacePattern.trim()) {
      setError('Empty replacement pattern');
      return;
    }
    if (isLengthMismatch) {
      setError('Pattern and replacement must have the same byte length for in-place replacement.');
      return;
    }

    const encoding = searchType === 'hex' ? 'hex' : currentEncoding;
    replaceBatch(searchPattern.trim(), replacePattern.trim(), encoding);

    // Re-search to update positions after replacement
    handleSearch();
  }, [searchResult, bytes, searchPattern, replacePattern, searchType, currentEncoding, replaceBatch, handleSearch, isLengthMismatch]);

  const handleClose = useCallback(() => {
    toggleReplaceDialog();
    setSearchResult(null);
    setSearchPattern('');
    setReplacePattern('');
    setError('');
  }, [toggleReplaceDialog, setSearchResult]);

  return (
    <>
      <IconButton size="small" onClick={toggleReplaceDialog} title="Find & Replace (Ctrl+H)">
        <FindReplaceIcon fontSize="small" />
      </IconButton>
      <Dialog open={showReplaceDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Find & Replace
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <ToggleButtonGroup
            value={searchType}
            exclusive
            onChange={(e, val) => { if (val) setSearchType(val); }}
            size="small"
            sx={{ mb: 2 }}
          >
            <ToggleButton value="hex">Hex</ToggleButton>
            <ToggleButton value="text">Text</ToggleButton>
          </ToggleButtonGroup>

          <TextField
            fullWidth
            label={searchType === 'hex' ? 'Search pattern (e.g., FF D8 FF E0)' : 'Search text'}
            value={searchPattern}
            onChange={(e) => setSearchPattern(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
            size="small"
            sx={{ mb: 2 }}
            autoFocus
          />

          <TextField
            fullWidth
            label={searchType === 'hex' ? 'Replace pattern (e.g., FF D9)' : 'Replace text'}
            value={replacePattern}
            onChange={(e) => setReplacePattern(e.target.value)}
            size="small"
            sx={{ mb: 2 }}
          />

          {/* Length mismatch warning */}
          {isLengthMismatch && (
            <Typography color="warning.main" variant="body2" sx={{ mb: 1 }}>
              Pattern ({patternByteLength} bytes) and replacement ({replacementByteLength} bytes) have different lengths.
              Only same-length replacement is supported.
            </Typography>
          )}

          {error && (
            <Typography color="error" variant="body2">{error}</Typography>
          )}
          {searchResult && !isLengthMismatch && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Found {searchResult.total} matches. Current: {searchResult.currentIdx + 1}/{searchResult.total}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleSearch} variant="outlined" size="small">
            Find All
          </Button>
          <Button
            onClick={handleReplaceNext}
            variant="outlined"
            size="small"
            disabled={!searchResult || isLengthMismatch}
          >
            Replace Next
          </Button>
          <Button
            onClick={handleReplaceAll}
            variant="contained"
            size="small"
            color="warning"
            disabled={isLengthMismatch}
          >
            Replace All
          </Button>
          <Button onClick={handleClose} size="small">Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ReplaceDialog;
