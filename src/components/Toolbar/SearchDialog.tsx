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
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import { useViewStore } from '../../stores/useViewStore';
import { useFileStore } from '../../stores/useFileStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { searchHex, searchText } from '../../services/searchService';
import { CellType, SearchResult } from '../../types';

/** Search dialog - allows hex and text search with navigation */
const SearchDialog: React.FC = () => {
  const showSearchDialog = useViewStore((s) => s.showSearchDialog);
  const toggleSearchDialog = useViewStore((s) => s.toggleSearchDialog);
  const setSearchResult = useViewStore((s) => s.setSearchResult);
  const currentEncoding = useViewStore((s) => s.currentEncoding);
  const searchResult = useViewStore((s) => s.searchResult);
  const currentFile = useFileStore((s) => s.currentFile);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const setCursor = useEditorStore((s) => s.setCursor);

  const [searchPattern, setSearchPattern] = useState('');
  const [searchType, setSearchType] = useState<'hex' | 'text'>('hex');
  const [error, setError] = useState('');

  const bytes = workingBytes ?? currentFile?.bytes ?? null;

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

  const handleNext = useCallback(() => {
    if (!searchResult) return;
    const nextIdx = (searchResult.currentIdx + 1) % searchResult.total;
    const newResult = { ...searchResult, currentIdx: nextIdx };
    setSearchResult(newResult);
    const offset = newResult.offsets[nextIdx];
    setCursor({
      offset,
      row: Math.floor(offset / 16),
      col: offset % 16,
      activeCell: CellType.HEX,
    });
  }, [searchResult, setSearchResult, setCursor]);

  const handlePrev = useCallback(() => {
    if (!searchResult) return;
    const prevIdx = (searchResult.currentIdx - 1 + searchResult.total) % searchResult.total;
    const newResult = { ...searchResult, currentIdx: prevIdx };
    setSearchResult(newResult);
    const offset = newResult.offsets[prevIdx];
    setCursor({
      offset,
      row: Math.floor(offset / 16),
      col: offset % 16,
      activeCell: CellType.HEX,
    });
  }, [searchResult, setSearchResult, setCursor]);

  const handleClose = useCallback(() => {
    toggleSearchDialog();
    setSearchResult(null);
    setSearchPattern('');
    setError('');
  }, [toggleSearchDialog, setSearchResult]);

  return (
    <>
      <IconButton size="small" onClick={toggleSearchDialog} title="Search (Ctrl+F)">
        <SearchIcon fontSize="small" />
      </IconButton>
      <Dialog open={showSearchDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Search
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
            label={searchType === 'hex' ? 'Hex pattern (e.g., FF D8 FF E0)' : 'Text pattern'}
            value={searchPattern}
            onChange={(e) => setSearchPattern(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
            size="small"
            sx={{ mb: 2 }}
            autoFocus
          />
          {error && (
            <Typography color="error" variant="body2">{error}</Typography>
          )}
          {searchResult && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Found {searchResult.total} matches. Current: {searchResult.currentIdx + 1}/{searchResult.total}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          {searchResult && (
            <>
              <IconButton onClick={handlePrev} size="small" title="Previous match">
                <NavigateBeforeIcon />
              </IconButton>
              <IconButton onClick={handleNext} size="small" title="Next match">
                <NavigateNextIcon />
              </IconButton>
            </>
          )}
          <Button onClick={handleSearch} variant="contained" size="small">
            Search
          </Button>
          <Button onClick={handleClose} size="small">Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SearchDialog;
