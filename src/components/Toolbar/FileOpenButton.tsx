import React, { useRef } from 'react';
import { Button, IconButton } from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { useFileStore } from '../../stores/useFileStore';

/** File open button - allows user to select and load a file */
const FileOpenButton: React.FC = () => {
  const loadFile = useFileStore((s) => s.loadFile);
  const isLoading = useFileStore((s) => s.isLoading);
  const currentFile = useFileStore((s) => s.currentFile);
  const clearFile = useFileStore((s) => s.clearFile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await loadFile(files[0]);
    }
    // Reset input so same file can be re-selected
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        accept="*"
      />
      <Button
        variant="contained"
        size="small"
        startIcon={<FolderOpenIcon />}
        onClick={handleOpenClick}
        disabled={isLoading}
      >
        {isLoading ? 'Loading...' : 'Open File'}
      </Button>
      {currentFile && (
        <IconButton
          size="small"
          onClick={clearFile}
          title="Close file"
          sx={{ ml: 1 }}
        >
          <FolderOpenIcon fontSize="small" sx={{ color: 'error.main' }} />
        </IconButton>
      )}
    </>
  );
};

export default FileOpenButton;
