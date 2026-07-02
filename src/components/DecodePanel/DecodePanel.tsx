import React from 'react';
import { Box, Typography } from '@mui/material';
import EncodingView from './EncodingView';
import { useFileStore } from '../../stores/useFileStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useViewStore } from '../../stores/useViewStore';

/** Decode panel - shows encoding view for cursor position */
const DecodePanel: React.FC = () => {
  const currentFile = useFileStore((s) => s.currentFile);
  const workingBytes = useEditorStore((s) => s.workingBytes);
  const cursor = useEditorStore((s) => s.cursor);
  const currentEncoding = useViewStore((s) => s.currentEncoding);

  const bytes = workingBytes ?? currentFile?.bytes ?? null;

  if (!bytes) {
    return (
      <Box sx={{ p: 2, height: '100%' }}>
        <Typography variant="body2" color="text.secondary">
          No file loaded.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 1 }}>
        <EncodingView
          bytes={bytes}
          cursorOffset={cursor.offset}
          encoding={currentEncoding}
        />
      </Box>
    </Box>
  );
};

export default DecodePanel;
