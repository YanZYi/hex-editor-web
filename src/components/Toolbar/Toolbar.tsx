import React from 'react';
import { Box, Divider, IconButton, Tooltip, Snackbar, Alert } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import FileOpenButton from './FileOpenButton';
import EncodingSelector from './EncodingSelector';
import ThemeToggle from './ThemeToggle';
import SearchDialog from './SearchDialog';
import JumpDialog from './JumpDialog';
import ReplaceDialog from './ReplaceDialog';
import InsertDialog from './InsertDialog';
import ExportDialog from './ExportDialog';
import { saveFile } from '../../services/saveService';
import { useFileStore } from '../../stores/useFileStore';
import { useEditorStore } from '../../stores/useEditorStore';

/** Toolbar component - contains file open, save, search, replace, jump, insert, export, encoding, and theme controls */
const Toolbar: React.FC = () => {
  const currentFile = useFileStore((s) => s.currentFile);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState('');

  const handleSave = () => {
    const success = saveFile();
    if (success) {
      setSnackbarMessage('File saved successfully (memory updated). Use Export to save to disk.');
    } else {
      setSnackbarMessage('Save failed. No file loaded or no changes to save.');
    }
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        py: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        minHeight: 48,
      }}
    >
      <FileOpenButton />

      {/* Save button */}
      <Tooltip title="Save (Ctrl+S)">
        <IconButton
          size="small"
          onClick={handleSave}
          disabled={!currentFile || !workingBytes}
          color="primary"
        >
          <SaveIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Divider orientation="vertical" flexItem />

      <SearchDialog />
      <ReplaceDialog />
      <JumpDialog />
      <InsertDialog />

      <Divider orientation="vertical" flexItem />

      <ExportDialog />
      <EncodingSelector />

      <Divider orientation="vertical" flexItem />

      <ThemeToggle />

      {/* Snackbar for save feedback */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity="info" sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Toolbar;
