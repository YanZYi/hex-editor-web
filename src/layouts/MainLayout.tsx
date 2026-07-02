import React, { useEffect } from 'react';
import { Box, CssBaseline } from '@mui/material';
import Toolbar from '../components/Toolbar/Toolbar';
import HexEditor from '../components/HexEditor/HexEditor';
import StructureTree from '../components/StructureTree/StructureTree';
import DecodePanel from '../components/DecodePanel/DecodePanel';
import EditInputPanel from '../components/Toolbar/EditInputPanel';
import StatusBar from '../components/StatusBar/StatusBar';
import { useFileStore } from '../stores/useFileStore';
import { useEditorStore } from '../stores/useEditorStore';
import { useStructureStore } from '../stores/useStructureStore';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useFileDrop } from '../hooks/useFileDrop';

/** Main layout - left structure tree, center hex editor + edit panel, right decode panel, bottom status bar */
const MainLayout: React.FC = () => {
  const currentFile = useFileStore((s) => s.currentFile);
  const initWorkingBytes = useEditorStore((s) => s.initWorkingBytes);
  const clearEditor = useEditorStore((s) => s.clear);
  const analyze = useStructureStore((s) => s.analyze);
  const clearStructure = useStructureStore((s) => s.clear);
  const { onDragOver, onDragEnter, onDragLeave, onDrop } = useFileDrop();

  // Initialize working bytes and analyze structure when file changes
  useEffect(() => {
    if (currentFile) {
      initWorkingBytes(currentFile.bytes);
      analyze(currentFile.bytes);
    } else {
      clearEditor();
      clearStructure();
    }
  }, [currentFile, initWorkingBytes, analyze, clearEditor, clearStructure]);

  // Register keyboard shortcuts
  useKeyboardShortcuts();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
      }}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <CssBaseline />

      {/* Toolbar */}
      <Toolbar />

      {/* Main content area */}
      <Box
        sx={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
        }}
      >
        {/* Left panel: Structure Tree */}
        <Box
          sx={{
            width: 260,
            minWidth: 200,
            maxWidth: 320,
            borderRight: '1px solid',
            borderColor: 'divider',
            overflow: 'auto',
            backgroundColor: 'background.paper',
          }}
        >
          <StructureTree />
        </Box>

        {/* Center panel: Hex Editor + Edit Input Panel */}
        <Box
          sx={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <HexEditor />
          <EditInputPanel />
        </Box>

        {/* Right panel: Decode Panel */}
        <Box
          sx={{
            width: 320,
            minWidth: 280,
            maxWidth: 400,
            borderLeft: '1px solid',
            borderColor: 'divider',
            overflow: 'auto',
            backgroundColor: 'background.paper',
          }}
        >
          <DecodePanel />
        </Box>
      </Box>

      {/* Status Bar */}
      <StatusBar />
    </Box>
  );
};

export default MainLayout;
